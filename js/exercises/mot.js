'use strict';
T.mot = {
  name: 'Стеж за кульками',
  dom: 'memory',
  how: [
    'Запам’ятай три помаранчеві кульки. Потім усі стануть однаковими й рухатимуться.',
    'Коли рух спиниться, натисни на свої три.',
  ],
  async demo(d) {
    const A = [
        [16, 20],
        [44, 14],
        [80, 24],
        [24, 62],
        [58, 50],
        [68, 70],
      ],
      B = [
        [36, 58],
        [78, 44],
        [52, 12],
        [62, 74],
        [14, 34],
        [22, 78],
      ];
    d.scene(
      `<div class="balls">${A.map((_, i) => `<i data-k="${i}" class="${i < 3 ? 'on' : ''}"></i>`).join('')}</div>`,
    );
    const put = (P) =>
      d.all('.balls i').forEach((b, i) => ((b.style.left = P[i][0] + '%'), (b.style.top = P[i][1] + '%')));
    put(A);
    d.cap('Запам’ятай ці три');
    await d.away();
    await d.sleep(1500);
    d.all('.balls i').forEach((b) => b.classList.remove('on'));
    d.cap('Стеж за ними');
    await d.sleep(500);
    put(B);
    await d.sleep(2500);
    d.cap('Натисни на свої три');
    for (const i of [0, 1, 2]) await d.tap(`[data-k="${i}"]`, (b) => b.classList.add('on'));
    d.cap('Усі три знайдено', 'ok');
    await d.sleep(1300);
  },
  p: { n: 3 },
  async run(c) {
    const f = c.html('<canvas></canvas>'),
      cv = $('canvas', f),
      x = cv.getContext('2d'),
      q = Math.min(3, devicePixelRatio || 1),
      B = cv.getBoundingClientRect(),
      W = B.width,
      H = B.height;
    cv.width = W * q;
    cv.height = H * q;
    x.scale(q, q);
    const R = clamp(W * 0.05, 15, 24),
      out = [];
    let sp = W * 0.3;
    const draw = (b, m) => {
      x.clearRect(0, 0, W, H);
      b.forEach((o, i) => {
        const lit = (m === 'show' && o.t) || o.sel;
        x.beginPath();
        x.arc(o.x, o.y, R, 0, 7);
        x.shadowColor = lit ? 'rgba(255,110,60,.8)' : '#7a2a1030';
        x.shadowBlur = lit ? 24 : 8;
        x.fillStyle = lit ? '#ee4f22' : '#cf9aa8';
        x.fill();
        x.shadowBlur = 0;
        if (m === 'end' && o.t) {
          x.lineWidth = 3;
          x.strokeStyle = o.sel ? '#35131f' : '#1f86ad';
          x.beginPath();
          x.arc(o.x, o.y, R + 6, 0, 7);
          x.stroke();
        }
      });
    };
    for (let k = 0; k < c.p.n; k++) {
      const b = [];
      while (b.length < 10) {
        const o = { x: rnd(R + 4, W - R - 4), y: rnd(R + 4, H - R - 4), a: rnd(6.283), t: b.length < 3 };
        if (b.every((p) => Math.hypot(p.x - o.x, p.y - o.y) > R * 2.4)) b.push(o);
      }
      b.forEach((o) => {
        o.vx = Math.cos(o.a);
        o.vy = Math.sin(o.a);
      });
      c.say('Запам’ятай ці три');
      draw(b, 'show');
      await c.sleep(2000);
      c.say('Стеж');
      const t0 = now();
      let p = t0;
      while (now() - t0 < 7000) {
        const t = await c.paint(),
          dt = Math.min(0.05, (t - p) / 1000);
        p = t;
        b.forEach((o) => {
          o.x += o.vx * sp * dt;
          o.y += o.vy * sp * dt;
          if (o.x < R || o.x > W - R) {
            o.vx = Math.abs(o.vx) * (o.x < R ? 1 : -1);
            o.x = clamp(o.x, R, W - R);
          }
          if (o.y < R || o.y > H - R) {
            o.vy = Math.abs(o.vy) * (o.y < R ? 1 : -1);
            o.y = clamp(o.y, R, H - R);
          }
        });
        for (let i = 0; i < 10; i++)
          for (let j = i + 1; j < 10; j++) {
            const u = b[i],
              v = b[j],
              dx = v.x - u.x,
              dy = v.y - u.y,
              d = Math.hypot(dx, dy) || 1;
            if (d < R * 2.15) {
              const nx = dx / d,
                ny = dy / d,
                k1 = u.vx * nx + u.vy * ny,
                k2 = v.vx * nx + v.vy * ny;
              if (k1 - k2 > 0) {
                u.vx += (k2 - k1) * nx;
                u.vy += (k2 - k1) * ny;
                v.vx += (k1 - k2) * nx;
                v.vy += (k1 - k2) * ny;
                [u, v].forEach((w) => {
                  const m = Math.hypot(w.vx, w.vy) || 1;
                  w.vx /= m;
                  w.vy /= m;
                });
              }
              const g = (R * 2.15 - d) / 2;
              u.x -= nx * g;
              u.y -= ny * g;
              v.x += nx * g;
              v.y += ny * g;
            }
          }
        draw(b);
      }
      if (window.PROMIN) window.PROMIN.balls = b.map((o) => ({ x: o.x + B.left, y: o.y + B.top, t: o.t }));
      c.say('Натисни на свої три кульки');
      while (b.filter((o) => o.sel).length < 3) {
        const e = await c.press(Infinity, (e) => e.x !== undefined);
        const px = e.x - B.left,
          py = e.y - B.top,
          o = b.map((o) => [Math.hypot(o.x - px, o.y - py), o]).sort((a, z) => a[0] - z[0])[0];
        if (o[0] < R * 1.8) o[1].sel = !o[1].sel;
        draw(b);
      }
      const ok = b.filter((o) => o.t && o.sel).length;
      out.push(ok);
      sp *= ok === 3 ? 1.1 : 0.92;
      draw(b, 'end');
      c.say(`Правильно ${ok} з 3`, ok === 3 ? 'ok' : 'no');
      c.progress((k + 1) / c.p.n);
      await c.sleep(1500);
    }
    return { out };
  },
  score({ out }) {
    const n = out.length * 3,
      k = sum(out);
    return {
      s: sc(k / n, 0.45, 0.95),
      facts: [
        ['Знайдено своїх кульок', `${k} з ${n}`],
        ['Раундів без помилок', `${out.filter((o) => o === 3).length} з ${out.length}`],
        ['Було б при вгадуванні', 'близько 30%'],
      ],
      say: `Утримано ${k} з ${n} кульок, раундів без помилок ${out.filter((o) => o === 3).length} з ${out.length}. Після вдалих раундів кульки прискорювалися.`,
      fig: fig(
        'Скільки своїх кульок знайдено в кожному раунді',
        out.map((o, i) => hb('Раунд ' + (i + 1), (o / 3) * 100, o + ' з 3', o === 3 ? '' : 'var(--hot)')).join(''),
      ),
    };
  },
  low: 'Важко стежити за кількома речами одночасно. Це може відчуватися як «гублю нитку», коли навколо багато руху.',
  good: 'Увага добре розподіляється між кількома об’єктами.',
  else: 'Досвід у відеоіграх помітно покращує результат, малий екран погіршує.',
  count: (r) => [sum(r.out), r.out.length * 3 - sum(r.out)],
};
