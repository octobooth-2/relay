/* Timeline engine: background, lockup, chapters, subtitles, scene scheduling and renderAt(t). */
'use strict';
const DUR = 30, FPS = 30;
const RENDER = /[?&]render/.test(location.search);
if (RENDER) document.body.classList.add('render');

const SUBS = [
  { a: .35, b: 2.65, h: 'Slack. Jira. GitHub. Everything asking <em>for you.</em>' },
  { a: 2.85, b: 4.85, h: 'Relay puts it all <em>in one place.</em>' },
  { a: 4.95, b: 7.85, h: 'See what needs you, <em>right now.</em>' },
  { a: 8.7, b: 11.5, h: 'What’s <em>expected.</em> What you’re <em>waiting on.</em>' },
  { a: 11.8, b: 14.0, h: 'Make <em>team pressure</em> visible.' },
  { a: 14.1, b: 16.2, h: 'Every person. <em>The whole team.</em>' },
  { a: 16.5, b: 19.2, h: 'Hand off <em>only when it truly helps.</em>' },
  { a: 19.3, b: 21.3, h: 'Or simply <em>drag and drop.</em>' },
  { a: 21.5, b: 24.2, h: 'Every PR: <em>whose turn is it?</em>' },
  { a: 24.4, b: 26.4, h: 'Fast. <em>Keyboard-first.</em> Light or dark.' },
  { a: 27.2, b: 29.8, h: '<em>Runs in your browser.</em> No install.' }
];
const CHAPTERS = [
  { a: 4.4, b: 8.4, n: '01', t: 'WHAT NEEDS YOU NOW' },
  { a: 8.6, b: 11.5, n: '02', t: 'EXPECTED vs WAITING' },
  { a: 11.7, b: 16.2, n: '03', t: 'TEAM PRESSURE' },
  { a: 16.4, b: 21.2, n: '04', t: 'SMART DISPATCH' },
  { a: 21.4, b: 24.2, n: '05', t: 'PULL REQUESTS' },
  { a: 24.4, b: 26.2, n: '06', t: 'BUILT FOR SPEED' }
];
const CUTS = [4.0, 8.4, 11.5, 16.2, 19.0, 21.2, 24.2, 26.2];

const stage = document.getElementById('stage');
const layer = (id, cls = 'layer') => { const d = document.createElement('div'); d.id = id; d.className = cls; stage.appendChild(d); return d; };

/* background */
layer('bgGrad');
const orbs = [1, 2, 3].map(i => { const d = document.createElement('div'); d.id = 'orb' + i; d.className = 'orb'; stage.appendChild(d); return d; });
layer('bgDots');
const topo = document.createElement('canvas'); topo.id = 'topo'; topo.width = W; topo.height = H; stage.appendChild(topo);
const topoCtx = topo.getContext('2d');

layer('vig');

/* scenes */
const SC = [buildHook(), buildNow(), buildDirection(), buildPressure(), buildDispatch(), buildBoard(), buildPRs(), buildSpeed(), buildOutro()];
SC.forEach(s => { s.root.classList.add('scene'); stage.appendChild(s.root); });

const sweep = document.createElement('div'); sweep.id = 'sweep'; stage.appendChild(sweep);
const flash = layer('flash');

/* lockup */
const lockup = mk(`<div id="lockup"><svg class="mark" viewBox="0 0 40 40" style="width:104px;height:104px;border-radius:29px;box-shadow:0 22px 60px rgba(120,80,240,.55)"><rect width="40" height="40" rx="11" fill="#946af6"/><path d="m8 24 6-12 5 10 5-12h6l-9 20h-5l-3-7-2 4H7z" fill="#fff"/><path d="m26 27 3-7h4l-3 7z" fill="#d9c7ff"/></svg><div><div class="word">Relay</div><div class="tag">SECURITY OPERATIONS</div></div></div>`);
stage.appendChild(lockup);
const LW = lockup.offsetWidth, LH = lockup.offsetHeight;

const chapter = mk('<div id="chapter"><span class="num"></span><i class="bar"></i><span class="name"></span><span class="demo">DEMO DATA</span></div>');
stage.appendChild(chapter);
const chNum = chapter.querySelector('.num'), chName = chapter.querySelector('.name'), chBar = chapter.querySelector('.bar');
const sub = mk('<div id="sub"><span></span></div>');
stage.appendChild(sub);
const subSpan = sub.firstElementChild;
const fadeOut = layer('fadeOut');

function lockupState(t) {
  const sBig = 1.75, sWm = .36;
  if (t < 3.0) return { o: 0, x: 0, y: 0, s: 1 };
  const cx = s => 960 - LW * s / 2, cy = s => 540 - LH * s / 2;
  if (t < 3.85) { const s = mix(1.15, sBig, P(t, 3.0, 3.6, E.back)); return { o: seg(t, 3.0, 3.28), x: cx(s), y: cy(s), s }; }
  if (t < 4.5) { const k = P(t, 3.85, 4.5, E.io3), s = mix(sBig, sWm, k); return { o: 1, x: mix(cx(sBig), 64, k), y: mix(cy(sBig), 38, k), s }; }
  if (t < 26.2) return { o: 1, x: 64, y: 38, s: sWm };
  const k = P(t, 26.2, 26.95, E.io3);
  const float = Math.sin(t * 1.6) * 3 * k;
  return { o: 1, x: mix(64, 120, k), y: mix(38, 150, k) + float, s: mix(sWm, 1.15, k) };
}

function renderBg(t) {
  const d = (i, sp, rx, ry, cx, cy) => orbs[i].style.transform = `translate(${(cx + rx * Math.sin(t * sp + i * 2)).toFixed(1)}px,${(cy + ry * Math.cos(t * sp * .8 + i)).toFixed(1)}px)`;
  d(0, .31, 160, 90, 1000, -330); d(1, .27, 200, 110, -260, 330); d(2, .23, 140, 100, 620, 520);
  const hero = t < 4 ? .6 : t > 26.2 ? .62 : .3;
  drawTopo(topoCtx, W, H, t, { ox: 1000, oy: 690 + (t > 26.2 ? -20 : 0), s: 4, alpha: hero, amp: 1.0 + .12 * Math.sin(t * .8), ph: 0, lw: 1 });
}

function renderAt(t) {
  t = clamp(t, 0, DUR);
  renderBg(t);
  for (const s of SC) {
    const on = t >= s.a - .02 && t <= s.b + .02;
    if (on !== s._on) { s.root.style.display = on ? 'block' : 'none'; s._on = on; }
    if (!on) continue;
    const inK = P(t, s.a, s.a + .3, E.out3), outK = P(t, s.b - .3, s.b, E.in2), prog = seg(t, s.a, s.b);
    s.root.style.opacity = (s.a === 0 ? 1 : inK) * (1 - outK) * (s.b >= DUR ? 1 : 1);
    s.root.style.transform = `scale(${(1 + .02 * prog + .035 * outK).toFixed(4)})`;
    s.update(t);
  }
  // sweep streaks at scene cuts
  let sw = 0, swx = -900;
  for (const c of CUTS) { const k = (t - (c - .12)) / .75; if (k > 0 && k < 1) { sw = Math.sin(Math.PI * k); swx = mix(-700, 2300, E.io2(k)); } }
  sweep.style.opacity = sw.toFixed(3); sweep.style.transform = `translateX(${swx.toFixed(1)}px) rotate(18deg)`;
  // logo-reveal flash
  flash.style.opacity = (P(t, 3.05, 3.2, E.out2) * (1 - P(t, 3.2, 3.9, E.out2)) * .85).toFixed(3);
  // lockup
  const L = lockupState(t);
  lockup.style.opacity = L.o.toFixed(3);
  lockup.style.transform = `translate(${L.x.toFixed(2)}px,${L.y.toFixed(2)}px) scale(${L.s.toFixed(4)})`;
  // chapter label
  let ch = null; for (const c of CHAPTERS) if (t >= c.a && t <= c.b) ch = c;
  if (ch) {
    setText(chNum, ch.n + ' /'); setText(chName, ch.t);
    const i = P(t, ch.a, ch.a + .35, E.out3), o = P(t, ch.b - .25, ch.b, E.in2);
    chapter.style.opacity = (i * (1 - o)).toFixed(3);
    chapter.style.transform = `translateX(${(26 * (1 - i) - 18 * o).toFixed(1)}px)`;
    chBar.style.transform = `scaleX(${P(t, ch.a + .1, ch.a + .6, E.out4).toFixed(3)})`;
  } else chapter.style.opacity = '0';
  // subtitles
  let sb = null; for (const s of SUBS) if (t >= s.a && t <= s.b) sb = s;
  if (sb) {
    setHTML(subSpan, sb.h);
    const i = P(t, sb.a, sb.a + .26, E.out3), o = P(t, sb.b - .22, sb.b, E.in2);
    sub.style.opacity = (i * (1 - o)).toFixed(3);
    sub.style.transform = `translateY(${(16 * (1 - i) + 6 * o).toFixed(1)}px)`;
  } else sub.style.opacity = '0';
  fadeOut.style.opacity = P(t, 29.78, 30, E.lin).toFixed(3);
  // preview HUD
  const bar = document.querySelector('#bar i'); if (bar) bar.style.width = (t / DUR * 100).toFixed(2) + '%';
  const ck = document.getElementById('clock'); if (ck) ck.textContent = t.toFixed(2) + ' / 30.0 s';
}
window.renderAt = renderAt; window.SUBS = SUBS; window.DUR = DUR;

/* fit to the window in preview mode */
function fit() {
  if (RENDER) { stage.style.transform = 'none'; return; }
  const k = Math.min(innerWidth / W, (innerHeight - 26) / H);
  stage.style.transform = `translate(${((innerWidth - W * k) / 2).toFixed(1)}px,${((innerHeight - 26 - H * k) / 2).toFixed(1)}px) scale(${k.toFixed(4)})`;
}
addEventListener('resize', fit); fit();

const qt = /[?&]t=([\d.]+)/.exec(location.search);
let playing = !RENDER && !qt, cur = qt ? parseFloat(qt[1]) : 0, last = performance.now();
renderAt(cur);
function frame(now) {
  if (playing) { cur += (now - last) / 1000; if (cur >= DUR) cur = 0; renderAt(cur); }
  last = now; requestAnimationFrame(frame);
}
if (!RENDER) {
  requestAnimationFrame(frame);
  addEventListener('keydown', e => {
    if (e.code === 'Space') { playing = !playing; e.preventDefault(); }
    if (e.code === 'ArrowRight') { cur = Math.min(DUR, cur + 1); renderAt(cur); }
    if (e.code === 'ArrowLeft') { cur = Math.max(0, cur - 1); renderAt(cur); }
    if (e.key === 'r' || e.key === 'R') { cur = 0; playing = true; }
  });
}
