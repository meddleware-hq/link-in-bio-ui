// Builds the e2e bundle and serves it for the screen-reader specs, the same two steps as the `command` of playwright.config.ts, written
// in Node so that it also runs on the Windows runner: `npm run build:e2e` and the inline `NAME=value command` form need a Unix shell,
// and Playwright starts its web server through the default shell, which on Windows is cmd. The first screen-reader run (2026-12-21)
// failed there with "'VITE_E2E' is not recognized as an internal or external command".
import { spawn, spawnSync } from 'node:child_process'

// Playwright waits on this port, so the preview must use the same one as playwright.sr.config.ts.
const port = '4299'

// shell: true so that npx resolves to npx.cmd on Windows; every argument here is a fixed string, never user input.
const build = spawnSync('npx', ['vite', 'build', '--mode', 'e2e', '--outDir', 'dist-e2e'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, VITE_E2E: '1' },
})
if (build.status !== 0) process.exit(build.status ?? 1)

// The preview stays in the foreground: Playwright stops it when the run ends.
const preview = spawn('npx', ['vite', 'preview', '--outDir', 'dist-e2e', '--port', port, '--strictPort'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, CHAIN_PAYMENTS_ORIGIN: 'https://pay.example.org' },
})
preview.on('exit', (code) => process.exit(code ?? 0))
