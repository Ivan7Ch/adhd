'use strict';
T.nback = {
  name: 'Позаминула літера',
  dom: 'memory',
  how: [
    'Натискай «Збіг», якщо літера така сама, як позаминула, тобто дві літери тому.',
    'Якщо збігу немає, нічого не роби.',
  ],
  async demo(d) {
    d.scene(
      '<div class="past"><i></i><i></i><i></i><i></i></div>' +
        lens() +
        '<button tabindex="-1" class="wide">Збіг</button>',
    );
    const row = ['К', 'М', 'К', 'Т'];
    for (const [i, l] of row.entries()) {
      const chips = d.all('.past i');
      chips.forEach((c) => c.classList.remove('same'));
      d.q('.lens').innerHTML = `<div class="big">${l}</div>`;
      chips[i].textContent = l;
      if (row[i - 2] === l) {
        chips[i].classList.add('same');
        chips[i - 2].classList.add('same');
        d.cap('К була дві літери тому: це збіг', 'ok');
        await d.sleep(900);
        await d.tap('.wide');
        await d.sleep(700);
      } else {
        d.cap(i < 2 ? 'Запам’ятовуй літери' : 'Дві літери тому була М: не натискай');
        if (i > 2) await d.away();
        await d.sleep(i < 2 ? 1100 : 1700);
      }
    }
  },
  p: { n: 22 },
  async run(c) {
    const A = [...'БГДКЛМНПРСТ'],
      n = c.p.n,
      hit = new Set(shuffle([...Array(n - 2)].map((_, i) => i + 2)).slice(0, Math.round(n * 0.3))),
      s = [],
      tr = [];
    const f = c.html(lens() + '<button class="wide" data-v="tap">Збіг</button>'),
      L = $('.lens', f);
    await c.sleep(500);
    for (let i = 0; i < n; i++) {
      const m = hit.has(i);
      s[i] = m ? s[i - 2] : pick(A.filter((a) => a !== s[i - 2] && a !== s[i - 1]));
      L.innerHTML = `<div class="big">${s[i]}</div>`;
      const t = await c.paint();
      let r = await c.press(800);
      L.innerHTML = '';
      const r2 = r ? null : await c.press(1500);
      r = r || r2;
      if (r) {
        c.fb(m, L, 'Тут збігу не було');
        await c.sleep(2300 - (now() - t));
      } else if (m) c.miss(`Це був збіг: ${s[i]} було дві літери тому`);
      tr.push({ m, r: !!r });
      c.progress((i + 1) / n);
    }
    return { tr };
  },
  score({ tr }) {
    const m = tr.filter((t) => t.m),
      o = tr.filter((t) => !t.m),
      h = m.filter((t) => t.r).length,
      fa = o.filter((t) => t.r).length;
    return {
      s: sc(h / m.length - fa / o.length, 0.1, 0.85),
      facts: [
        ['Помічені збіги', `${h} з ${m.length}`],
        ['Пропущені збіги', m.length - h],
        ['Хибні натискання', `${fa} з ${o.length}`],
      ],
      say:
        `Помічено ${h} з ${m.length} збігів, хибних натискань ${fa}.` +
        (fa > o.length * 0.2
          ? ' Натискань було забагато, схоже на вгадування.'
          : m.length - h > m.length * 0.4
            ? ' Попередні літери швидко випадали з голови.'
            : ''),
      fig: fig('Усі збіги по черзі: помічений чи пропущений', dots(m.map((t) => t.r))),
    };
  },
  low: 'Важко утримувати кілька речей у голові й водночас їх оновлювати. Слабша робоча пам’ять часто супроводжує РДУГ: «зайшов у кімнату й забув навіщо».',
  good: 'Робоча пам’ять добре тримає й оновлює інформацію.',
  else: 'Тест складний для всіх. Тривога й втома помітно знижують результат.',
  count: (r) => split(r.tr, (t) => t.m === t.r),
};
