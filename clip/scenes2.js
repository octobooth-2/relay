/* Scenes 4-6: team pressure, explained dispatch + click, drag-and-drop board. */
'use strict';

const ldCol = v => v >= 90 ? '#af374d' : v >= 65 ? '#9a550b' : v >= 35 ? '#5b3fb0' : '#1f7a5e';
const slaShort = min => { const m = Math.max(1, Math.floor(Math.abs(min))); const v = m < 60 ? m + 'm' : m < 2880 ? Math.floor(m / 60) + 'h' : Math.floor(m / 1440) + 'd'; return { txt: (min < 0 ? '−' : '') + v, cls: min < 0 ? 'bad' : min <= 240 ? 'warn' : 'okay' }; };

function buildPressure() {
  const root = mk('<div></div>');
  const loads = [['alex', 139], ['nia', 65], ['sam', 39], ['jules', 30], ['morgan', 26]];
  const left = mk(`<div class="card press" style="left:120px;top:150px;width:940px;height:690px;overflow:hidden">
    <div style="padding:34px 46px 10px"><div class="qhead" style="padding:0"><h3>Team pressure</h3><p>Estimated load against capacity</p></div></div>
    ${loads.map(([id]) => `<div class="prow"><div class="rowhl"></div>${av(id, 64)}<div class="main"><div class="nm">${PEOPLE[id].f}${id === 'alex' ? '<span class="overtag">Over capacity</span>' : ''}<small>${PEOPLE[id].role}</small></div><div class="track"><div class="fill"></div><div class="mark100" style="left:66.667%"></div></div></div><div class="pct">0%</div></div>`).join('')}
    <div style="position:absolute;left:0;right:0;bottom:0;height:60px;display:flex;align-items:center;padding:0 46px;gap:12px;background:var(--soft);border-top:1.5px solid var(--line);font-size:22px;color:var(--muted)"><span style="width:0;height:22px;border-left:2.5px dashed rgba(32,33,53,.45)"></span>100% represents planned capacity.</div>
  </div>`);
  root.appendChild(left);
  const rows = [...left.querySelectorAll('.prow')];
  const R = rows.map(r => ({ r, fill: r.querySelector('.fill'), pct: r.querySelector('.pct'), hl: r.querySelector('.rowhl'), over: r.querySelector('.overtag') }));

  const ring = (x, title, sub, color) => {
    const el = mk(`<div class="tile" style="left:${x}px;top:150px;width:345px;height:300px">
      <div style="position:absolute;left:30px;top:26px"><h4>${title}</h4><div class="tsub" style="margin-top:4px">${sub}</div></div>
      <div class="ringwrap" style="position:absolute;left:77px;top:100px"><svg viewBox="0 0 190 190"><circle cx="95" cy="95" r="80" fill="none" stroke="#eeeef4" stroke-width="20"/><circle class="rf" cx="95" cy="95" r="80" fill="none" stroke="${color}" stroke-width="20" stroke-linecap="round" stroke-dasharray="502.65" stroke-dashoffset="502.65"/></svg><b>0%</b></div></div>`);
    root.appendChild(el);
    return { el, rf: el.querySelector('.rf'), b: el.querySelector('b'), wrap: el.querySelector('.ringwrap') };
  };
  const team = ring(1090, 'Team load', '313 of 485 units', '#7a52ea'), sla = ring(1455, 'SLA met', '6 of 8 · 7 days', '#2fae85');

  const days = ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'], tv = [2, 4, 7, 10, 17, 25, 24];
  const trend = mk(`<div class="tile" style="left:1090px;top:470px;width:710px;height:370px">
    <div style="position:absolute;left:30px;top:26px"><h4>Active workload</h4><div class="tsub" style="margin-top:4px">Open threads at day-end</div></div>
    <div class="trend"><div class="bars">${tv.map((v, i) => `<div class="col"><span class="v">${v}</span><i style="${i === 6 ? 'background:linear-gradient(180deg,#8b63f2,#5a34d2)' : ''}"></i></div>`).join('')}</div></div>
    <div class="days">${days.map(d => `<span>${d}</span>`).join('')}</div></div>`);
  root.appendChild(trend);
  const cols = [...trend.querySelectorAll('.col')].map(c => ({ i: c.querySelector('i'), v: c.querySelector('.v') }));

  const update = t => {
    const k = P(t, 11.5, 12.15, E.out4);
    tf(left, { x: -130 * (1 - k), y: Math.sin(t * 1.1) * 3, s: mix(.95, 1, k), r: -1.6 * (1 - k), o: seg(t, 11.5, 11.85) });
    R.forEach((o, i) => {
      const st = 11.95 + i * .12, g = P(t, st, st + 1.0, E.out4), v = loads[i][1] * g;
      o.fill.style.width = (v / 150 * 100).toFixed(2) + '%'; o.fill.style.background = barColor(v);
      setText(o.pct, int(v) + '%'); o.pct.style.color = ldCol(v);
      const e = P(t, st - .15, st + .3, E.out3);
      o.r.style.opacity = e.toFixed(3); o.r.style.transform = `translateX(${(-40 * (1 - e)).toFixed(1)}px)`;
      const ts = 14.1 + i * .26, h = P(t, ts, ts + .08, E.lin) * (1 - P(t, ts + .18, ts + .26, E.lin));
      o.hl.style.opacity = h.toFixed(3);
      if (o.over) o.over.style.opacity = clamp((v - 100) / 12).toFixed(3);
    });
    const pulse = Math.sin(Math.PI * seg(t, 15.35, 16.2));
    [[team, 64, 12.3], [sla, 75, 12.45]].forEach(([o, pc, st], i) => {
      const e = P(t, st - .35, st + .35, E.back), g = P(t, st, st + 1.1, E.out4);
      tf(o.el, { x: 0, y: 60 * (1 - e) + Math.sin(t * 1.2 + i) * 3, s: mix(.9, 1, e), o: seg(t, st - .35, st - .05) });
      o.rf.style.strokeDashoffset = (502.65 * (1 - pc / 100 * g)).toFixed(2);
      setText(o.b, int(pc * g) + '%');
      o.wrap.style.transform = `scale(${(1 + .06 * pulse).toFixed(4)})`;
    });
    const tk = P(t, 12.6, 13.3, E.out4);
    tf(trend, { x: 140 * (1 - tk), y: Math.sin(t * 1.0 + 1) * 3, s: mix(.95, 1, tk), r: 1.4 * (1 - tk), o: seg(t, 12.6, 12.95) });
    cols.forEach((c, i) => {
      const g = P(t, 13.0 + i * .08, 13.75 + i * .08, E.out4), h = tv[i] / 25 * 148 * g;
      c.i.style.height = h.toFixed(1) + 'px'; c.v.style.bottom = (h + 6).toFixed(1) + 'px'; c.v.style.opacity = P(t, 13.3 + i * .08, 13.6 + i * .08, E.lin).toFixed(3);
    });
  };
  return { a: 11.5, b: 16.4, root, update };
}

function buildDispatch() {
  const root = mk('<div></div>');
  const pc = (id, v) => `<div class="pcard"><div class="top">${av(id, 56)}<div><div class="nm">${PEOPLE[id].f}</div><div class="rl">${PEOPLE[id].role}</div></div></div><div class="ld"></div><div class="lbar"><i></i></div></div>`;
  const sug = mk(`<div class="card sug" style="left:120px;top:150px;width:900px;height:690px">
    <div class="chipline"><span class="chip t-violet">${ico('bolt')} Dispatch suggestion</span></div>
    <h3>Plan service-account migration</h3>
    <div class="smeta">${sbox('Jira', 34)}<span class="mono" style="font-weight:600">SEC-235</span><span>·</span><span>Infrastructure</span><span>·</span><span>Large</span><span>·</span><span>3d left</span></div>
    <div class="hand">${pc('alex')}<div class="harrow">${ico('arrow')}</div>${pc('sam')}</div>
    <div class="tokens"><span class="pill t-green">${ico('check')} Skill match</span><span class="pill t-violet">Peak −17 pts</span></div>
    <div class="why1"><b>Sam</b> covers InfraSec and stays under capacity.</div>
    <div class="btn pri" style="left:50px;top:580px;width:500px"></div>
    <div class="btn sec" style="left:570px;top:580px;width:180px">Dismiss</div>
    <div class="flychip" style="position:absolute;left:0;top:0;display:flex;align-items:center;gap:12px;height:60px;margin:-30px 0 0 -98px;padding:0 22px 0 12px;border-radius:18px;background:#fff;border:2px solid #946af6;box-shadow:0 16px 40px -8px rgba(102,68,219,.55);font:700 24px var(--mono);color:#6644db;opacity:0;z-index:5">${sbox('Jira', 36)}SEC-235</div>
  </div>`);
  root.appendChild(sug);
  const chipline = sug.querySelector('.chipline'), h3 = sug.querySelector('h3'), smeta = sug.querySelector('.smeta'), hand = sug.querySelector('.hand'), tokens = sug.querySelector('.tokens'), why1 = sug.querySelector('.why1');
  const pcards = [...sug.querySelectorAll('.pcard')].map(p => ({ ld: p.querySelector('.ld'), bar: p.querySelector('.lbar i') }));
  const [pill1, pill2] = [...sug.querySelectorAll('.tokens .pill')];
  const pri = sug.querySelector('.btn.pri'), sec = sug.querySelector('.btn.sec'), fly = sug.querySelector('.flychip'), harrow = sug.querySelector('.harrow');

  const facts = [
    ['Alex is above the 80% trigger', 'Currently at 139% of capacity', '139%'],
    ['Skill match', 'Sam covers InfraSec threads', 'InfraSec'],
    ['Sam stays under 85%', 'Lands at 56% after the move', '56%'],
    ['Peak load drops by 8+ pts', 'Alex 139% → 122%', '−17 pts']
  ];
  const fac = mk(`<div class="card factors" style="left:1050px;top:150px;width:750px;height:690px;overflow:hidden">
    <div class="fh"><h3>Why this handoff</h3><p>Every factor is visible, so you can overrule it.</p></div>
    ${facts.map(f => `<div class="fct"><div class="ck">${ico('check')}</div><div><div class="ft">${f[0]}</div><div class="fd">${f[1]}</div></div><div class="fn">${f[2]}</div></div>`).join('')}
  </div>`);
  root.appendChild(fac);
  const fcts = [...fac.querySelectorAll('.fct')], cks = fcts.map(f => f.querySelector('.ck'));

  const cursor = mk(`<div id="cursor"><svg viewBox="0 0 24 24" width="54" height="54"><path d="M4 2l15 9-6.5 1.5L9 19z" fill="#fff" stroke="#1b1438" stroke-width="1.6" stroke-linejoin="round"/></svg></div>`);
  const ripple = mk('<div class="ripple" style="left:420px;top:767px"></div>');
  root.appendChild(ripple); root.appendChild(cursor);
  const CT = { x: 420, y: 767 };

  const setLoad = (p, v) => { setText(p.ld, int(v) + '%'); p.ld.style.color = ldCol(v); p.bar.style.width = (Math.min(v, 150) / 150 * 100).toFixed(2) + '%'; p.bar.style.background = barColor(v); };

  const update = t => {
    const k = P(t, 16.2, 16.9, E.out4), bob = Math.sin(t * 1.2) * 3 * (1 - seg(t, 17.4, 17.7));
    tf(sug, { x: -120 * (1 - k), y: bob, s: mix(.95, 1, k), r: -1.4 * (1 - k), o: seg(t, 16.2, 16.55) });
    [[chipline, 16.5], [h3, 16.58], [smeta, 16.66], [hand, 16.74]].forEach(([el, s]) => enter(el, t, s, .55, { dy: 26, s: 1 }));
    tf(pill1, { s: mix(.6, 1, P(t, 16.95, 17.3, E.back2)), o: seg(t, 16.95, 17.1) });
    tf(pill2, { s: mix(.6, 1, P(t, 17.1, 17.45, E.back2)), o: seg(t, 17.1, 17.25) });
    enter(why1, t, 17.2, .5, { dy: 18, s: 1 });

    // load numbers rebalance after the click
    const rb = P(t, 17.95, 18.65, E.out3);
    setLoad(pcards[0], mix(139, 122, rb)); setLoad(pcards[1], mix(39, 56, rb));
    const e1 = P(t, 16.6, 17.1, E.out3); pcards.forEach(p => p.bar.parentNode.style.opacity = e1.toFixed(2));
    harrow.style.transform = `translateX(${(Math.sin(t * 5) * 5 * (1 - seg(t, 17.8, 17.95))).toFixed(1)}px)`;
    const fk = seg(t, 17.82, 18.5);
    if (fk > 0 && fk < 1) {
      const e = E.io2(fk);
      tf(fly, { x: mix(222, 677, e), y: 342 - 90 * Math.sin(Math.PI * e), s: 1 + .12 * Math.sin(Math.PI * e), r: -5 * Math.sin(Math.PI * e), o: Math.min(seg(t, 17.82, 17.92), 1 - seg(t, 18.4, 18.5)) });
    } else fly.style.opacity = '0';

    // right card: checks tick off one by one
    const rk = P(t, 16.35, 17.05, E.out4);
    tf(fac, { x: 130 * (1 - rk), y: -bob * .7, s: mix(.95, 1, rk), r: 1.4 * (1 - rk), o: seg(t, 16.35, 16.7) });
    fcts.forEach((f, i) => {
      const e = P(t, 16.6 + i * .12, 17.1 + i * .12, E.out4);
      f.style.opacity = e.toFixed(3); f.style.transform = `translateX(${(50 * (1 - e)).toFixed(1)}px)`;
      const c = P(t, 16.95 + i * .25, 17.3 + i * .25, E.back2);
      cks[i].style.transform = `scale(${c.toFixed(3)})`;
    });

    // cursor + click
    const cm = P(t, 17.05, 17.72, E.io2), done = t >= 17.86;
    const cx = mix(1180, CT.x + 8, cm), cy = mix(470, CT.y + 6, cm) - 70 * Math.sin(Math.PI * cm);
    const press = Math.sin(Math.PI * seg(t, 17.76, 17.92));
    const co = seg(t, 17.0, 17.2) * (1 - P(t, 18.4, 18.75, E.lin));
    cursor.style.opacity = co.toFixed(3);
    cursor.style.transform = `translate(${(cx - 9).toFixed(1)}px,${(cy - 4.5).toFixed(1)}px) scale(${(1 - .16 * press).toFixed(3)})`;
    const rp = seg(t, 17.78, 18.25);
    ripple.style.opacity = (rp > 0 && rp < 1 ? .85 * (1 - rp) : 0).toFixed(3);
    ripple.style.transform = `scale(${(1 + 5 * E.out3(rp)).toFixed(3)})`;
    setHTML(pri, done ? `${ico('check')} Reassigned to Sam` : `${ico('arrow')} Reassign to Sam`);
    pri.style.background = done ? '#107459' : ''; pri.style.boxShadow = done ? '0 14px 34px -8px rgba(16,116,89,.7)' : '';
    pri.style.transform = `scale(${(1 - .05 * press).toFixed(3)})`;
    sec.style.opacity = (1 - .7 * P(t, 17.86, 18.15, E.lin)).toFixed(3);
  };
  return { a: 16.2, b: 19.2, root, update };
}

function buildBoard() {
  const root = mk('<div></div>');
  const LIFT = 19.5, DROP = 20.25, SLOT = 142;
  const defs = [
    { id: 'alex', items: ['SEC-241', 'PR-384', 'SEC-238', 'SLK-114'], total: 7 },
    { id: 'nia', items: ['SLK-118', 'SEC-232', 'SEC-220', 'GH-211'], total: 5 },
    { id: 'sam', items: ['SLK-116', 'SEC-235', 'PR-359', 'SLK-110'], total: 5 },
    { id: 'jules', items: ['PR-365', 'PR-369', 'PR-352', 'SLK-101'], total: 5 },
    { id: 'morgan', items: ['SEC-230', 'SLK-108'], total: 2 }
  ];
  const itemHTML = id => { const th = T[id], s = slaShort(th.min - 10); return `<div class="ih">${sbox(th.src, 30)}<span>${id}</span><span class="sla ${s.cls}">${ico('clock')}${s.txt}</span></div><div class="itt">${th.t}</div><i class="glow" style="position:absolute;inset:-3px;border-radius:22px;border:3px solid #946af6;box-shadow:0 0 30px rgba(148,106,246,.6);opacity:0;pointer-events:none"></i>`; };
  const mkItem = id => { const el = mk(`<div class="it" style="top:0">${itemHTML(id)}</div>`); el._glow = el.querySelector('.glow'); return el; };
  const L = defs.map((d, i) => {
    const el = mk(`<div class="lane" style="left:${122 + i * 340}px;top:150px"><div class="lh"><div class="lt">${av(d.id, 52)}<div><div class="ln">${PEOPLE[d.id].n}</div><div class="lr">${PEOPLE[d.id].role}</div></div></div><div class="lpct"><b></b><span>load</span></div><div class="lbar"><i></i></div></div><div class="items" style="height:416px"></div><div class="more"></div></div>`);
    const items = el.querySelector('.items');
    const its = d.items.map(id => { const e = mkItem(id); items.appendChild(e); return { id, el: e }; });
    return { d, el, items, its, pct: el.querySelector('.lpct b'), bar: el.querySelector('.lbar i'), more: el.querySelector('.more') };
  });
  L.forEach(l => root.appendChild(l.el));
  L[4].more.style.display = 'none';
  const [alex, , sam] = L;
  const dzA = mk('<div class="it dz" style="top:0"></div>'), dzS = mk('<div class="it dz" style="top:0"></div>');
  alex.items.appendChild(dzA); sam.items.appendChild(dzS);
  const landed = mkItem('SEC-238'); sam.items.appendChild(landed);
  const drag = mk(`<div id="dragEl" style="height:132px"><div class="it" style="top:0;box-shadow:0 40px 70px -10px rgba(40,20,120,.55),0 0 0 3px #946af6">${itemHTML('SEC-238')}</div></div>`);
  root.appendChild(drag);
  const curSvg = '<svg viewBox="0 0 24 24" width="54" height="54"><path d="M4 2l15 9-6.5 1.5L9 19z" fill="#fff" stroke="#1b1438" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const cur = mk(`<div style="position:absolute;left:0;top:0;width:54px;height:54px;z-index:25;opacity:0;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45));pointer-events:none">${curSvg}</div>`);
  root.appendChild(cur);
  const payWrap = mk(`<div style="position:absolute;left:0;top:36px;width:1920px;display:flex;justify-content:center;z-index:21"><div class="payoff" style="position:relative"><span class="okc">${ico('check')}</span>Peak load <em>139%</em> ${ico('arrow')} <em>99%</em></div></div>`);
  root.appendChild(payWrap);
  const pay = payWrap.firstElementChild;
  const fixed = { nia: 65, jules: 30, morgan: 26 };
  const loadOf = (id, t) => id === 'alex' ? mix(122, 99, P(t, DROP + .05, DROP + .65, E.out3)) : id === 'sam' ? mix(56, 79, P(t, DROP + .05, DROP + .65, E.out3)) : fixed[id];
  const put = (el, slot, o) => { el.style.transform = `translateY(${(slot * SLOT).toFixed(1)}px)`; el.style.opacity = o.toFixed(3); };

  const update = t => {
    L.forEach((l, i) => {
      const st = 19.05 + i * .07, k = P(t, st, st + .55, E.out4);
      tf(l.el, { y: 70 * (1 - k) + Math.sin(t * 1.1 + i) * 2.5, s: mix(.96, 1, k), o: seg(t, st, st + .3) });
      const v = loadOf(l.d.id, t);
      setText(l.pct, int(v) + '%'); l.pct.style.color = ldCol(v);
      l.bar.style.width = (Math.min(v, 150) / 150 * 100).toFixed(2) + '%'; l.bar.style.background = barColor(v);
    });
    const inA = (i, j) => P(t, 19.2 + i * .07 + j * .06, 19.55 + i * .07 + j * .06, E.out3);
    const dropped = t >= DROP;
    L.forEach((l, i) => {
      if (i === 0 || i === 2) return;
      l.its.forEach((it, j) => put(it.el, j, inA(i, j)));
    });
    // Alex: SEC-238 leaves a dashed placeholder, the rest closes the gap
    const a = alex.its;
    put(a[0].el, 0, inA(0, 0)); put(a[1].el, 1, inA(0, 1));
    put(a[2].el, 2, t < LIFT ? inA(0, 2) : 0);
    put(dzA, 2, P(t, LIFT, LIFT + .15, E.lin) * (1 - P(t, DROP, DROP + .15, E.lin)));
    put(a[3].el, mix(3, 2, P(t, DROP, DROP + .4, E.out4)), inA(0, 3));
    // Sam: opens a slot as the card approaches, then SEC-238 lands there
    const room = P(t, DROP - .4, DROP - .1, E.out4);
    sam.its.forEach((it, j) => put(it.el, j + room, inA(2, j)));
    put(dzS, 0, room * (dropped ? 0 : 1));
    const lk = P(t, DROP, DROP + .35, E.out3);
    put(landed, 0, dropped ? 1 : 0);
    if (dropped) landed.style.transform += ` scale(${(1 + .07 * (1 - lk)).toFixed(4)})`;
    landed._glow.style.opacity = (dropped ? 1 - P(t, DROP + .2, DROP + 1.1, E.lin) : 0).toFixed(3);
    sam.its[1].el._glow.style.opacity = (.9 * (1 - P(t, 19.3, 20.0, E.lin))).toFixed(3);
    sam.el.classList.toggle('hot', t >= DROP - .4 && t < DROP + .05);
    setText(alex.more, `+${(dropped ? 6 : 7) - 3} more`); setText(sam.more, `+${(dropped ? 6 : 5) - 3} more`);
    L.forEach((l, i) => { if (i !== 0 && i !== 2 && i !== 4) setText(l.more, '+2 more'); });

    // dragged card (stage coordinates) and its cursor
    const tr = P(t, 19.62, DROP - .03, E.io2), dk = P(t, LIFT, LIFT + .14, E.out3);
    const x = mix(136, 816, tr), y = mix(606, 322, tr) - 70 * Math.sin(Math.PI * tr);
    const showDrag = t >= LIFT && t < DROP;
    drag.style.opacity = showDrag ? 1 : 0;
    drag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(-3 * dk * (1 - P(t, DROP - .12, DROP, E.lin)) + 2.5 * Math.sin(Math.PI * tr)).toFixed(2)}deg) scale(${(1 + .05 * dk).toFixed(4)})`;
    const ck = P(t, 19.2, 19.5, E.io2);
    const px = t < LIFT ? mix(760, 136 + 150, ck) : x + 150, py = t < LIFT ? mix(820, 606 + 36, ck) : y + 36;
    cur.style.transform = `translate(${(px - 9).toFixed(1)}px,${(py - 4.5).toFixed(1)}px) scale(${(1 - .1 * dk * (showDrag ? 1 : 0)).toFixed(3)})`;
    cur.style.opacity = (seg(t, 19.15, 19.3) * (1 - P(t, DROP + .1, DROP + .4, E.lin))).toFixed(3);

    const pk = P(t, DROP + .2, DROP + .7, E.back2);
    tf(pay, { y: -26 * (1 - pk), s: mix(.8, 1, pk), o: seg(t, DROP + .2, DROP + .4) });
  };
  return { a: 19.0, b: 21.4, root, update };
}
