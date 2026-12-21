// The flows of FU-0148, written once for both screen readers. Each flow walks the page with the reader's own "next item" command and
// keeps what was spoken, so a person can read the transcript. The spike asserts only what a screen reader must always say (the page
// heading, a field's name, the save result); it never asserts a whole transcript, because the wording belongs to the reader and its
// version. The transcripts are attached to the test (and uploaded by the workflow) for the maintainer to read.
import { mkdirSync, writeFileSync } from 'node:fs'
import type { Page, TestInfo } from '@playwright/test'
import { expect } from '@playwright/test'
import { signedIn, tab } from '../e2e/open.js'

/** The part of Guidepup's NVDA and VoiceOver objects the flows use; both have these. */
export interface Reader {
  next(): Promise<void>
  press(key: string): Promise<void>
  act(): Promise<void>
  lastSpokenPhrase(): Promise<string>
  navigateToWebContent(): Promise<void>
  spokenPhraseLog(): Promise<string[]>
}

/** Move to the next item `steps` times, so the transcript covers the region. */
async function walk(reader: Reader, steps: number) {
  for (let i = 0; i < steps; i += 1) await reader.next()
}

/** Move on until `wanted` has been spoken, at most `limit` times: the number of items before a heading differs between readers. */
async function walkUntil(reader: Reader, wanted: RegExp, limit: number) {
  for (let i = 0; i < limit; i += 1) {
    if (wanted.test((await reader.spokenPhraseLog()).join('\n'))) return
    await reader.next()
  }
}

/** Attach the transcript to the test so the workflow uploads it. */
async function record(info: TestInfo, name: string, reader: Reader) {
  const spoken = (await reader.spokenPhraseLog()).join('\n')
  await info.attach(name, { body: spoken, contentType: 'text/plain' })
  // Also a plain file: a passing run keeps its attachments only inside the HTML report, and the maintainer reads these.
  mkdirSync('transcripts', { recursive: true })
  writeFileSync(`transcripts/${info.project.name}-${name}.txt`, `${spoken}\n`)
}

/** The editor: the page heading, a field's name, adding a link, and a refused save with its summary. */
export async function editorFlow(page: Page, reader: Reader, info: TestInfo) {
  // Signed in as the fake service's user, then on through the page until its heading is spoken, so the heading and the first fields are in the transcript.
  await signedIn(page)
  // Hand the reader's cursor to the page, not the browser's own toolbar or the window title.
  await reader.navigateToWebContent()
  await walkUntil(reader, /Your page/, 60)
  // Kept before it is asserted: when the heading is never heard, the transcript is the finding.
  await record(info, 'editor-intro', reader)
  expect((await reader.spokenPhraseLog()).join('\n')).toMatch(/Your page/)
  // An empty name and a link that is not https make the service refuse the save, which is the announcement under test.
  await page.getByLabel('Name', { exact: true }).fill('')
  await page.locator('#f-item-code-url').fill('http://code.example.org/ada')
  await page.getByRole('button', { name: 'Save', exact: true }).focus()
  // The reader activates the focused Save button (Enter), as a screen-reader user would; focus must land on the summary.
  await reader.act()
  await expect(page.getByRole('region', { name: 'The page was not saved' })).toBeFocused()
  await walk(reader, 4)
  await record(info, 'editor-refused-save', reader)
}

/** Reordering by keyboard: what is announced when a link moves. */
export async function reorderFlow(page: Page, reader: Reader, info: TestInfo) {
  await signedIn(page)
  // Hand the reader's cursor to the page, not the browser's own toolbar or the window title.
  await reader.navigateToWebContent()
  // Focus the move-down button of the first link and activate it through the reader.
  await page.getByRole('button', { name: 'Move down (My website)' }).focus()
  await reader.act()
  await walk(reader, 3)
  await record(info, 'editor-reorder', reader)
  await expect(page.getByText('Moved “My website” down: now 2 of 3.')).toBeAttached()
}

/** The crypto checkout: price, fee, then the wallet button. */
export async function checkoutFlow(page: Page, reader: Reader, info: TestInfo) {
  await signedIn(page)
  // Hand the reader's cursor to the page, not the browser's own toolbar or the window title.
  await reader.navigateToWebContent()
  await tab(page, 'Billing').click()
  // Pay in SUI: the fake service offers one method, and the quote it gets is fixed, so the transcript is the same on every run.
  await page.getByRole('radio', { name: /^SUI/ }).check()
  await page.getByRole('button', { name: 'Continue to payment' }).click()
  await page.getByRole('button', { name: 'Get the exact price' }).focus()
  await reader.act()
  await walk(reader, 8)
  await record(info, 'checkout-price-and-fee', reader)
  await expect(page.getByText('Platform fee (included)')).toBeVisible()
}
