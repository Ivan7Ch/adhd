'use strict';
const COL = {
  r: ['Червоний', '#e0262f'],
  b: ['Синій', '#1f62e6'],
  g: ['Зелений', '#14944a'],
  k: ['Чорний', '#1b1b1b'],
};
T.stroop = {
  name: 'Колір чи слово',
  dom: 'flex',
  how: [
    'Обери, яким кольором надруковане слово. Що саме написано, не важливо.',
    'Якщо погано розрізняєш кольори, не зважай на результат цієї вправи.',
  ],
  async demo(d) {
    d.scene(
      lens() +
        `<div class="two">${Object.keys(COL)
          .map((k) => `<button tabindex="-1" data-k="${k}">${COL[k][0]}</button>`)
          .join('')}</div>`,
    );
    for (const [word, ink, cap] of [
      ['b', 'r', 'Літери червоні'],
      ['g', 'b', 'Літери сині'],
    ]) {
      d.cap(cap);
      d.q('.lens').innerHTML =
        `<b style="font:600 15px var(--disp);color:${COL[ink][1]}">${COL[word][0].toUpperCase()}</b>`;
      await d.sleep(1100);
      await d.tap(`[data-k="${ink}"]`);
      d.cap(`Правильно: ${COL[ink][0].toLowerCase()}`, 'ok');
      await d.sleep(1000);
      d.q('.lens').innerHTML = '';
    }
  },
  p: { n: 20 },
  async run(c) {
    const ks = Object.keys(COL),
      n = c.p.n,
      list = shuffle([...Array(n)].map((_, i) => i % 2)),
      tr = [];
    const f = c.html(
        lens() + `<div class="two">${ks.map((k) => `<button data-v="${k}">${COL[k][0]}</button>`).join('')}</div>`,
      ),
      L = $('.lens', f);
    for (const [i, same] of list.entries()) {
      L.innerHTML = '';
      await c.sleep(420);
      const ink = pick(ks),
        w = same ? ink : pick(ks.filter((k) => k !== ink));
      L.innerHTML = `<div style="font:600 clamp(22px,7.4vw,34px) var(--disp);color:${COL[ink][1]}">${COL[w][0].toUpperCase()}</div>`;
      const t = await c.paint(),
        r = await c.press(3500, (e) => COL[e.v]);
      tr.push({ same: !!same, ok: r?.v === ink, rt: r ? r.t - t : null });
      c.progress((i + 1) / n);
      c.fb(r?.v === ink, L, `Колір літер: ${COL[ink][0].toLowerCase()}`);
    }
    return { tr };
  },
  score({ tr }) {
    const g = (s) => tr.filter((t) => t.same === s),
      rt = (s) =>
        median(
          g(s)
            .filter((t) => t.ok)
            .map((t) => t.rt),
        ),
      acc = (s) => g(s).filter((t) => t.ok).length / g(s).length,
      d = rt(false) - rt(true),
      a = acc(false),
      w = Math.min(a, acc(true));
    return {
      s: 0.6 * sc(w, 0.55, 0.98) + (w < 0.6 ? 0 : 0.4 * sc(d, 380, 60)),
      facts: [
        ['Точність, коли слово заважає', pct(a)],
        ['Точність, коли слово збігається', pct(acc(true))],
        ['Заважання сповільнило на', a ? Math.round(Math.max(0, d)) + ' мс' : '–'],
      ],
      say:
        `Коли слово суперечило кольору, точність була ${pct(a)}` +
        (d > 20 ? `, а відповідь забирала на ${ms(d)} більше.` : ', і це майже не сповільнило відповідь.'),
      fig: fig(
        'Типовий час відповіді',
        bars(
          [
            ['Слово збігається', rt(true)],
            ['Слово заважає', rt(false)],
          ],
          ms,
        ),
      ),
    };
  },
  low: 'Важко відсіяти зайве, що саме лізе в очі. Легке відволікання є однією з ознак РДУГ.',
  good: 'Зайву інформацію вдається відсувати на другий план.',
  else: 'На результат впливають швидкість читання, звичка до української та розрізнення кольорів.',
  count: (r) => split(r.tr, (t) => t.ok),
};
