#!/usr/bin/env node
// Installs a HabibiThinks phrase pack into Claude Code's settings.json
// using the built-in `spinnerVerbs` setting.
//
//   node claude-code/install.js                 # replace default verbs with habibi pack
//   node claude-code/install.js --mode append   # keep Claude's verbs, add ours
//   node claude-code/install.js --pack path.json
//   node claude-code/install.js --settings ./.claude/settings.json  # project-level
//   node claude-code/install.js --uninstall
//   node claude-code/install.js --dry-run

'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DEFAULT_PACK = path.join(__dirname, '..', 'phrases', 'habibi.json');
const DEFAULT_SETTINGS = path.join(os.homedir(), '.claude', 'settings.json');

function parseArgs(argv) {
  const opts = { mode: 'replace', pack: DEFAULT_PACK, settings: DEFAULT_SETTINGS, uninstall: false, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === '--mode') opts.mode = next();
    else if (a === '--pack') opts.pack = path.resolve(next());
    else if (a === '--settings') opts.settings = path.resolve(next());
    else if (a === '--uninstall') opts.uninstall = true;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '-h' || a === '--help') opts.help = true;
    else throw new Error(`Unknown option: ${a}`);
  }
  if (!['replace', 'append'].includes(opts.mode)) throw new Error(`--mode must be "replace" or "append"`);
  return opts;
}

function loadPack(file) {
  const pack = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(pack.verbs) || pack.verbs.length === 0) throw new Error(`${file}: "verbs" must be a non-empty array`);
  const verbs = [...new Set(pack.verbs.map((v) => String(v).trim()).filter(Boolean))];
  return { ...pack, verbs };
}

function readSettings(file) {
  if (!fs.existsSync(file)) return {};
  const text = fs.readFileSync(file, 'utf8');
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON; fix it before installing (${e.message})`);
  }
}

// Pure function: returns the new settings object.
function applyPack(settings, pack, mode) {
  return { ...settings, spinnerVerbs: { mode, verbs: pack.verbs } };
}

function removePack(settings) {
  const { spinnerVerbs, ...rest } = settings;
  return rest;
}

function writeSettings(file, settings) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (fs.existsSync(file)) fs.copyFileSync(file, `${file}.habibi.bak`);
  fs.writeFileSync(file, JSON.stringify(settings, null, 2) + '\n');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 11).join('\n').replace(/^\/\/ ?/gm, ''));
    return;
  }
  const current = readSettings(opts.settings);
  let next;
  if (opts.uninstall) {
    next = removePack(current);
  } else {
    next = applyPack(current, loadPack(opts.pack), opts.mode);
  }
  if (opts.dryRun) {
    console.log(JSON.stringify(next, null, 2));
    return;
  }
  writeSettings(opts.settings, next);
  if (opts.uninstall) console.log(`Removed spinnerVerbs from ${opts.settings}. Ma'a salama!`);
  else console.log(`Installed ${next.spinnerVerbs.verbs.length} phrases (${opts.mode}) into ${opts.settings}. Restart Claude Code. Yallah!`);
}

module.exports = { parseArgs, loadPack, applyPack, removePack };

if (require.main === module) {
  try {
    main();
  } catch (e) {
    console.error(`habibithinks: ${e.message}`);
    process.exit(1);
  }
}
