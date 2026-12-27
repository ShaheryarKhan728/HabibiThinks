// ==UserScript==
// @name         HabibiThinks
// @namespace    https://github.com/ShaheryarKhan728/HabibiThinks
// @version      0.1.0
// @description  Replace Claude's thinking words on claude.ai with custom phrases. Yallah, habibi is thinking...
// @match        https://claude.ai/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // Generated from phrases/*.json by scripts/build.js. Do not edit by hand.
  const VERBS = [
      "Yallah-ing",
      "Habibi is thinking",
      "Wallahi working",
      "Inshallah-ing",
      "Mashallah-ing",
      "Sipping karak",
      "Brewing qahwa",
      "Pouring chai",
      "Haggling",
      "Bargaining at the souq",
      "Riding the camel",
      "Crossing the dunes",
      "Counting dates",
      "Lighting the bukhoor",
      "Asking Khalto",
      "Calling Ammo",
      "Checking with Teta",
      "Shway shway",
      "Doing it bil-ahsan",
      "Khalas, almost",
      "Rolling the shisha",
      "Flipping the shawarma",
      "Stuffing the warak enab",
      "Folding the falafel",
      "Toasting the za'atar",
      "Pondering, ya habibi",
      "Thinking, ya albi",
      "Consulting the majlis",
      "Reading the coffee cup",
      "Dancing the dabke"
  ];

  // Status strings shown by claude.ai while the model works. Matched against a
  // whole text node (trimmed), so ordinary chat text is never touched.
  // Each rule: [pattern, replacer(match, pick) -> string].
  const RULES = [
    [/^(Thinking|Pondering|Reasoning|Working)(…|\.{3})?$/i, (m, pick) => `${pick()}…`],
    [/^Thought for (.+)$/i, (m) => `Habibi thought for ${m[1]}`],
    [/^Thought process$/i, () => 'What habibi was thinking'],
  ];

  const SKIP = '[contenteditable], textarea, input, pre, code';
  const seen = new WeakMap(); // text node -> the string we last wrote
  let last = -1;
  function pick() {
    if (VERBS.length === 1) return VERBS[0];
    let i;
    do i = Math.floor(Math.random() * VERBS.length); while (i === last);
    last = i;
    return VERBS[i];
  }

  function rewrite(node) {
    const raw = node.nodeValue;
    if (!raw || raw.length > 60) return;
    if (seen.get(node) === raw) return; // our own write; leave it alone
    const parent = node.parentElement;
    if (parent && parent.closest(SKIP)) return; // never touch what the user types or code
    const text = raw.trim();
    for (const [re, fn] of RULES) {
      const m = text.match(re);
      if (m) {
        const out = raw.replace(text, fn(m, pick));
        seen.set(node, out);
        node.nodeValue = out;
        return;
      }
    }
  }

  function walk(root) {
    if (root.nodeType === Node.TEXT_NODE) return rewrite(root);
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    if (root.closest(SKIP)) return;
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = it.nextNode(); n; n = it.nextNode()) rewrite(n);
  }

  if (VERBS.length === 0) return;
  walk(document.body);
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'characterData') rewrite(r.target);
      else r.addedNodes.forEach(walk);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
