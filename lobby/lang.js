/* Shared, offline language switch. Keep live controls, canvases and listeners in place. */
(() => {
  'use strict';
  const root = document.documentElement;
  const words = new Map(), rules = [];
  const originals = new WeakMap();
  const attrs = ['title', 'alt', 'aria-label', 'aria-valuetext', 'aria-description', 'placeholder', 'content'];
  const langParam = new URL(location.href).searchParams.get('lang');
  let en = langParam === 'en';
  const t = (zh, english) => en ? english : zh;
  root.lang = t('zh-CN', 'en');

  const normalize = value => value.trim().replace(/\s+/gu, ' ');
  function translate(value) {
    const key = normalize(value);
    let result = words.get(key);
    if (result === undefined) {
      for (const [pattern, replacement] of rules) {
        const candidate = key.replace(pattern, replacement);
        if (candidate !== key) { result = candidate; break; }
      }
    }
    if (result === undefined) return value;
    return value.slice(0, value.length - value.trimStart().length) +
      result + value.slice(value.trimEnd().length);
  }

  // A game may replace a label many times, e.g. as a slider moves. Only restore
  // a translation if that exact rendering is still on the same node.
  function localize(node, attr, explicit) {
    const value = attr ? node.getAttribute(attr) : node.data;
    const saved = originals.get(node);
    const previous = saved?.[attr];
    if (value === null) {
      if (previous) delete saved[attr];
      return;
    }
    const source = previous && previous.en === value ? previous.zh : value;
    const result = en ? (explicit ?? translate(source)) : source;
    if (source !== result) {
      const entries = saved || Object.create(null);
      entries[attr] = { zh: source, en: result };
      if (!saved) originals.set(node, entries);
    } else if (previous) delete saved[attr];
    if (result === value) return;
    if (attr) node.setAttribute(attr, result);
    else node.data = result;
  }

  // Carry the choice across file:// pages and new tabs even without web storage.
  // Leave fragments, downloads, external sites and the default Chinese URLs alone.
  function updateLink(link) {
    const href = link.getAttribute('href');
    if (!href || !/^[^:?#]*\.html(?:[?#]|$)/i.test(href) || href.startsWith('//')) return;
    const [,path,query,fragment] = href.match(/^([^?#]*)(?:\?([^#]*))?(#.*)?$/);
    const params = new URLSearchParams(query);
    if (en) params.set('lang', 'en');
    else params.delete('lang');
    const next = path + (params.size ? '?' + params : '') + (fragment || '');
    if (next !== href) link.setAttribute('href', next);
  }

  const skip = 'script,style,noscript,template,[data-zh-only],[data-en-only],.lang-toggle';
  function render(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const parent = node.parentElement;
      if (parent && !parent.closest(skip)) localize(node, '', parent.getAttribute('data-en'));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches('a[href]')) updateLink(node);
    if (node.matches('.lang-toggle')) {
      const label = t('EN', '中文');
      const tip = t('Switch to English', '切换到中文');
      if (node.textContent !== label) node.textContent = label;
      node.lang = t('en', 'zh-CN');
      if (node.title !== tip) node.title = tip;
      if (node.getAttribute('aria-label') !== tip) node.setAttribute('aria-label', tip);
      return;
    }
    if (node.matches('[data-zh-only],[data-en-only]')) {
      node.hidden = node.hasAttribute('data-zh-only') ? en : !en;
      node.querySelectorAll('a[href]').forEach(updateLink);
      return;
    }
    if (node.closest(skip)) return;
    for (const attr of attrs) {
      if (node.hasAttribute(attr)) localize(node, attr, node.getAttribute('data-en-' + attr));
    }
    for (const child of node.childNodes) render(child);
  }

  // Update just inserted lines or attributes. Art animation and slider values
  // never trigger a rescan of the document.
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (!record.target.isConnected) continue;
      if (record.type === 'childList') {
        record.addedNodes.forEach(node => { if (node.isConnected) render(node); });
      } else if (record.type === 'characterData') render(record.target);
      else if (record.attributeName === 'href') {
        if (record.target.matches('a')) updateLink(record.target);
      } else if (!record.target.closest(skip)) {
        const attr = record.attributeName;
        localize(record.target, attr, record.target.getAttribute('data-en-' + attr));
      }
    }
  });
  function refresh() {
    observer.disconnect();
    render(root);
    observer.observe(root, { subtree: true, childList: true, characterData: true,
      attributeFilter: [...attrs, 'href'] });
  }
  window.AstroLang = {
    get en() { return en; }, t,
    register(entries, patterns = []) {
      for (const [zh, english] of Object.entries(entries)) words.set(normalize(zh), english);
      rules.push(...patterns);
      if (document.body) refresh();
    }
  };
  document.addEventListener('click', event => {
    if (!event.target.closest('.lang-toggle')) return;
    event.preventDefault();
    en = !en;
    root.lang = t('zh-CN', 'en');
    const url = new URL(location.href);
    if (en) url.searchParams.set('lang', 'en');
    else url.searchParams.delete('lang');
    try { history.replaceState(history.state, '', url); }
    catch (error) {
      // Some browsers forbid rewriting file: URLs. In-page and link switching still work.
      if (error.name !== 'SecurityError') throw error;
    }
    refresh();
    window.dispatchEvent(new Event('astro-language'));
  });
  document.addEventListener('DOMContentLoaded', refresh);
})();
