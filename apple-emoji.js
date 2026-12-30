/* Render Unicode emoji with Apple-style artwork in the Mini App on every device. */
(() => {
  'use strict';
  const BASE = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@16.0.0/img/apple/64/';
  const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const emojiTest = /\p{Extended_Pictographic}/u;
  const regionalTest = /[\u{1F1E6}-\u{1F1FF}]{2}/u;
  const skipTags = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'NOSCRIPT', 'CODE', 'PRE']);

  function codepoints(s) {
    return Array.from(s, ch => ch.codePointAt(0).toString(16)).filter(x => x !== 'fe0e').join('-');
  }
  function isEmoji(s) { return emojiTest.test(s) || regionalTest.test(s); }
  function replaceTextNode(node) {
    const value = node.nodeValue;
    if (!value || !isEmoji(value)) return;
    const parts = segmenter ? Array.from(segmenter.segment(value), x => x.segment) : Array.from(value);
    const fragment = document.createDocumentFragment();
    let changed = false;
    for (const part of parts) {
      if (isEmoji(part)) {
        const img = document.createElement('img');
        img.className = 'apple-emoji';
        img.alt = part;
        img.draggable = false;
        img.decoding = 'async';
        img.loading = 'lazy';
        img.src = BASE + codepoints(part) + '.png';
        img.onerror = () => { img.replaceWith(document.createTextNode(img.alt)); };
        fragment.appendChild(img);
        changed = true;
      } else fragment.appendChild(document.createTextNode(part));
    }
    if (changed) node.replaceWith(fragment);
  }
  function scan(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) { replaceTextNode(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE && root !== document) return;
    if (root.nodeType === Node.ELEMENT_NODE && (skipTags.has(root.tagName) || root.classList.contains('apple-emoji'))) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || skipTags.has(p.tagName) || p.closest('.apple-emoji')) return NodeFilter.FILTER_REJECT;
        return isEmoji(n.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(replaceTextNode);
  }
  function start() {
    scan(document.body);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') scan(record.target);
        for (const added of record.addedNodes || []) scan(added);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
