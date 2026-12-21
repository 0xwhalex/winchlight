// WINCHLIGHT art — painted layered canvas: storm-night sky, moon, parallax
// knife ridges, glacier, blowing snow, god-ray searchlight, tent + climber.
// Palette shifts night-storm -> dawn with the storm's dawn factor.
import { makeRng } from './engine.js';

function roundRectish(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

export function sky(c, W, H, dawn = 0, t = 0) {
  const g = c.createLinearGradient(0, 0, 0, H);
  if (dawn > 0.5) { g.addColorStop(0, '#2c3e63'); g.addColorStop(0.55, '#7a6a86'); g.addColorStop(0.8, '#e8975a'); g.addColorStop(1, '#f7c489'); }
  else { g.addColorStop(0, '#060d1f'); g.addColorStop(0.5, '#10233f'); g.addColorStop(0.82, '#1d3a5c'); g.addColorStop(1, '#2a4a6e'); }
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // stars (fade at dawn)
  const rng = makeRng(99);
  c.fillStyle = `rgba(230,240,255,${0.85 * (1 - dawn)})`;
  for (let i = 0; i < 130; i++) { const x = rng() * W, y = rng() * H * 0.55; c.globalAlpha = 0.25 + rng() * 0.75; c.fillRect(x, y, 1.7, 1.7); }
  c.globalAlpha = 1;
  // moon with halo
  const mx = W * 0.83, my = H * 0.16;
  const halo = c.createRadialGradient(mx, my, 8, mx, my, 120);
  halo.addColorStop(0, `rgba(220,235,255,${0.5 * (1 - dawn * 0.7)})`); halo.addColorStop(1, 'rgba(220,235,255,0)');
  c.fillStyle = halo; c.fillRect(mx - 130, my - 130, 260, 260);
  c.fillStyle = dawn > 0.5 ? '#f7e3c2' : '#eaf2fc';
  c.beginPath(); c.arc(mx, my, 27, 0, 7); c.fill();
  c.fillStyle = 'rgba(160,180,205,0.5)';
  for (const [dx, dy, r] of [[-8, -6, 6], [9, 8, 4.5], [4, -13, 3.5]]) { c.beginPath(); c.arc(mx + dx, my + dy, r, 0, 7); c.fill(); }
  // storm cloud banks
  cloudBank(c, W, H * 0.06, 1, dawn, t * 6);
  cloudBank(c, W, H * 0.2, 0.7, dawn, 300 + t * 10);
}

function cloudBank(c, W, y, s, dawn, off) {
  const rng = makeRng(41);
  for (let i = 0; i < 16; i++) {
    const x = ((rng() * (W + 300) + off) % (W + 300)) - 150;
    const r = (46 + rng() * 80) * s;
    const g = c.createRadialGradient(x, y + rng() * 26, 4, x, y + 14, r);
    const col = dawn > 0.5 ? '90,80,105' : '16,28,48';
    g.addColorStop(0, `rgba(${col},0.55)`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y + 14, r, r * 0.36, 0, 0, 7); c.fill();
  }
}

// Elliptical soft glow: gradient squashed with the shape, so no hard rim.
// stops = [[offset, colour], ...]
export function softEllipse(c, x, y, rx, ry, stops) {
  c.save(); c.translate(x, y); c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 2, 0, 0, rx);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill();
  c.restore();
}

// Soft cloud bank wrapping a slope line: elongated, layered, translucent.
// Shared by ridge layers (mid-slope wrap) and the cockpit windshield.
export function cloudWrap(c, W, y, seed, dawn = 0, strength = 1) {
  const rng = makeRng(seed);
  for (let i = 0; i < 11; i++) {
    const x = rng() * W, yy = y + (rng() - 0.5) * 34, rx = 90 + rng() * 170, ry = 13 + rng() * 17;
    const col = dawn > 0.5 ? '246,214,196' : '196,218,242';
    softEllipse(c, x, yy, rx, ry, [[0, `rgba(${col},${0.17 * strength})`],
      [0.65, `rgba(${col},${0.09 * strength})`], [1, `rgba(${col},0)`]]);
    // brighter lit top edge on a few puffs
    if (i % 3 === 0) {
      c.strokeStyle = `rgba(${col},${0.09 * strength})`; c.lineWidth = 2;
      c.beginPath(); c.ellipse(x, yy - 2, rx * 0.72, ry * 0.8, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    }
  }
}

// One parallax ridge layer, painted as faceted mountains, not triangles:
// each slope is split into shaded facet strips that taper to a jagged talus
// skirt, snowfields run down gully tongues, ridge lines carry a cornice
// highlight + shadow, rock faces get hatch texture, and haze + a cloud bank
// wrap the mid-slopes. Far layer is paler (atmospheric perspective).
export function ridgeLayer(c, W, H, baseY, amp, seed, near, dawn = 0) {
  const rng = makeRng(seed);
  const summits = [];
  let x = -70;
  while (x < W + 90) { summits.push([x, baseY - amp * (0.42 + rng() * 0.88)]); x += 118 + rng() * 138; }
  const saddles = [];
  for (let i = 0; i < summits.length - 1; i++) {
    const [x1, y1] = summits[i], [x2, y2] = summits[i + 1];
    saddles.push([(x1 + x2) / 2 + (rng() - 0.5) * 34,
      Math.min(baseY + 16, Math.max(y1, y2) + amp * (0.20 + rng() * 0.24))]);
  }
  // palettes: [lit facets, shadow facets, snow, snow shadow, foothill, haze]
  const P = dawn > 0.5
    ? (near
      ? { lit: ['#7d7398', '#6d6288', '#8a7fa3', '#655a80'], sh: ['#4d4568', '#423a5c', '#574e74', '#3c3454'],
          snow: '#f3ddce', snowSh: '#cdb2c6', foot: '#453d5e', haze: '240,205,190' }
      : { lit: ['#968aa8', '#877b9c', '#a294b4', '#7e7194'], sh: ['#6a5f84', '#5e5478', '#74678e', '#564c70'],
          snow: '#f7e6d8', snowSh: '#dcc2d0', foot: '#5e5478', haze: '246,214,196' })
    : (near
      ? { lit: ['#33507c', '#2b456c', '#3a5a88', '#263e62'], sh: ['#182a46', '#13233c', '#1e3352', '#101e34'],
          snow: '#cfdff4', snowSh: '#93b1d6', foot: '#14253f', haze: '150,185,225' }
      : { lit: ['#46648f', '#3d5982', '#4f6f9c', '#375176'], sh: ['#2a4066', '#243a5e', '#314a74', '#203456'],
          snow: '#ddeaf8', snowSh: '#a9c3e2', foot: '#263c60', haze: '170,200,235' });
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // slopes: [summit, saddle, isLit] — light comes from the right (moon side),
  // so right-hand faces (summit -> saddle) are lit, left-hand faces shadow.
  const slopes = [];
  for (let i = 0; i < saddles.length; i++) {
    slopes.push([summits[i], saddles[i], true]);
    slopes.push([summits[i + 1], saddles[i], false]);
  }
  // foothill base: whole silhouette down to H, vertical gradient
  const fg = c.createLinearGradient(0, baseY - amp * 0.4, 0, H);
  fg.addColorStop(0, P.foot); fg.addColorStop(1, dawn > 0.5 ? '#332c4a' : '#0d1a2e');
  c.fillStyle = fg;
  c.beginPath(); c.moveTo(-80, H); c.lineTo(summits[0][0], summits[0][1]);
  for (let i = 0; i < saddles.length; i++) { c.lineTo(saddles[i][0], saddles[i][1]); c.lineTo(summits[i + 1][0], summits[i + 1][1]); }
  c.lineTo(W + 80, H); c.closePath(); c.fill();
  // facet strips per slope, tapering to a jagged talus skirt (no columns)
  for (const [sum, sad, lit] of slopes) {
    const shades = lit ? P.lit : P.sh;
    const dir = Math.sign(sad[0] - sum[0]) || 1;
    const N = 4;
    for (let k = 0; k < N; k++) {
      const t0 = k / N, t1 = (k + 1) / N;
      const p0 = lerp(sum, sad, t0), p1 = lerp(sum, sad, t1);
      const d0 = amp * (0.62 - t0 * 0.30) * (0.9 + ((k * 37 + seed) % 5) * 0.07);
      const d1 = amp * (0.62 - t1 * 0.30) * (0.9 + (((k + 1) * 37 + seed) % 5) * 0.07);
      const q0 = [p0[0] + dir * d0 * 0.34, p0[1] + d0];
      const q1 = [p1[0] + dir * d1 * 0.34, p1[1] + d1];
      const g = c.createLinearGradient(p0[0], p0[1], q0[0], q0[1]);
      g.addColorStop(0, shades[k % 4]); g.addColorStop(1, P.foot);
      c.fillStyle = g;
      c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]);
      c.lineTo(q1[0], q1[1]); c.lineTo(q0[0], q0[1]); c.closePath(); c.fill();
      // facet seam: thin darker line down the strip boundary
      c.strokeStyle = 'rgba(6,12,24,0.28)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(q1[0], q1[1]); c.stroke();
    }
    // rock hatch texture: short downslope strokes inside the face
    for (let k = 0; k < 13; k++) {
      const t = 0.16 + rng() * 0.8, p = lerp(sum, sad, t);
      const drop = 8 + rng() * 20, ox = p[0] + dir * (4 + rng() * 26);
      const oy = p[1] + 14 + rng() * amp * 0.34;
      c.strokeStyle = rng() > 0.45 ? 'rgba(8,16,30,0.22)' : `rgba(${P.haze},0.15)`;
      c.lineWidth = 1.3 + rng() * 1.3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + dir * drop * 0.85, oy + drop); c.stroke();
    }
    // snow gully streaks running down from the ridge line
    for (let k = 0; k < 3; k++) {
      const t = 0.10 + rng() * 0.55, p = lerp(sum, sad, t);
      const len = amp * (0.09 + rng() * 0.17);
      c.strokeStyle = lit ? 'rgba(232,244,255,0.20)' : 'rgba(190,214,242,0.14)';
      c.lineWidth = 1.6 + rng() * 1.8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(p[0], p[1] + 3);
      c.quadraticCurveTo(p[0] + dir * len * 0.20, p[1] + len * 0.55, p[0] + dir * len * 0.34, p[1] + len);
      c.stroke();
    }
  }
  // snowfields: irregular caps with tongues down both faces + cornice lines
  for (let i = 0; i < summits.length; i++) {
    const sum = summits[i];
    const left = i > 0 ? saddles[i - 1] : [sum[0] - 130, sum[1] + amp * 0.5];
    const right = i < saddles.length ? saddles[i] : [sum[0] + 130, sum[1] + amp * 0.5];
    const tongues = [0.30, 0.15, 0.25, 0.12, 0.22]; // jagged lower snow edge
    const sg = c.createLinearGradient(sum[0], sum[1], sum[0], sum[1] + amp * 0.34);
    sg.addColorStop(0, P.snow); sg.addColorStop(1, P.snowSh);
    c.fillStyle = sg;
    c.beginPath(); c.moveTo(...lerp(sum, left, tongues[0]));
    for (let k = 1; k < 3; k++) c.lineTo(...lerp(sum, left, tongues[k]));
    c.lineTo(sum[0], sum[1]);
    for (let k = 3; k < 5; k++) c.lineTo(...lerp(sum, right, tongues[k]));
    c.lineTo(...lerp(sum, right, tongues[0] * 0.92));
    // return along a scalloped edge under the summit
    c.quadraticCurveTo(sum[0] + 12, sum[1] + amp * 0.20, sum[0], sum[1] + amp * 0.155);
    c.quadraticCurveTo(sum[0] - 12, sum[1] + amp * 0.20, ...lerp(sum, left, tongues[0]));
    c.closePath(); c.fill();
    // gully shadow lines inside the snowfield
    c.strokeStyle = 'rgba(110,145,190,0.45)'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (const [sad, dir] of [[left, -1], [right, 1]]) {
      for (const t of [0.14, 0.26]) {
        const p = lerp(sum, sad, t);
        c.beginPath(); c.moveTo(sum[0] + dir * 3, sum[1] + 7);
        c.quadraticCurveTo(p[0], p[1] - 4, p[0] + dir * 5, p[1] + amp * 0.10); c.stroke();
      }
    }
    // cornice: bright lip on the lit ridge, blue shadow just under the lip
    const lip = lerp(sum, right, 0.30);
    c.strokeStyle = 'rgba(255,252,246,0.85)'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(sum[0] - 4, sum[1] + 1); c.lineTo(lip[0], lip[1]); c.stroke();
    c.strokeStyle = 'rgba(90,125,175,0.55)'; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(sum[0] + 2, sum[1] + 8); c.lineTo(lip[0] - 3, lip[1] + 7); c.stroke();
    const lipL = lerp(sum, left, 0.26);
    c.strokeStyle = 'rgba(230,242,255,0.5)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(sum[0] + 3, sum[1] + 1); c.lineTo(lipL[0], lipL[1]); c.stroke();
  }
  // ridge highlight lines along every arête
  for (const [sum, sad, lit] of slopes) {
    c.strokeStyle = lit ? `rgba(${P.haze},0.42)` : 'rgba(8,16,30,0.35)';
    c.lineWidth = lit ? 1.7 : 1.3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(sum[0], sum[1]); c.lineTo(sad[0], sad[1]); c.stroke();
  }
  // atmospheric haze settling in the valleys + cloud wrapping mid-slopes
  const hz = c.createLinearGradient(0, baseY - amp * 0.28, 0, Math.min(H, baseY + amp * 0.55));
  hz.addColorStop(0, `rgba(${P.haze},0)`);
  hz.addColorStop(0.55, `rgba(${P.haze},${near ? 0.10 : 0.20})`);
  hz.addColorStop(1, `rgba(${P.haze},0)`);
  c.fillStyle = hz; c.fillRect(0, baseY - amp * 0.28, W, amp * 0.83);
  cloudWrap(c, W, baseY - amp * 0.16, seed * 3 + 5, dawn, near ? 0.8 : 1.15);
}

// Foreground knife ridge the climber is on: big snow arête, cornice, rock teeth.
export function knifeRidge(c, W, H, peakX, peakY, dawn = 0, dim = 1) {
  // dim < 1 (cover): the lit face drops to a mid blue so the ridge reads as
  // terrain under the searchlight, not a bright slab stealing the foreground.
  const snowHi = dawn > 0.5 ? '#ffe9d9' : (dim < 1 ? '#8fabcc' : '#e8f2fd');
  const snowMid = dawn > 0.5 ? '#d9c4cf' : (dim < 1 ? '#54749c' : '#a9c4e2');
  const rock = dawn > 0.5 ? '#4c4662' : '#1a2942';
  // shadow (left) face
  const g1 = c.createLinearGradient(peakX - 420, peakY, peakX, H);
  g1.addColorStop(0, snowMid); g1.addColorStop(0.5, '#5f7ba3'); g1.addColorStop(1, rock);
  if (dawn > 0.5) { g1.addColorStop(0.5, '#9a8aa8'); }
  c.fillStyle = g1;
  c.beginPath(); c.moveTo(peakX - 460, H); c.quadraticCurveTo(peakX - 240, peakY + 90, peakX - 60, peakY + 16);
  c.lineTo(peakX, peakY); c.lineTo(peakX, H); c.closePath(); c.fill();
  // lit (right) face
  const g2 = c.createLinearGradient(peakX, peakY, peakX + 340, H);
  g2.addColorStop(0, snowHi); g2.addColorStop(0.55, snowMid);
  g2.addColorStop(1, dim < 1 && dawn <= 0.5 ? '#2e4a6e' : '#46618c');
  c.fillStyle = g2;
  c.beginPath(); c.moveTo(peakX, peakY); c.quadraticCurveTo(peakX + 150, peakY + 60, peakX + 330, H);
  c.lineTo(peakX, H); c.closePath(); c.fill();
  const rng = makeRng(7);
  // facet planes on the lit face: translucent wedges so it is not one slab
  c.save();
  c.beginPath(); c.moveTo(peakX, peakY); c.quadraticCurveTo(peakX + 150, peakY + 60, peakX + 330, H);
  c.lineTo(peakX, H); c.closePath(); c.clip();
  for (const [fx, tint] of [[36, 'rgba(255,255,255,0.13)'], [104, 'rgba(90,130,185,0.16)'],
    [178, 'rgba(255,255,255,0.08)'], [252, 'rgba(70,105,160,0.20)']]) {
    c.fillStyle = tint;
    c.beginPath(); c.moveTo(peakX + fx * 0.32, peakY + fx * 0.30);
    c.lineTo(peakX + fx + 58, H); c.lineTo(peakX + fx - 6, H); c.closePath(); c.fill();
  }
  // sastrugi: wind-carved parallel ribs sweeping across the lit face
  for (let i = 0; i < 34; i++) {
    const yy = peakY + 20 + i * ((H - peakY - 26) / 34) + rng() * 5;
    const xx = peakX + 4 + rng() * 60, len = 90 + rng() * 190;
    c.strokeStyle = i % 2 ? `rgba(255,255,255,${0.34 * dim})` : 'rgba(105,145,200,0.30)';
    c.lineWidth = 1.5 + rng() * 1.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(xx, yy);
    c.quadraticCurveTo(xx + len * 0.5, yy - 8 - rng() * 7, xx + len, yy + 3 + rng() * 8); c.stroke();
  }
  // blue shadow creases between snow ribs, lower face
  for (let i = 0; i < 12; i++) {
    const xx = peakX + 40 + rng() * 240, yy = peakY + 78 + rng() * (H - peakY - 96);
    c.strokeStyle = 'rgba(70,105,165,0.35)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 26, yy + 16, xx + 18, yy + 42); c.stroke();
  }
  c.restore();
  // shadow face: gully streaks + facet wedges, clipped to that face
  c.save();
  c.beginPath(); c.moveTo(peakX - 460, H); c.quadraticCurveTo(peakX - 240, peakY + 90, peakX - 60, peakY + 16);
  c.lineTo(peakX, peakY); c.lineTo(peakX, H); c.closePath(); c.clip();
  for (const [fx, tint] of [[-70, 'rgba(255,255,255,0.07)'], [-150, 'rgba(10,22,42,0.20)'], [-250, 'rgba(255,255,255,0.05)']]) {
    c.fillStyle = tint;
    c.beginPath(); c.moveTo(peakX + fx * 0.3, peakY + 14);
    c.lineTo(peakX + fx + 40, H); c.lineTo(peakX + fx - 70, H); c.closePath(); c.fill();
  }
  for (let i = 0; i < 16; i++) {
    const xx = peakX - 36 - rng() * 300, yy = peakY + 34 + rng() * 60, len = 50 + rng() * 110;
    c.strokeStyle = i % 3 ? 'rgba(16,32,58,0.36)' : 'rgba(210,230,252,0.26)';
    c.lineWidth = 2 + rng() * 2.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(xx, yy);
    c.quadraticCurveTo(xx - 12, yy + len * 0.55, xx - 26 - rng() * 20, yy + len); c.stroke();
  }
  c.restore();
  // cornice: overhanging lip, bright top, deep blue shadow band beneath it
  c.strokeStyle = 'rgba(84,120,175,0.75)'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(peakX - 92, peakY + 30); c.quadraticCurveTo(peakX - 18, peakY + 4, peakX + 70, peakY + 28); c.stroke();
  c.strokeStyle = snowHi; c.lineWidth = 5;
  c.beginPath(); c.moveTo(peakX - 88, peakY + 22); c.quadraticCurveTo(peakX - 20, peakY - 4, peakX + 66, peakY + 20); c.stroke();
  // arête edge highlights running down both ridges from the summit
  c.strokeStyle = 'rgba(255,253,248,0.75)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(peakX, peakY); c.quadraticCurveTo(peakX + 92, peakY + 34, peakX + 196, peakY + 104); c.stroke();
  c.strokeStyle = 'rgba(220,238,255,0.45)';
  c.beginPath(); c.moveTo(peakX, peakY); c.quadraticCurveTo(peakX - 110, peakY + 26, peakX - 238, peakY + 84); c.stroke();
  // rock outcrops: jagged, lit/shadow halves, snow plastered on top, scree below
  for (const [dx, dy, w, h] of [[-212, 104, 64, 54], [-110, 158, 50, 42], [112, 116, 60, 50], [196, 176, 46, 38], [52, 168, 38, 32]]) {
    const bx = peakX + dx, by = peakY + dy, tx = bx + w * 0.46, ty = by - h;
    c.fillStyle = dawn > 0.5 ? '#4c4662' : '#24365a'; // shadow half
    c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + w * 0.2, by - h * 0.52); c.lineTo(tx, ty);
    c.lineTo(tx + 3, by); c.closePath(); c.fill();
    c.fillStyle = dawn > 0.5 ? '#6a6284' : '#2c4266'; // lit half
    c.beginPath(); c.moveTo(tx, ty); c.lineTo(bx + w * 0.78, by - h * 0.44); c.lineTo(bx + w, by);
    c.lineTo(tx + 3, by); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(8,16,30,0.4)'; c.lineWidth = 1.3; // strata lines
    for (let k = 1; k < 4; k++) {
      c.beginPath(); c.moveTo(bx + 4, by - h * k * 0.24); c.lineTo(bx + w - 5, by - h * k * 0.20); c.stroke();
    }
    c.fillStyle = snowHi; // plastered snow cap, scalloped
    c.beginPath(); c.moveTo(tx - 11, ty + 17); c.lineTo(tx, ty); c.lineTo(tx + 12, ty + 18);
    c.lineTo(tx + 4, ty + 12); c.lineTo(tx - 3, ty + 20); c.closePath(); c.fill();
    c.fillStyle = 'rgba(20,34,58,0.5)'; // scree fan at the base
    for (let k = 0; k < 9; k++) {
      c.beginPath(); c.arc(bx + rng() * w, by + 3 + rng() * 12, 1.4 + rng() * 2.2, 0, 7); c.fill();
    }
  }
}

// Glacier valley floor with crevasses + basecamp lights far below.
export function glacier(c, W, H, dawn = 0) {
  const y = H * 0.9;
  const g = c.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, dawn > 0.5 ? '#cdb9c9' : '#54749c'); g.addColorStop(1, dawn > 0.5 ? '#8d7d99' : '#2c4566');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(0, y + 16);
  c.quadraticCurveTo(W * 0.3, y - 12, W * 0.58, y + 8);
  c.quadraticCurveTo(W * 0.82, y + 24, W, y + 4); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(190,225,255,0.5)'; c.lineWidth = 2;
  const rng = makeRng(23);
  for (let i = 0; i < 14; i++) {
    const x = rng() * W, yy = y + 14 + rng() * (H - y - 18);
    c.beginPath(); c.moveTo(x, yy); c.lineTo(x + 34 + rng() * 60, yy + 3); c.stroke();
  }
  // basecamp lights
  for (let i = 0; i < 16; i++) {
    const x = 60 + rng() * 300, yy = y + 22 + rng() * 26;
    c.fillStyle = 'rgba(255,196,110,0.9)'; c.beginPath(); c.arc(x, yy, 2.2, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,180,90,0.22)'; c.beginPath(); c.arc(x, yy, 7, 0, 7); c.fill();
  }
}

// Blowing snow streaks, wind-blown diagonally.
export function snowStreaks(c, W, H, t, density = 1, wind = 1) {
  const rng = makeRng(1234);
  c.strokeStyle = 'rgba(235,245,255,0.75)'; c.lineCap = 'round';
  const n = Math.round(150 * density);
  for (let i = 0; i < n; i++) {
    const speed = 130 + rng() * 240;
    const x = ((rng() * (W + 260) + t * speed * wind) % (W + 260)) - 130;
    const y = (rng() * H + t * (26 + rng() * 40)) % H;
    const len = 9 + rng() * 24;
    c.globalAlpha = 0.16 + rng() * 0.55; c.lineWidth = 1 + rng() * 1.7;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - len, y + len * 0.32); c.stroke();
  }
  c.globalAlpha = 1;
  // soft foreground flakes
  for (let i = 0; i < 42 * density; i++) {
    const x = ((rng() * W + t * 60 * wind) % W), y = (rng() * H + t * 44) % H;
    c.fillStyle = 'rgba(245,250,255,0.8)'; c.beginPath(); c.arc(x, y, 1.4 + rng() * 2.2, 0, 7); c.fill();
  }
}

// God-ray searchlight cone from (x1,y1) to a pool of light at (x2,y2).
export function searchlight(c, x1, y1, x2, y2, t = 0, spreadMul = 1) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const spread = (0.145 + Math.sin(t * 2.2) * 0.008) * spreadMul;
  const len = Math.hypot(x2 - x1, y2 - y1) * 1.06;
  const g = c.createLinearGradient(x1, y1, x2, y2);
  g.addColorStop(0, 'rgba(255,244,196,0.62)'); g.addColorStop(0.55, 'rgba(255,238,180,0.30)');
  g.addColorStop(1, 'rgba(255,232,165,0.10)');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x1, y1);
  c.lineTo(x1 + Math.cos(ang - spread) * len, y1 + Math.sin(ang - spread) * len);
  c.lineTo(x1 + Math.cos(ang + spread) * len, y1 + Math.sin(ang + spread) * len);
  c.closePath(); c.fill();
  // bright core
  const g2 = c.createLinearGradient(x1, y1, x2, y2);
  g2.addColorStop(0, 'rgba(255,252,230,0.75)'); g2.addColorStop(1, 'rgba(255,246,205,0.05)');
  c.fillStyle = g2;
  c.beginPath(); c.moveTo(x1, y1);
  c.lineTo(x1 + Math.cos(ang - spread * 0.42) * len, y1 + Math.sin(ang - spread * 0.42) * len);
  c.lineTo(x1 + Math.cos(ang + spread * 0.42) * len, y1 + Math.sin(ang + spread * 0.42) * len);
  c.closePath(); c.fill();
  // pool of light on the snow
  softEllipse(c, x2, y2, 98 * spreadMul, 30 * spreadMul, [[0, 'rgba(255,246,205,0.85)'],
    [0.6, 'rgba(255,238,180,0.35)'], [1, 'rgba(255,238,180,0)']]);
  // dust/snow motes inside the cone
  const rng = makeRng(55);
  c.fillStyle = 'rgba(255,250,225,0.9)';
  for (let i = 0; i < 46; i++) {
    const f = rng(), off = (rng() - 0.5) * spread * 1.7 * f * len;
    const px = x1 + Math.cos(ang) * len * f - Math.sin(ang) * off;
    const py = y1 + Math.sin(ang) * len * f + Math.cos(ang) * off;
    c.globalAlpha = 0.25 + rng() * 0.6; c.beginPath(); c.arc(px, py, 1.3 + rng() * 1.8, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

// Glowing target ring on the ridge + orange tent + waving climber + flare.
export function climberCamp(c, x, y, t = 0, s = 1, reach = false) {
  c.save(); c.translate(x, y); c.scale(s, s);
  // target ring
  const pulse = 1 + Math.sin(t * 3.4) * 0.05;
  c.strokeStyle = 'rgba(90,255,190,0.95)'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(0, 6, 74 * pulse, 21 * pulse, 0, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(90,255,190,0.4)'; c.lineWidth = 9;
  c.beginPath(); c.ellipse(0, 6, 74 * pulse, 21 * pulse, 0, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(200,255,230,0.9)'; c.lineWidth = 2.4;
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    c.beginPath();
    c.moveTo(Math.cos(a) * 60, 6 + Math.sin(a) * 16);
    c.lineTo(Math.cos(a) * 88, 6 + Math.sin(a) * 25); c.stroke();
  }
  // orange tent, half-buried, lamp glow inside
  const tg = c.createLinearGradient(-58, -30, -6, 8);
  tg.addColorStop(0, '#ff8a2a'); tg.addColorStop(1, '#c6530f');
  c.fillStyle = tg;
  c.beginPath(); c.moveTo(-60, 6); c.quadraticCurveTo(-34, -34, -8, 6); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,220,150,0.95)';
  c.beginPath(); c.moveTo(-42, 5); c.quadraticCurveTo(-33, -18, -24, 5); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(90,40,8,0.7)'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(-34, -30); c.lineTo(-34, 6); c.stroke();
  // tent pole arcs, seams, guy lines to pegs, snow skirt
  c.strokeStyle = 'rgba(120,52,10,0.75)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(-52, 6); c.quadraticCurveTo(-34, -26, -16, 6); c.stroke();
  c.beginPath(); c.moveTo(-44, 6); c.quadraticCurveTo(-33, -16, -23, 6); c.stroke();
  c.strokeStyle = 'rgba(235,244,255,0.65)'; c.lineWidth = 1.1;
  c.beginPath(); c.moveTo(-52, -8); c.lineTo(-72, 9); c.moveTo(-15, -9); c.lineTo(2, 9); c.stroke();
  c.fillStyle = '#39414b';
  c.fillRect(-74, 7, 4, 5); c.fillRect(0, 7, 4, 5);
  c.fillStyle = '#e8f2fd'; // snow drift against tent
  c.beginPath(); c.ellipse(-56, 7, 20, 6, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(-14, 8, 15, 5, 0, 0, 7); c.fill();
  // climber waving both arms: parka, fur hood, pack, harness, braced legs
  const wave = Math.sin(t * 6) * 0.5;
  c.fillStyle = '#7a2a20'; roundRectish(c, 26, -13, 9, 17, 3); c.fill(); // backpack
  c.strokeStyle = '#26324a'; c.lineWidth = 5.2; c.lineCap = 'round'; // braced legs
  c.beginPath(); c.moveTo(21, 6); c.lineTo(14, 13); c.lineTo(13, 21); c.stroke();
  c.beginPath(); c.moveTo(24, 6); c.lineTo(30, 13); c.lineTo(32, 21); c.stroke();
  c.fillStyle = '#141a24'; c.fillRect(8, 20, 9, 4); c.fillRect(28, 20, 9, 4); // boots
  const parka = c.createLinearGradient(15, -14, 30, 9);
  parka.addColorStop(0, '#e84a38'); parka.addColorStop(1, '#b02a20');
  c.fillStyle = parka; // torso, tapered
  c.beginPath(); c.moveTo(16, -13); c.lineTo(29, -13); c.lineTo(27, 8); c.lineTo(17, 8); c.closePath(); c.fill();
  c.fillStyle = '#f2e7d5'; c.fillRect(16.5, -3, 12, 2.6); // reflective band
  c.fillStyle = '#1d2126'; c.fillRect(16.5, 4, 11.5, 3.4); // harness belt
  c.fillStyle = '#c8d2de'; c.fillRect(21, 4.4, 3, 2.6); // buckle
  c.strokeStyle = '#d63c2e'; c.lineWidth = 5; // waving sleeves
  if (reach) {
    // near arm stretched out toward the incoming rescuer, far arm still up:
    // the contact moment, not just signalling.
    c.beginPath(); c.moveTo(17, -10); c.lineTo(4, -15); c.lineTo(-9, -20); c.stroke();
  } else {
    c.beginPath(); c.moveTo(17, -10); c.lineTo(8, -19); c.lineTo(9, -28 + wave * 7); c.stroke();
  }
  c.beginPath(); c.moveTo(28, -10); c.lineTo(36, -19); c.lineTo(37, -29 - wave * 7); c.stroke();
  c.fillStyle = '#26324a'; // mittens
  if (reach) { c.beginPath(); c.arc(-10, -20, 3.2, 0, 7); c.fill(); }
  else { c.beginPath(); c.arc(9, -29 + wave * 7, 3.2, 0, 7); c.fill(); }
  c.beginPath(); c.arc(37, -30 - wave * 7, 3.2, 0, 7); c.fill();
  c.fillStyle = '#f4c99b'; c.beginPath(); c.arc(22, -19, 5.6, 0, 7); c.fill(); // face
  c.strokeStyle = '#e8dcc8'; c.lineWidth = 3.4; // fur hood ring
  c.beginPath(); c.arc(22, -20, 6.6, Math.PI * 0.85, Math.PI * 2.15); c.stroke();
  c.fillStyle = '#26324a'; c.beginPath(); c.arc(22, -21.5, 6, Math.PI, 7); c.fill(); // hat
  // rope coil + planted ice axe at the feet
  c.strokeStyle = '#e8a33a'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(4, 21, 7, 3, 0, 0, 7); c.stroke();
  c.beginPath(); c.ellipse(4, 19.4, 5, 2.2, 0, 0, 7); c.stroke();
  c.strokeStyle = '#39414b'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(42, 22); c.lineTo(45, 4); c.stroke();
  c.beginPath(); c.moveTo(39, 3); c.lineTo(50, 1); c.stroke();
  const torch = c.createRadialGradient(22, -19, 1, 22, -19, 30);
  torch.addColorStop(0, 'rgba(255,250,215,0.95)'); torch.addColorStop(1, 'rgba(255,250,215,0)');
  c.fillStyle = torch; c.beginPath(); c.arc(22, -19, 30, 0, 7); c.fill();
  // red flare smoke
  c.fillStyle = '#ff4a3a'; c.beginPath(); c.arc(52, 14, 3.4, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,90,70,0.3)'; c.beginPath(); c.arc(52, 14, 12, 0, 7); c.fill();
  const rng = makeRng(31);
  for (let i = 0; i < 9; i++) {
    c.fillStyle = `rgba(255,${120 + i * 8},90,${0.34 - i * 0.033})`;
    c.beginPath(); c.arc(52 + i * 7 + rng() * 5, 10 - i * 8, 4 + i * 1.7, 0, 7); c.fill();
  }
  c.restore();
}
