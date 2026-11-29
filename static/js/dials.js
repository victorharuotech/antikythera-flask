// Desenho em canvas das quatro vistas: frente, verso, engrenagens e planta técnica.
// Só desenha: todo ângulo e contagem vem de uma amostra do servidor (/api/ephemeris),
// já interpolada para o instante atual.

const TAU = Math.PI * 2, D2R = Math.PI / 180;
const rad = d => d * D2R;
const mod = (a, n) => ((a % n) + n) % n;
const FD = '"EB Garamond", Georgia, serif', FM = '"JetBrains Mono", Menlo, monospace';

const ZOD = ['ΚΡΙΟΣ','ΤΑΥΡΟΣ','ΔΙΔΥΜΟΙ','ΚΑΡΚΙΝΟΣ','ΛΕΩΝ','ΠΑΡΘΕΝΟΣ','ΧΗΛΑΙ','ΣΚΟΡΠΙΟΣ','ΤΟΞΟΤΗΣ','ΑΙΓΟΚΕΡΩΣ','ΥΔΡΟΧΟΟΣ','ΙΧΘΥΕΣ'];
const EGY = ['ΘΩΘ','ΦΑΩΦΙ','ΑΘΥΡ','ΧΟΙΑΚ','ΤΥΒΙ','ΜΕΧΕΙΡ','ΦΑΜΕΝΩΘ','ΦΑΡΜΟΥΘΙ','ΠΑΧΩΝ','ΠΑΥΝΙ','ΕΠΙΦΙ','ΜΕΣΟΡΗ','ΕΠΑΓ'];
const NUM = ['Α','Β','Γ','Δ'];
const MESES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
export const PLANET_KEYS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'];
const RING = { saturn: 0.655, jupiter: 0.605, mars: 0.555, venus: 0.505, mercury: 0.455 };

// Disposição do verso: lado a lado quando há largura, empilhado no celular. Sem sobreposição.
export function backLayout(W, H) {
  const wide = W / H > 1.3;
  if (wide) {
    const R = Math.min(W / 2 * 0.45, H * 0.41);
    return { wide, R, met: { x: W * 0.25, y: H * 0.555 }, sar: { x: W * 0.75, y: H * 0.555 }, titleY: [H * 0.045, H * 0.045] };
  }
  const R = Math.min(W * 0.45, H / 2 * 0.40);
  return { wide, R, met: { x: W / 2, y: H * 0.285 }, sar: { x: W / 2, y: H * 0.785 }, titleY: [H * 0.025, H * 0.525] };
}

function jdToCal(jd) {
  const Z = Math.floor(jd + 0.5), F = jd + 0.5 - Z;
  let A = Z;
  if (Z >= 2299161) { const al = Math.floor((Z - 1867216.25) / 36524.25); A = Z + 1 + al - Math.floor(al / 4); }
  const B = A + 1524, C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
  const d = Math.floor(B - D - Math.floor(30.6001 * E) + F), m = E < 14 ? E - 1 : E - 13, y = m > 2 ? C - 4716 : C - 4715;
  return `${d} ${MESES[m - 1]} ${y > 0 ? y + ' d.C.' : (1 - y) + ' a.C.'}`;
}

export function readColors() {
  const css = getComputedStyle(document.documentElement), C = {};
  ['bg','bronze','bronze-hi','bronze-lo','plate','plate-hi','verdigris','ink','ink-muted','lunar','solar',
   'p-mercury','p-venus','p-mars','p-jupiter','p-saturn','bp-bg','bp-line','bp-faint','bp-grid','bp-accent'].forEach(k => C[k] = css.getPropertyValue('--' + k).trim());
  return C;
}

export function createPainter(ctx, C) {
  let W = 0, H = 0;
  const scr = deg => rad(deg) - Math.PI / 2; // 0° de Áries no topo, crescendo no sentido horário

  function circle(x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
  }
  function radial(cx, cy, a, r0, r1, color, lw) {
    const c = Math.cos(a), s = Math.sin(a);
    ctx.beginPath(); ctx.moveTo(cx + c * r0, cy + s * r0); ctx.lineTo(cx + c * r1, cy + s * r1);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.stroke();
  }
  function text(t, x, y, size, color, font, align = 'center', base = 'middle', maxW) {
    ctx.font = `${size}px ${font || FM}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
    if (maxW > 0) ctx.fillText(t, x, y, maxW); else ctx.fillText(t, x, y);
  }
  function arcText(t, cx, cy, r, mid, size, color) {
    ctx.font = `${size}px ${FD}`; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const chars = [...t], ws = chars.map(ch => ctx.measureText(ch).width + size * 0.12);
    const total = ws.reduce((a, b) => a + b, 0) / r;
    const flip = Math.sin(mid) > 0.15; // letras da metade de baixo ficam de pé
    let a = flip ? mid + total / 2 : mid - total / 2;
    chars.forEach((ch, i) => {
      const h = ws[i] / 2 / r; a += flip ? -h : h;
      ctx.save(); ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); ctx.rotate(flip ? a - Math.PI / 2 : a + Math.PI / 2);
      ctx.fillText(ch, 0, 0); ctx.restore();
      a += flip ? -h : h;
    });
  }
  function plateGrad(cx, cy, r) {
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r * 1.1);
    g.addColorStop(0, C['plate-hi']); g.addColorStop(0.65, C.plate); g.addColorStop(1, '#22180f');
    return g;
  }
  function pointer(cx, cy, a, len, color, width, tail) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(-(tail || 0), -width / 2); ctx.lineTo(len - width * 2.2, -width / 2); ctx.lineTo(len, 0);
    ctx.lineTo(len - width * 2.2, width / 2); ctx.lineTo(-(tail || 0), width / 2); ctx.closePath();
    ctx.fillStyle = color; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = width * 1.5; ctx.shadowOffsetY = width * 0.4; ctx.fill();
    ctx.restore();
  }
  function moonBall(x, y, r, elong) {
    circle(x, y, r, '#1b1d22', C['bronze-hi'], Math.max(1, r * 0.08));
    ctx.save(); ctx.translate(x, y); if (elong > 180) ctx.scale(-1, 1);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#f4f2ea'); g.addColorStop(1, '#b9bcc4');
    const k = Math.cos(rad(elong));
    ctx.beginPath(); ctx.arc(0, 0, r * 0.92, -Math.PI / 2, Math.PI / 2, false);
    ctx.ellipse(0, 0, Math.abs(r * 0.92 * k), r * 0.92, 0, Math.PI / 2, -Math.PI / 2, k > 0);
    ctx.fillStyle = g; ctx.fill(); ctx.restore();
  }

  /* ---------- Frente ---------- */
  function front(A) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.475, tick = Math.max(0.6, R / 400);
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    circle(cx, cy, R * 1.03, plateGrad(cx, cy, R), C['bronze-lo'], 2);
    // Anel egípcio, girado para que o dia de hoje fique sob o ponteiro da data
    const off = A.meanSun - A.eday / 365 * 360, eR0 = R * 0.865, eR1 = R;
    circle(cx, cy, eR1, null, C['bronze-hi'], 1.2); circle(cx, cy, eR0, null, C['bronze-hi'], 1.2);
    for (let j = 0; j < 365; j++) {
      const big = j % 30 === 0 && j <= 360;
      radial(cx, cy, scr(off + j / 365 * 360), big ? eR0 : eR1 - R * 0.035, eR1, big ? C['bronze-hi'] : 'rgba(239,199,146,.55)', big ? tick * 1.8 : tick);
    }
    const eSize = Math.max(7, R * 0.042);
    EGY.forEach((g, i) => { if (i < 12) arcText(g, cx, cy, R * 0.915, scr(off + (i * 30 + 15) / 365 * 360), eSize, C['bronze-hi']); });
    // Os 5 dias epagômenos ocupam só ~5° do anel: o nome vai no sentido do raio, onde cabe
    const ea = scr(off + 362.5 / 365 * 360), flipE = Math.cos(ea) < 0;
    ctx.save(); ctx.translate(cx + Math.cos(ea) * R * 0.932, cy + Math.sin(ea) * R * 0.932); ctx.rotate(flipE ? ea + Math.PI : ea);
    text('ΕΠΑΓ', 0, 0, Math.max(6, eSize * 0.62), C['bronze-hi'], FD, 'center', 'middle', R * 0.115);
    ctx.restore();
    // zodíaco
    const zR0 = R * 0.72, zR1 = eR0;
    ctx.beginPath(); ctx.arc(cx, cy, zR1, 0, TAU); ctx.arc(cx, cy, zR0, 0, TAU, true); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fill();
    circle(cx, cy, zR0, null, C['bronze-hi'], 1.2);
    for (let deg = 0; deg < 360; deg++) {
      if (deg % 30 !== 0 && R < 200 && deg % 5 !== 0) continue;
      const len = deg % 30 === 0 ? zR1 - zR0 : deg % 10 === 0 ? R * 0.04 : deg % 5 === 0 ? R * 0.028 : R * 0.016;
      radial(cx, cy, scr(deg), zR1 - len, zR1, deg % 30 === 0 ? C['bronze-hi'] : 'rgba(239,199,146,.5)', deg % 30 === 0 ? tick * 1.8 : tick);
    }
    ZOD.forEach((g, i) => arcText(g, cx, cy, R * 0.775, scr(i * 30 + 15), Math.max(7, R * 0.045), C.ink));
    PLANET_KEYS.forEach(k => circle(cx, cy, R * RING[k], null, 'rgba(239,199,146,.18)', 1));
    // linha dos nodos ("mão do dragão")
    const na = scr(A.node);
    ctx.save(); ctx.setLineDash([R * 0.02, R * 0.02]);
    radial(cx, cy, na, -R * 0.4, R * 0.4, 'rgba(111,179,162,.8)', Math.max(1, R * 0.006));
    ctx.restore();
    text('☊', cx + Math.cos(na) * R * 0.43, cy + Math.sin(na) * R * 0.43, Math.max(9, R * 0.045), C.verdigris, FD);
    text('☋', cx - Math.cos(na) * R * 0.43, cy - Math.sin(na) * R * 0.43, Math.max(9, R * 0.045), C.verdigris, FD);
    // planetas
    PLANET_KEYS.forEach(k => {
      const a = scr(A.planets[k]), r = R * RING[k], col = C['p-' + k];
      radial(cx, cy, a, r - R * 0.028, r + R * 0.028, col, Math.max(1, R * 0.006));
      const bx = cx + Math.cos(a) * r, by = cy + Math.sin(a) * r, br = R * 0.022;
      const g = ctx.createRadialGradient(bx - br * 0.4, by - br * 0.4, br * 0.1, bx, by, br);
      g.addColorStop(0, '#fff'); g.addColorStop(0.35, col); g.addColorStop(1, '#2a1d12');
      circle(bx, by, br, g, 'rgba(0,0,0,.5)', 1);
    });
    pointer(cx, cy, scr(A.meanSun), R * 0.97, C['bronze-lo'], Math.max(2, R * 0.012));       // ponteiro da data
    const sa = scr(A.sun);
    pointer(cx, cy, sa, R * 0.86, C.bronze, Math.max(3, R * 0.022), R * 0.08);                // Sol
    const sx = cx + Math.cos(sa) * R * 0.36, sy = cy + Math.sin(sa) * R * 0.36, sr = R * 0.045;
    const sg = ctx.createRadialGradient(sx - sr * 0.4, sy - sr * 0.4, sr * 0.1, sx, sy, sr);
    sg.addColorStop(0, '#fff6d8'); sg.addColorStop(0.5, C.solar); sg.addColorStop(1, '#8a5a1e');
    circle(sx, sy, sr, sg, '#5e3f24', 1);
    const ma = scr(A.moon);
    pointer(cx, cy, ma, R * 0.86, '#9aa3a8', Math.max(2.5, R * 0.016), R * 0.06);             // Lua
    moonBall(cx + Math.cos(ma) * R * 0.25, cy + Math.sin(ma) * R * 0.25, R * 0.055, A.elong);
    const hg = ctx.createRadialGradient(cx - R * 0.02, cy - R * 0.02, 0, cx, cy, R * 0.06);
    hg.addColorStop(0, C['bronze-hi']); hg.addColorStop(1, C['bronze-lo']);
    circle(cx, cy, R * 0.055, hg, '#2a1d12', 1);
    circle(cx, cy, R * 0.018, '#2a1d12');
  }

  /* ---------- Verso ---------- */
  function spiral(cx, cy, R, r0f, turns, N, pos, labelFn) {
    const r0 = R * r0f, r1 = R * 0.97, pitch = (r1 - r0) / turns, total = TAU * turns, rAt = f => r0 + pitch * f / TAU;
    // célula atual em destaque
    const cur = Math.floor(pos), fa = cur / N * total, fb = (cur + 1) / N * total;
    ctx.beginPath();
    for (let f = fa; f <= fb + 1e-6; f += (fb - fa) / 8) { const a = f - Math.PI / 2, r = rAt(f) + pitch / 2; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    for (let f = fb; f >= fa - 1e-6; f -= (fb - fa) / 8) { const a = f - Math.PI / 2, r = rAt(f) - pitch / 2; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    ctx.closePath(); ctx.fillStyle = 'rgba(239,199,146,.42)'; ctx.fill();
    // sulco
    ctx.strokeStyle = C['bronze-hi']; ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let f = 0; f <= total + 1e-6; f += 0.025) { const a = f - Math.PI / 2, r = rAt(f) + pitch / 2; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    ctx.stroke();
    ctx.beginPath();
    for (let f = 0; f <= TAU + 1e-6; f += 0.025) { const a = f - Math.PI / 2, r = rAt(f) - pitch / 2; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    ctx.stroke();
    for (let i = 0; i <= N; i++) { const f = i / N * total, r = rAt(f); radial(cx, cy, f - Math.PI / 2, r - pitch / 2, r + pitch / 2, 'rgba(239,199,146,.4)', 0.8); }
    for (let i = 0; i < N; i++) {
      const f = (i + 0.5) / N * total, r = rAt(f), lab = labelFn(i, r * total / N, pitch, i === cur);
      if (!lab) continue;
      const a = f - Math.PI / 2;
      ctx.save(); ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.rotate(a + Math.PI / 2);
      text(lab.text, 0, 0, lab.size, lab.color, lab.font);
      ctx.restore();
    }
    // ponteiro com seguidor que desliza pelo sulco
    const f = pos / N * total, a = f - Math.PI / 2, r = rAt(f);
    pointer(cx, cy, a, r1 + pitch * 0.5, C.bronze, Math.max(2.5, R * 0.022), R * 0.08);
    circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.max(3.5, pitch * 0.24), C['bronze-hi'], '#2a1d12', 1.2);
    circle(cx, cy, R * 0.045, C['bronze-lo'], '#2a1d12', 1);
  }
  function subDial(cx, cy, r, labels, frac, title) {
    circle(cx, cy, r, 'rgba(0,0,0,.28)', C['bronze-hi'], 1.2);
    const n = labels.length, cur = Math.floor(frac * n);
    for (let i = 0; i < n; i++) {
      if (i === cur) {
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, i / n * TAU - Math.PI / 2, (i + 1) / n * TAU - Math.PI / 2); ctx.closePath();
        ctx.fillStyle = 'rgba(239,199,146,.22)'; ctx.fill();
      }
      radial(cx, cy, i / n * TAU - Math.PI / 2, r * 0.22, r, 'rgba(239,199,146,.6)', 1);
    }
    labels.forEach((t, i) => { const a = (i + 0.5) / n * TAU - Math.PI / 2; text(t, cx + Math.cos(a) * r * 0.64, cy + Math.sin(a) * r * 0.64, Math.max(9, r * 0.27), i === cur ? C['bronze-hi'] : C.ink, FD); });
    pointer(cx, cy, frac * TAU - Math.PI / 2, r * 0.95, C.bronze, Math.max(1.5, r * 0.07), r * 0.14);
    circle(cx, cy, r * 0.1, C['bronze-lo']);
    const ts = Math.max(9, r * 0.19), ty = cy + r + Math.max(10, r * 0.24);
    ctx.font = `${ts}px ${FM}`; const tw = ctx.measureText(title).width + 10;
    ctx.fillStyle = 'rgba(30,21,12,.88)'; ctx.fillRect(cx - tw / 2, ty - ts * 0.75, tw, ts * 1.5);
    text(title, cx, ty, ts, C['ink-muted']);
  }
  function back(A, glyphs) {
    const L = backLayout(W, H), R = L.R, pad = Math.min(W, H) * 0.015;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, Math.min(W, H) * 0.03);
    ctx.fillStyle = plateGrad(W / 2, H / 2, Math.max(W, H) * 0.6); ctx.fill(); ctx.strokeStyle = C['bronze-lo']; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(239,199,146,.22)'; ctx.lineWidth = 1; ctx.beginPath();
    if (L.wide) { ctx.moveTo(W / 2, pad * 3); ctx.lineTo(W / 2, H - pad * 3); } else { ctx.moveTo(pad * 3, H / 2); ctx.lineTo(W - pad * 3, H / 2); }
    ctx.stroke();
    const t1 = Math.max(12, R * 0.075), t2 = Math.max(10, R * 0.052);
    // Metônico: 235 meses em 5 voltas; dentro, os mostradores dos Jogos e Calípico
    const met = Math.floor(A.met) + 1;
    text('ΜΕΤΩΝ · CICLO METÔNICO', L.met.x, L.titleY[0], t1, C['bronze-hi'], FD, 'center', 'top');
    text(`mês ${met} de 235 · ano ${Math.floor(A.met / (235 / 19)) + 1} de 19`, L.met.x, L.titleY[0] + t1 * 1.45, t2, C.ink, FM, 'center', 'top');
    spiral(L.met.x, L.met.y, R, 0.43, 5, 235, A.met, (i, arc, pitch, isCur) => {
      const size = Math.min(arc * 0.42, pitch * 0.42, 11);
      if (size < 5.5) return (i + 1) % 5 === 0 ? { text: String(i + 1), size: Math.min(arc * 0.85, 7), color: 'rgba(236,228,213,.6)' } : null;
      return { text: String(i + 1), size, color: isCur ? '#1a120a' : 'rgba(236,228,213,.62)' };
    });
    subDial(L.met.x - R * 0.19, L.met.y - R * 0.02, R * 0.15, NUM, A.games / 4, 'JOGOS');
    subDial(L.met.x + R * 0.19, L.met.y - R * 0.02, R * 0.15, NUM, A.cal / 940, 'CALÍPICO');
    // Saros: 223 meses em 4 voltas; dentro, o Exeligmo
    const sar = Math.floor(A.sar) + 1;
    text('ΣΑΡΟΣ · CICLO DE ECLIPSES', L.sar.x, L.titleY[1], t1, C['bronze-hi'], FD, 'center', 'top');
    ctx.font = `${t2}px ${FM}`;
    const l2 = `mês ${sar} de 223 · `, l3 = 'Σ lunar', l4 = '  Η solar';
    const w2 = ctx.measureText(l2).width, w3 = ctx.measureText(l3).width, w4 = ctx.measureText(l4).width;
    let x0 = L.sar.x - (w2 + w3 + w4) / 2; const y2 = L.titleY[1] + t1 * 1.45;
    text(l2, x0, y2, t2, C.ink, FM, 'left', 'top'); x0 += w2;
    text(l3, x0, y2, t2, C.lunar, FM, 'left', 'top'); x0 += w3;
    text(l4, x0, y2, t2, C.solar, FM, 'left', 'top');
    spiral(L.sar.x, L.sar.y, R, 0.36, 4, 223, A.sar, (i, arc, pitch, isCur) => {
      const g = glyphs && glyphs[i];
      if (!g || (!g.solar && !g.lunar)) return isCur ? null : ((i + 1) % 10 === 0 && arc > 9 ? { text: String(i + 1), size: Math.min(arc * 0.4, 8), color: 'rgba(236,228,213,.4)' } : null);
      const size = Math.max(8, Math.min(arc * 0.75, pitch * 0.5, 17));
      if (g.solar && g.lunar) return { text: 'ΣΗ', size: size * 0.75, color: isCur ? '#1a120a' : C.ink, font: FD };
      return g.lunar ? { text: 'Σ', size, color: isCur ? '#1a120a' : C.lunar, font: FD } : { text: 'Η', size, color: isCur ? '#1a120a' : C.solar, font: FD };
    });
    subDial(L.sar.x, L.sar.y - R * 0.02, R * 0.2, ['0 h', '+8 h', '+16 h'], A.exe / 669, 'EXELIGMO');
    if (!glyphs) text('carregando eclipses…', L.sar.x, L.sar.y + R * 1.02, t2 * 0.9, C['ink-muted']);
  }

  /* ---------- Engrenagens ---------- */
  function gear(x, y, n, m, ang, fill, label, outline) {
    const r = m * n / 2, ra = r + m * 0.9, rd = r - m * 1.1;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const t = ang + i / n * TAU, h = Math.PI / n;
      [[t - h * 0.55, rd], [t - h * 0.28, ra], [t + h * 0.28, ra], [t + h * 0.55, rd]].forEach(([a, rr], j) => {
        const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
        (i === 0 && j === 0) ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      });
      ctx.arc(x, y, rd, t + h * 0.55, ang + (i + 1) / n * TAU - h * 0.55);
    }
    ctx.closePath();
    if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = 1; ctx.stroke(); circle(x, y, r * 0.3, null, outline, 1); circle(x, y, Math.max(1.5, m * 1.2), outline); return; }
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, ra);
    g.addColorStop(0, C['bronze-hi']); g.addColorStop(1, fill);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(30,20,10,.7)'; ctx.lineWidth = 1; ctx.stroke();
    if (r > m * 6) {
      for (let k = 0; k < 4; k++) {
        const a0 = ang + k * TAU / 4 + 0.22, a1 = ang + (k + 1) * TAU / 4 - 0.22;
        ctx.beginPath(); ctx.arc(x, y, rd * 0.78, a0, a1); ctx.arc(x, y, r * 0.3, a1, a0, true); ctx.closePath();
        ctx.fillStyle = 'rgba(13,20,19,.72)'; ctx.fill();
      }
    }
    circle(x, y, Math.max(2, m * 1.6), '#2a1d12');
    if (label) {
      ctx.font = `${Math.max(10, m * 3.2)}px ${FM}`; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(13,20,19,.85)';
      ctx.strokeText(label.t, x + label.ox * m, y + label.oy * m); ctx.fillText(label.t, x + label.ox * m, y + label.oy * m);
    }
  }
  // Ângulo da roda B para que seus dentes encaixem nos da roda A (phi = direção entre os centros)
  const mesh = (aA, nA, nB, phi) => -(nA / nB) * (aA - phi) + phi + Math.PI + Math.PI / nB;
  function gears(A) {
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    const stacked = W / H < 1;
    const box = stacked ? { x: 0, y: 0, w: W, h: H * 0.58 } : { x: 0, y: 0, w: W * 0.62, h: H };
    const box2 = stacked ? { x: 0, y: H * 0.58, w: W, h: H * 0.42 } : { x: W * 0.62, y: 0, w: W * 0.38, h: H };
    const top = 50, bottom = 34;                       // espaço do título e da linha de voltas
    const T = { b2: 64, c1: 38, c2: 48, d1: 24, d2: 127, e2: 32 };
    const ac = 0, ad = -Math.PI / 3, ae = Math.PI / 5;
    const pb = [0, 0];
    const pc = [pb[0] + (T.b2 + T.c1) / 2 * Math.cos(ac), pb[1] + (T.b2 + T.c1) / 2 * Math.sin(ac)];
    const pd = [pc[0] + (T.c2 + T.d1) / 2 * Math.cos(ad), pc[1] + (T.c2 + T.d1) / 2 * Math.sin(ad)];
    const pe = [pd[0] + (T.d2 + T.e2) / 2 * Math.cos(ae), pd[1] + (T.d2 + T.e2) / 2 * Math.sin(ae)];
    const minX = Math.min(pb[0] - 34, pd[0] - 65), maxX = pe[0] + 18, minY = pd[1] - 65, maxY = Math.max(pd[1] + 65, pb[1] + 34);
    const m = Math.min((box.w - 32) / (maxX - minX), (box.h - top - bottom) / (maxY - minY));
    const ox = box.x + (box.w - (maxX - minX) * m) / 2 - minX * m, oy = box.y + top + (box.h - top - bottom - (maxY - minY) * m) / 2 - minY * m;
    const P = p => [ox + p[0] * m, oy + p[1] * m];
    const ab2 = rad(A.meanSun), ac1 = mesh(ab2, T.b2, T.c1, ac), ad1 = mesh(ac1, T.c2, T.d1, ad), ae2 = mesh(ad1, T.d2, T.e2, ae);
    const [bx, by] = P(pb), [cx, cy] = P(pc), [dx, dy] = P(pd), [ex, ey] = P(pe);
    gear(dx, dy, T.d2, m, ad1, '#7a5430', { t: 'd2 · 127', ox: 0, oy: 52 });
    gear(cx, cy, T.c2, m, ac1, '#7a5430', null);
    gear(bx, by, T.b2, m, ab2, '#8a6038', { t: 'b2 · 64', ox: 0, oy: 40 });
    gear(cx, cy, T.c1, m, ac1, '#946840', { t: 'c1 38 / c2 48', ox: 0, oy: -30 });
    gear(dx, dy, T.d1, m, ad1, '#946840', { t: 'd1 · 24', ox: 0, oy: -17 });
    gear(ex, ey, T.e2, m, ae2, '#946840', { t: 'e2 · 32', ox: 0, oy: 22 });
    text('TREM LUNAR', box.x + 16, box.y + 14, Math.max(11, W * 0.018), C['ink-muted'], FM, 'left', 'top');
    text('64/38 × 48/24 × 127/32 = 254/19 voltas por ano', box.x + 16, box.y + 14 + Math.max(15, W * 0.024), Math.max(12, W * 0.02), C.ink, FD, 'left', 'top', box.w - 32);
    const yrs = A.d / 365.2422;
    text(`b2 ${yrs.toFixed(2)} voltas · e2 ${(yrs * 254 / 19).toFixed(2)} voltas desde 2000`, box.x + 16, box.y + box.h - 10, Math.max(10, W * 0.016), C['ink-muted'], FM, 'left', 'bottom', box.w - 32);
    // pino e ranhura: k1 gira por igual; seu pino empurra a ranhura de k2, cujo eixo é deslocado
    const kr = Math.min(box2.w, box2.h) * (stacked ? 0.24 : 0.27), rp = kr * 0.6, ecc = rp * 0.11;
    const kx = box2.x + box2.w / 2, ky = stacked ? box2.y + 36 + kr * 1.05 : box2.y + box2.h * 0.47;
    const a1 = rad(A.M) - Math.PI / 2, pinX = kx + Math.cos(a1) * rp, pinY = ky + Math.sin(a1) * rp;
    const k2x = kx + ecc, k2y = ky, a2 = Math.atan2(pinY - k2y, pinX - k2x);
    gear(kx, ky, 50, kr * 2 / 50, a1, '#7a5430', null);
    ctx.save(); ctx.globalAlpha = 0.82; gear(k2x, k2y, 50, kr * 1.7 / 50, a2, '#a57a4c', null); ctx.restore();
    ctx.save(); ctx.translate(k2x, k2y); ctx.rotate(a2);
    ctx.fillStyle = '#1a120a'; ctx.beginPath(); ctx.roundRect(rp * 0.72, -kr * 0.045, rp * 0.5, kr * 0.09, kr * 0.045); ctx.fill(); ctx.restore();
    circle(pinX, pinY, kr * 0.04, C['bronze-hi'], '#2a1d12', 1);
    radial(kx, ky, a1, 0, kr * 0.95, 'rgba(111,179,162,.9)', 1.5);
    radial(k2x, k2y, a2, 0, kr * 0.95, C.solar, 1.5);
    const dev = mod((a2 - a1) / D2R + 180, 360) - 180;
    text('PINO E RANHURA · k1 / k2', kx, box2.y + 14, Math.max(11, W * 0.018), C['ink-muted'], FM, 'center', 'top');
    text(`Lua adiantada ${dev >= 0 ? '+' : '−'}${Math.abs(dev).toFixed(1)}°`, kx, ky + kr * 1.12, Math.max(12, W * 0.02), C.ink, FD, 'center', 'top');
    text('verde: k1 constante · dourado: saída de k2', kx, ky + kr * 1.12 + Math.max(18, W * 0.028), Math.max(10, W * 0.015), C['ink-muted'], FM, 'center', 'top', box2.w - 24);
  }

  /* ---------- Planta técnica ---------- */
  function planta(A) {
    const L = C['bp-line'], F = C['bp-faint'], AC = C['bp-accent'];
    ctx.fillStyle = C['bp-bg']; ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 12) { ctx.fillStyle = x % 60 === 0 ? C['bp-grid'] : 'rgba(160,200,255,.06)'; ctx.fillRect(x, 0, 1, H); }
    for (let y = 0; y < H; y += 12) { ctx.fillStyle = y % 60 === 0 ? C['bp-grid'] : 'rgba(160,200,255,.06)'; ctx.fillRect(0, y, W, 1); }
    ctx.strokeStyle = L; ctx.lineWidth = 1.5; ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.lineWidth = 0.6; ctx.strokeRect(15, 15, W - 30, H - 30);

    const wide = W / H > 1.1;
    const GAP = 55;                                   // mm entre as vistas
    const totalMM = 180 + 90 + 180 + GAP * 2;
    const viewTop = wide ? H * 0.13 : H * 0.09;
    const s = wide ? Math.min((H * 0.56) / 340, (W * 0.86) / totalMM) : Math.min((H * 0.42) / 340, (W * 0.86) / totalMM);
    const x0 = (W - totalMM * s) / 2;
    const fx = x0, sx = x0 + (180 + GAP) * s, bx = sx + (90 + GAP) * s, y0 = viewTop;
    const P = (vx, mmx, mmy) => [vx + mmx * s, y0 + mmy * s];
    const fs = Math.max(8, Math.min(12, s * 34));      // tamanho de fonte das cotas

    function line(x1, y1, x2, y2, c = L, w = 1, dash) {
      ctx.save(); if (dash) ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); ctx.restore();
    }
    function arrow(x, y, ang) {
      const k = 6; ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x - k * Math.cos(ang - 0.35), y - k * Math.sin(ang - 0.35)); ctx.lineTo(x - k * Math.cos(ang + 0.35), y - k * Math.sin(ang + 0.35));
      ctx.closePath(); ctx.fillStyle = L; ctx.fill();
    }
    function dim(x1, y1, x2, y2, label, off) {   // cota com linhas de chamada
      const ang = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(ang) * off, ny = Math.cos(ang) * off;
      line(x1, y1, x1 + nx * 1.15, y1 + ny * 1.15, F, 0.7); line(x2, y2, x2 + nx * 1.15, y2 + ny * 1.15, F, 0.7);
      const ax = x1 + nx, ay = y1 + ny, bx2 = x2 + nx, by2 = y2 + ny;
      line(ax, ay, bx2, by2, L, 0.9); arrow(bx2, by2, ang); arrow(ax, ay, ang + Math.PI);
      ctx.save(); ctx.translate((ax + bx2) / 2, (ay + by2) / 2); let r = ang; if (r > Math.PI / 2 || r < -Math.PI / 2) r += Math.PI; ctx.rotate(r);
      const tw = ctx.measureText(label).width; ctx.font = `${fs}px ${FM}`;
      ctx.fillStyle = C['bp-bg']; ctx.fillRect(-ctx.measureText(label).width / 2 - 3, -fs * 0.7, ctx.measureText(label).width + 6, fs * 1.4);
      text(label, 0, 0, fs, L); ctx.restore(); void tw;
    }
    function callout(n, px, py, lx, ly) {
      line(px, py, lx, ly, L, 0.8); circle(px, py, 2, L);
      const r = Math.max(7, fs * 0.85); circle(lx, ly, r, C['bp-bg'], L, 1); text(String(n), lx, ly + 0.5, r * 1.15, L);
    }
    function viewTitle(t, vx, wmm) { text(t, vx + wmm * s / 2, y0 - fs * 1.6, fs * 1.05, L, FM, 'center', 'bottom', wmm * s + GAP * s * 0.8); line(vx, y0 - fs * 1.2, vx + wmm * s, y0 - fs * 1.2, F, 0.6); }

    // Vista frontal
    viewTitle('VISTA FRONTAL', fx, 180);
    ctx.strokeStyle = L; ctx.lineWidth = 1.4; ctx.strokeRect(fx, y0, 180 * s, 340 * s);
    [[10, 62], [278, 330]].forEach(([a, b]) => {                // placas de inscrição (parapegma)
      ctx.lineWidth = 0.8; ctx.strokeRect(fx + 12 * s, y0 + a * s, 156 * s, (b - a) * s);
      for (let yy = a + 7; yy < b - 3; yy += 6) line(fx + 18 * s, y0 + yy * s, fx + (150 - (yy * 7) % 40) * s, y0 + yy * s, F, 0.6, [2, 2]);
    });
    const [dcx, dcy] = P(fx, 90, 170);
    [78, 70, 60, 54, 49, 44, 39].forEach((r, i) => circle(dcx, dcy, r * s, null, i < 3 ? L : F, i < 3 ? 1.1 : 0.6));
    for (let k = 0; k < 12; k++) radial(dcx, dcy, scr(k * 30), 60 * s, 70 * s, L, 0.8);
    for (let k = 0; k < 73; k++) radial(dcx, dcy, scr(A.meanSun - A.eday / 365 * 360 + k * 5 * 360 / 365), 74 * s, 78 * s, F, 0.6);
    line(dcx, dcy, dcx + Math.cos(scr(A.sun)) * 66 * s, dcy + Math.sin(scr(A.sun)) * 66 * s, AC, 1.8);
    line(dcx, dcy, dcx + Math.cos(scr(A.moon)) * 66 * s, dcy + Math.sin(scr(A.moon)) * 66 * s, AC, 1.1);
    circle(dcx + Math.cos(scr(A.moon)) * 24 * s, dcy + Math.sin(scr(A.moon)) * 24 * s, 4 * s, C['bp-bg'], AC, 1.1);
    circle(dcx, dcy, 3 * s, L);
    line(dcx - 86 * s, dcy, dcx + 86 * s, dcy, F, 0.5, [8, 3, 2, 3]); line(dcx, dcy - 86 * s, dcx, dcy + 86 * s, F, 0.5, [8, 3, 2, 3]);
    // manivela na lateral direita
    const [kx, ky] = P(fx, 180, 170), ka = rad(A.meanSun * 4);
    line(kx, ky, kx + 14 * s, ky, L, 1.4); circle(kx + 14 * s, ky, 11 * s, null, L, 1);
    line(kx + 14 * s, ky, kx + 14 * s + Math.cos(ka) * 11 * s, ky + Math.sin(ka) * 11 * s, AC, 1.6);
    circle(kx + 14 * s + Math.cos(ka) * 11 * s, ky + Math.sin(ka) * 11 * s, 2.5 * s, AC);
    dim(fx, y0 + 340 * s, fx + 180 * s, y0 + 340 * s, '180 mm', 16);
    dim(fx, y0 + 340 * s, fx, y0, '340 mm', 16);
    callout(1, kx + 22 * s, ky - 8 * s, kx + 34 * s, ky - 40 * s);
    callout(2, dcx + Math.cos(scr(300)) * 65 * s, dcy + Math.sin(scr(300)) * 65 * s, fx - 4 * s, y0 + 82 * s);
    callout(3, dcx + Math.cos(scr(40)) * 76 * s, dcy + Math.sin(scr(40)) * 76 * s, fx + 168 * s, y0 + 78 * s);
    callout(8, fx + 150 * s, y0 + 30 * s, fx + 172 * s, y0 + 4 * s);

    // Corte lateral
    viewTitle('CORTE A–A', sx, 90);
    ctx.strokeStyle = L; ctx.lineWidth = 1.4; ctx.strokeRect(sx, y0, 90 * s, 340 * s);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, y0, 90 * s, 340 * s); ctx.clip();
    for (let k = -340; k < 90; k += 9) line(sx + k * s, y0 + 340 * s, sx + (k + 340) * s, y0, 'rgba(160,200,255,.12)', 0.6);
    ctx.restore();
    ctx.fillStyle = C['bp-bg'];
    ctx.fillRect(sx + 6 * s, y0 + 4 * s, 78 * s, 332 * s);
    [[8, 'placa frontal'], [80, 'placa traseira']].forEach(([zx]) => { ctx.fillStyle = 'rgba(160,200,255,.25)'; ctx.fillRect(sx + (zx - 1.5) * s, y0 + 6 * s, 3 * s, 328 * s); });
    const layers = [ // [z mm, centro y mm, raio mm, nome]
      [24, 170, 65, 'b1'], [34, 120, 22, 'c'], [42, 96, 32, 'd'], [52, 228, 55, 'e3'], [60, 150, 13, 'k'], [70, 112, 24, 'n'],
    ];
    layers.forEach(([z, cy, r, name], i) => {
      const [gx, gy] = P(sx, z, cy);
      line(sx + 8 * s, gy, sx + 80 * s, gy, F, 0.6, [6, 3, 1.5, 3]);   // eixo
      ctx.fillStyle = 'rgba(225,238,255,.85)'; ctx.fillRect(gx - 1.2 * s, gy - r * s, 2.4 * s, r * 2 * s);
      if (i === 0 || i === 3 || i === 4) text(name, gx + 4 * s, gy - r * s - fs * 0.6, fs * 0.9, L, FM, 'left', 'bottom');
    });
    dim(sx, y0 + 340 * s, sx + 90 * s, y0 + 340 * s, '90 mm', 16);
    callout(4, ...P(sx, 60, 150), sx + 104 * s, y0 + 128 * s);
    callout(5, ...P(sx, 24, 120), sx - 14 * s, y0 + 60 * s);

    // Vista posterior
    viewTitle('VISTA POSTERIOR', bx, 180);
    ctx.strokeStyle = L; ctx.lineWidth = 1.4; ctx.strokeRect(bx, y0, 180 * s, 340 * s);
    const drawSpiral = (cyMM, r0, r1, turns, N, pos) => {
      const [cx, cy] = P(bx, 90, cyMM), pitch = (r1 - r0) / turns;
      ctx.beginPath();
      for (let f = 0; f <= TAU * turns; f += 0.04) { const rr = (r0 + pitch * f / TAU) * s; ctx.lineTo(cx + Math.cos(f - Math.PI / 2) * rr, cy + Math.sin(f - Math.PI / 2) * rr); }
      ctx.strokeStyle = L; ctx.lineWidth = 0.9; ctx.stroke();
      const f = pos / N * TAU * turns, rr = (r0 + pitch * f / TAU) * s, a = f - Math.PI / 2;
      line(cx, cy, cx + Math.cos(a) * r1 * s, cy + Math.sin(a) * r1 * s, AC, 1.6);
      circle(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.6 * s, AC);
      circle(cx, cy, 2.5 * s, L);
      return [cx, cy];
    };
    const [mx, my] = drawSpiral(92, 32, 76, 5, 235, A.met);
    circle(mx - 15 * s, my, 10 * s, null, F, 0.8); circle(mx + 15 * s, my, 10 * s, null, F, 0.8);
    const [rx, ry] = drawSpiral(252, 26, 76, 4, 223, A.sar);
    circle(rx, ry, 15 * s, null, F, 0.8);
    dim(bx + 180 * s, y0 + 340 * s, bx + 180 * s, y0, '340 mm', -16);
    callout(6, mx + Math.cos(-0.6) * 70 * s, my + Math.sin(-0.6) * 70 * s, bx + 196 * s, y0 + 20 * s);
    callout(7, rx + Math.cos(0.5) * 72 * s, ry + Math.sin(0.5) * 72 * s, bx + 196 * s, y0 + 300 * s);

    // Legenda e carimbo
    const by0 = y0 + 340 * s + Math.max(40, fs * 4);
    const legend = [
      '1 Manivela · uma volta de b1 = 1 ano', '2 Zodíaco · ΖΩΙΔΙΑΚΟΣ ΚΥΚΛΟΣ', '3 Calendário egípcio · 365 dias',
      '4 Trem lunar · 254/19 com pino e ranhura', '5 Roda principal b1 · 1 volta por ano', '6 Espiral metônica · 235 meses',
      '7 Espiral de Saros · 223 meses', '8 Placas de inscrição · ΠΑΡΑΠΗΓΜΑ',
    ];
    const blockW = wide ? Math.min(W * 0.36, 380) : W - 50;
    const blockX = wide ? W - 25 - blockW : 25, blockH = Math.min(H - by0 - 25, fs * 10.5);
    const legX = wide ? 30 : 25, legY = wide ? by0 : by0 + blockH + fs;
    // Legenda: duas colunas só quando o texto mais longo cabe em cada uma
    ctx.font = `${fs}px ${FM}`;
    const longest = Math.max(...legend.map(l => ctx.measureText(l).width));
    const lh = Math.max(fs, wide ? 0 : 10.5) * 1.55, room = wide ? blockX - legX - 24 : W - legX - 25;
    const tallFit = legY + fs * 1.6 + legend.length * lh <= H - 20;             // cabe numa coluna só?
    const cols = tallFit ? 1 : 2, colW = room / cols;
    const lfs = wide ? Math.min(fs, fs * (colW - 16) / longest) : Math.max(fs, 10.5);  // no celular, legível e comprimida só se precisar
    text('LEGENDA', legX, legY, fs, F, FM, 'left', 'top');
    legend.forEach((l, i) => {
      const c = cols === 2 ? Math.floor(i / 4) : 0, r = cols === 2 ? i % 4 : i;
      if (legY + fs * 1.6 + r * lh > H - 20) return;
      text(l, legX + c * colW, legY + fs * 1.6 + r * lh, lfs, L, FM, 'left', 'top', colW - 12);
    });
    // Carimbo: cinco linhas, uma informação por linha (só a quarta é dividida)
    const ty = by0, rowH = blockH / 5, small = Math.min(fs * 0.85, rowH * 0.45);
    ctx.strokeStyle = L; ctx.lineWidth = 1.2; ctx.strokeRect(blockX, ty, blockW, blockH);
    for (let i = 1; i < 5; i++) line(blockX, ty + rowH * i, blockX + blockW, ty + rowH * i, L, 0.6);
    line(blockX + blockW * 0.55, ty + rowH * 3, blockX + blockW * 0.55, ty + rowH * 4, L, 0.6);
    const full = blockW - 16, left = blockW * 0.55 - 16, right = blockW * 0.45 - 16;
    text('MECANISMO DE ANTICÍTERA', blockX + 8, ty + rowH / 2, Math.min(fs * 1.3, rowH * 0.6), L, FM, 'left', 'middle', full);
    text('ΜΗΧΑΝΙΣΜΟΣ ΤΩΝ ΑΝΤΙΚΥΘΗΡΩΝ', blockX + 8, ty + rowH * 1.5, Math.min(fs * 1.15, rowH * 0.6), L, FD, 'left', 'middle', full);
    text('82 FRAGMENTOS · 30 ENGRENAGENS SOBREVIVENTES', blockX + 8, ty + rowH * 2.5, small, L, FM, 'left', 'middle', full);
    text('BRONZE · CAIXA DE MADEIRA', blockX + 8, ty + rowH * 3.5, small, L, FM, 'left', 'middle', left);
    text('ESQUEMÁTICO · FOLHA 1/1', blockX + blockW * 0.55 + 8, ty + rowH * 3.5, small, F, FM, 'left', 'middle', right);
    text(`PONTEIROS EM ${jdToCal(A.jd).toUpperCase()}`, blockX + 8, ty + rowH * 4.5, small, AC, FM, 'left', 'middle', full);
  }

  return {
    setSize(w, h) { W = w; H = h; },
    draw(view, sample, glyphs) {
      if (view === 'front') front(sample);
      else if (view === 'back') back(sample, glyphs);
      else if (view === 'gears') gears(sample);
      else planta(sample);
    },
  };
}
