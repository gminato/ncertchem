import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const FFMPEG = process.env.FFMPEG_BIN || 'ffmpeg'
const FFPROBE = process.env.FFPROBE_BIN || 'ffprobe'

/** Reads a key from process.env or .env.local without printing secrets. */
export function readEnvKey(names, cwd = process.cwd()) {
  for (const name of names) {
    if (process.env[name]) return process.env[name].trim()
  }
  const envPath = path.join(cwd, '.env.local')
  if (!fs.existsSync(envPath)) return ''
  const raw = fs.readFileSync(envPath, 'utf8')
  for (const name of names) {
    const re = new RegExp(`^${name}=(.+)$`, 'm')
    const m = raw.match(re)
    if (m) return m[1].trim().replace(/^['"]|['"]$/g, '')
  }
  return ''
}

/** Returns media duration in milliseconds using ffprobe. */
export function probeDurationMs(filePath) {
  const out = execFileSync(
    FFPROBE,
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' }
  ).trim()
  return Math.round(parseFloat(out) * 1000)
}

/**
 * Normalizes chemistry & brand terms for natural TTS pronunciation
 * while keeping original spelling for on-screen captions.
 */
const SPOKEN_REPLACEMENTS = [
  [/\bncertchem\.com\b/gi, 'N C E R T kem dot com'],
  [/\bNCERTCHEM\b/g, 'N C E R T kem'],
  [/\bNCERT\b/g, 'N C E R T'],
  [/\bVSEPR\b/g, 'V S E P R'],
  [/\bH[₂2]O\b/g, 'H 2 O'],
  [/\bNH[₃3]\b/g, 'N H 3'],
  [/\bCH[₄4]\b/g, 'C H 4'],
  [/\bCO[₂2]\b/g, 'C O 2'],
  [/\bN[–-]H\b/g, 'N H'],
]

const DISPLAY_REPLACEMENTS = [
  [/N C E R T kem dot com/gi, 'ncertchem.com'],
  [/N C E R T kem/gi, 'NCERTCHEM'],
  [/N C E R T/gi, 'NCERT'],
  [/V S E P R/gi, 'VSEPR'],
  [/\bH 2 O\b/g, 'H₂O'],
  [/\bN H 3\b/g, 'NH₃'],
  [/\bC H 4\b/g, 'CH₄'],
  [/\bC O 2\b/g, 'CO₂'],
  [/\bN H bonds\b/g, 'N–H bonds'],
]

export function toSpokenText(text) {
  let out = text
  for (const [re, rep] of SPOKEN_REPLACEMENTS) out = out.replace(re, rep)
  return out
}

export function toDisplayText(text) {
  let out = text
  for (const [re, rep] of DISPLAY_REPLACEMENTS) out = out.replace(re, rep)
  return out
}

/** Synthesizes one beat using Gemini TTS (`gemini-2.5-flash-preview-tts`). */
async function synthesizeGemini({ text, spokenText, style, voice, model, outWav, apiKey }) {
  const prompt = style ? `${style}\n\n${spokenText}` : spokenText
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice || 'Puck' },
          },
        },
      },
    }),
  })
  const data = await res.json()
  if (!res.ok || data.error) {
    const msg = data?.error?.message || `HTTP ${res.status}`
    const code = data?.error?.code || res.status
    const err = new Error(`Gemini TTS failed (${code}): ${msg}`)
    err.code = code
    throw err
  }
  const part = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
  if (!part) throw new Error('Gemini TTS returned no audio payload')

  const mime = part.inlineData.mimeType || 'audio/L16;rate=24000'
  const rateMatch = mime.match(/rate=(\d+)/)
  const sampleRate = rateMatch ? rateMatch[1] : '24000'
  const rawBuf = Buffer.from(part.inlineData.data, 'base64')
  const rawPcm = outWav.replace(/\.wav$/, '.pcm')
  fs.writeFileSync(rawPcm, rawBuf)

  execFileSync(FFMPEG, [
    '-y',
    '-f', 's16le',
    '-ar', sampleRate,
    '-ac', '1',
    '-i', rawPcm,
    '-ar', '48000',
    '-ac', '2',
    outWav,
  ], { stdio: 'ignore' })
  fs.rmSync(rawPcm, { force: true })

  const durationMs = probeDurationMs(outWav)
  return { wavPath: outWav, durationMs, cues: estimateCues(text, durationMs) }
}

/** Parses SRT timestamps (`HH:MM:SS,mmm`) into milliseconds. */
function parseSrtTimeMs(ts) {
  const m = ts.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/)
  if (!m) return 0
  return ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + +m[4]
}

/** Parses an SRT file written by edge-tts into `{ startMs, endMs, text }[]`. */
function parseSrt(srtText) {
  const blocks = srtText.trim().split(/\r?\n\r?\n/)
  const cues = []
  for (const block of blocks) {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
    if (lines.length < 3) continue
    const timeLine = lines[1]
    const parts = timeLine.split('-->')
    if (parts.length !== 2) continue
    cues.push({
      startMs: parseSrtTimeMs(parts[0]),
      endMs: parseSrtTimeMs(parts[1]),
      text: lines.slice(2).join(' '),
    })
  }
  return cues
}

/** Fallback proportional chunked caption cues when word timestamps aren't provided. */
function estimateCues(text, durationMs) {
  const words = text.trim().split(/\s+/)
  const chunks = []
  const chunkSize = 5
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(' '))
  }
  const totalChars = chunks.reduce((s, c) => s + c.length, 0) || 1
  let cursor = 0
  return chunks.map((chunk) => {
    const span = Math.round((chunk.length / totalChars) * durationMs)
    const cue = { startMs: cursor, endMs: Math.min(durationMs, cursor + span), text: chunk }
    cursor += span
    return cue
  })
}

/** Synthesizes one beat using `uvx edge-tts` (free Microsoft neural Indian voices + exact SRT cues). */
async function synthesizeEdge({ text, spokenText, voice, rate, outWav }) {
  const mp3Path = outWav.replace(/\.wav$/, '.mp3')
  const srtPath = outWav.replace(/\.wav$/, '.srt')
  execFileSync(
    'uvx',
    [
      'edge-tts',
      '--voice', voice || 'en-IN-PrabhatNeural',
      '--rate', rate || '+10%',
      '--text', spokenText,
      '--write-media', mp3Path,
      '--write-subtitles', srtPath,
    ],
    { stdio: 'pipe' }
  )
  execFileSync(
    FFMPEG,
    ['-y', '-i', mp3Path, '-ar', '48000', '-ac', '2', outWav],
    { stdio: 'ignore' }
  )
  const durationMs = probeDurationMs(outWav)
  const srtRaw = fs.existsSync(srtPath) ? fs.readFileSync(srtPath, 'utf8') : ''
  const parsed = parseSrt(srtRaw).map((c) => ({ ...c, text: toDisplayText(c.text) }))
  fs.rmSync(mp3Path, { force: true })
  fs.rmSync(srtPath, { force: true })
  return {
    wavPath: outWav,
    durationMs,
    cues: parsed.length > 0 ? regroupShortCues(parsed, 5) : estimateCues(text, durationMs),
  }
}

/** Groups short cues into punchy 4–5 word captions for Shorts/Reels readability. */
function regroupShortCues(cues, maxWords = 5) {
  const out = []
  for (const cue of cues) {
    const words = cue.text.split(/\s+/).filter(Boolean)
    if (words.length <= maxWords) {
      out.push(cue)
      continue
    }
    const span = Math.max(1, cue.endMs - cue.startMs)
    const groups = []
    for (let i = 0; i < words.length; i += maxWords) {
      groups.push(words.slice(i, i + maxWords).join(' '))
    }
    const totalChars = groups.reduce((s, g) => s + g.length, 0) || 1
    let cur = cue.startMs
    for (const g of groups) {
      const partMs = Math.round((g.length / totalChars) * span)
      out.push({ startMs: cur, endMs: Math.min(cue.endMs, cur + partMs), text: g })
      cur += partMs
    }
  }
  return out
}

/**
 * Synthesizes all beats in a reel script and returns beat audio timings + merged cue list.
 * Supports `engine: 'gemini' | 'edge' | 'auto'` (`auto` tries Gemini first and falls back to Edge).
 */
export async function synthesizeAllBeats(script, workDir, opts = {}) {
  const engine = opts.tts || 'auto'
  const model = opts.geminiModel || 'gemini-2.5-flash-preview-tts'
  const apiKey = readEnvKey(['GEMINI_API_KEY', 'GOOGLE_API_KEY'])

  let chosenEngine = engine
  if (engine === 'auto') {
    chosenEngine = apiKey ? 'gemini' : 'edge'
  }
  if (chosenEngine === 'gemini' && !apiKey) {
    throw new Error('No GEMINI_API_KEY or GOOGLE_API_KEY found in environment or .env.local')
  }

  const results = []
  for (let i = 0; i < script.beats.length; i++) {
    const beat = script.beats[i]
    const spokenText = beat.spoken || toSpokenText(beat.text)
    const outWav = path.join(workDir, `beat-${String(i).padStart(2, '0')}-${beat.id}.wav`)

    if (chosenEngine === 'gemini') {
      try {
        const res = await synthesizeGemini({
          text: beat.text,
          spokenText,
          style: script.geminiStyle,
          voice: opts.voice || script.geminiVoice,
          model,
          outWav,
          apiKey,
        })
        results.push({ beat, engine: 'gemini', ...res })
        continue
      } catch (err) {
        if (engine === 'gemini') throw err
        console.warn(`[tts] Gemini unavailable (${err.message}); falling back to free edge-tts (${script.edgeVoice}).`)
        chosenEngine = 'edge'
      }
    }

    const res = await synthesizeEdge({
      text: beat.text,
      spokenText,
      voice: opts.voice || script.edgeVoice,
      rate: script.edgeRate,
      outWav,
    })
    results.push({ beat, engine: 'edge', ...res })
  }

  return { engineUsed: chosenEngine, beats: results }
}
