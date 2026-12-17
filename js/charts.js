'use strict';
/* ───────── діаграми ───────── */
const fig = (cap, h) => `<figure><figcaption>${cap}</figcaption>${h}</figure>`;
const hb = (l, w, v, c = '') =>
  `<div class="hb"><span style="background:none">${l}</span><span><i style="--w:${clamp(w, 0, 100)}${c ? ';--c:' + c : ''}"></i></span><b>${v}</b></div>`;
const bars = (rows, f) => {
  const m = Math.max(...rows.map((r) => r[1]), 1);
  return rows.map((r, i) => hb(r[0], (r[1] / m) * 100, r[1] ? f(r[1]) : '–', i ? '#ef7d4f' : 'var(--cool)')).join('');
};
const dots = (a) =>
  `<div class="dots">${a.map((x) => `<i class="${x ? 'on' : 'bad'}" aria-label="${x ? 'так' : 'ні'}">${x ? '✓' : '✕'}</i>`).join('')}</div>`;
let traces = [];
function trace(cap, pts, f = ms, line) {
  const v = pts.filter((p) => p.v !== null),
    top = Math.max(line ? line * 1.25 : 0, ...v.map((p) => p.v), 1),
    W = 340,
    H = 120,
    y = (x) => H - 8 - (x / top) * (H - 24),
    X = (i) => 34 + (pts.length < 2 ? 0 : i / (pts.length - 1)) * (W - 42);
  const md = median(v.map((p) => p.v)),
    id = traces.push(pts.map((p, i) => ({ x: X(i) / W, tip: p.tip }))) - 1;
  const rule = (q, t, d) =>
    `<line x1="34" x2="${W}" y1="${y(q)}" y2="${y(q)}" stroke="#dfb9ad" ${d ? 'stroke-dasharray="3 4"' : ''}/><text x="0" y="${y(q) + 4}" fill="#7a5562">${t}</text>`;
  const far = line && Math.abs(y(line) - y(md)) > 13;
  return fig(
    cap,
    `<svg viewBox="0 0 ${W} ${H}" data-trace="${id}" role="img" aria-label="${cap}">${rule(0, '0')}${rule(md, String(f(md)).replace(' мс', ''))}${line && far ? rule(line, line, 1) : ''}${pts.map((p, i) => (p.v === null ? '' : `<circle cx="${X(i)}" cy="${y(p.v)}" r="${(pts.length > 90 ? 2.5 : 3.6) + (p.bad ? 1.3 : 0)}" fill="${p.bad ? '#d8394a' : '#1f86ad'}" stroke="#fff6f2"/>`)).join('')}<line class="cur" y1="0" y2="${H}" stroke="#35131f" visibility="hidden"/></svg><output class="mute">Суцільна лінія посередині: типове значення. Проведи по графіку, щоб побачити кожну спробу.</output>`,
  );
}
app.addEventListener('pointermove', traceTip);
app.addEventListener('pointerdown', traceTip);
function traceTip(e) {
  const s = e.target.closest?.('[data-trace]');
  if (!s) return;
  const b = s.getBoundingClientRect(),
    q = (e.clientX - b.left) / b.width,
    a = traces[+s.dataset.trace].reduce((m, p) => (Math.abs(p.x - q) < Math.abs(m.x - q) ? p : m)),
    l = $('.cur', s);
  l.setAttribute('x1', a.x * 340);
  l.setAttribute('x2', a.x * 340);
  l.setAttribute('visibility', 'visible');
  s.parentNode.querySelector('output').textContent = a.tip;
}
