#!/usr/bin/env node
/**
 * End-to-end 9:16 vertical Reel / YouTube Short generator for NCERTCHEM simulations.
 *
 * Usage:
 *   node scripts/reels/render-reel.mjs scripts/reels/vsepr-builder.json [--tts auto|gemini|edge] [--voice Name] [--port 3210]
 */

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync, spawn } from 'node:child_process'
import { chromium } from '@playwright/test'
import { probeDurationMs, synthesizeAllBeats } from './tts.mjs'

const FFMPEG = process.env.FFMPEG_BIN || 'ffmpeg'
const WIDTH = 1080
const HEIGHT = 1920
const LEAD_IN_MS = 450
const BEAT_GAP_MS = 260
const TAIL_HOLD_MS = 900

function parseArgs(argv) {
  const args = { scriptPath: '', tts: 'auto', voice: '', port: 3210, keepTmp: false }
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--tts') args.tts = argv[++i]
    else if (a === '--voice') args.voice = argv[++i]
    else if (a === '--port') args.port = Number(argv[++i])
    else if (a === '--keep-tmp') args.keepTmp = true
    else if (!a.startsWith('--') && !args.scriptPath) args.scriptPath = a
  }
  if (!args.scriptPath) {
    console.error('Usage: node scripts/reels/render-reel.mjs <script.json> [--tts auto|gemini|edge] [--voice Name]')
    process.exit(1)
  }
  return args
}

async function waitForServer(url, timeoutMs = 60_000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url)
      if (r.ok || r.status === 404) return true
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500))
  }
  return false
}

async function ensureServer(port, simName) {
  const baseUrl = `http://localhost:${port}`
  const checkUrl = `${baseUrl}/dev/sim/${simName}`
  if (await waitForServer(checkUrl, 1500)) {
    return { baseUrl, stop: async () => {} }
  }
  console.log(`[server] Starting Next.js dev server on ${baseUrl}...`)
  const child = spawn('npx', ['next', 'dev', '-p', String(port)], {
    stdio: ['ignore', 'ignore', 'ignore'],
    detached: true,
    env: { ...process.env },
  })
  const ok = await waitForServer(checkUrl, 90_000)
  if (!ok) {
    try { process.kill(-child.pid, 'SIGTERM') } catch {}
    throw new Error(`Next.js dev server failed to start on ${baseUrl}`)
  }
  return {
    baseUrl,
    stop: async () => {
      try { process.kill(-child.pid, 'SIGTERM') } catch {}
      await new Promise((r) => setTimeout(r, 300))
    },
  }
}

/** Formats milliseconds to ASS subtitle timestamp `H:MM:SS.cc`. */
function assTime(ms) {
  const clamped = Math.max(0, Math.round(ms))
  const cs = Math.floor((clamped % 1000) / 10)
  const totalSec = Math.floor(clamped / 1000)
  const s = totalSec % 60
  const m = Math.floor(totalSec / 60) % 60
  const h = Math.floor(totalSec / 3600)
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`
}

/** Builds a clean, high-contrast ASS subtitle file positioned in the Shorts/Reels safe zone. */
function buildAssFile(cues, outPath) {
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: ${WIDTH}
PlayResY: ${HEIGHT}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,DejaVu Sans,54,&H00FFFFFF,&H0000D4FF,&H0012161E,&HC00D1117,1,0,0,0,100,100,0,0,1,4,0,2,80,80,315,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`
  const lines = cues.map((c) => {
    const safeText = c.text.replace(/[{}]/g, '').replace(/\n/g, '\\N')
    return `Dialogue: 0,${assTime(c.startMs)},${assTime(c.endMs)},Caption,,0,0,0,,${safeText}`
  })
  fs.writeFileSync(outPath, header + lines.join('\n') + '\n', 'utf8')
}

/** Concatenates per-beat WAV files with lead-in, inter-beat gaps, and tail silence. */
function buildMasterAudio(beatResults, workDir, outWav) {
  const leadSilence = path.join(workDir, 'sil-lead.wav')
  const gapSilence = path.join(workDir, 'sil-gap.wav')
  const tailSilence = path.join(workDir, 'sil-tail.wav')

  const mkSilence = (ms, file) =>
    execFileSync(
      FFMPEG,
      ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', (ms / 1000).toFixed(3), file],
      { stdio: 'ignore' }
    )

  mkSilence(LEAD_IN_MS, leadSilence)
  mkSilence(BEAT_GAP_MS, gapSilence)
  mkSilence(TAIL_HOLD_MS, tailSilence)

  const parts = [leadSilence]
  const timeline = []
  const allCues = []
  let cursorMs = LEAD_IN_MS

  for (let i = 0; i < beatResults.length; i++) {
    const b = beatResults[i]
    const startMs = cursorMs
    const endMs = startMs + b.durationMs
    timeline.push({ beat: b.beat, startMs, endMs, durationMs: b.durationMs })
    for (const cue of b.cues) {
      allCues.push({
        startMs: startMs + cue.startMs,
        endMs: Math.min(endMs + 80, startMs + cue.endMs),
        text: cue.text,
      })
    }
    parts.push(b.wavPath)
    cursorMs = endMs
    if (i < beatResults.length - 1) {
      parts.push(gapSilence)
      cursorMs += BEAT_GAP_MS
    }
  }
  parts.push(tailSilence)
  const totalMs = cursorMs + TAIL_HOLD_MS

  const listPath = path.join(workDir, 'audio-concat.txt')
  fs.writeFileSync(listPath, parts.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'), 'utf8')

  execFileSync(
    FFMPEG,
    [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', listPath,
      '-af', 'loudnorm=I=-15:TP=-1.5:LRA=9',
      '-ar', '48000',
      '-ac', '2',
      outWav,
    ],
    { stdio: 'ignore' }
  )

  return { timeline, allCues, totalMs }
}

/** Injects 9:16 Reel chrome, scaled typography, and animated virtual cursor into /dev/sim/[name]. */
async function decorateReelStage(page, script) {
  await page.addStyleTag({
    content: `
      html, body {
        margin: 0 !important;
        padding: 0 !important;
        width: ${WIDTH}px !important;
        height: ${HEIGHT}px !important;
        overflow: hidden !important;
        background: radial-gradient(circle at 50% 24%, #1a2436 0%, #0d1117 65%, #090c11 100%) !important;
      }
      article {
        width: ${WIDTH}px !important;
        max-width: ${WIDTH}px !important;
        height: ${HEIGHT}px !important;
        margin: 0 !important;
        padding: 96px 46px 420px 46px !important;
        box-sizing: border-box !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: flex-start !important;
        gap: 28px !important;
      }
      article > div {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      [data-simulation] {
        margin: 0 !important;
        max-width: 100% !important;
        border-radius: 28px !important;
        border: 1.5px solid rgba(255,255,255,0.12) !important;
        box-shadow: 0 28px 80px rgba(0, 0, 0, 0.55) !important;
        background: #141923 !important;
      }
      [data-simulation] > header {
        display: none !important;
      }
      [data-testid="stage3d"] {
        height: 610px !important;
        border-radius: 18px !important;
        background: #10151f !important;
      }
      [data-testid="stage3d"] p {
        display: none !important;
      }
      [data-testid="vsepr-readout"] {
        display: grid !important;
        grid-template-columns: repeat(2, 1fr) !important;
        gap: 18px 28px !important;
        padding: 18px 24px 8px 24px !important;
      }
      [data-testid="vsepr-readout"] dt {
        font-size: 20px !important;
        letter-spacing: 0.02em !important;
        color: #9aa7bd !important;
      }
      [data-testid="vsepr-readout"] dd {
        font-size: 32px !important;
        font-weight: 700 !important;
        color: #f4f7fb !important;
      }
      [data-simulation] p {
        display: none !important;
      }
      [data-simulation] [role="group"] {
        gap: 14px !important;
      }
      [data-simulation] [role="group"] span {
        font-size: 24px !important;
      }
      nextjs-portal {
        display: none !important;
      }
      [data-simulation] button:not([role="switch"]) {
        font-size: 24px !important;
        min-width: 54px !important;
        min-height: 54px !important;
        border-radius: 14px !important;
      }
      [data-simulation] button[role="switch"] {
        transform: scale(1.35);
        transform-origin: left center;
        margin-right: 16px !important;
      }
      [data-simulation] label {
        font-size: 24px !important;
      }
      #reel-header {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 14px;
      }
      #reel-badge {
        display: inline-block;
        padding: 10px 22px;
        border-radius: 999px;
        background: rgba(245, 166, 35, 0.16);
        border: 1.5px solid rgba(245, 166, 35, 0.45);
        color: #fbbf24;
        font-family: var(--font-sans), sans-serif;
        font-size: 22px;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
      }
      #reel-headline {
        margin: 0;
        font-family: var(--font-serif), Georgia, serif;
        font-size: 58px;
        font-weight: 600;
        line-height: 1.12;
        color: #f8fafc;
        max-width: 940px;
      }
      #reel-footer {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 92px;
        display: flex;
        justify-content: center;
        pointer-events: none;
        z-index: 9000;
      }
      #reel-cta-pill {
        padding: 18px 34px;
        border-radius: 999px;
        background: rgba(20, 25, 35, 0.92);
        border: 2px solid rgba(251, 191, 36, 0.55);
        color: #f8fafc;
        font-family: var(--font-sans), sans-serif;
        font-size: 28px;
        font-weight: 600;
        box-shadow: 0 12px 34px rgba(0, 0, 0, 0.45);
        transition: transform 0.35s ease, background 0.35s ease, box-shadow 0.35s ease;
      }
      #reel-cta-pill.pulse {
        transform: scale(1.07);
        background: rgba(245, 158, 11, 0.24);
        border-color: #fbbf24;
        box-shadow: 0 0 36px rgba(251, 191, 36, 0.45);
      }
      #reel-cursor {
        position: fixed;
        left: 540px;
        top: 960px;
        width: 44px;
        height: 44px;
        margin-left: -22px;
        margin-top: -22px;
        border-radius: 50%;
        background: rgba(251, 191, 36, 0.28);
        border: 3px solid #fbbf24;
        box-shadow: 0 0 22px rgba(251, 191, 36, 0.65);
        pointer-events: none;
        z-index: 9999;
        opacity: 0;
        transition: left 0.42s cubic-bezier(0.22, 1, 0.36, 1), top 0.42s cubic-bezier(0.22, 1, 0.36, 1), transform 0.16s ease, opacity 0.25s ease;
      }
      #reel-cursor.visible { opacity: 1; }
      #reel-cursor.clicking { transform: scale(0.75); background: rgba(251, 191, 36, 0.65); }
    `,
  })

  await page.evaluate(({ badge, headline, cta }) => {
    const article = document.querySelector('article')
    if (article) {
      const header = document.createElement('div')
      header.id = 'reel-header'
      header.innerHTML = `<span id="reel-badge"></span><h1 id="reel-headline"></h1>`
      header.querySelector('#reel-badge').textContent = badge
      header.querySelector('#reel-headline').textContent = headline
      article.prepend(header)
    }
    const footer = document.createElement('div')
    footer.id = 'reel-footer'
    footer.innerHTML = `<div id="reel-cta-pill"></div>`
    footer.querySelector('#reel-cta-pill').textContent = cta
    document.body.appendChild(footer)

    const cursor = document.createElement('div')
    cursor.id = 'reel-cursor'
    document.body.appendChild(cursor)
  }, { badge: script.ncertBadge, headline: script.headline, cta: script.cta })
}

async function moveCursorAndClick(page, locator) {
  const box = await locator.boundingBox()
  if (!box) throw new Error('Target element not visible for click')
  const cx = Math.round(box.x + box.width / 2)
  const cy = Math.round(box.y + box.height / 2)

  await page.evaluate(({ x, y }) => {
    const el = document.getElementById('reel-cursor')
    if (!el) return
    el.classList.add('visible')
    el.style.left = `${x}px`
    el.style.top = `${y}px`
  }, { x: cx, y: cy })
  await page.waitForTimeout(440)

  await page.evaluate(() => {
    document.getElementById('reel-cursor')?.classList.add('clicking')
  })
  await locator.click()
  await page.waitForTimeout(180)
  await page.evaluate(() => {
    document.getElementById('reel-cursor')?.classList.remove('clicking')
  })
}

async function orbitCanvas(page, dx, dy, durationMs) {
  const canvas = page.locator('[data-testid="stage3d"] canvas').first()
  const box = await canvas.boundingBox()
  if (!box) return
  const startX = box.x + box.width * 0.5
  const startY = box.y + box.height * 0.5
  const steps = Math.max(12, Math.round(durationMs / 33))
  await page.evaluate(() => document.getElementById('reel-cursor')?.classList.remove('visible'))
  await page.mouse.move(startX, startY)
  await page.mouse.down()
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
    await page.mouse.move(startX + dx * ease, startY + dy * ease)
    await page.waitForTimeout(Math.round(durationMs / steps))
  }
  await page.mouse.up()
}

async function runAction(page, action) {
  if (action.delayMs) await page.waitForTimeout(action.delayMs)
  if (action.type === 'clickButton') {
    await moveCursorAndClick(page, page.getByRole('button', { name: action.name }))
  } else if (action.type === 'clickSwitch') {
    await moveCursorAndClick(page, page.getByRole('switch', { name: action.name }))
  } else if (action.type === 'orbit') {
    await orbitCanvas(page, action.dx ?? 80, action.dy ?? 0, action.durationMs ?? 1500)
  } else if (action.type === 'highlightCta') {
    await page.evaluate(() => {
      document.getElementById('reel-cursor')?.classList.remove('visible')
      document.getElementById('reel-cta-pill')?.classList.add('pulse')
    })
  }
}

async function main() {
  const args = parseArgs(process.argv)
  const script = JSON.parse(fs.readFileSync(args.scriptPath, 'utf8'))
  const slug = script.slug || script.sim

  const outDir = path.resolve('out/reels')
  const workDir = path.join(outDir, `.tmp-${slug}`)
  fs.rmSync(workDir, { recursive: true, force: true })
  fs.mkdirSync(workDir, { recursive: true })

  console.log(`[1/4] Synthesizing ${script.beats.length} voiceover beats (tts=${args.tts})...`)
  const { engineUsed, beats } = await synthesizeAllBeats(script, workDir, {
    tts: args.tts,
    voice: args.voice || undefined,
  })
  console.log(`      Engine used: ${engineUsed}`)

  const masterWav = path.join(workDir, 'master.wav')
  const { timeline, allCues, totalMs } = buildMasterAudio(beats, workDir, masterWav)
  const assPath = path.join(workDir, 'captions.ass')
  buildAssFile(allCues, assPath)
  console.log(`      Total audio length: ${(totalMs / 1000).toFixed(2)}s`)

  console.log(`[2/4] Ensuring Next.js server & launching Playwright 1080×1920 capture...`)
  const server = await ensureServer(args.port, script.sim)

  let rawVideoPath = ''
  try {
    const browser = await chromium.launch({
      headless: true,
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
      ],
    })
    const context = await browser.newContext({
      viewport: { width: WIDTH, height: HEIGHT },
      colorScheme: script.theme || 'dark',
      recordVideo: {
        dir: workDir,
        size: { width: WIDTH, height: HEIGHT },
      },
    })
    const page = await context.newPage()

    // Wait for page + fonts + WebGL BEFORE starting the beat clock.
    await page.goto(`${server.baseUrl}/dev/sim/${script.sim}`, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await decorateReelStage(page, script)

    const canvas = page.locator('[data-testid="stage3d"] canvas').first()
    await canvas.waitFor({ state: 'visible', timeout: 20_000 })
    await page.waitForTimeout(900)

    // Mark exact recording offset so ffmpeg trims the page-load prologue cleanly!
    const recordStartWall = Date.now()
    const videoObj = page.video()

    // Capture the exact page load delay relative to context creation by measuring from a marker timestamp.
    // Even simpler: save a tiny preview screenshot of Beat 0, Beat 2, Beat 3 for verification.
    console.log(`[3/4] Running beat-synced Playwright choreography...`)
    const clockStart = Date.now()

    await page.waitForTimeout(LEAD_IN_MS)
    for (let i = 0; i < timeline.length; i++) {
      const slot = timeline[i]
      const nowOffset = Date.now() - clockStart
      if (slot.startMs > nowOffset) {
        await page.waitForTimeout(slot.startMs - nowOffset)
      }
      console.log(`      Beat ${i + 1}/${timeline.length} [${slot.beat.id}] @ ${(slot.startMs / 1000).toFixed(2)}s`)
      for (const action of slot.beat.actions || []) {
        await runAction(page, action)
      }
      if (i === 0 || i === 2 || i === 3) {
        await page.screenshot({ path: path.join(outDir, `${slug}-frame-${i + 1}.png`) })
      }
      const afterOffset = Date.now() - clockStart
      const waitRemaining = slot.endMs - afterOffset
      if (waitRemaining > 0) {
        await page.waitForTimeout(waitRemaining)
      }
    }

    const endOffset = Date.now() - clockStart
    if (totalMs > endOffset) {
      await page.waitForTimeout(totalMs - endOffset)
    }

    const activeDurationMs = Date.now() - recordStartWall
    await page.close()
    rawVideoPath = await videoObj.path()
    await context.close()
    await browser.close()

    const recordedTotalMs = probeDurationMs(rawVideoPath)
    const trimStartSec = Math.max(0, (recordedTotalMs - activeDurationMs) / 1000)

    console.log(`[4/4] Assembling final 1080×1920 MP4 with burned-in captions...`)
    const finalMp4 = path.join(outDir, `${slug}.mp4`)
    const escapedAss = assPath.replace(/\\/g, '\\\\').replace(/:/g, '\\:').replace(/'/g, "\\'")

    execFileSync(
      FFMPEG,
      [
        '-y',
        '-ss', trimStartSec.toFixed(3),
        '-i', rawVideoPath,
        '-i', masterWav,
        '-vf', `scale=${WIDTH}:${HEIGHT}:flags=lanczos,ass='${escapedAss}'`,
        '-map', '0:v:0',
        '-map', '1:a:0',
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', '18',
        '-pix_fmt', 'yuv420p',
        '-r', '30',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-movflags', '+faststart',
        '-shortest',
        finalMp4,
      ],
      { stdio: 'pipe' }
    )

    // Extract 1 final composited frame (with captions!) to verify visual polish.
    execFileSync(
      FFMPEG,
      ['-y', '-ss', '14', '-i', finalMp4, '-frames:v', '1', path.join(outDir, `${slug}-composited-preview.png`)],
      { stdio: 'ignore' }
    )

    const finalDuration = (probeDurationMs(finalMp4) / 1000).toFixed(2)
    const sizeMb = (fs.statSync(finalMp4).size / (1024 * 1024)).toFixed(2)
    console.log(`\nDone!`)
    console.log(`  Video:    ${finalMp4} (${finalDuration}s, ${sizeMb} MB)`)
    console.log(`  Voice:    ${engineUsed} (${engineUsed === 'gemini' ? args.voice || script.geminiVoice : args.voice || script.edgeVoice})`)
  } finally {
    await server.stop()
    if (!args.keepTmp) {
      fs.rmSync(workDir, { recursive: true, force: true })
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
