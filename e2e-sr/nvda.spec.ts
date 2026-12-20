// FU-0148 spike: the flows with NVDA on Windows, in Firefox (the pairing NVDA users most often have). Run by
// .github/workflows/screen-reader.yml only; locally it cannot run (NVDA is Windows software).
import { nvdaTest as test } from '@guidepup/playwright'
import { checkoutFlow, editorFlow, reorderFlow } from './flows.js'

test('NVDA: the editor and a refused save', async ({ page, nvda }, info) => editorFlow(page, nvda, info))
test('NVDA: reordering a link by keyboard', async ({ page, nvda }, info) => reorderFlow(page, nvda, info))
test('NVDA: the crypto checkout', async ({ page, nvda }, info) => checkoutFlow(page, nvda, info))
