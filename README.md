# HabibiThinks
Replace Claude's default thinking words with custom phrases across all platforms. Yallah, habibi is thinking...

```
✻ Sipping karak… (esc to interrupt)
```

## Platforms

| Platform | How | Status |
| --- | --- | --- |
| Claude Code (CLI, IDE, desktop) | Built-in `spinnerVerbs` setting in `settings.json` | ✅ |
| claude.ai in a browser | Userscript (Tampermonkey / Violentmonkey) | 🧪 experimental |
| Claude desktop and mobile apps | — | not yet |

## Claude Code

Requires Node 18 or later.

```bash
git clone https://github.com/ShaheryarKhan728/HabibiThinks && cd HabibiThinks
node claude-code/install.js              # use only habibi phrases
node claude-code/install.js --mode append  # keep Claude's words and add ours
```

Restart Claude Code to see the change. The installer:

- writes to `~/.claude/settings.json` (pass `--settings .claude/settings.json` for one project only),
- keeps all your other settings and saves a backup as `settings.json.habibi.bak`,
- stops without changing anything if your settings file isn't valid JSON.

Other options: `--pack my-pack.json`, `--dry-run` (prints the result and writes nothing), `--uninstall`.

If you'd rather edit the file yourself, add this:

```json
{
  "spinnerVerbs": {
    "mode": "replace",
    "verbs": ["Yallah-ing", "Sipping karak", "Haggling"]
  }
}
```

## claude.ai (browser)

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Open [`browser/habibithinks.user.js`](browser/habibithinks.user.js) and click **Raw**. Your userscript manager offers to install it.

The script changes only whole status labels like `Thinking…` and `Thought for 12s`. It leaves your messages, the input box and code blocks alone. claude.ai changes its interface often, so if a label stops changing, please open an issue with the exact text you see.

## Your own phrases

Copy `phrases/habibi.json`, edit `verbs`, then:

```bash
node claude-code/install.js --pack phrases/my-pack.json
node scripts/build.js --pack phrases/my-pack.json   # rebuilds the userscript
```

## Development

```bash
npm run build   # regenerate browser/habibithinks.user.js from the template and phrases
npm test        # unit tests + a headless-browser test of the userscript (uses Playwright if installed)
```
