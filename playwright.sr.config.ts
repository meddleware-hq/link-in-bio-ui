import { definePlaywrightConfig } from '@meddleware/frontend-config/playwright'

// The screen-reader spike (FU-0148): the same built app and fake service as playwright.config.ts, but the specs in e2e-sr/, which drive a
// real screen reader (NVDA on Windows, VoiceOver on macOS) through Guidepup. It is never part of `npm run test:e2e`: the workflow
// .github/workflows/screen-reader.yml runs it by hand, one browser project per reader (firefox for NVDA, webkit for VoiceOver), after
// installing @guidepup/playwright, which is deliberately not a dependency of the app. One worker, no retries: a screen reader is one
// machine-wide process, and a retry would hide the flake the spike exists to find.
export default definePlaywrightConfig({
  port: 4299,
  browsers: 'all',
  testDir: './e2e-sr',
  command: 'node e2e-sr/serve.mjs',
  // headless: false because a screen reader reads the windows of the desktop: the first run (2026-12-21) used the default headless browser, and
  // NVDA said "blank" while VoiceOver read its own preferences window. `use` replaces the shared defaults whole, so the base URL, the
  // viewport and the trace setting are repeated here.
  extra: {
    workers: 1,
    fullyParallel: false,
    retries: 0,
    timeout: 180_000,
    use: { baseURL: 'http://localhost:4299', viewport: { width: 1280, height: 900 }, trace: 'retain-on-failure', headless: false },
  },
})
