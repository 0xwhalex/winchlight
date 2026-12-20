// WINCHLIGHT art — painted layered canvas: storm-night sky, moon, parallax
// knife ridges, glacier, blowing snow, god-ray searchlight, tent + climber.
// Palette shifts night-storm -> dawn with the storm's dawn factor.
import { makeRng } from './engine.js';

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

// One parallax ridge layer: jagged snow peaks with lit/shadow faces.
export function ridgeLayer(c, W, H, baseY, amp, seed, near, dawn = 0) {
  const rng = makeRng(seed);
  const pts = [];
  let x = -40;
  while (x < W + 60) { pts.push([x, baseY - amp * (0.3 + rng() * 0.95)]); x += 95 + rng() * 150; }
  const rock = dawn > 0.5 ? ['#5a5f7d', '#43486a'] : ['#1b2c47', '#121f36'];
  const snow = dawn > 0.5 ? '#f6e3d8' : '#c9dcf2';
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + amp * 0.34; // saddle
    // shadow face
    c.fillStyle = near ? rock[1] : rock[0];
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(mx, my); c.lineTo(mx, H); c.lineTo(x1, H); c.closePath(); c.fill();
    // lit face
    c.fillStyle = near ? '#27395a' : '#22365a';
    if (dawn > 0.5) c.fillStyle = '#6d6a8c';
    c.beginPath(); c.moveTo(mx, my); c.lineTo(x2, y2); c.lineTo(x2, H); c.lineTo(mx, H); c.closePath(); c.fill();
    // snow cap on the higher summit
    const [sx, sy] = y1 < y2 ? [x1, y1] : [x2, y2];
    c.fillStyle = snow;
    const cw = 15 + (Math.abs(sx) % 13);
    c.beginPath(); c.moveTo(sx - cw, sy + cw * 1.25); c.lineTo(sx, sy); c.lineTo(sx + cw * 1.15, sy + cw * 1.35);
    c.lineTo(sx + cw * 0.45, sy + cw * 1.05); c.lineTo(sx + 2, sy + cw * 1.5); c.lineTo(sx - cw * 0.4, sy + cw); c.closePath(); c.fill();
    // slope texture strokes
    c.strokeStyle = 'rgba(190,215,245,0.16)'; c.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const tx = sx - 30 + k * 26 + (Math.abs(sx * (k + 2)) % 17);
      c.beginPath(); c.moveTo(tx, sy + 44 + k * 22); c.lineTo(tx + 22, sy + 74 + k * 22); c.stroke();
    }
  }
}

// Foreground knife ridge the climber is on: big snow arête, cornice, rock teeth.
export function knifeRidge(c, W, H, peakX, peakY, dawn = 0) {
  const snowHi = dawn > 0.5 ? '#ffe9d9' : '#e8f2fd';
  const snowMid = dawn > 0.5 ? '#d9c4cf' : '#a9c4e2';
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
  g2.addColorStop(0, snowHi); g2.addColorStop(0.55, snowMid); g2.addColorStop(1, '#46618c');
  c.fillStyle = g2;
  c.beginPath(); c.moveTo(peakX, peakY); c.quadraticCurveTo(peakX + 150, peakY + 60, peakX + 330, H);
  c.lineTo(peakX, H); c.closePath(); c.fill();
  // cornice lip + wind scour lines
  c.strokeStyle = snowHi; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(peakX - 88, peakY + 22); c.quadraticCurveTo(peakX - 20, peakY - 4, peakX + 66, peakY + 20); c.stroke();
  c.strokeStyle = 'rgba(240,248,255,0.4)'; c.lineWidth = 2;
  const rng = makeRng(7);
  for (let i = 0; i < 22; i++) {
    const yy = peakY + 26 + rng() * (H - peakY - 40), xx = peakX - 200 + rng() * 380;
    c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 40, yy - 7, xx + 86, yy - 2); c.stroke();
  }
  // rock teeth through the snow
  c.fillStyle = rock;
  for (const [dx, dy, w, h] of [[-190, 96, 44, 66], [-96, 150, 34, 52], [120, 110, 40, 60], [196, 168, 30, 44]]) {
    c.beginPath(); c.moveTo(peakX + dx, peakY + dy); c.lineTo(peakX + dx + w / 2, peakY + dy - h);
    c.lineTo(peakX + dx + w, peakY + dy); c.closePath(); c.fill();
    c.fillStyle = snowHi; c.beginPath();
    c.moveTo(peakX + dx + w / 2 - 8, peakY + dy - h + 15); c.lineTo(peakX + dx + w / 2, peakY + dy - h);
    c.lineTo(peakX + dx + w / 2 + 9, peakY + dy - h + 16); c.closePath(); c.fill();
    c.fillStyle = rock;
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
export function searchlight(c, x1, y1, x2, y2, t = 0) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const spread = 0.145 + Math.sin(t * 2.2) * 0.008;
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
  const pool = c.createRadialGradient(x2, y2, 4, x2, y2, 96);
  pool.addColorStop(0, 'rgba(255,246,205,0.85)'); pool.addColorStop(0.6, 'rgba(255,238,180,0.35)');
  pool.addColorStop(1, 'rgba(255,238,180,0)');
  c.fillStyle = pool; c.beginPath(); c.ellipse(x2, y2, 98, 30, 0, 0, 7); c.fill();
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
export function climberCamp(c, x, y, t = 0, s = 1) {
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
  c.fillStyle = '#e8f2fd'; // snow drift against tent
  c.beginPath(); c.ellipse(-56, 7, 20, 6, 0, 0, 7); c.fill();
  // climber waving both arms, headtorch beam
  const wave = Math.sin(t * 6) * 0.5;
  c.strokeStyle = '#d63c2e'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(22, -12); c.lineTo(22, 8); c.stroke(); // torso
  c.lineWidth = 4.6;
  c.beginPath(); c.moveTo(22, -9); c.lineTo(10, -26 + wave * 7); c.stroke();
  c.beginPath(); c.moveTo(22, -9); c.lineTo(35, -27 - wave * 7); c.stroke();
  c.strokeStyle = '#26324a'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(22, 8); c.lineTo(16, 20); c.moveTo(22, 8); c.lineTo(29, 20); c.stroke();
  c.fillStyle = '#f4c99b'; c.beginPath(); c.arc(22, -19, 6, 0, 7); c.fill();
  c.fillStyle = '#26324a'; c.beginPath(); c.arc(22, -21, 6.2, Math.PI, 7); c.fill();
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
