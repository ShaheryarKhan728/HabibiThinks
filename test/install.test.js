'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { applyPack, removePack, loadPack, parseArgs } = require('../claude-code/install.js');

const script = path.join(__dirname, '..', 'claude-code', 'install.js');
const pack = path.join(__dirname, '..', 'phrases', 'habibi.json');

test('habibi pack is valid and has no duplicates', () => {
  const raw = JSON.parse(fs.readFileSync(pack, 'utf8'));
  assert.ok(raw.verbs.length >= 10);
  assert.strictEqual(new Set(raw.verbs).size, raw.verbs.length);
});

test('applyPack keeps other settings', () => {
  const out = applyPack({ model: 'opus', theme: 'dark' }, { verbs: ['Yallah-ing'] }, 'replace');
  assert.deepStrictEqual(out, { model: 'opus', theme: 'dark', spinnerVerbs: { mode: 'replace', verbs: ['Yallah-ing'] } });
});

test('removePack only removes spinnerVerbs', () => {
  assert.deepStrictEqual(removePack({ a: 1, spinnerVerbs: {} }), { a: 1 });
});

test('parseArgs rejects bad mode', () => {
  assert.throws(() => parseArgs(['--mode', 'shuffle']));
});

test('CLI install and uninstall round-trip with backup', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'habibi-'));
  const settings = path.join(dir, 'settings.json');
  fs.writeFileSync(settings, JSON.stringify({ permissions: { allow: ['Bash(ls)'] } }));

  execFileSync('node', [script, '--settings', settings, '--mode', 'append']);
  const installed = JSON.parse(fs.readFileSync(settings, 'utf8'));
  assert.strictEqual(installed.spinnerVerbs.mode, 'append');
  assert.deepStrictEqual(installed.spinnerVerbs.verbs, loadPack(pack).verbs);
  assert.deepStrictEqual(installed.permissions, { allow: ['Bash(ls)'] });
  assert.ok(fs.existsSync(`${settings}.habibi.bak`));

  execFileSync('node', [script, '--settings', settings, '--uninstall']);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(settings, 'utf8')), { permissions: { allow: ['Bash(ls)'] } });
});

test('CLI refuses to overwrite invalid JSON', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'habibi-'));
  const settings = path.join(dir, 'settings.json');
  fs.writeFileSync(settings, '{ not json');
  assert.throws(() => execFileSync('node', [script, '--settings', settings], { stdio: 'pipe' }));
  assert.strictEqual(fs.readFileSync(settings, 'utf8'), '{ not json');
});
