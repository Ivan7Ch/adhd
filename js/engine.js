'use strict';
/* ───────── рушій тесту: таймери, дотики, переривання ───────── */
const ABORT = Symbol('abort');
let cur = null;
/* ───────── анімації відгуку ───────── */
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fx = {
  /* кнопка втискається й темнішає */
  press(b) {
    if (!b) return;
    const down = { background: '#ee9c82', boxShadow: '0 0 0 0 #eec3b6' };
    if (!CALM) down.transform = 'translateY(4px) scale(.95)';
    b.animate([down, { ...down, offset: 0.35 }, {}], { duration: 320, easing: 'ease-out' });
  },
  /* коло розходиться від місця дотику */
  ripple(box, x, y) {
    if (CALM || x === undefined) return;
    const i = document.createElement('i');
    i.className = 'ripple';
    i.style.left = x + 'px';
    i.style.top = y + 'px';
    box.append(i);
    setTimeout(() => i.remove(), 600);
  },
  shake(el, d = 9) {
    if (!el || CALM) return;
    el.animate(
      [0, -1, 1, -0.8, 0.6, -0.3, 0].map((k) => ({ transform: `translateX(${k * d}px)` })),
      { duration: 420, easing: 'ease-out' },
    );
  },
  /* червоне світіння навколо елемента */
  redGlow(el) {
    el?.animate([{ boxShadow: '0 0 0 4px #d8394a, 0 0 60px 18px rgba(216,57,74,.6)' }, {}], {
      duration: 800,
      easing: 'ease-out',
    });
  },
  pop(el) {
    if (!el || CALM) return;
    el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], {
      duration: 260,
      easing: 'ease-out',
    });
  },
  /* знайдене число сіріє, а потім плавно повертає свій колір */
  found(b) {
    const grey = { background: '#d5ced1', color: '#a3999e' };
    b.animate(
      [
        { ...grey, transform: CALM ? 'none' : 'scale(.82)' },
        { ...grey, transform: 'none', offset: 0.35 },
        { background: '#ffffff', color: '#35131f', transform: 'none' },
      ],
      { duration: 1500, easing: 'ease-in-out' },
    );
  },
};

/* ───────── одна спроба вправи ───────── */
class Run {
  constructor(el, p) {
    this.el = el;
    this.p = p;
    this.kill = new Set();
    this.subs = new Set();
    this.dead = false;
  }
  sleep(t) {
    return new Promise((ok, no) => {
      if (this.dead) return no(ABORT);
      const k = () => {
          clearTimeout(id);
          no(ABORT);
        },
        id = setTimeout(() => {
          this.kill.delete(k);
          ok();
        }, t / SPEED);
      this.kill.add(k);
    });
  }
  after(t, fn) {
    const id = setTimeout(fn, t / SPEED),
      k = () => clearTimeout(id);
    this.kill.add(k);
    return k;
  }
  press(t, accept = () => true) {
    return new Promise((ok, no) => {
      if (this.dead) return no(ABORT);
      const end = (x) => {
          clearTimeout(id);
          this.subs.delete(on);
          this.kill.delete(k);
          ok(x);
        },
        on = (e) => {
          if (accept(e)) end(e);
        },
        k = () => {
          clearTimeout(id);
          this.subs.delete(on);
          no(ABORT);
        };
      const id = t === Infinity ? 0 : setTimeout(() => end(null), Math.max(0, t) / SPEED);
      this.subs.add(on);
      this.kill.add(k);
    });
  }
  emit(v, e) {
    const x = { v, t: SPEED === 1 && e.timeStamp ? e.timeStamp : now(), x: e.clientX, y: e.clientY };
    [...this.subs].forEach((f) => f(x));
  }
  paint() {
    return new Promise((ok, no) => {
      if (this.dead) return no(ABORT);
      let d = 0;
      const f = () => {
        if (d++) return;
        this.dead ? no(ABORT) : ok(now());
      };
      requestAnimationFrame(f);
      setTimeout(f, 40);
    });
  }
  abort() {
    this.dead = true;
    [...this.kill].forEach((k) => k());
    this.subs.clear();
  }
  html(h) {
    $('.field', this.el).innerHTML = h;
    return $('.field', this.el);
  }
  say(t = '', k = '') {
    const s = $('.say', this.el);
    s.textContent = t;
    s.className = 'say ' + k;
  }
  /* відгук на відповідь: правильна ледь пульсує, помилка трясеться, світиться червоним і пояснюється */
  fb(good, el, why = '') {
    if (good) {
      this.say();
      return fx.pop(el);
    }
    fx.shake(el);
    fx.redGlow(el);
    $('.edge', this.el)?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' });
    try {
      navigator.vibrate?.(40);
    } catch {}
    this.miss(why);
  }
  /* пропуск: лише підказка, щоб не збивати наступну спробу */
  miss(why) {
    this.say(why, 'no');
    this.unsay?.();
    this.unsay = this.after(1800, () => this.say());
  }
  progress(f) {
    $('.shead .track i', this.el).style.width = f * 100 + '%';
  }
}
const lens = (x = '', c = '') => `<div class="lens ${c}">${x}</div>`;

/* ───────── перелік вправ: кожна описана у своєму файлі в js/exercises/ ───────── */
const T = {};
const IDS = ['last', 'gonogo', 'stroop', 'time', 'grid', 'pvt', 'switch', 'nback', 'stop', 'mot'];
