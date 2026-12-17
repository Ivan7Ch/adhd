'use strict';
T.last = {
  name: 'Останнє число',
  dom: 'sustain',
  how: [
    'Числа з’являються з випадковими паузами й повільно гаснуть.',
    'Тримай у голові останнє число. У випадковий момент екран попросить його ввести.',
  ],
  async demo(d) {
    d.scene(lens());
    for (const n of [47, 82]) {
      d.cap(n === 47 ? 'Дивись на числа' : 'Тримай у голові останнє');
      d.q('.lens').innerHTML = `<div class="big fade">${n}</div>`;
      await d.sleep(2300);
    }
    d.scene(
      `<b>Яке число було останнім?</b><div class="slots"><i></i><i></i></div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((k) => `<button tabindex="-1" data-k="${k}">${k}</button>`).join('')}</div>`,
    );
    d.cap('Введи його');
    await d.sleep(500);
    for (const [i, k] of [8, 2].entries()) {
      await d.tap(`[data-k="${k}"]`);
      d.all('.slots i')[i].textContent = k;
    }
    d.cap('82, правильно', 'ok');
    await d.sleep(1300);
  },
  p: { gaps: [8, 11, 15, 21, 30] },
  async run(c) {
    const out = [];
    let cur = 0,
      prev = 0;
    for (const [i, g] of shuffle(c.p.gaps).entries()) {
      const f = c.html(lens()),
        t0 = now();
      let n = 0;
      await c.sleep(900);
      for (;;) {
        prev = cur;
        do cur = int(10, 99);
        while (cur === prev);
        n++;
        $('.lens', f).innerHTML = `<div class="big fade">${cur}</div>`;
        const el = (now() - t0) / 1000,
          d = n < 2 ? rnd(1, 3) : 1 + 9 * rnd() ** 1.8;
        if (n > 1 && el + d + 3.2 > g) {
          await c.sleep(3100 + rnd(600));
          break;
        }
        await c.sleep(d * 1000);
      }
      const a = await askNumber(c),
        type =
          a === cur
            ? 'ok'
            : a === prev
              ? 'prev'
              : a && (Math.floor(a / 10) === Math.floor(cur / 10) || a % 10 === cur % 10)
                ? 'near'
                : a
                  ? 'other'
                  : 'none';
      let mind = null;
      if (type === 'ok') {
        fx.pop(c.html(`<div class="tick">${ic('yes')}</div><p class="ask">Правильно</p>`));
        await c.sleep(1100);
      } else {
        c.html(
          `<p class="ask">Неправильно. Останнім було ${cur}</p><p>Де були твої думки?</p><div class="opts" style="width:100%">${[
            ['off', 'Десь в іншому місці'],
            ['blank', 'Ні про що не думалося'],
            ['forgot', 'Число було помічене, але забулося'],
            ['on', 'На тесті, це випадкова помилка'],
          ]
            .map((o) => `<button class="opt" data-v="${o[0]}">${o[1]}</button>`)
            .join('')}</div>`,
        );
        c.fb(false, $('.ask', c.el));
        mind = (await c.press(Infinity, (e) => ['on', 'off', 'blank', 'forgot'].includes(e.v))).v;
        await c.sleep(220);
      }
      out.push({ gap: g, cur, a, type, mind });
    }
    return { out };
  },
  score({ out }) {
    const n = out.length,
      k = (t) => out.filter((o) => o.type === t).length,
      ok = k('ok'),
      acc = (ok + 0.5 * k('near')) / n,
      m = out.filter((o) => o.mind),
      off = m.filter((o) => o.mind === 'off' || o.mind === 'blank').length,
      fg = m.filter((o) => o.mind === 'forgot').length;
    const h = n >> 1,
      a = out.slice(0, h).filter((o) => o.type === 'ok').length / h,
      b = out.slice(-h).filter((o) => o.type === 'ok').length / h;
    return {
      s: sc(acc, 0.3, 1),
      facts: [
        ['Правильних відповідей', `${ok} з ${n}`],
        ['Названо попереднє число', k('prev')],
        ['Помилка в одній цифрі', k('near')],
        ['Зовсім інше або без відповіді', k('other') + k('none')],
        ['Помилки, коли думки були не на тесті', off],
        ['Помилки, коли число забулося', fg],
      ],
      say:
        `Правильно названо ${ok} з ${n} останніх чисел.` +
        (k('prev')
          ? ` ${pl(k('prev'), 'раз', 'рази', 'разів')} названо попереднє число: останнє пройшло повз увагу.`
          : '') +
        (b < a - 0.2 ? ' У другій половині точність впала, тобто увага виснажувалася.' : '') +
        (off && off >= fg
          ? ' Під час помилок думки здебільшого були не на тесті.'
          : fg
            ? ' Числа були помічені, але швидко забувалися: це більше про короткочасну пам’ять, ніж про увагу.'
            : ''),
      fig: fig(
        'Кожне запитання: скільки секунд тривало чекання і чи була відповідь правильною',
        out
          .map((o, i) =>
            hb(
              `${i + 1}. ${o.gap} с`,
              (o.gap / Math.max(...out.map((q) => q.gap))) * 100,
              { ok: '✓ ' + o.cur, prev: '✕ попереднє', near: '≈ майже', other: '✕ інше', none: '✕ забуто' }[o.type],
              o.type === 'ok' ? '' : 'var(--hot)',
            ),
          )
          .join(''),
      ),
    };
  },
  low: 'Увага «відпливає», коли довго нічого не відбувається. Труднощі з монотонними завданнями є серед типових ознак неуважного типу РДУГ.',
  good: 'Увага тримається навіть тоді, коли нудно й незрозуміло, чого чекати.',
  else: 'Так само діють недосип, втома, нудьга та тривожні думки.',
  count: (r) => split(r.out, (o) => o.type === 'ok'),
};
async function askNumber(c) {
  let v = '';
  const f = c.html(
    `<p class="ask">Яке число було останнім?</p><div class="slots"><i></i><i></i></div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0].map((k) => `<button data-v="k${k}" ${k === '⌫' ? 'aria-label="Стерти"' : ''}>${k}</button>`).join('')}<button data-v="k?" style="font:600 14px var(--body)">Не знаю</button></div>`,
  );
  for (;;) {
    const e = await c.press(Infinity, (e) => String(e.v)[0] === 'k'),
      k = e.v.slice(1);
    if (k === '?') return null;
    v = k === '⌫' ? v.slice(0, -1) : v + k;
    f.querySelectorAll('.slots i').forEach((s, i) => (s.textContent = v[i] ?? ''));
    if (v.length === 2) {
      await c.sleep(260);
      return +v;
    }
  }
}
