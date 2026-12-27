'use strict';

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { build } = require('../scripts/build.js');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  chromium = null;
}

test('userscript swaps thinking labels and leaves chat text alone', { skip: !chromium && 'playwright not available' }, async () => {
  const src = build(path.join(__dirname, '..', 'phrases', 'habibi.json'));
  const verbs = require('../phrases/habibi.json').verbs;
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(`
      <div id="status">Thinking…</div>
      <div id="done">Thought for 12s</div>
      <p id="chat">I was Thinking about lunch.</p>
      <div contenteditable="true" id="input">Thinking</div>
      <div id="later"></div>`);
    await page.addScriptTag({ content: src });

    const status = await page.textContent('#status');
    assert.ok(verbs.some((v) => status === `${v}…`), `unexpected: ${status}`);
    assert.strictEqual(await page.textContent('#done'), 'Habibi thought for 12s');
    assert.strictEqual(await page.textContent('#chat'), 'I was Thinking about lunch.');
    assert.strictEqual(await page.textContent('#input'), 'Thinking');

    // Text that streams in after load is also rewritten.
    await page.evaluate(() => { document.getElementById('later').textContent = 'Thinking...'; });
    await page.waitForFunction(() => document.getElementById('later').textContent !== 'Thinking...');
    const later = await page.textContent('#later');
    assert.ok(verbs.some((v) => later === `${v}…`), `unexpected: ${later}`);
  } finally {
    await browser.close();
  }
});
