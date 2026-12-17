'use strict';
const arrow = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="#35131f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${P[d]}"/></svg>`;
T.stop = {
  name: 'Стоп',
  dom: 'control',
  how: [
    'Натискай той бік, куди вказує стрілка, якнайшвидше.',
    'Якщо коло стало червоним, не натискай. Приблизно половина таких спроб зривається, це нормально.',
  ],
  async demo(d) {
    d.scene(
      lens() +
        `<div class="two"><button tabindex="-1" data-k="L">${ic('L')}</button><button tabindex="-1" data-k="R">${ic('R')}</button></div>`,
    );
    for (const [dir, red] of [
      ['R', 0],
      ['L', 0],
      ['R', 1],
    ]) {
      const L = d.q('.lens');
      L.className = 'lens';
      L.innerHTML = arrow(dir);
      if (red) {
        d.cap('Стрілка праворуч…');
        await d.sleep(500);
        L.className = 'lens stop';
        d.cap('Коло червоне: не натискай', 'no');
        await d.away();
        await d.sleep(1700);
      } else {
        d.cap(dir === 'R' ? 'Стрілка праворуч' : 'Стрілка ліворуч');
        await d.sleep(350);
        await d.tap(`[data-k="${dir}"]`);
        await d.sleep(350);
      }
      L.className = 'lens';
      L.innerHTML = '';
      await d.sleep(350);
    }
  },
  p: { n: 28 },
  async run(c) {
    const n = c.p.n,
      k = Math.round(n * 0.25),
      st = new Set();
    while (st.size < k) {
      const i = int(1, n - 1);
      if (!st.has(i - 1) || !st.has(i - 2)) st.add(i);
    }
    let ssd = 250;
    const tr = [];
    const f = c.html(
        lens() +
          `<div class="two"><button data-v="L" aria-label="Ліворуч">${ic('L')}</button><button data-v="R" aria-label="Праворуч">${ic('R')}</button></div>`,
      ),
      L = $('.lens', f);
    for (let i = 0; i < n; i++) {
      L.className = 'lens';
      L.innerHTML = '';
      await c.sleep(rnd(500, 950));
      const d = pick('LR'),
        s = st.has(i);
      let done = false;
      L.innerHTML = arrow(d);
      const t = await c.paint();
      const un =
        s &&
        c.after(ssd, () => {
          if (!done) L.className = 'lens stop';
        });
      const r = await c.press(1150, (e) => e.v === 'L' || e.v === 'R');
      done = true;
      if (un) un();
      tr.push({ s, ssd: s ? ssd : null, r: !!r, ok: r?.v === d, rt: r ? r.t - t : null });
      if (s) ssd = clamp(ssd + (r ? -50 : 50), 50, 700);
      c.progress((i + 1) / n);
      if (r || s) c.fb(s ? !r : r.v === d, L, s ? 'На червоне не натискай' : 'Стрілка була в інший бік');
      else c.miss('Натискай швидше');
    }
    return { tr };
  },
  score({ tr }) {
    const go = tr.filter((t) => !t.s),
      st = tr.filter((t) => t.s),
      rt = go
        .filter((t) => t.r)
        .map((t) => t.rt)
        .sort((a, b) => a - b),
      pr = st.filter((t) => t.r).length / st.length,
      acc = go.filter((t) => t.ok).length / go.length;
    const all = [...rt, ...Array(go.length - rt.length).fill(1150)],
      q = all[Math.min(all.length - 1, Math.max(0, Math.ceil(pr * all.length) - 1))] || 1150,
      ss = Math.max(80, q - mean(st.map((t) => t.ssd))),
      bad = pr > 0.8 || pr < 0.2 || acc < 0.6;
    return {
      s: acc < 0.6 ? Math.min(3, acc * 5) : 0.7 * (pr > 0.8 ? 1 : sc(ss, 420, 210)) + 0.3 * sc(acc, 0.75, 1),
      soft: bad,
      facts: [
        ['Час гальмування', bad ? ms(ss) + ', ненадійно' : ms(ss)],
        ['Вдалося спинитися', `${st.filter((t) => !t.r).length} з ${st.length}`],
        ['Точність звичайних стрілок', pct(acc)],
        ['Типова реакція', ms(median(rt))],
      ],
      say:
        `Щоб скасувати вже розпочату дію, потрібно близько ${ms(ss)}. Точність на звичайних стрілках ${pct(acc)}.` +
        (bad
          ? ' Оцінка часу ненадійна: сигнал «стоп» ловився занадто часто, занадто рідко або стрілки пропускалися.'
          : ' Приблизно половина зривів тут нормальна, так налаштований тест.'),
      fig: fig('Кожен сигнал «стоп»: вдалося спинитися чи ні', dots(st.map((t) => !t.r))),
    };
  },
  low: 'На скасування дії потрібно більше часу. У дослідженнях час гальмування при РДУГ у середньому довший.',
  good: 'Гальмування швидке: дію вдається скасувати майже на льоту.',
  else: 'Одна коротка спроба дає приблизну цифру. Втома й алкоголь сповільнюють гальмування.',
  count: (r) =>
    split(
      r.tr.filter((t) => !t.s),
      (t) => t.ok,
    ),
};
