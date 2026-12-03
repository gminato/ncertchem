-- Optional privacy-safe creator or Teacher referral code on Subscriptions.
--
-- Recorded only when a Learner explicitly enters a code at checkout (never via cookies,
-- browser storage, or cross-site tracking). Normalized to 2–32 uppercase ASCII letters,
-- digits, hyphens, or underscores starting with an alphanumeric character, matching
-- `src/lib/payments/referral.ts`.

alter table public.subscriptions
  add column if not exists referral_code text;

alter table public.subscriptions
  drop constraint if exists subscriptions_referral_code_format;

alter table public.subscriptions
  add constraint subscriptions_referral_code_format
    check (referral_code is null or referral_code ~ '^[A-Z0-9][A-Z0-9_-]{1,31}$');

comment on column public.subscriptions.referral_code is
  'Optional creator or Teacher code entered by the Learner at checkout for payout attribution. Never stored in cookies or cross-site tracking.';

create index if not exists subscriptions_referral_code_idx
  on public.subscriptions (referral_code)
  where referral_code is not null;
