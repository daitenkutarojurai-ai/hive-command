'use strict';
// ------------------------------------------------------------ small tools shared by every part of the page
let data = null;
const $ = (s) => document.querySelector(s);
/** h('div', { class: 'x', onclick: f }, 'text', child): every text goes through here, never through innerHTML. */
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
  el.append(...kids.flat().filter((x) => x != null && x !== false));
  return el;
}
/** Drawings are constants of this file, never something that came from the outside. */
const art = (drawing) => { const t = document.createElement('template'); t.innerHTML = drawing; return t.content.firstElementChild; };
const BOT = '<span class="bot" aria-hidden="true"></span>';
const GEM = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="#1b7fc4" d="M6 18L3 9l4-7 3 6v10z"/><path fill="#5fd0ff" d="M10 18V8l3-5 4 7-3 8z"/><path fill="#d6f4ff" d="M7 2l3 6-1 3-3-3z"/></svg>';
const GAS = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="5" y="4" width="10" height="13" rx="2" fill="#4e9a22"/><rect x="7" y="6" width="3" height="9" rx="1.500" fill="#b9f56a"/><path fill="#6d7c85" d="M4 2h12v3H4zM4 16h12v3H4z"/></svg>';
const DEPOT = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="#6d7c85" d="M2 8l8-5 8 5v9H2z"/><path fill="#d9691c" d="M2 8l8-5 8 5-8 4z"/><path fill="#ffb648" d="M5 13h3v2H5zM12 13h3v2h-3z"/></svg>';
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const tone = (value, good, mid) => (value == null ? 'dim' : value <= good ? 'good' : value <= mid ? 'mid' : 'bad');
const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
let toastAt = 0;
function toast(text) { $('#toast').textContent = text; $('#toast').classList.add('on'); clearTimeout(toastAt); toastAt = setTimeout(() => $('#toast').classList.remove('on'), 2600); }

// Work mode: nothing moves and the animated scenes are hidden. Remembered on this device.
const calmMotion = matchMedia('(prefers-reduced-motion:reduce)'), workMode = { on: false };
try { workMode.on = localStorage.getItem('work') === '1'; } catch { /* private window */ }
document.documentElement.classList.toggle('work', workMode.on);
const quiet = () => workMode.on || calmMotion.matches;
function setWork(on) {
  workMode.on = on;
  try { localStorage.setItem('work', on ? '1' : '0'); } catch { /* private window */ }
  document.documentElement.classList.toggle('work', on);
  $('#work').setAttribute('aria-pressed', String(on));
  if (on) for (const b of document.querySelectorAll('.bot')) { b.style.backgroundPosition = '0% 0%'; b.classList.remove('talks'); }
  BASE.wake();
}
// The eye follows the pointer; left alone, it looks around by itself.
let pointerAt = 0;
const gaze = (eye, c, r) => { eye.style.setProperty('--gx', `${(c / 6) * 100}%`); eye.style.setProperty('--gy', `${(r / 4) * 100}%`); };
document.addEventListener('pointermove', (e) => {
  if (quiet()) return;
  pointerAt = Date.now();
  const eye = $('.eye'), b = eye.getBoundingClientRect(), to = (d, far, n) => Math.round(n + n * Math.max(-1, Math.min(1, d / far)));
  gaze(eye, to(e.clientX - b.x - b.width / 2, 320, 3), to(e.clientY - b.y - b.height / 2, 240, 2));
}, { passive: true });
setInterval(() => { if (!document.hidden && !quiet() && Date.now() - pointerAt > 4000 && Math.random() > 0.45) gaze($('.eye'), Math.floor(Math.random() * 7), 1 + Math.floor(Math.random() * 3)); }, 1300);
// The operator: 24 pictures a turn, the same movement quiet or talking.
let botFrame = 0;
setInterval(() => {
  if (document.hidden || quiet()) return;
  botFrame = (botFrame + 1) % 24;
  for (const b of document.querySelectorAll('.bot')) b.style.backgroundPosition = `${(botFrame % 6) * 20}% ${Math.floor(botFrame / 6) * 33.3333}%`;
}, 110);
