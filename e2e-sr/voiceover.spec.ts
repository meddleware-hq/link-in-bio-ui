// FU-0148 spike: the flows with VoiceOver on macOS, in Safari (WebKit). Run by .github/workflows/screen-reader.yml only; whether a hosted
// macOS runner lets VoiceOver start at all is what the spike finds out, and the answer is recorded in FU-0148.
import { voiceOverTest as test } from '@guidepup/playwright'
import { checkoutFlow, editorFlow, reorderFlow } from './flows.js'

test('VoiceOver: the editor and a refused save', async ({ page, voiceOver }, info) => editorFlow(page, voiceOver, info))
test('VoiceOver: reordering a link by keyboard', async ({ page, voiceOver }, info) => reorderFlow(page, voiceOver, info))
test('VoiceOver: the crypto checkout', async ({ page, voiceOver }, info) => checkoutFlow(page, voiceOver, info))
