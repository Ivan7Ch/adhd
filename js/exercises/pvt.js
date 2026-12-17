'use strict';
T.pvt = {
  name: 'Спалах',
  dom: 'sustain',
  how: [
    'Лампа сіра. Щойно вона засвітиться помаранчевим, натисни якнайшвидше.',
    'Паузи різні. Натискання до спалаху рахується як помилка.',
  ],
  async demo(d) {
    d.scene(lens('', 'off'));
    for (const wait of [1500, 2300]) {
      d.cap('Лампа сіра: чекай');
      await d.move('.lens');
      await d.sleep(wait);
      d.q('.lens').className = 'lens lit';
      d.cap('Засвітилася: натискай!', 'ok');
      await d.sleep(120);
      await d.tap('.lens');
      await d.sleep(700);
      d.q('.lens').className = 'lens off';
    }
  },
  p: { s: 50 },
  async run(c) {
    const t0 = now(),
      tr = [];
    let fs = 0;
    const f = c.html(lens('', 'off')),
      L = $('.lens', f);
    while (now() - t0 < c.p.s * 1000) {
      L.className = 'lens off';
      L.innerHTML = '';
      const e = await c.press(rnd(1800, 7000));
      if (e) {
        fs++;
        L.innerHTML = '<b>Зарано</b>';
        c.fb(false, L, 'Дочекайся, поки лампа засвітиться');
        await c.sleep(900);
        continue;
      }
      L.className = 'lens lit';
      const t = await c.paint();
      const r = await c.press(3000),
        rt = r ? r.t - t : 3000;
      if (rt < 100) {
        fs++;
        c.fb(false, L, 'Це було ще до спалаху');
      } else {
        tr.push(rt);
        fx.pop(L);
      }
      L.innerHTML = `<div class="big" style="font-size:34px">${r ? Math.round(rt) : '—'}</div>`;
      await c.sleep(650);
    }
    return { tr, fs };
  },
  score({ tr, fs }) {
    const l = tr.filter((x) => x > 500).length,
      m = median(tr),
      v = cv(tr.filter((x) => x < 3000)),
      n = tr.length || 1,
      h = tr.length >> 1,
      d = median(tr.slice(h)) - median(tr.slice(0, h));
    return {
      s: tr.length ? 0.4 * sc(l / n, 0.3, 0) + 0.35 * sc(m, 520, 300) + 0.25 * sc(fs / n, 0.3, 0) : 0,
      facts: [
        ['Типова реакція', ms(m)],
        ['Найшвидша', ms(Math.min(...tr, 3000))],
        ['Провали, довші за 500 мс', `${l} з ${tr.length}`],
        ['Фальстарти', fs],
        ['Розкид реакції', pct(v)],
      ],
      say:
        `Типова реакція ${ms(m)}, провалів ${l} з ${tr.length}, фальстартів ${fs}.` +
        (d > 35 ? ` Під кінець реакція сповільнилася на ${ms(d)}.` : ''),
      fig: trace(
        'Реакція на кожен спалах. Коралові: провали уваги, понад 500 мс',
        tr.map((t, i) => ({ v: t, bad: t > 500, tip: `Спалах ${i + 1}: ${ms(t)}` })),
        ms,
        500,
      ),
    };
  },
  low: 'Реакція час від часу «провалюється». Нерівний час відповіді є однією з найстійкіших особливостей РДУГ у дослідженнях.',
  good: 'Реакція швидка й рівна.',
  else: 'Цей тест дуже чутливий до недосипу. Сенсорний екран теж додає кілька десятків мілісекунд.',
  count: (r) => {
    const [a, b] = split(r.tr, (t) => t <= 500);
    return [a, b + r.fs];
  },
};
