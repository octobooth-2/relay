/* Scenes 1-3: hook, "what needs you now", expected vs waiting. */
'use strict';

function buildHook() {
  const root = mk('<div></div>');
  const prio = { 'SEC-241': 'Critical', 'PR-384': 'High', 'SLK-118': 'Critical', 'SEC-238': 'High', 'SLK-116': 'High', 'PR-365': 'Normal', 'SLK-114': 'Normal', 'SEC-232': 'High', 'PR-359': 'Normal', 'SLK-110': 'Normal', 'SEC-226': 'Normal', 'GH-211': 'Normal' };
  // id, x, y, rotation, depth scale, fly-in offset
  const defs = [
    ['SEC-241', 330, 178, -4, 1.0, -760, -260], ['SLK-118', 960, 150, 2, .96, 0, -520], ['PR-384', 1590, 190, -3, 1.04, 760, -260],
    ['SEC-238', 640, 350, 3, .92, -820, 0], ['SLK-116', 1330, 345, -2, 1.0, 820, 40], ['PR-365', 190, 520, -3, 1.06, -700, 160],
    ['SLK-114', 960, 530, 4, .9, 0, 600], ['SEC-232', 1710, 540, -4, .98, 760, 200], ['PR-359', 560, 700, 2, 1.0, -600, 520],
    ['SLK-110', 1290, 705, -3, 1.02, 620, 520], ['SEC-226', 210, 810, -2, .94, -700, 420], ['GH-211', 1730, 815, 3, 1.0, 720, 420]
  ];
  const chips = defs.map((d, i) => {
    const th = T[d[0]], el = mk(`<div class="notif"><span class="dot"></span>${sbox(th.src, 60)}<div><div class="nt">${th.t}</div><div class="nm">${th.src} · ${d[0]} · ${prio[d[0]]}</div></div></div>`);
    root.appendChild(el); return { el, d, a: .04 + i * .125 };
  });
  const rings = [0, 1, 2].map(() => { const r = mk('<div class="ring"></div>'); root.appendChild(r); return r; });
  const headline = mk('<div class="opening-headline"><h1><span>Copilot Fusion,</span> <span>but for workload dispatching</span> <span>among your team</span></h1></div>');
  root.appendChild(headline);
  const update = t => {
    const headlineOut = P(t, 2.8, 3.08, E.in2);
    tf(headline, { y: -28 * headlineOut, s: 1 + .012 * P(t, 0, 2.8, E.lin), o: 1 - headlineOut });
    chips.forEach((c, i) => {
      const [, x0, y0, rot, ds, dx, dy] = c.d;
      const k = P(t, c.a, c.a + .75, E.back), cv = P(t, 2.3 + i * .012, 3.2, E.in3);
      const fl = Math.sin(t * 1.5 + i * 1.7) * 9, fr = Math.sin(t * 1.1 + i) * 1.1;
      const x = mix(x0 + dx * (1 - k), 960, cv), y = mix(y0 + dy * (1 - k) + fl * k, 540, cv);
      const s = mix(ds * mix(.6, 1, k), .1, cv), r = mix(rot * k + fr + (1 - k) * (i % 2 ? 18 : -18), rot * (i % 2 ? 7 : -7), cv);
      tf(c.el, { x, y, s, r, o: seg(t, c.a, c.a + .2) * (1 - P(t, 2.98, 3.24, E.lin)) * mix(.28, 1, headlineOut) });
    });
    rings.forEach((r, i) => {
      const k = seg(t, 3.12 + i * .2, 4.1 + i * .2), sz = 160 + 1250 * E.out3(k);
      r.style.width = r.style.height = sz.toFixed(0) + 'px';
      r.style.opacity = (k > 0 && k < 1 ? (1 - k) * .75 : 0).toFixed(3);
      r.style.borderWidth = (4 * (1 - k) + 1).toFixed(1) + 'px';
    });
  };
  return { a: 0, b: 4.25, root, update };
}

function buildNow() {
  const root = mk('<div></div>');
  const hero = mk(`<div class="hero" style="left:120px;top:150px;width:620px;height:690px">
    <canvas width="620" height="360"></canvas>
    <div class="face front"><div class="eyebrow">${ico('signal')} Signal brief</div>
      <h2><span class="ln"><span class="w">4 threads</span></span><span class="ln"><span class="w">need</span></span><span class="ln"><span class="w">attention.</span></span></h2>
      <p class="sub">2 past SLA · 2 due within the next 4 hours.</p></div>
    <div class="face back"><div class="eyebrow">${ico('bolt')} Why it’s #1 · SEC-241</div>
      <div class="big97"><b>0</b><span>URGENCY</span></div>
      <div class="stackbar">${[0, 1, 2, 3, 4].map(() => '<i></i>').join('')}</div>
      <div class="why"></div></div></div>`);
  root.appendChild(hero);
  const hc = hero.querySelector('canvas').getContext('2d');
  const front = hero.querySelector('.front'), back = hero.querySelector('.back');
  const words = [...hero.querySelectorAll('.w')], subp = hero.querySelector('.sub');
  const big = hero.querySelector('.big97 b'), segs = [...hero.querySelectorAll('.stackbar i')];
  const parts = [['SLA overdue', 45, '#ff8fa0'], ['Critical severity', 27, '#ffbf80'], ['Blocking others', 12, '#b28bff'], ['Inbound ask', 11, '#7fb2ff'], ['Age', 2, '#8fe3bf']];
  const whyEl = hero.querySelector('.why');
  whyEl.innerHTML = parts.map(p => `<div><i style="background:${p[2]}"></i>${p[0]}<b>+0</b></div>`).join('');
  const whyRows = [...whyEl.children];
  segs.forEach((s, i) => s.style.background = parts[i][2]);

  const ids = ['SEC-241', 'PR-384', 'SLK-118', 'SEC-238'];
  const q = mk(`<div class="card queue" style="left:770px;top:150px;width:1030px;height:690px;overflow:hidden">
    <div class="qhead"><h3>Priority queue</h3><p>Highest urgency first, across all sources.</p></div>
    <div class="qlabel"><span>Thread / owner</span><span>SLA window</span></div>
    ${ids.map(id => { const th = T[id]; return `<div class="qrow"><div class="hl"></div>${sbox(th.src, 68)}<div class="txt"><div class="ttl">${th.t}</div><div class="meta">${id} · ${th.area} · ${av(th.owner, 30)} ${PEOPLE[th.owner].f}</div></div><div class="right"><div class="slah"></div><div class="urg">URGENCY <b>${th.urg}</b></div></div></div>`; }).join('')}
  </div>`);
  root.appendChild(q);
  const rows = [...q.querySelectorAll('.qrow')], slah = rows.map(r => r.querySelector('.slah')), hls = rows.map(r => r.querySelector('.hl'));
  const urgB = rows[0].querySelector('.urg b');

  const update = t => {
    // hero card (enters left, flips to the urgency breakdown)
    const k = P(t, 4.1, 4.95, E.out4), fk = seg(t, 6.05, 6.7), fe = E.io2(fk);
    const sxF = fk <= 0 ? 1 : Math.abs(Math.cos(Math.PI * fe)), showBack = fk > .5;
    const bob = Math.sin(t * 1.3) * 4;
    tf(hero, { x: -140 * (1 - k), y: bob, s: mix(.94, 1, k), sx: mix(.94, 1, k) * sxF, sy: mix(.94, 1, k) * (1 - .035 * Math.sin(Math.PI * fe)), r: -2.5 * (1 - k), o: seg(t, 4.1, 4.5) });
    front.style.opacity = showBack ? 0 : 1; back.style.opacity = showBack ? 1 : 0;
    drawTopo(hc, 620, 360, t * 1.1, { ox: 380, oy: 225, s: 2.25, alpha: .95, amp: 1.05, ph: 1, pins: true, pin: 1.4, lw: .9 });
    words.forEach((w, i) => { const e = P(t, 4.45 + i * .14, 5.05 + i * .14, E.out5); w.style.transform = `translateY(${((1 - e) * 112).toFixed(1)}%)`; });
    subp.style.opacity = P(t, 5.05, 5.5, E.lin).toFixed(3); subp.style.transform = `translateY(${(14 * (1 - P(t, 5.05, 5.6))).toFixed(1)}px)`;
    // back face
    setText(big, String(int(97 * P(t, 6.5, 7.3, E.out3))));
    const wide = 504;
    segs.forEach((s, i) => { s.style.width = (parts[i][1] / 97 * wide * P(t, 6.55 + i * .1, 7.05 + i * .1, E.out4)).toFixed(1) + 'px'; });
    whyRows.forEach((r, i) => {
      const e = P(t, 6.6 + i * .09, 7.0 + i * .09, E.out4);
      r.style.opacity = e.toFixed(3); r.style.transform = `translateX(${((1 - e) * 30).toFixed(1)}px)`;
      setText(r.lastChild, '+' + int(parts[i][1] * P(t, 6.6 + i * .09, 7.3 + i * .09, E.out3)));
    });
    // queue card
    const qk = P(t, 4.2, 5.0, E.out4);
    tf(q, { x: 150 * (1 - qk), y: -bob * .6, s: mix(.95, 1, qk), r: 1.6 * (1 - qk), o: seg(t, 4.2, 4.55) });
    rows.forEach((r, i) => {
      const e = P(t, 4.6 + i * .12, 5.2 + i * .12, E.out4);
      r.style.opacity = e.toFixed(3); r.style.transform = `translateX(${((1 - e) * 80).toFixed(1)}px)`;
      const m = T[ids[i]].min - 7 * seg(t, 5.0, 8.2), f = slaFmt(m);
      setHTML(slah[i], `<span class="sla ${f.cls}">${ico('clock')}${f.txt}</span>`);
      if (f.cls === 'bad') slah[i].style.transform = `scale(${(1 + .045 * Math.max(0, Math.sin(t * 6 + i))).toFixed(3)})`;
      slah[i].style.transformOrigin = '100% 50%';
    });
    hls[0].style.opacity = (P(t, 5.0, 5.5) * (.75 + .25 * Math.sin(t * 5))).toFixed(3);
    urgB.style.display = 'inline-block'; urgB.style.transform = `scale(${(1 + .35 * Math.sin(Math.PI * clamp((t - 6.6) / .7))).toFixed(3)})`;
  };
  return { a: 4.0, b: 8.6, root, update };
}

function buildDirection() {
  const root = mk('<div></div>');
  const inb = ['PR-365', 'SEC-232', 'PR-369', 'SLK-114'], outb = ['SLK-116', 'PR-377', 'SLK-112', 'SEC-230'];
  const card = (x, side) => {
    const isIn = side === 'in', ids = isIn ? inb : outb;
    const el = mk(`<div class="card dir" style="left:${x}px;top:165px;width:790px;height:650px">
      <span class="chip tag ${isIn ? 't-violet' : 't-amber'}">${isIn ? 'Your move' : 'Their move · follow up'}</span>
      <div class="dh"><div class="dic ${isIn ? 't-violet' : 't-amber'}">${ico(isIn ? 'in' : 'out')}</div>
        <div><h3>${isIn ? 'Expected from you' : 'Waiting on others'}</h3><div class="dsub">${isIn ? 'Inbound asks you owe a reply' : 'Outbound follow-ups'}</div></div>
        <div class="dnum" style="color:${isIn ? '#6644db' : '#9a550b'}">0</div></div>
      ${ids.map(id => { const th = T[id]; return `<div class="row">${sbox(th.src, 60)}<div class="txt"><div class="ttl">${th.t}</div><div class="meta">${id} · ${isIn ? th.from : 'waiting on ' + th.from} · ${av(th.owner, 28)} ${PEOPLE[th.owner].f}</div></div><div class="slah"></div></div>`; }).join('')}
      <div class="dim"></div></div>`);
    root.appendChild(el);
    return { el, ids, num: el.querySelector('.dnum'), rows: [...el.querySelectorAll('.row')], slah: [...el.querySelectorAll('.slah')], dim: el.querySelector('.dim'), tag: el.querySelector('.tag') };
  };
  const L = card(150, 'in'), R = card(980, 'out');
  const update = t => {
    [[L, -150, 8.45, 17, 8.85], [R, 150, 8.62, 7, 9.0]].forEach(([c, dx, t0, n, tn]) => {
      const k = P(t, t0, t0 + .8, E.out4);
      const focus = c === L ? P(t, 9.35, 9.7) * (1 - P(t, 10.4, 10.7)) : P(t, 10.4, 10.7) * (1 - P(t, 11.3, 11.45));
      const other = c === L ? P(t, 10.4, 10.7) * (1 - P(t, 11.3, 11.45)) : P(t, 9.35, 9.7) * (1 - P(t, 10.4, 10.7));
      tf(c.el, { x: dx * (1 - k), y: Math.sin(t * 1.2 + (c === L ? 0 : 2)) * 4, s: mix(.95, 1, k) * (1 + .018 * focus), r: (dx < 0 ? -1.8 : 1.8) * (1 - k), o: seg(t, t0, t0 + .35) });
      c.dim.style.opacity = (other * .42).toFixed(3);
      setText(c.num, String(int(n * P(t, tn, tn + .9, E.out3))));
      c.rows.forEach((r, i) => {
        const e = P(t, t0 + .4 + i * .11, t0 + .95 + i * .11, E.out4);
        r.style.opacity = e.toFixed(3); r.style.transform = `translateX(${((c === L ? -50 : 50) * (1 - e)).toFixed(1)}px)`;
        const m = T[c.ids[i]].min - 3 * seg(t, 8.4, 11.7), f = slaFmt(m);
        setHTML(c.slah[i], `<span class="sla ${f.cls}">${ico('clock')}${f.txt}</span>`);
      });
      c.tag.style.transform = `translateY(${(Math.sin(t * 3 + (c === L ? 0 : 1)) * 2).toFixed(1)}px)`;
      c.tag.style.opacity = P(t, t0 + .5, t0 + .9, E.lin).toFixed(3);
    });
  };
  return { a: 8.4, b: 11.7, root, update };
}
