'use strict';
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || !cur) return;
  const id = cur.id;
  cur.abort();
  cur = null;
  S.exits++;
  V.intro(id, 'Екран було згорнуто, тому ця вправа почнеться спочатку. Вихід буде зазначено в результатах.');
});
addEventListener('beforeunload', (e) => {
  if (active) e.preventDefault();
});
addEventListener('keydown', (e) => {
  if (!cur || e.repeat) return;
  const k =
    { ArrowLeft: 'L', ArrowRight: 'R', ' ': 'tap', Backspace: 'k⌫' }[e.key] ??
    (/^\d$/.test(e.key) ? 'k' + e.key : null);
  if (k && !(e.key === ' ' && document.activeElement?.matches('[data-v]'))) {
    e.preventDefault();
    fx.press($(`#stage [data-v="${k}"]`));
    cur.emit(k, e);
  }
});
/* ───────── керування ───────── */
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-ans],[data-ask],[data-play],[data-act]');
  if (!b) return;
  const d = b.dataset;
  if (d.play) play(d.play);
  else if (d.act === 'questions') V.question(0);
  else if (d.act === 'exercises') V.intro(IDS[0]);
  else if (d.ask) V.question(+d.ask);
  else if (d.ans) {
    const [i, k] = d.ans.split(':'),
      q = Q[i];
    if (q.multi) {
      if (k === 'ok') S.a[q.id] ??= [];
      else {
        const l = S.a[q.id] || [];
        S.a[q.id] = l.includes(+k) ? l.filter((x) => x !== +k) : [...l, +k];
        b.setAttribute('aria-pressed', S.a[q.id].includes(+k));
        return;
      }
    } else {
      S.a[q.id] = +k;
      b.parentNode.querySelectorAll('.opt').forEach((o) => o.setAttribute('aria-pressed', o === b));
    }
    if (b.parentNode.dataset.busy) return;
    b.parentNode.dataset.busy = 1;
    setTimeout(() => (+i + 1 < Q.length ? V.question(+i + 1) : V.part(2)), q.multi ? 0 : 180);
  } else if (d.act === 'begin') {
    if (complete()) {
      const n = {};
      IDS.forEach((i) => (n[i] = score(i, S.r[i]).n));
      S.hist = [...S.hist, { at: S.at, n }].slice(-30);
      save();
    }
    S.a = {};
    S.r = {};
    S.exits = 0;
    S.t0 = Date.now();
    active = true;
    V.part(1);
  } else if (d.act === 'again') V.start();
  else if (d.act === 'copy') {
    try {
      await navigator.clipboard.writeText(repText);
      toast('Скопійовано');
    } catch {
      $('#copybox').innerHTML =
        '<p class="small mute">Виділи текст і скопіюй його вручну:</p><textarea readonly></textarea>';
      $('#copybox textarea').value = repText;
      $('#copybox textarea').select();
    }
  }
});
window.PROMIN = {
  speed(x) {
    SPEED = x;
  },
  T,
  S,
  score,
  V,
  survey,
};
if (location.hash === '#results' && complete()) V.results();
else V.start();
