#!/usr/bin/env node
// Builds browser/habibithinks.user.js from the template and a phrase pack.
//   node scripts/build.js [--pack phrases/habibi.json] [--check]
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { loadPack } = require('../claude-code/install.js');

const root = path.join(__dirname, '..');
const template = path.join(root, 'browser', 'habibithinks.template.js');
const out = path.join(root, 'browser', 'habibithinks.user.js');

function build(packFile) {
  const pack = loadPack(packFile);
  const src = fs.readFileSync(template, 'utf8');
  return src.replace('/*@@VERBS@@*/[]', JSON.stringify(pack.verbs, null, 4).replace(/\n/g, '\n  '));
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--pack');
  const pack = i >= 0 ? path.resolve(args[i + 1]) : path.join(root, 'phrases', 'habibi.json');
  const result = build(pack);
  if (args.includes('--check')) {
    const current = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
    if (current !== result) {
      console.error('browser/habibithinks.user.js is out of date: run `npm run build`');
      process.exit(1);
    }
    console.log('userscript is up to date');
  } else {
    fs.writeFileSync(out, result);
    console.log(`wrote ${path.relative(root, out)}`);
  }
}

module.exports = { build };
