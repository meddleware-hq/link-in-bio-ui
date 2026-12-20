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
  command: 'npm run build:e2e && CHAIN_PAYMENTS_ORIGIN=https://pay.example.org npx vite preview --outDir dist-e2e --port 4299 --strictPort',
  extra: { workers: 1, fullyParallel: false, retries: 0, timeout: 180_000 },
})
