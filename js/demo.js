'use strict';
/* ───────── показ вправи: рука на картинці виконує її по колу ─────────
   Сам сценарій кожної вправи лежить у її файлі, у функції demo(d). */
const HAND = `<svg class="hand" viewBox="0 0 72 100" aria-hidden="true"><g stroke="#7d3a22" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
<path d="M21 84h36v16H21z" fill="#2f8fb5"/><path d="M18 78h42a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3z" fill="#fff"/>
<path d="M21 79c0-7-4-10-9-16C8 58 4 52 3 47c-1-5 5-8 9-4l9 10V10a7 7 0 0 1 14 0v25c1-5 13-5 13 2 2-4 12-3 12 4 2-3 9-2 9 4v14c0 9-8 12-8 20z" fill="#ffcda6"/>
<path d="M35 35v13M48 37v12M60 41v10M21 53v7" fill="none"/><path d="M24.5 9.5a3.6 3.6 0 0 1 7 0v4.5h-7z" fill="#ffe9db" stroke-width="1.3"/>
<path d="M27 33h5M29 66c6 4 16 4 23 0" fill="none" stroke-width="1.5" opacity=".5"/></g></svg>`;
const DEMO_BOX = `<div class="demo" aria-hidden="true"><div class="scene"></div><p class="cap"></p>${HAND}</div>`;
/* де на малюнку руки кінчик пальця, у частках ширини та висоти */
const TIP = { x: 0.39, y: 0.07 };

class Demo extends Run {
  constructor(el) {
    super(el);
    this.hand = $('.hand', el);
  }
  q(s) {
    return $('.scene ' + s, this.el);
  }
  all(s) {
    return [...this.el.querySelectorAll('.scene ' + s)];
  }
  scene(h) {
    $('.scene', this.el).innerHTML = h;
  }
  cap(t, kind = '') {
    const p = $('.cap', this.el);
    p.textContent = t;
    p.className = 'cap ' + kind;
  }
  place(x, y) {
    this.at = { x, y };
    const w = this.hand.clientWidth,
      h = this.hand.clientHeight;
    this.hand.style.transform = `translate(${x - w * TIP.x}px, ${y - h * TIP.y}px)`;
  }
  /* підвести палець до елемента */
  async move(sel) {
    const b = this.q(sel).getBoundingClientRect(),
      a = this.el.getBoundingClientRect();
    this.place(b.left - a.left + b.width / 2, b.top - a.top + b.height * 0.58);
    await this.sleep(560);
  }
  /* прибрати руку вбік: «тут нічого не натискаємо» */
  async away() {
    this.place(this.el.clientWidth - 34, this.el.clientHeight - 54);
    await this.sleep(300);
  }
  async tap(sel, effect = fx.press) {
    await this.move(sel);
    const el = this.q(sel);
    $('g', this.hand).animate(
      [{ transform: 'none' }, { transform: 'translateY(5px) scale(.9)' }, { transform: 'none' }],
      { duration: 300, easing: 'ease-in-out' },
    );
    await this.sleep(130);
    fx.ripple(this.el, this.at.x, this.at.y);
    if (el.matches('.lens')) fx.pop(el);
    else effect(el);
    await this.sleep(330);
  }
}

let demoRun = null;
function stopDemo() {
  demoRun?.abort();
  demoRun = null;
}
async function startDemo(id) {
  stopDemo();
  const d = (demoRun = new Demo($('.demo')));
  try {
    await d.away();
    for (;;) {
      await T[id].demo(d);
      await d.away();
      await d.sleep(500);
    }
  } catch (e) {
    if (e !== ABORT) throw e;
  }
}
