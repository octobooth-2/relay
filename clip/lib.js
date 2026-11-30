/* Shared helpers, demo data (mirrors the Relay prototype's seed), HTML builders and the topography renderer. */
'use strict';
const W = 1920, H = 1080;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const mix = (a, b, k) => a + (b - a) * k;
const E = {
  lin: x => x,
  in2: x => x * x, in3: x => x * x * x,
  out2: x => 1 - (1 - x) * (1 - x),
  out3: x => 1 - Math.pow(1 - x, 3),
  out4: x => 1 - Math.pow(1 - x, 4),
  out5: x => 1 - Math.pow(1 - x, 5),
  io2: x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2,
  io3: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  expo: x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x),
  back: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  back2: x => { const c1 = 2.6, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  bounce: x => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; },
};
const P = (t, a, b, e = E.out3) => e(clamp((t - a) / (b - a)));
const seg = (t, a, b) => clamp((t - a) / (b - a)); // linear 0..1

function tf(el, o) {
  const s = o.s == null ? 1 : o.s, sx = o.sx == null ? s : o.sx, sy = o.sy == null ? s : o.sy;
  el.style.transform = `translate(${(o.x || 0).toFixed(2)}px,${(o.y || 0).toFixed(2)}px) rotate(${(o.r || 0).toFixed(3)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
  if (o.o != null) el.style.opacity = clamp(o.o).toFixed(3);
  if (o.blur !== undefined) el.style.filter = o.blur > .1 ? `blur(${o.blur.toFixed(1)}px)` : 'none';
}
// Staggered entrance for an element: slides from (dx,dy), scales from s, fades in.
function enter(el, t, t0, dur, o = {}) {
  const { dx = 0, dy = 44, s = .96, r = 0, e = E.out4, blur = 0 } = o;
  const k = P(t, t0, t0 + dur, e), f = seg(t, t0, t0 + dur * .55);
  tf(el, { x: dx * (1 - k), y: dy * (1 - k), s: mix(s, 1, k), r: r * (1 - k), o: f, blur: blur * (1 - f) });
}
function mk(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
function setText(el, s) { if (el._t !== s) { el.textContent = s; el._t = s; } }
function setHTML(el, s) { if (el._h !== s) { el.innerHTML = s; el._h = s; } }
const int = n => Math.round(n);

/* ---- icons & logos (paths copied from the Relay app) ---- */
const PATHS = {
  signal: '<path d="M2 12h5l3-7 4 14 3-7h5"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  pr: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v10m12 0v-6a5 5 0 0 0-5-5h-1m3-3-3 3 3 3"/>',
  out: '<path d="M9 5H5v14h14v-4m-9-2L20 3m-7 0h7v7"/>', in: '<path d="M15 5h4v14H5v-4m9-2L4 3m0 7V3h7"/>',
  check: '<path d="m5 12 4 4L19 6"/>', arrow: '<path d="M4 12h15m-5-5 5 5-5 5"/>', bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-8z"/>',
  edit: '<path d="m4 15 11-11 5 5L9 20H4zM13 6l5 5"/>', message: '<path d="M4 4h16v12H9l-5 4z"/>', flag: '<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
  merge: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="6" r="2"/><path d="M6 7v10m0-4c7 0 12-1 12-5"/>', pause: '<path d="M8 5v14m8-14v14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5"/>',
  moon: '<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z"/>', shield: '<path d="m12 2 8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/>',
  layers: '<path d="m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 17l9 5 9-5"/>', file: '<path d="M6 3h8l4 4v14H6zM14 3v5h5"/>', upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>', plug: '<path d="m6 11 7 7 4-4a5 5 0 0 0-7-7zM5 19l4-4m3-10 2-2m3 7 3-3"/>'
};
const ico = (k, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[k] || ''}</svg>`;
const LOGO = {
  Slack: '<svg viewBox="0 0 24 24"><g fill="none" stroke-width="4" stroke-linecap="round"><path stroke="#36bdc8" d="M3 9h5m0-6v1"/><path stroke="#37a977" d="M15 3v5m6 0h-1"/><path stroke="#e9a12b" d="M21 15h-5m0 6v-1"/><path stroke="#ce4473" d="M9 21v-5m-6 0h1"/></g></svg>',
  Jira: '<svg viewBox="0 0 24 24"><path fill="#327beb" d="m12 1 11 11-11 11L1 12z"/><path fill="#fff" d="m12 7 5 5-5 5-5-5z"/><path fill="#1e55aa" d="m12 1 5.5 5.5-5.5 5.5-2.6-2.6 2.6-2.6z"/></svg>',
  GitHub: ico('pr')
};
const sbox = (src, s = 60) => `<span class="sbox" style="--s:${s}px">${LOGO[src]}</span>`;
const PEOPLE = {
  alex: { n: 'Alex Chen', f: 'Alex', ab: 'AC', role: 'InfraSec', c: ['#e5dcfc', '#65458f'] },
  nia: { n: 'Nia Evans', f: 'Nia', ab: 'NE', role: 'SecOps', c: ['#dcebf8', '#345e80'] },
  sam: { n: 'Sam Rivera', f: 'Sam', ab: 'SR', role: 'DevSecOps', c: ['#d8efe8', '#306e5a'] },
  jules: { n: 'Jules Park', f: 'Jules', ab: 'JP', role: 'Tooling', c: ['#f8e2d4', '#875536'] },
  morgan: { n: 'Morgan Lee', f: 'Morgan', ab: 'ML', role: 'Manager', c: ['#ebdef2', '#795181'] }
};
const av = (id, s = 64) => `<span class="av" style="--s:${s}px;background:${PEOPLE[id].c[0]};color:${PEOPLE[id].c[1]}">${PEOPLE[id].ab}</span>`;
const barColor = n => n >= 90 ? '#cc6875' : n >= 65 ? '#cb9551' : n >= 35 ? '#9473d6' : '#62aa94';

function slaFmt(min) {
  const m = min < 0 ? Math.max(1, Math.floor(-min)) : Math.ceil(min);
  const v = m < 60 ? m + 'm' : m < 2880 ? Math.floor(m / 60) + 'h' + (m < 240 && m % 60 ? ' ' + (m % 60) + 'm' : '') : Math.floor(m / 1440) + 'd';
  return { txt: v + (min < 0 ? ' overdue' : ' left'), cls: min < 0 ? 'bad' : min <= 240 ? 'warn' : 'okay' };
}
const slaHTML = (min) => { const f = slaFmt(min); return `<span class="sla ${f.cls}">${ico('clock')}${f.txt}</span>`; };

/* ---- the demo threads (same values as the app's seeded workspace) ---- */
const T = {
  'SEC-241': { src: 'Jira', t: 'Review production IAM exception', area: 'InfraSec', owner: 'alex', from: 'Platform team', min: -120, urg: 97 },
  'PR-384': { src: 'GitHub', t: 'Harden runner token permissions', area: 'DevSecOps', owner: 'alex', from: 'Build engineering', min: -36, urg: 89 },
  'SLK-118': { src: 'Slack', t: 'Triage suspicious sign-in burst', area: 'SecOps', owner: 'nia', from: 'Identity team', min: 45, urg: 83 },
  'SEC-238': { src: 'Jira', t: 'Scope cross-account audit logging', area: 'InfraSec', owner: 'alex', from: 'Cloud platform', min: 198, urg: 62 },
  'PR-365': { src: 'GitHub', t: 'Clarify scanner retry behavior', area: 'Tooling', owner: 'jules', from: 'Build engineering', min: 660, urg: 49 },
  'SEC-232': { src: 'Jira', t: 'Review WAF change request', area: 'SecOps', owner: 'nia', from: 'Edge platform', min: 840, urg: 38 },
  'SLK-116': { src: 'Slack', t: 'Confirm key rotation window', area: 'DevSecOps', owner: 'sam', from: 'Payments', min: 330, urg: 36 },
  'PR-369': { src: 'GitHub', t: 'Add alert ownership metadata', area: 'Tooling', owner: 'jules', from: 'Detection engineering', min: 1440, urg: 30 },
  'SLK-114': { src: 'Slack', t: 'Review retention for gateway logs', area: 'InfraSec', owner: 'alex', from: 'API team', min: 1320, urg: 29 },
  'SEC-235': { src: 'Jira', t: 'Plan service-account migration', area: 'InfraSec', owner: 'alex', from: 'Infrastructure', min: 4500, urg: 25 },
  'SLK-112': { src: 'Slack', t: 'Confirm owner for EDR rollout', area: 'SecOps', owner: 'nia', from: 'Endpoint team', min: 1140, urg: 20 },
  'PR-377': { src: 'GitHub', t: 'Validate role bindings in CI', area: 'DevSecOps', owner: 'sam', from: 'Developer platform', min: 1200, urg: 20 },
  'PR-359': { src: 'GitHub', t: 'Introduce policy bundle checks', area: 'DevSecOps', owner: 'sam', from: 'App platform', min: 2400, urg: 23 },
  'SEC-230': { src: 'Jira', t: 'Confirm audit evidence scope', area: 'SecOps', owner: 'morgan', from: 'Compliance', min: 2520, urg: 12 },
  'PR-352': { src: 'GitHub', t: 'Add stale exception report', area: 'Tooling', owner: 'jules', from: 'Security tooling', min: 5280, urg: 19 },
  'PR-347': { src: 'GitHub', t: 'Update baseline policy checks', area: 'InfraSec', owner: 'alex', from: 'Runtime team', min: 2040, urg: 11 },
  'SEC-226': { src: 'Jira', t: 'Replace orphaned access groups', area: 'InfraSec', owner: 'alex', from: 'Directory services', min: 5760, urg: 28 },
  'SEC-220': { src: 'Jira', t: 'Assess new log archive policy', area: 'SecOps', owner: 'nia', from: 'Data platform', min: 4800, urg: 27 },
  'SEC-218': { src: 'Jira', t: 'Estimate identity boundary review', area: 'InfraSec', owner: 'alex', from: 'Identity platform', min: 5580, urg: 25 },
  'SLK-110': { src: 'Slack', t: 'Scope container signing rollout', area: 'DevSecOps', owner: 'sam', from: 'Release team', min: 3120, urg: 21 },
  'GH-211': { src: 'GitHub', t: 'Review CLI output redaction', area: 'Code review', owner: 'nia', from: 'Developer tools', min: 2160, urg: 20 },
  'SLK-108': { src: 'Slack', t: 'Confirm SOC escalation contacts', area: 'SecOps', owner: 'morgan', from: 'IT operations', min: 3900, urg: 9 },
  'SLK-106': { src: 'Slack', t: 'Confirm security review attendees', area: 'Code review', owner: 'jules', from: 'Product security', min: 3000, urg: 6 },
  'SLK-101': { src: 'Slack', t: 'Collect scanner feedback', area: 'Tooling', owner: 'jules', from: 'App teams', min: 2760, urg: 8 }
};

/* ---- signal topography (the app's brand art, animated) ---- */
function drawTopo(ctx, w, h, t, o) {
  const s = o.s, A = o.amp == null ? 1 : o.amp, ph = o.ph || 0;
  ctx.clearRect(0, 0, w, h);
  const bumps = [
    { u: 6 + 7 * Math.sin(t * .45 + ph), v: -3 + 4 * Math.cos(t * .31 + ph), a: 52, su: 55, sv: 34 },
    { u: -16 + 5 * Math.cos(t * .38 + ph), v: 4 + 3 * Math.sin(t * .5 + ph), a: 24, su: 30, sv: 37 },
    { u: 21 + 4 * Math.sin(t * .52 + 1 + ph), v: 7 + 3 * Math.cos(t * .4 + ph), a: 16, su: 22, sv: 29 }
  ];
  const z = (u, v) => { let q = 0; for (const b of bumps) q += b.a * Math.exp(-((u - b.u) * (u - b.u) / b.su + (v - b.v) * (v - b.v) / b.sv)); return q; };
  const pt = (u, v) => [o.ox + s * (5.25 * u + 3.65 * v), o.oy + s * (-1.44 * u + 2.25 * v - A * z(u, v))];
  const g = ctx.createLinearGradient(0, 0, w, 0);
  const a = o.alpha;
  g.addColorStop(0, `rgba(132,96,158,${a * .3})`); g.addColorStop(.35, `rgba(181,137,240,${a})`); g.addColorStop(.7, `rgba(206,171,253,${a})`); g.addColorStop(1, `rgba(163,131,200,${a * .5})`);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = g;
  for (let v = -25, i = 0; v <= 25; v += 1.55, i++) {
    ctx.lineWidth = (i % 3 === 0 ? 1.5 : 1.05) * (o.lw || 1);
    ctx.beginPath();
    for (let u = -48; u <= 48; u += .8) { const p = pt(u, v); if (u === -48) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(173,130,238,${a * .5})`; ctx.lineWidth = .9 * (o.lw || 1);
  for (let u = -48; u <= 48; u += 2.5) {
    ctx.beginPath();
    for (let v = -25; v <= 25; v += 1) { const p = pt(u, v); if (v === -25) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
    ctx.stroke();
  }
  if (o.pins) {
    const cols = ['#e7d2ff', '#d4afff', '#ffbf90'];
    bumps.forEach((b, i) => {
      const p = pt(b.u, b.v + (i === 0 ? 0 : 0)), hh = (26 + i * 6) * (o.pin || 1), blip = (Math.sin(t * 3 + i * 2) + 1) / 2;
      ctx.strokeStyle = cols[i]; ctx.globalAlpha = .75; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] - hh); ctx.stroke();
      ctx.globalAlpha = .22 + .2 * blip; ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(p[0], p[1] - hh, 13 + 6 * blip, 0, 7); ctx.fill();
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(p[0], p[1] - hh, 5, 0, 7); ctx.fill();
    });
  }
}
