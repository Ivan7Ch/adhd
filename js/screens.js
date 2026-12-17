'use strict';
/* ───────── екрани: старт → тест → результати ───────── */
const show = (h) => {
  stopDemo();
  document.body.classList.remove('testing');
  $('#stage')?.remove();
  app.innerHTML = h;
  scrollTo(0, 0);
};
/* смужка поступу: у кожної частини своя */
const progress = (text, f) =>
  `<div class="bar"><span class="small mute">${text}</span><div class="track"><i style="width:${f * 100}%"></i></div></div>`;
const PARTS = [
  {
    name: 'Запитання',
    act: 'questions',
    text: [
      `${Q.length} коротких запитань про звички та самопочуття, приблизно 3 хвилини.`,
      'Обирай те, що буває зазвичай. Правильних і неправильних відповідей тут немає.',
    ],
    go: 'Перейти до запитань',
  },
  {
    name: 'Вправи',
    act: 'exercises',
    text: [
      `${IDS.length} вправ поспіль, приблизно 10 хвилин. Перед кожною рука на картинці покаже, що робити.`,
      'Вимкни сповіщення й не згортай екран: після виходу вправа почнеться спочатку.',
    ],
    go: 'Перейти до вправ',
  },
];
const V = {
  start() {
    active = false;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    show(`<div class="start"><div class="sun"></div><h1>Перевірка уваги</h1><p>Спершу запитання, потім вправи. Разом близько 15 хвилин без перерв, тому обери час, коли ніхто не відволікатиме.</p></div>
 <button class="cta" data-act="begin">Почати тест</button><p class="small mute fine">Це самоперевірка, а не медичний діагноз.</p>`);
  },
  /* титульний екран частини: 1 — запитання, 2 — вправи */
  part(n) {
    const p = PARTS[n - 1];
    show(`<div class="q part"><div class="steps">${PARTS.map((x, i) => `<div class="${i + 1 < n ? 'done' : i + 1 === n ? 'now' : ''}"><i>${i + 1 < n ? ic('yes') : i + 1}</i>${x.name}</div>`).join('')}</div>
 <p class="mute">Частина ${n} з ${PARTS.length}</p><h1>${p.name}</h1>${p.text.map((t) => `<p>${t}</p>`).join('')}</div>
 <button class="cta" data-act="${p.act}">${p.go}</button>`);
  },
  question(i) {
    const q = Q[i],
      v = S.a[q.id],
      n = q.o.length;
    show(`${progress(`Запитання ${i + 1} з ${Q.length}`, (i + 1) / Q.length)}<div class="q">${q.f ? '<p class="mute">За останні пів року</p>' : ''}<h1>${q.q}</h1>${q.s ? `<p class="mute">${q.s}</p>` : ''}</div>
 <div class="opts">${q.o.map((o, k) => `<button class="opt" data-ans="${i}:${k}" aria-pressed="${q.multi ? (v || []).includes(k) : v === k}">${q.f ? `<i style="--o:${k / (n - 1)}"></i>` : ''}${o}</button>`).join('')}${q.multi ? `<button class="cta" data-ans="${i}:ok">Далі</button>` : ''}</div>
 <button class="link" data-ask="${i - 1}" ${i ? '' : 'style="visibility:hidden"'}>Попереднє запитання</button>`);
  },
  intro(id, msg) {
    const t = T[id],
      i = IDS.indexOf(id);
    show(`${progress(`Вправа ${i + 1} з ${IDS.length}`, i / IDS.length)}<div class="q how">${msg ? `<p class="note warn" role="alert">${msg}</p>` : ''}<h1>${t.name}</h1>${DEMO_BOX}${t.how.map((h) => `<p>${h}</p>`).join('')}</div>
 <button class="cta" data-play="${id}">Почати вправу</button>`);
    startDemo(id);
  },
  results() {
    active = false;
    history.replaceState(null, '', '#results');
    report(S);
  },
};

/* ───────── проходження ───────── */
let lock = null;
async function play(id) {
  const t = T[id],
    at = IDS.indexOf(id);
  stopDemo();
  app.innerHTML = '';
  document.body.classList.add('testing');
  $('#stage')?.remove();
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div id="stage"><div class="shead"><span class="small mute">Вправа ${at + 1} з ${IDS.length}</span><div class="track"><i style="width:${(at / IDS.length) * 100}%"></i></div></div><div class="field"></div><p class="say" aria-live="polite"></p><div class="edge"></div></div>`,
  );
  const el = $('#stage'),
    c = (cur = new Run(el, t.p));
  c.id = id;
  c.progress = (f) => ($('.shead .track i', el).style.width = ((at + f) / IDS.length) * 100 + '%');
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const b = e.target.closest('[data-v]');
    if (!b) fx.ripple(el, e.clientX, e.clientY);
    else if (!b.closest('.grid')) fx.press(b);
    c.emit(b?.dataset.v ?? 'tap', e);
  });
  el.addEventListener('click', (e) => {
    if (e.detail === 0) {
      const b = e.target.closest('[data-v]');
      if (b) c.emit(b.dataset.v, { timeStamp: e.timeStamp });
    }
  });
  try {
    navigator.wakeLock
      ?.request('screen')
      .then((l) => {
        lock?.release();
        lock = l;
      })
      .catch(() => {});
  } catch {}
  const count = async () => {
    for (const n of [3, 2, 1]) {
      c.html(`<div class="count">${n}</div>`);
      await c.sleep(600);
    }
    c.html('');
    await c.sleep(200);
  };
  try {
    await count();
    const t0 = now(),
      raw = await t.run(c);
    raw.ms = now() - t0;
    await c.sleep(500);
    cur = null;
    S.r[id] = raw;
    const nx = IDS[IDS.indexOf(id) + 1];
    if (nx) V.intro(nx);
    else {
      S.at = Date.now();
      S.took = S.at - S.t0;
      save();
      try {
        lock?.release();
      } catch {}
      lock = null;
      V.results();
    }
  } catch (e) {
    if (e !== ABORT) throw e;
  }
}
