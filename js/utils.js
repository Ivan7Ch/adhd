'use strict';
/* ───────── утиліти ───────── */
let SPEED = 1; // лише для автоматичної перевірки
const $ = (s, r = document) => r.querySelector(s),
  app = $('#app');
const now = () => performance.now() * SPEED,
  rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const int = (a, b) => Math.floor(rnd(a, b + 1)),
  pick = (a) => a[int(0, a.length - 1)];
const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = int(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  sum = (a) => a.reduce((x, y) => x + y, 0),
  mean = (a) => (a.length ? sum(a) / a.length : 0);
const median = (a) => {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y),
    m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const sd = (a) => {
    const m = mean(a);
    return a.length > 1 ? Math.sqrt(sum(a.map((x) => (x - m) ** 2)) / (a.length - 1)) : 0;
  },
  cv = (a) => (a.length > 2 ? sd(a) / mean(a) : 0);
const sc = (v, bad, good) => clamp((v - bad) / (good - bad)) * 10; // 0..10 між «погано» й «добре»
const pct = (x) => Math.round(x * 100) + '%',
  ms = (x) => (x ? Math.round(x) + ' мс' : '–'),
  dec = (x, n = 1) => x.toFixed(n).replace('.', ',');
const pl = (n, a, b, c) =>
  n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c);
const dur = (m) => {
  const s = Math.round(m / 1000);
  return s < 60 ? s + ' с' : Math.floor(s / 60) + ' хв' + (s % 60 ? ' ' + (s % 60) + ' с' : '');
};
const P = {
  last: 'M8 5h9l-6 14',
  grid: 'M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16',
  gonogo: 'M6 6l12 12M18 6L6 18',
  pvt: 'M13 3L6 13h5l-1 8 8-11h-5z',
  stroop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  nback: 'M9 6L4 11l5 5M4 11h11a5 5 0 0 1 5 5v2',
  stop: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM9 12h6',
  switch: 'M4 8h15l-4-4M20 16H5l4 4',
  time: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3',
  mot: 'M9 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM13 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  survey: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3',
  back: 'M15 5l-7 7 7 7',
  go: 'M9 5l7 7-7 7',
  yes: 'M5 12.5l4.5 4.5L19 7.5',
  none: 'M7 12h10',
  L: 'M19 12H5M11 6l-6 6 6 6',
  R: 'M5 12h14M13 6l6 6-6 6',
};
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
function toast(t) {
  $('.toast')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="toast" role="status">${t}</div>`);
  setTimeout(() => $('.toast')?.remove(), 2400);
}
