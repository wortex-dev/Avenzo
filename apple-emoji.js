/*
 * Avenzo Apple Emoji renderer
 * Uses the Apple artwork image set so emoji look consistent on iOS, Android
 * and desktop. Emoji text remains in the DOM as alt text for accessibility.
 */
(() => {
  'use strict';

  const BASE = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@16.0.0/img/apple/64/';
  const EMOJI_TEST = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u20E3]/u;
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

  function codeFile(glyph) {
    return Array.from(glyph, ch => ch.codePointAt(0).toString(16)).join('-').toLowerCase() + '.png';
  }

  function makeImage(glyph) {
    const img = document.createElement('img');
    img.className = 'apple-emoji';
    img.alt = glyph;
    img.draggable = false;
    img.decoding = 'async';
    img.loading = 'lazy';
    img.src = BASE + codeFile(glyph);
    img.onerror = () => {
      const fallback = document.createTextNode(glyph);
      img.replaceWith(fallback);
    };
    return img;
  }

  function splitGraphemes(text) {
    if (segmenter) return Array.from(segmenter.segment(text), part => part.segment);
    // Fallback for older embedded WebViews: preserve surrogate pairs and joiners.
    return Array.from(text);
  }

  function processTextNode(node) {
    if (!node || node.nodeType !== Node.TEXT_NODE || !node.nodeValue || !EMOJI_TEST.test(node.nodeValue)) return;
    const parts = splitGraphemes(node.nodeValue);
    if (!parts.some(part => EMOJI_TEST.test(part))) return;

    const fragment = document.createDocumentFragment();
    for (const part of parts) {
      fragment.appendChild(EMOJI_TEST.test(part) ? makeImage(part) : document.createTextNode(part));
    }
    node.parentNode?.replaceChild(fragment, node);
  }

  function processTree(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      processTextNode(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root !== document) return;
    const excluded = 'SCRIPT,STYLE,TEXTAREA,INPUT,SVG,CODE,PRE,.apple-emoji';
    if (root.nodeType === Node.ELEMENT_NODE && root.matches(excluded)) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest(excluded)) return NodeFilter.FILTER_REJECT;
        return EMOJI_TEST.test(node.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(processTextNode);
  }

  function start() {
    processTree(document.body);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'childList') {
          record.addedNodes.forEach(processTree);
        } else if (record.type === 'characterData') {
          processTextNode(record.target);
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
