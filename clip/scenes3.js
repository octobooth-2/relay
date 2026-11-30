/* Scenes 7-9: pull-request desk, keyboard + theme speed scene, outro. */
'use strict';

function buildPRs() {
  const root = mk('<div></div>');
  const G = [
    { k: 'Draft', ic: 'edit', tint: 't-mute', id: 'PR-352', own: 'jules', n: 0, turn: 'In progress', tt: 't-mute' },
    { k: 'Ready for review', ic: 'pr', tint: 't-blue', id: 'PR-359', own: 'sam', n: 0, turn: 'Review pending', tt: 't-blue' },
    { k: 'Awaiting reviewer', ic: 'clock', tint: 't-amber', id: 'PR-377', own: 'sam', n: 0, turn: 'Their turn', tt: 't-amber' },
    { k: 'Awaiting our answer', ic: 'message', tint: 't-violet', id: 'PR-365', own: 'jules', n: 2, turn: 'Your turn', tt: 't-violet', mine: true },
    { k: 'Changes requested', ic: 'flag', tint: 't-red', id: 'PR-384', own: 'alex', n: 4, turn: 'Your turn', tt: 't-red', mine: true },
    { k: 'Ready to merge', ic: 'merge', tint: 't-green', id: 'PR-369', own: 'jules', n: 0, turn: 'Your turn · merge', tt: 't-green', mine: true },
    { k: 'Blocked / stale', ic: 'pause', tint: 't-mute', id: 'PR-347', own: 'alex', n: 1, turn: 'Needs a nudge', tt: 't-amber' }
  ];
  const pos = i => ({ x: 120 + (i % 3) * 570, y: 150 + Math.floor(i / 3) * 234 });
  const cards = G.map((g, i) => {
    const p = pos(i), th = T[g.id];
    const el = mk(`<div class="grp" style="left:${p.x}px;top:${p.y}px">
      <div class="gh"><div class="gic ${g.tint}">${ico(g.ic)}</div><div class="gn">${g.k}</div><span class="gt chip t-mute">1</span></div>
      <div class="gb"><div class="gm">${g.id} · ${th.from}</div><div class="gtt">${th.t}</div>
        <div class="gf">${av(g.own, 32)}<span>${PEOPLE[g.own].f}</span>${g.n ? `<span>· ${g.n} unresolved</span>` : ''}<span class="pill ${g.tt}">${g.turn}</span></div></div>
      <div class="gdim"></div><div class="gring"></div></div>`);
    root.appendChild(el);
    return { el, g, dim: el.querySelector('.gdim'), ring: el.querySelector('.gring') };
  });
  const stats = [[7, 'open PRs'], [7, 'unresolved review elements']].map(([n, s], i) => {
    const p = pos(7 + i), el = mk(`<div class="stat" style="left:${p.x}px;top:${p.y}px"><b>0</b><span>${s}</span></div>`);
    root.appendChild(el); return { el, n, b: el.querySelector('b') };
  });
  const update = t => {
    cards.forEach((c, i) => {
      const st = 21.3 + i * .085, e = P(t, st, st + .6, E.back), f = seg(t, st, st + .25);
      const sp = P(t, 22.85, 23.2, E.out3) * (1 - P(t, 24.05, 24.35, E.lin));
      tf(c.el, { y: 70 * (1 - e) + Math.sin(t * 1.3 + i) * 2, s: mix(.88, 1, e) * (c.g.mine ? 1 + .03 * sp : 1), o: f });
      c.dim.style.opacity = (c.g.mine ? 0 : .5 * sp).toFixed(3);
      c.ring.style.opacity = (c.g.mine ? sp : 0).toFixed(3);
    });
    stats.forEach((s, i) => {
      const st = 21.3 + (7 + i) * .085, e = P(t, st, st + .6, E.back), f = seg(t, st, st + .25);
      const sp = P(t, 22.85, 23.2, E.out3) * (1 - P(t, 24.05, 24.35, E.lin));
      tf(s.el, { y: 70 * (1 - e), s: mix(.88, 1, e), o: f });
      s.el.style.filter = sp > .01 ? `brightness(${(1 - .45 * sp).toFixed(3)})` : 'none';
      setText(s.b, String(int(s.n * P(t, st + .15, st + .9, E.out3))));
    });
  };
  return { a: 21.2, b: 24.4, root, update };
}

function buildSpeed() {
  const root = mk('<div></div>');
  const WX = 600, WY = 150, WW = 1120, WH = 700;
  const win = mk(`<div class="win" style="left:${WX}px;top:${WY}px;width:${WW}px;height:${WH}px">
    <img src="assets/asset-overview-light.png" alt=""><img class="p0" src="assets/asset-palette-empty.png" alt="" style="opacity:0"><img class="p1" src="assets/asset-palette-iam.png" alt="" style="opacity:0">
    <div class="dk" style="position:absolute;inset:0;clip-path:circle(0px at 94% 6%)"><img src="assets/asset-overview-dark.png" alt=""></div></div>`);
  root.appendChild(win);
  const p0 = win.querySelector('.p0'), p1 = win.querySelector('.p1'), dk = win.querySelector('.dk');
  const k1 = mk('<div class="kbd" style="left:120px;top:250px">⌘</div>'), k2 = mk('<div class="kbd" style="left:268px;top:250px">K</div>');
  const l1 = mk('<div class="klabel" style="left:120px;top:410px">Command palette</div>');
  const d1 = mk('<div style="position:absolute;left:120px;top:452px;font-size:27px;line-height:1.3;color:rgba(255,255,255,.85);width:420px">Search threads and commands.</div>');
  const tg = mk(`<div class="toggle" style="left:120px;top:590px"><i>${ico('sun')}</i></div>`);
  const l2 = mk('<div class="klabel" style="left:120px;top:712px">Light · Dark</div>');
  [k1, k2, l1, d1, tg, l2].forEach(e => root.appendChild(e));
  const knob = tg.firstElementChild;
  const update = t => {
    const wk = P(t, 24.25, 24.9, E.out4);
    tf(win, { x: 150 * (1 - wk), y: Math.sin(t * 1.2) * 3, s: mix(.94, 1, wk), r: 1.5 * (1 - wk), o: seg(t, 24.25, 24.6) });
    [[k1, 24.3, 24.6], [k2, 24.38, 24.66]].forEach(([k, st, pr]) => {
      const e = P(t, st, st + .4, E.back2), pr1 = Math.sin(Math.PI * seg(t, pr, pr + .2));
      tf(k, { y: 40 * (1 - e) + 12 * pr1, s: mix(.7, 1, e) - .04 * pr1, o: seg(t, st, st + .15) });
    });
    enter(l1, t, 24.45, .45, { dy: 22, s: 1 }); enter(d1, t, 24.55, .45, { dy: 22, s: 1 });
    enter(tg, t, 24.7, .45, { dy: 24, s: .9 }); enter(l2, t, 24.8, .45, { dy: 22, s: 1 });
    const pal = P(t, 24.75, 24.85, E.lin) * (1 - P(t, 25.55, 25.65, E.lin)), iam = P(t, 25.15, 25.25, E.lin);
    p0.style.opacity = (pal * (1 - iam)).toFixed(3); p1.style.opacity = (pal * iam).toFixed(3);
    const rv = seg(t, 25.72, 26.1), r = 1500 * E.io2(rv);
    dk.style.clipPath = `circle(${r.toFixed(1)}px at 94% 6%)`;
    const tk = P(t, 25.62, 25.85, E.io2);
    knob.style.transform = `translateX(${(92 * tk).toFixed(1)}px)`;
    setHTML(knob, tk > .5 ? ico('moon') : ico('sun'));
    tg.style.background = `rgb(${int(mix(233, 42, tk))},${int(mix(228, 35, tk))},${int(mix(255, 80, tk))})`;
    tg.style.boxShadow = `0 0 ${int(40 * Math.sin(Math.PI * seg(t, 25.62, 26.05)))}px rgba(148,106,246,.8)`;
  };
  return { a: 24.2, b: 26.4, root, update };
}

function buildOutro() {
  const root = mk('<div></div>');
  const glow = mk('<div style="position:absolute;left:900px;top:90px;width:1000px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(148,106,246,.5),rgba(148,106,246,0) 65%);filter:blur(30px)"></div>');
  root.appendChild(glow);
  const line = (txt, top, cls) => {
    const el = mk(`<div class="otag ${cls}" style="top:${top}px">${[...txt].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div>`);
    root.appendChild(el); return { el, chs: [...el.querySelectorAll('.ch')] };
  };
  const l1 = line('Less chasing.', 300, 'l1'), l2 = line('More securing.', 410, 'l2');
  l2.chs.forEach((c, i) => { const f = i / (l2.chs.length - 1); c.style.color = `rgb(${int(mix(255, 148, f))},${int(mix(255, 106, f))},${int(mix(255, 246, f))})`; });
  const chipsEl = mk(`<div class="ochips" style="top:580px"><div class="oc">${ico('shield')}Local-first · your data stays put</div><div class="oc">${ico('plug')}Slack · Jira · GitHub via JSON import</div><div class="oc">${ico('keyboard')}Light &amp; dark · keyboard-first</div></div>`);
  root.appendChild(chipsEl);
  const ocs = [...chipsEl.querySelectorAll('.oc')];
  const foot = mk('<div class="ofoot" style="top:820px">Prototype with demo data · no live connectors yet</div>');
  root.appendChild(foot);
  const dev = mk('<div class="dev" style="left:960px;top:190px;width:800px;height:500px"><img src="assets/asset-overview-dark.png" alt=""></div>');
  const phone = mk('<div class="phone" style="left:1560px;top:380px;width:236px;height:492px"><img src="assets/asset-mobile-dark.png" alt=""></div>');
  root.appendChild(dev); root.appendChild(phone);

  const update = t => {
    glow.style.opacity = (P(t, 26.4, 27.4, E.lin) * (.85 + .15 * Math.sin(t * 1.5))).toFixed(3);
    [[l1, 26.85, null], [l2, 27.15, true]].forEach(([l, st]) => l.chs.forEach((c, i) => {
      const s0 = st + i * .035, e = P(t, s0, s0 + .55, E.out4), f = seg(t, s0, s0 + .25);
      tf(c, { y: 60 * (1 - e), r: (i % 2 ? 6 : -6) * (1 - e), s: mix(.92, 1, e), o: f, blur: 9 * (1 - f) });
    }));
    ocs.forEach((o, i) => enter(o, t, 28.15 + i * .18, .55, { dx: -70, dy: 0, s: 1 }));
    enter(foot, t, 28.7, .5, { dy: 12, s: 1 });
    const dk = P(t, 26.55, 27.55, E.out4), fl = Math.sin(t * 1.3);
    dev.style.opacity = seg(t, 26.55, 26.9).toFixed(3);
    dev.style.transform = `translate(${(220 * (1 - dk)).toFixed(1)}px,${(fl * 5).toFixed(1)}px) perspective(2200px) rotateY(${(-14 - 14 * (1 - dk) + fl * 1.2).toFixed(2)}deg) rotateX(${(4 + 2 * (1 - dk)).toFixed(2)}deg) scale(${mix(.9, 1, dk).toFixed(4)})`;
    const pk = P(t, 26.85, 27.75, E.out4);
    phone.style.opacity = seg(t, 26.85, 27.2).toFixed(3);
    phone.style.transform = `translate(${(40 * (1 - pk)).toFixed(1)}px,${(160 * (1 - pk) - Math.sin(t * 1.3 + 1) * 6).toFixed(1)}px) perspective(2200px) rotateY(${(-14 * pk).toFixed(2)}deg) rotate(${(5 * (1 - pk)).toFixed(2)}deg) scale(${mix(.92, 1, pk).toFixed(4)})`;
  };
  return { a: 26.2, b: 30, root, update };
}
