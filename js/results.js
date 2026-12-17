'use strict';
/* ───────── результати ───────── */
function verdict(s, avg) {
  if (s.pos && s.all)
    return [
      'Є ознаки, схожі на РДУГ',
      `Відповіді найближчі до ${s.kind} типу, і виконані всі додаткові умови: тривалість, дитинство, кілька сфер життя та помітні перешкоди. Це вагома причина звернутися до психіатра.`,
    ];
  if (s.pos)
    return [
      'Ознаки помітні, картина неповна',
      `Частих ознак достатньо, щоб замислитися (найближче до ${s.kind} типу), але не всі умови для РДУГ підтверджено. Причина може бути іншою, і розібратися допоможе лікар.`,
    ];
  if (avg < 5)
    return [
      'Увага просідає, але на РДУГ не схоже',
      'За відповідями ознак замало, хоча вправи далися важко. Частіше так діють недосип, втома, стрес або пригнічений настрій.',
    ];
  return [
    'Виразних ознак РДУГ не видно',
    'Частих ознак менше за межу, а результати вправ загалом не викликають тривоги.',
  ];
}
function factors(a) {
  const f = [];
  if (a.sleep <= 1)
    f.push(
      a.sleep === 0
        ? 'Менше 5 годин сну. Це сильно б’є по реакції та увазі.'
        : '5–6 годин сну. Реакція й пам’ять могли бути гіршими, ніж зазвичай.',
    );
  if (a.stress >= 2) f.push('Багато стресу чи тривоги. Вона забирає увагу й робочу пам’ять.');
  if (a.mood >= 2)
    f.push('Пригнічений настрій більшість днів. Він сам може погіршувати зосередження, розкажи про це лікарю.');
  return f;
}
let repText = '';
function report(D) {
  traces = [];
  const R = {},
    C = {};
  IDS.forEach((i) => {
    R[i] = score(i, D.r[i]);
    C[i] = T[i].count(D.r[i]);
  });
  const avg = mean(IDS.map((i) => R[i].n)),
    s = survey(D.a),
    [vh, vp] = verdict(s, avg),
    notes = factors(D.a);
  const ok = sum(IDS.map((i) => C[i][0])),
    bad = sum(IDS.map((i) => C[i][1])),
    took = D.took || sum(IDS.map((i) => D.r[i].ms)),
    prev = D.hist?.at(-1);
  const dom = Object.keys(DOM).map((d) => [d, mean(IDS.filter((i) => T[i].dom === d).map((i) => R[i].n))]),
    weak = dom.filter((d) => d[1] < 5.5).sort((a, b) => a[1] - b[1]);
  if (D.exits) notes.push(`Екран згортався під час вправ: ${pl(D.exits, 'раз', 'рази', 'разів')}.`);
  const todo = [
    ...(s.pos
      ? [
          'Запишись до психіатра й візьми із собою ці результати. Діагноз ставлять за розмовою та історією життя.',
          'Розпитай рідних про дитинство, знайди шкільні щоденники чи характеристики.',
        ]
      : []),
    ...(notes.length ? ['Повтори тест в інший день, після нормального сну й у спокійному стані.'] : []),
    ...weak.slice(0, 3).map((d) => DOM[d[0]][1]),
  ];
  if (!todo.length) todo.push('Повтори тест за кілька тижнів у той самий час дня, щоб побачити динаміку.');
  if (!s.pos) todo.push('Якщо труднощі з увагою заважають жити, звернися до лікаря незалежно від цього результату.');
  const lamps = (k, l) =>
    `<div class="lampset"><div><span>${l}</span><b>${k} з 9</b></div><div class="dots sym">${[...Array(9)].map((_, i) => `${i === s.lim ? '<i class="gap"></i>' : ''}<i class="${i < k ? 'on' : ''}"></i>`).join('')}</div></div>`;
  repText = [
    `ПЕРЕВІРКА УВАГИ, ${new Date(D.at || Date.now()).toLocaleDateString('uk-UA')}`,
    `Правильно: ${ok}, неправильно: ${bad}, час: ${dur(took)}`,
    '',
    ...IDS.flatMap((i) => [
      `${T[i].name}: правильно ${C[i][0]}, неправильно ${C[i][1]}, час ${dur(D.r[i].ms)}, оцінка ${R[i].n} з 10`,
      ...R[i].facts.map((f) => `   ${f[0]}: ${f[1]}`),
    ]),
    '',
    vh,
    vp,
    '',
    `Неуважність: ${s.ina} з 9 частих ознак (межа ${s.lim})`,
    `Гіперактивність та імпульсивність: ${s.hyp} з 9 (межа ${s.lim})`,
    ...s.cond.map((c) => `${c[0]}: ${c[1] ? 'так' : 'ні' + (c[2] ? ' (' + c[2] + ')' : '')}`),
    ...(notes.length ? ['', 'Що могло вплинути:', ...notes.map((f) => '- ' + f)] : []),
    '',
    'Межі оцінок орієнтовні, не клінічні норми. Це самоперевірка, а не діагноз.',
  ].join('\n');
  show(`<h1 style="margin-top:22px">Результати</h1>
 <div class="nums"><div><b>${ok}</b><span>правильно</span></div><div><b>${bad}</b><span>неправильно</span></div><div><b>${dur(took).replace(/ хв.*/, '')}</b><span>${took < 6e4 ? 'час' : 'хв на весь тест'}</span></div></div>
 <h2 class="part-h">Вправи</h2>
 <section class="tbl"><div class="th"><span>Вправа</span><span role="img" aria-label="Правильно">✓</span><span role="img" aria-label="Неправильно">✕</span><span>Час</span></div>${IDS.map(
   (i) => {
     const x = R[i],
       t = T[i],
       p = prev?.n?.[i],
       g = x.n >= 8;
     return `<details><summary><span>${t.name}</span><b>${C[i][0]}</b><b>${C[i][1]}</b><span class="mute">${dur(
       D.r[i].ms,
     )
       .replace(' хв', '')
       .replace(/^(\d+) (\d+) с$/, (_, m, q) => m + ':' + q.padStart(2, '0'))
       .replace(/^(\d+) с$/, (_, q) => '0:' + q.padStart(2, '0'))
       .replace(/^(\d+)$/, '$1:00')}</span></summary>
  <div class="body"><p><b>${x.n} з 10, ${label(x.n).toLowerCase()}.</b>${p === undefined ? '' : ` Минулого разу було ${p}.`} ${x.say}</p>${x.fig}<div><h4>Що це може означати</h4>${g ? t.good : x.n >= 6 ? 'Результат у межах очікуваного, хоча є запас. Окремо він ні на що не вказує.' : t.low}</div>${g ? '' : `<div><h4>Інші можливі причини</h4>${t.else}</div>`}<table>${x.facts.map((f) => `<tr><td>${f[0]}</td><td>${f[1]}</td></tr>`).join('')}</table></div></details>`;
   },
 ).join('')}</section>
 <p class="small mute" style="margin-top:10px">Натисни на вправу, щоб побачити подробиці.</p>
 <section class="sec"><h2>${vh}</h2><p class="lead">${vp}</p></section>
 <section class="sec"><h2>Запитання</h2>${lamps(s.ina, 'Неуважність')}${lamps(s.hyp, 'Гіперактивність та імпульсивність')}<p class="small mute">Зафарбовано ознаки, які трапляються часто. Пунктир позначає межу: ${s.lim} і більше.</p>
 <ul class="ck">${s.cond.map((c) => `<li class="${c[1] ? 'y' : ''}">${ic(c[1] ? 'yes' : 'none')}<span>${c[0]}${c[1] ? '' : `: <span class="mute">${c[2] || 'не підтверджено'}</span>`}</span></li>`).join('')}</ul></section>
 <section class="sec"><h2>Сильні та слабкі сторони</h2><div class="plain">${dom.map((d) => hb(DOM[d[0]][0], d[1] * 10, Math.round(d[1]) + ' з 10', tone(Math.round(d[1])))).join('')}</div></section>
 ${notes.length ? `<section class="sec"><h2>Що могло вплинути</h2>${notes.map((f) => `<p>${f}</p>`).join('')}</section>` : ''}
 <section class="sec"><h2>Рекомендації</h2><ol>${todo.map((t) => `<li>${t}</li>`).join('')}</ol></section>
 <p class="small mute" style="margin:30px 0 18px">Це самоперевірка, а не діагноз. Межі оцінок орієнтовні, не клінічні норми. Висновок спирається на відповіді про звички, а вправи його доповнюють.</p>
 <div class="stack noprint"><button class="cta" data-act="copy">Скопіювати результати</button><button class="ghost" data-act="again">Пройти ще раз</button><div id="copybox"></div></div>`);
}
