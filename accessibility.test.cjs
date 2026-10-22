const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const script = read('script.js');
const css = read('styles.css');

// This harness checks state and focus logic; it does not replace browser or AT tests.
function harness(isMobile) {
  const events = () => {
    const listeners = new Map();
    return {
      addEventListener(type, callback) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(callback);
      },
      emit(type, event = {}) {
        for (const callback of listeners.get(type) || []) callback(event);
      }
    };
  };
  const document = events();
  function element(parent = null) {
    const classes = new Set();
    return Object.assign(events(), {
      parent, hidden: false, attributes: {},
      classList: {
        add: name => classes.add(name),
        contains: name => classes.has(name),
        toggle(name, force) {
          const value = force === undefined ? !classes.has(name) : force;
          if (value) classes.add(name); else classes.delete(name);
          return value;
        }
      },
      setAttribute(name, value) { this.attributes[name] = value; },
      getAttribute(name) { return this.attributes[name]; },
      contains(target) {
        for (let node = target; node; node = node.parent) if (node === this) return true;
        return false;
      },
      focus() {
        assert.equal(this.hidden, false, 'cannot move focus to a hidden control');
        document.activeElement = this;
        document.emit('focusin', { target: this });
      }
    });
  }
  const header = element();
  const toggle = element(header);
  const nav = element(header);
  const links = [element(nav), element(nav)];
  const outside = element();
  const year = element();
  header.getBoundingClientRect = () => ({ height: isMobile ? 72 : 86 });
  nav.querySelectorAll = () => links;
  nav.querySelector = selector => selector.includes('aria-current') ? links[1] : links[0];
  document.querySelector = selector => ({ '.header': header, '.menu-toggle': toggle })[selector];
  document.getElementById = id => ({ year, 'primary-nav': nav })[id];
  const properties = new Map();
  document.documentElement = { style: { setProperty: (key, value) => properties.set(key, value) } };
  document.activeElement = outside;
  const media = Object.assign(events(), { matches: isMobile });
  const window = Object.assign(events(), { matchMedia: () => media });
  vm.runInNewContext(script, { document, window, Date, Math });
  return { document, header, toggle, nav, links, outside, media, properties };
}

test('mobile disclosure starts closed and native button click reveals links', () => {
  const h = harness(true);
  assert.equal(h.header.classList.contains('nav-enhanced'), true);
  assert.equal(h.toggle.hidden, false);
  assert.equal(h.nav.hidden, true);
  assert.equal(h.toggle.getAttribute('aria-expanded'), 'false');
  h.toggle.emit('click');
  assert.equal(h.nav.hidden, false);
  assert.equal(h.toggle.getAttribute('aria-expanded'), 'true');
  h.links[0].focus();
  assert.equal(h.nav.hidden, false, 'focus within navigation keeps it open');
});

test('Escape closes disclosure and returns focus without trapping Tab', () => {
  const h = harness(true);
  h.toggle.emit('click');
  h.links[1].focus();
  let prevented = false;
  h.document.emit('keydown', { key: 'Escape', preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(h.nav.hidden, true);
  assert.equal(h.document.activeElement, h.toggle);
  assert.equal(h.toggle.getAttribute('aria-expanded'), 'false');
  h.document.emit('keydown', { key: 'Tab', preventDefault() { assert.fail('Tab must remain native'); } });
});

test('focus leaving header closes overlay and stays at its destination', () => {
  const h = harness(true);
  h.toggle.emit('click');
  h.links[0].focus();
  h.outside.focus();
  assert.equal(h.nav.hidden, true);
  assert.equal(h.document.activeElement, h.outside);
});

test('outside pointer click cannot leave focus inside a hidden disclosure', () => {
  const h = harness(true);
  h.toggle.emit('click');
  h.links[0].focus();
  h.document.emit('click', { target: h.outside });
  assert.equal(h.nav.hidden, true);
  assert.equal(h.document.activeElement, h.toggle);
});

test('desktop-to-mobile resize recovers focus from navigation before hiding it', () => {
  const h = harness(false);
  assert.equal(h.toggle.hidden, true);
  assert.equal(h.nav.hidden, false);
  h.links[1].focus();
  h.media.matches = true;
  h.media.emit('change');
  assert.equal(h.nav.hidden, true);
  assert.equal(h.document.activeElement, h.toggle);
});

test('mobile-to-desktop resize moves focus from hidden button to current page', () => {
  const h = harness(true);
  h.toggle.focus();
  h.media.matches = false;
  h.media.emit('change');
  assert.equal(h.toggle.hidden, true);
  assert.equal(h.nav.hidden, false);
  assert.equal(h.document.activeElement, h.links[1]);
  assert.equal(h.properties.get('--header-offset'), '92px');
});

function channels(hex) {
  return hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255);
}
function luminance(hex) {
  const linear = channels(hex).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return linear.reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
}
function contrast(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((a, b) => a - b);
  return (high + .05) / (low + .05);
}
function composite(foreground, background, alpha) {
  const fg = channels(foreground), bg = channels(background);
  return '#' + fg.map((value, index) => Math.round((value * alpha + bg[index] * (1 - alpha)) * 255).toString(16).padStart(2, '0')).join('');
}
const palette = Object.fromEntries([...css.matchAll(/(--[a-z-]+):(#[0-9a-f]{6})(?=;)/g)].map(match => [match[1], match[2]]));
const backgrounds = ['#0c1112','#111819','#0f1515','#14201c','#101818','#13201b','#18251f','#101a16','#192724','#15201b','#131f1b','#16231d','#1c2e23','#131c18','#1b2b21','#121b17','#111a18','#152019'];

test('text palette clears 4.5:1 on surfaces and a conservative accent-overlay bound', () => {
  const surfaces = backgrounds.flatMap(background => [background, composite(palette['--accent'], background, .12)]);
  for (const name of ['--text','--muted','--dim','--accent']) {
    for (const background of surfaces) assert.ok(contrast(palette[name], background) >= 4.5, name + ' against ' + background);
  }
  for (const background of [palette['--accent'], '#a3f2d6']) {
    assert.ok(contrast(palette['--on-accent'], background) >= 4.5, 'button text');
    assert.ok(contrast(palette['--bg'], background) >= 4.5, 'selection text');
  }
});

test('control boundaries and focus indicators clear 3:1 on dark surfaces', () => {
  assert.doesNotMatch(css, /a:focus-visible,button:focus-visible\{outline:2px/);
  assert.match(css, /:where\(a,button,\[tabindex\]\):focus-visible\{\s*outline:3px solid var\(--focus\)/);
  for (const background of backgrounds) {
    assert.ok(contrast(palette['--control'], background) >= 3);
    assert.ok(contrast(palette['--focus'], background) >= 3);
  }
});

test('all pages expose native controls, named navigation and a focusable skip target', () => {
  const names = fs.readdirSync(__dirname).filter(name => name.endsWith('.html'));
  assert.equal(names.length, 7);
  for (const name of names) {
    const html = read(name);
    assert.match(html, /class="skip-link" href="#main"/);
    assert.match(html, /<main id="main" tabindex="-1">/);
    assert.match(html, /<button class="menu-toggle" type="button" hidden/);
    assert.match(html, /aria-controls="primary-nav"/);
    assert.match(html, /<nav class="nav" id="primary-nav" aria-label="主要導覽">/);
    assert.doesNotMatch(html, /tabindex="[1-9]/);
    assert.doesNotMatch(html, /role="(?:menu|menuitem)"/);
    assert.match(html, /<noscript>/);
  }
});

test('content is visible without motion APIs and reduced motion removes all transitions', () => {
  harness(false); // No IntersectionObserver or animation APIs provided.
  assert.doesNotMatch(script, /new IntersectionObserver|setInterval|setTimeout|requestAnimationFrame/);
  assert.doesNotMatch(css, /opacity:0|scroll-behavior:smooth|@keyframes/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)/);
  assert.match(css, /animation:none!important;transition:none!important;scroll-behavior:auto!important/);
  assert.match(css, /\.header:not\(\.nav-enhanced\) \.nav\{display:flex/);
  assert.match(css, /\[hidden\]\{display:none!important\}/);
  assert.match(css, /@media\(forced-colors:active\)/);
});
