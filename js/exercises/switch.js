'use strict';
const RULES = [
  { ask: 'Парне чи непарне?', opts: ['Непарне', 'Парне'] },
  { ask: 'Більше чи менше 5?', opts: ['Менше 5', 'Більше 5'] },
];
T.switch = {
  name: 'Зміна правила',
  dom: 'flex',
  how: [
    'Відповідай за правилом, написаним над числом.',
    'Правило змінюється без попередження, тому перевіряй його щоразу.',
  ],
  async demo(d) {
    d.scene(
      '<b class="rule"></b>' +
        lens() +
        '<div class="two"><button tabindex="-1" data-k="0"></button><button tabindex="-1" data-k="1"></button></div>',
    );
    for (const [rule, n, right, why] of [
      [0, 4, 1, '4 парне'],
      [1, 3, 0, 'Правило змінилося! 3 менше 5'],
    ]) {
      d.q('.rule').textContent = RULES[rule].ask;
      d.q('.lens').innerHTML = `<div class="big">${n}</div>`;
      d.all('.two button').forEach((b, i) => (b.textContent = RULES[rule].opts[i]));
      fx.pop(d.q('.rule'));
      d.cap(why);
      await d.sleep(1500);
      await d.tap(`[data-k="${right}"]`);
      d.cap('Правильно', 'ok');
      await d.sleep(800);
    }
  },
  p: { n: 24 },
  async run(c) {
    const n = c.p.n,
      tr = [];
    let rule = int(0, 1),
      left = int(2, 4),
      num = 0;
    const f = c.html(
        `<p class="ask rule"></p>${lens()}<div class="two">${RULES[rule].opts.map((t, j) => `<button data-v="${j}">${t}</button>`).join('')}</div>`,
      ),
      ask = $('.ask', f),
      L = $('.lens', f),
      btn = f.querySelectorAll('.two button');
    for (let i = 0; i < n; i++) {
      const sw = left-- === 0;
      if (sw) {
        rule ^= 1;
        left = int(1, 3);
      }
      let x;
      do x = pick([1, 2, 3, 4, 6, 7, 8, 9]);
      while (x === num);
      num = x;
      ask.textContent = '';
      L.innerHTML = '';
      await c.sleep(320);
      ask.textContent = RULES[rule].ask;
      btn.forEach((b, j) => (b.textContent = RULES[rule].opts[j]));
      L.innerHTML = `<div class="big">${x}</div>`;
      const ans = rule ? +(x > 5) : +(x % 2 === 0),
        t = await c.paint(),
        r = await c.press(4000, (e) => e.v === '0' || e.v === '1' || e.v === 'L' || e.v === 'R'),
        v = r && ({ L: 0, R: 1 }[r.v] ?? +r.v);
      tr.push({ sw, ok: r ? v === ans : false, rt: r ? r.t - t : null });
      c.progress((i + 1) / n);
      c.fb(r && v === ans, L, 'Звір правило зверху');
      if (!(r && v === ans)) await c.sleep(350);
    }
    return { tr };
  },
  score({ tr }) {
    const g = (s) => tr.filter((t, i) => i && t.sw === s),
      rt = (s) =>
        median(
          g(s)
            .filter((t) => t.ok)
            .map((t) => t.rt),
        ),
      a = (s) => g(s).filter((t) => t.ok).length / (g(s).length || 1),
      acc = tr.filter((t) => t.ok).length / tr.length,
      d = rt(true) - rt(false);
    return {
      s: 0.6 * sc(acc, 0.6, 0.97) + (acc < 0.6 ? 0 : 0.4 * sc(d, 750, 100)),
      facts: [
        ['Загальна точність', pct(acc)],
        ['Точність одразу після зміни', pct(a(true))],
        ['Точність без зміни', pct(a(false))],
        ['Зміна правила коштувала', Math.round(Math.max(0, d)) + ' мс'],
      ],
      say:
        `Точність ${pct(acc)}. ` +
        (d > 40
          ? `Після зміни правила відповідь забирала на ${ms(d)} більше.`
          : 'Зміна правила майже не сповільнювала.') +
        (a(true) < a(false) - 0.12 ? ' Саме після зміни помилок було помітно більше.' : ''),
      fig: fig(
        'Типовий час відповіді',
        bars(
          [
            ['Те саме правило', rt(false)],
            ['Правило змінилося', rt(true)],
          ],
          ms,
        ),
      ),
    };
  },
  low: 'Важко швидко перебудуватися з одного правила на інше. Труднощі з переключенням трапляються при РДУГ і відчуваються як «зависання» між справами.',
  good: 'Перебудова між правилами легка.',
  else: 'Втома й незвичність завдання теж сповільнюють переключення.',
  count: (r) => split(r.tr, (t) => t.ok),
};
