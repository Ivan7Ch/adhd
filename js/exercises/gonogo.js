'use strict';
const SHAPES = {
  circle: '<circle cx="12" cy="12" r="8"/>',
  square: '<rect x="4.5" y="4.5" width="15" height="15" rx="1"/>',
  tri: '<path d="M12 4l9 16H3z"/>',
  diamond: '<path d="M12 2.5l9 9.5-9 9.5L3 12z"/>',
  drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
  x: '<path d="M5 5l14 14M19 5L5 19" stroke="#e2572f" stroke-width="4.5" stroke-linecap="round"/>',
};
T.gonogo = {
  name: 'Не натисни',
  dom: 'control',
  how: ['Натискай на екран щоразу, коли бачиш фігуру.', 'Коли з’являється хрестик, не натискай.'],
  async demo(d) {
    d.scene(lens());
    for (const s of ['circle', 'tri', 'x']) {
      d.q('.lens').innerHTML = `<svg viewBox="0 0 24 24" fill="#e2572f">${SHAPES[s]}</svg>`;
      if (s === 'x') {
        d.cap('Хрестик: не натискай', 'no');
        await d.away();
        await d.sleep(1500);
      } else {
        d.cap('Фігура: натискай');
        await d.sleep(350);
        await d.tap('.lens');
        await d.sleep(250);
      }
      d.q('.lens').innerHTML = '';
      await d.sleep(500);
    }
  },
  p: { n: 30 },
  async run(c) {
    const n = c.p.n,
      k = Math.round(n * 0.2),
      no = new Set();
    while (no.size < k) {
      const i = int(2, n - 1);
      if (!no.has(i - 1) && !no.has(i + 1)) no.add(i);
    }
    const tr = [];
    const f = c.html(lens()),
      L = $('.lens', f);
    await c.sleep(600);
    for (let i = 0; i < n; i++) {
      const x = no.has(i),
        s = x ? 'x' : pick(['circle', 'square', 'tri', 'diamond', 'drop']);
      L.innerHTML = `<svg viewBox="0 0 24 24" fill="#e2572f">${SHAPES[s]}</svg>`;
      const t = await c.paint();
      const end = t + 2500 + rnd(700);
      let r = await c.press(1900);
      L.innerHTML = '';
      if (!r) r = await c.press(end - now());
      if (x && r) c.fb(false, L, 'На хрестик не натискай');
      else if (r) c.fb(true, L);
      else if (!x) c.miss('Тут була фігура, треба було натиснути');
      const l = end - now();
      if (l > 0) await c.sleep(l);
      tr.push({ no: x, rt: r ? r.t - t : null });
      c.progress((i + 1) / n);
    }
    return { tr };
  },
  score({ tr }) {
    const no = tr.filter((t) => t.no),
      go = tr.filter((t) => !t.no),
      com = no.filter((t) => t.rt !== null).length,
      om = go.filter((t) => t.rt === null).length,
      rts = go.filter((t) => t.rt > 120).map((t) => t.rt),
      v = cv(rts),
      cr = com / no.length,
      or = om / go.length;
    let s = (0.5 * sc(cr, 0.7, 0.08) + 0.25 * sc(or, 0.15, 0) + (v ? 0.25 * sc(v, 0.42, 0.18) : 0)) * (1 - or);
    if (or > 0.4 || cr > 0.95) s = Math.min(s, 2);
    return {
      s,
      facts: [
        ['Зайві натискання на хрестик', `${com} з ${no.length}`],
        ['Пропущені фігури', `${om} з ${go.length}`],
        ['Типова реакція', ms(median(rts))],
        ['Розкид реакції', pct(v)],
      ],
      say:
        `На хрестик палець зірвався ${pl(com, 'раз', 'рази', 'разів')} з ${no.length}, пропущено ${pl(om, 'фігуру', 'фігури', 'фігур')} з ${go.length}.` +
        (cr > 0.35 && median(rts) < 380
          ? ' Темп був дуже швидкий, тож рука випереджала рішення.'
          : or > 0.08
            ? ' Пропуски звичайних фігур кажуть більше про неуважність, ніж про імпульсивність.'
            : ''),
      fig: trace(
        'Швидкість кожного натискання. Коралові точки: помилкове натискання на хрестик',
        tr.map((t, i) => ({
          v: t.rt,
          bad: t.no && t.rt !== null,
          tip: `Спроба ${i + 1}: ${t.rt === null ? (t.no ? 'правильно без натискання' : 'пропуск') : ms(t.rt) + (t.no ? ', помилка' : '')}`,
        })),
      ),
    };
  },
  low: 'Важко зупинити вже звичну дію. Це буває при імпульсивності, одній з груп ознак РДУГ.',
  good: 'Гальма спрацьовують вчасно: звичний рух вдається стримати.',
  else: 'Поспіх, азарт або бажання пройти швидше дають таку саму картину.',
  count: (r) => split(r.tr, (t) => t.no === (t.rt === null)),
};
