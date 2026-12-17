'use strict';
T.grid = {
  name: 'Знайди всі числа',
  dom: 'sustain',
  how: [
    'Натискай числа від 1 до 64 по порядку. Є 2 хвилини, знайди якомога більше.',
    'Знайдене число сіріє й повертає колір, тому щоразу шукай по всьому полю.',
    'Є 3 штрафні: сусідня клітинка забирає чверть, інше число цілий, натискання навмання всі три.',
  ],
  async demo(d) {
    d.scene(
      `<div class="grid" style="grid-template-columns:repeat(4,1fr)">${[9, 3, 14, 6, 12, 7, 1, 10, 2, 16, 5, 13, 8, 11, 15, 4].map((v) => `<button tabindex="-1" data-k="${v}">${v}</button>`).join('')}</div>`,
    );
    for (const n of [1, 2, 3, 4]) {
      d.cap(`Шукай ${n}`);
      await d.sleep(450);
      await d.tap(`[data-k="${n}"]`, fx.found);
    }
    d.cap('І так далі по порядку', 'ok');
    await d.sleep(1600);
  },
  p: { n: 8, max: 120 },
  async run(c) {
    const n = c.p.n,
      N = n * n,
      o = shuffle([...Array(N)].map((_, i) => i + 1)),
      pos = {};
    o.forEach((v, i) => (pos[v] = i));
    const f = c.html(
      `<div class="ghud"><span>Шукай<b>1</b></span><span class="lamps" aria-label="Штрафні"><i></i><i></i><i></i></span></div><div class="grid" style="grid-template-columns:repeat(${n},1fr)">${o.map((v) => `<button data-v="${v}">${v}</button>`).join('')}</div>`,
    );
    const times = [],
      err = [];
    let want = 1,
      pen = 0,
      chaos = 0,
      recent = [];
    const lamps = () =>
      f.querySelectorAll('.lamps i').forEach((l, i) => l.style.setProperty('--f', clamp(3 - pen - i)));
    lamps();
    const t0 = await c.paint();
    let last = t0;
    while (want <= N) {
      const r = await c.press(c.p.max * 1000 - (now() - t0), (e) => +e.v > 0);
      if (!r) break;
      const v = +r.v,
        b = $(`[data-v="${v}"]`, f);
      if (v === want) {
        times.push(r.t - last);
        last = r.t;
        fx.found(b);
        want++;
        const goal = $('.ghud b', f);
        goal.textContent = Math.min(want, N);
        fx.pop(goal);
        c.progress(times.length / N);
        c.say();
        continue;
      }
      if (v === want - 1 && r.t - last < 700) continue; // подвійний дотик по щойно знайденому
      const p = pos[v],
        q = pos[want],
        near = Math.abs((p % n) - (q % n)) <= 1 && Math.abs(((p / n) | 0) - ((q / n) | 0)) <= 1;
      let why = `Зараз шукай ${want}`;
      if (near) {
        pen += 0.25;
        err.push('near');
      } else {
        pen += 1;
        err.push('far');
        recent = recent.filter((t) => r.t - t < 2500);
        recent.push(r.t);
        if (recent.length >= 3) {
          chaos++;
          pen += 3;
          recent = [];
          why = 'Схоже на натискання навмання';
        }
      }
      lamps();
      b.getAnimations().forEach((a) => a.cancel());
      b.classList.add('err');
      c.after(450, () => b.classList.remove('err'));
      fx.shake(b, 6);
      fx.shake($('.lamps', f), 5);
      c.fb(false, $('.grid', f), why);
    }
    return { n, times, err, pen, chaos, total: now() - t0 };
  },
  score({ n, times, err, pen, chaos, total }) {
    const N = n * n,
      k = times.length,
      per = k ? total / k / 1000 : 99,
      st = times.filter((t) => t > 10000).length,
      g = n === 8 ? [8, 2.5] : [5, 1.4],
      near = err.filter((e) => e === 'near').length;
    let s = (0.65 * sc(per, ...g) + 0.35 * sc(pen, 6, 0)) * Math.min(1, k / 12);
    if (chaos) s = Math.min(s, 3);
    else if (pen >= 3) s = Math.min(s, 5);
    return {
      s,
      facts: [
        ['Знайдено', `${k} з ${N}`],
        ['Час', dur(total)],
        ['У середньому на число', k ? dec(per) + ' с' : '–'],
        ['Довгі застрягання, понад 10 с', st],
        ['Промахи по сусідній клітинці', near],
        ['Неправильні числа', err.length - near],
        ['Серії тицяння навмання', chaos],
      ],
      say:
        `Знайдено ${k} з ${N} за ${dur(total)}. ` +
        (chaos
          ? 'Були серії швидких натискань навмання, тому оцінка обмежена.'
          : pen >= 3
            ? 'Штрафні закінчилися, тому оцінка не може бути високою.'
            : err.length - near
              ? `Неправильних чисел: ${err.length - near}.`
              : 'Без неправильних чисел.') +
        (st ? ` Пошук ${pl(st, 'раз', 'рази', 'разів')} застрягав більш як на 10 секунд.` : ''),
      fig: trace(
        'Скільки часу пішло на кожне число. Коралові: понад 10 секунд',
        times.map((t, i) => ({ v: t, bad: t > 10000, tip: `Число ${i + 1}: ${dec(t / 1000)} с` })),
        (x) => dec(x / 1000, 0) + ' с',
      ),
    };
  },
  low: 'Довге завдання з дрібними кроками швидко виснажує, темп нерівний або з’являється поспіх. Це схоже на труднощі з тривалим розумовим зусиллям при РДУГ.',
  good: 'Пошук системний, зусилля вистачає до кінця.',
  else: 'На швидкість впливають зір, розмір екрана й досвід із такими таблицями.',
  count: (r) => [r.times.length, r.err.length],
};
