'use strict';
T.time = {
  name: 'Відчуй час',
  dom: 'time',
  how: [
    'Натисни, щоб почати відлік, і ще раз, коли, на твоє відчуття, мине потрібний час.',
    'Не рахуй секунди й не дивися на годинник.',
  ],
  async demo(d) {
    d.scene(lens('<div class="big">3</div>'));
    d.cap('Треба відміряти 3 секунди');
    await d.sleep(1100);
    await d.tap('.lens');
    d.q('.lens').className = 'lens lit';
    d.q('.lens').innerHTML = '';
    d.cap('Відчувай, як минає час');
    await d.sleep(2400);
    await d.tap('.lens');
    d.q('.lens').className = 'lens';
    d.q('.lens').innerHTML = '<div class="big">3</div>';
    d.cap('Минуло 3 секунди', 'ok');
    await d.sleep(1400);
  },
  p: { s: [8, 14] },
  async run(c) {
    const out = [];
    for (const [i, s] of shuffle(c.p.s).entries()) {
      c.html(
        lens(`<div class="big">${s}</div>`) +
          `<p class="ask">${pl(s, 'секунда', 'секунди', 'секунд')}. Натисни, щоб почати</p>`,
      );
      await c.sleep(350);
      const a = await c.press(Infinity);
      c.html(lens('', 'lit') + `<p class="ask">Натисни, коли мине ${pl(s, 'секунда', 'секунди', 'секунд')}</p>`);
      await c.sleep(300);
      const b = await c.press(s * 3500);
      const got = b ? (b.t - a.t) / 1000 : s * 3.5;
      out.push({ s, got });
      c.progress((i + 1) / c.p.s.length);
    }
    return { out };
  },
  score({ out }) {
    const e = mean(out.map((o) => Math.abs(o.got - o.s) / o.s)),
      b = mean(out.map((o) => o.got / o.s));
    return {
      s: sc(e, 0.5, 0.07),
      facts: [
        ['Середня похибка', pct(e)],
        ['Напрямок', b < 0.93 ? 'натискання зарано' : b > 1.07 ? 'натискання запізно' : 'без перекосу'],
        ...out.map((o) => [`Треба ${o.s} с`, dec(o.got) + ' с']),
      ],
      say:
        `Середня похибка ${pct(e)}. ` +
        (b < 0.93
          ? 'Зазвичай здавалося, що минуло більше часу, ніж насправді: внутрішній годинник поспішає.'
          : b > 1.07
            ? 'Реального часу минало більше, ніж здавалося: він «вислизає».'
            : 'Помилки в обидва боки приблизно врівноважені.'),
      fig: fig(
        'Скільки треба і скільки вийшло',
        [...out]
          .sort((x, y) => x.s - y.s)
          .map((o) => {
            const m = Math.max(...out.flatMap((q) => [q.s, q.got]));
            return (
              hb('Ціль', (o.s / m) * 100, o.s + ' с', '#c9aab3') + hb('Вийшло', (o.got / m) * 100, dec(o.got) + ' с')
            );
          })
          .join('<div style="height:8px"></div>'),
      ),
    };
  },
  low: 'Внутрішній відлік часу неточний. При РДУГ це буває часто й відчувається як запізнення та «ще п’ять хвилин».',
  good: 'Відчуття часу точне.',
  else: 'Хвилювання прискорює внутрішній годинник, захоплення чи сонливість сповільнюють.',
  count: (r) => split(r.out, (o) => Math.abs(o.got - o.s) / o.s <= 0.15),
};
