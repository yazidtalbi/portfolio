import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
const script = [...source.matchAll(/<script is:inline>([\s\S]*?)<\/script>/g)]
  .map(match => match[1]).find(text => text.includes('const runLoader'));

function setup({ mobile = false, error = null } = {}) {
  let now = 0, nextId = 0;
  const tasks = new Map(), listeners = new Map();
  const element = () => {
    const classes = new Set();
    return { classList: { add: (...xs) => xs.forEach(x => classes.add(x)), remove: (...xs) => xs.forEach(x => classes.delete(x)), contains: x => classes.has(x) }, style: { setProperty() {} }, setAttribute() {}, remove() { this.removed = true; } };
  };
  const body = element();
  body.classList.add('site-is-loading');
  const elements = Object.fromEntries(['site-loader', 'site-prelude', 'site-loader-value', 'site-loader-progress', 'site-loader-status'].map(id => [id, element()]));
  const dispatch = event => {
    for (const entry of [...(listeners.get(event.type) || [])]) {
      if (entry.once) listeners.get(event.type).delete(entry);
      entry.fn(event);
    }
  };
  const schedule = (fn, delay) => { const id = ++nextId; tasks.set(id, { at: now + delay, fn }); return id; };
  const window = {
    innerWidth: 1440, innerHeight: 900, mobileExperiencePending: mobile, avatarLoadError: error,
    matchMedia: query => ({ matches: query.includes('min-width') }),
    addEventListener(type, fn, options) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add({ fn, once: options?.once }); },
    removeEventListener(type, fn) { for (const entry of listeners.get(type) || []) if (entry.fn === fn) listeners.get(type).delete(entry); },
    dispatchEvent: dispatch,
    setTimeout: (fn, delay = 0) => schedule(fn, delay), clearTimeout: id => tasks.delete(id),
    requestAnimationFrame: fn => schedule(() => fn(now), 16), cancelAnimationFrame: id => tasks.delete(id),
  };
  const document = { body, documentElement: element(), readyState: 'complete', getElementById: id => elements[id], querySelector: () => window.avatarController ? {} : null };
  vm.runInNewContext(script, { window, document, performance: { now: () => now }, HTMLImageElement: class {}, CustomEvent: class { constructor(type) { this.type = type; } } });
  return { window, body, elements, dispatch,
    advance(ms) { const end = now + ms; while (true) { const task = [...tasks].sort((a, b) => a[1].at - b[1].at)[0]; if (!task || task[1].at > end) break; tasks.delete(task[0]); now = task[1].at; task[1].fn(); } now = end; },
  };
}

test('successful scene reveals page and completes once', () => {
  const env = setup(); let completed = 0;
  env.window.addEventListener('site-loader-complete', () => completed++);
  env.window.avatarController = {};
  env.dispatch({ type: 'avatar-controller-ready' }); env.advance(12000);
  assert.equal(env.body.classList.contains('site-is-loading'), false);
  assert.equal(env.body.classList.contains('avatar-scene-ready'), true);
  assert.equal(completed, 1);
  env.advance(100000); assert.equal(completed, 1);
});

test('stalled scene exits loading and supports late recovery', () => {
  const env = setup(); env.advance(22000);
  assert.equal(env.body.classList.contains('site-is-loading'), false);
  assert.equal(env.body.classList.contains('scene-load-fallback'), true);
  env.window.avatarController = {}; env.dispatch({ type: 'avatar-controller-ready' });
  assert.equal(env.body.classList.contains('scene-load-fallback'), false);
  assert.equal(env.body.classList.contains('avatar-scene-ready'), true);
});

test('mobile acknowledgement handles errors that occurred before acceptance', () => {
  const env = setup({ mobile: true, error: new Error('WebGL unavailable') });
  env.advance(30000); assert.equal(env.elements['site-loader'].removed, undefined);
  env.dispatch({ type: 'mobile-experience-accepted' }); env.advance(10000);
  assert.equal(env.body.classList.contains('site-is-loading'), false);
  assert.equal(env.body.classList.contains('scene-load-fallback'), true);
});

test('renderer failure unlocks scrolling and keeps the poster', () => {
  const env = setup(); env.body.classList.add('opening-scene-scroll-locked');
  env.dispatch({ type: 'avatar-load-error', detail: { error: new Error('Asset failed') } }); env.advance(10000);
  assert.equal(env.body.classList.contains('opening-scene-scroll-locked'), false);
  assert.equal(env.body.classList.contains('avatar-scene-ready'), false);
  assert.equal(env.elements['site-loader'].removed, true);
});
