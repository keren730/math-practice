// Loads the app into a jsdom window so tests can drive the real UI.
// Works with the single-file build (index.html with an inline script) and,
// once it exists, with the modular build (js/main.js).
import { JSDOM } from 'jsdom';
import fs from 'node:fs';

export const wait = ms => new Promise(r => setTimeout(r, ms));
const root = new URL('../../', import.meta.url);

export async function loadApp({ url = 'http://localhost/math-practice/' } = {}) {
  const modular = fs.existsSync(new URL('js/main.js', root));
  const html = modular
    ? '<!DOCTYPE html><html lang="he" dir="rtl"><body><div id="app"></div></body></html>'
    : fs.readFileSync(new URL('index.html', root), 'utf8');
  const dom = new JSDOM(html, {
    url,
    runScripts: modular ? 'outside-only' : 'dangerously',
    pretendToBeVisual: true,
    beforeParse(w) {
      w.Element.prototype.scrollIntoView = () => {};      // not implemented in jsdom
      w.confirm = () => true;
    },
  });
  const { window } = dom;
  if (modular) {
    // expose the browser globals the modules use, then boot the app
    for (const k of ['window', 'document', 'history', 'location', 'navigator', 'localStorage', 'confirm', 'Node', 'Event', 'KeyboardEvent', 'MouseEvent']) {
      Object.defineProperty(globalThis, k, { value: k === 'window' ? window : window[k], configurable: true, writable: true });
    }
    const { boot } = await import(new URL('js/main.js', root).href);
    boot();
  } else {
    await wait(60);
  }
  const document = window.document;
  const click = el => { if (!el) throw new Error('click: element not found'); el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); };
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  return { window, document, click, $, $$, wait };
}
