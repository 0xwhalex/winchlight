// WINCHLIGHT chart — painted Vesper Range wall chart (not a grid): 28 named
// peaks, 14 rescue pins with routes to St. Anselm, refits + feats panels.
import { PEAKS, RESCUES, REFITS, FEATS, HELIS, STORMS } from './data.js';
import { roundRect } from './heli.js';
import { makeRng } from './engine.js';
import { titleBlock, countsStrip, W, H } from './render.js';

const X0 = 56, X1 = 880, YBASE = 392;
const px = (x) => X0 + (x / 22800) * (X1 - X0);
const py = (alt) => YBASE - ((alt - 1750) / 1850) * 238;

export function drawChart(c, career, t = 0) {
  // parchment-night chart board
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#12233d'); g.addColorStop(1, '#0a1626');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const rng = makeRng(8);
  c.fillStyle = 'rgba(230,240,255,0.7)';
  for (let i = 0; i < 90; i++) c.fillRect(rng() * W, rng() * 200, 1.6, 1.6);
  // glacier river winding through the valley
  c.strokeStyle = 'rgba(110,190,240,0.75)'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(X0 - 10, YBASE + 26);
  for (let i = 1; i <= 8; i++) c.quadraticCurveTo(px(i * 2850 - 1400), YBASE + 6 + (i % 2) * 30, px(i * 2850), YBASE + 22);
  c.stroke();
  // painted peaks: every one of the 28, varied height/width, snow caps
  PEAKS.forEach((p, i) => {
    const x = px(p.x), y = py(p.alt), w = 30 + (p.alt % 7) * 3.4;
    const sh = c.createLinearGradient(x - w, y, x, YBASE);
    sh.addColorStop(0, '#8fb0d8'); sh.addColorStop(1, '#33507c');
    c.fillStyle = sh;
    c.beginPath(); c.moveTo(x - w, YBASE); c.lineTo(x, y); c.lineTo(x, YBASE); c.closePath(); c.fill();
    const li = c.createLinearGradient(x, y, x + w, YBASE);
    li.addColorStop(0, '#e6f0fc'); li.addColorStop(1, '#5d7fae');
    c.fillStyle = li;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, YBASE); c.lineTo(x, YBASE); c.closePath(); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.moveTo(x - 9, y + 15); c.lineTo(x, y); c.lineTo(x + 10, y + 16);
    c.lineTo(x + 3, y + 11); c.lineTo(x - 3, y + 17); c.closePath(); c.fill();
    // facet seams + gully strokes so chart peaks are not flat triangles
    c.strokeStyle = 'rgba(20,40,70,0.35)'; c.lineWidth = 1.3; c.lineCap = 'round';
    for (const f of [-0.55, -0.25, 0.3, 0.6]) {
      c.beginPath(); c.moveTo(x + f * w * 0.35, y + (YBASE - y) * 0.30);
      c.lineTo(x + f * w, YBASE - 6); c.stroke();
    }
    c.strokeStyle = 'rgba(235,246,255,0.5)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * 0.55, y + (YBASE - y) * 0.55); c.stroke();
  });
  // hospital pad + basecamp
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(px(0), YBASE + 4, 7, 0, 7); c.fill();
  c.fillStyle = '#0a1626'; c.font = '900 10px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText('H', px(0), YBASE + 8);
  c.fillStyle = '#ffe1a8'; c.font = 'bold 12px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText('St. Anselm pad', px(0) + 12, YBASE + 8);
  // 14 rescue pins + dashed routes home
  RESCUES.forEach((r, i) => {
    const p = PEAKS[r.peak], x = px(p.x), y = py(p.alt);
    const done = career.done.includes(i);
    c.strokeStyle = done ? 'rgba(90,255,190,0.55)' : 'rgba(255,180,90,0.5)';
    c.lineWidth = 1.6; c.setLineDash([5, 5]);
    c.beginPath(); c.moveTo(x, y - 4);
    c.quadraticCurveTo((x + px(0)) / 2, Math.min(y, YBASE) - 66, px(0), YBASE); c.stroke();
    c.setLineDash([]);
    c.fillStyle = done ? '#5affbe' : '#ffb45a';
    c.beginPath(); c.arc(x, y - 6, 8.5, 0, 7); c.fill();
    c.fillStyle = '#14202f'; c.font = '900 10px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText(String(i + 1), x, y - 2.5);
  });
  // all 28 peak labels, drawn last over routes/pins with a dark halo so they
  // stay readable; three staggered tiers + a leader tick keep neighbours apart
  PEAKS.forEach((p, i) => {
    const x = px(p.x), y = py(p.alt);
    const tier = i % 3;
    const lift = 14 + tier * 22 - (y < 200 ? tier * 7 : 0);
    const flip = i >= 26; // last peaks: label runs up-left, clear of the panels
    const lx = flip ? x + 4 : x + 9 - tier * 3, ly = y - lift;
    c.strokeStyle = 'rgba(190,220,250,0.55)'; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(x + 3, y - 7); c.lineTo(lx - 2, ly + 3); c.stroke();
    c.save(); c.translate(lx, ly); c.rotate(-0.40);
    c.font = 'bold 10.5px system-ui, sans-serif'; c.textAlign = flip ? 'right' : 'left';
    c.strokeStyle = 'rgba(8,18,34,0.88)'; c.lineWidth = 3.4; c.lineJoin = 'round';
    c.strokeText(p.name, 0, 0);
    c.fillStyle = 'rgba(228,240,254,0.97)';
    c.fillText(p.name, 0, 0);
    c.restore();
  });
  // storm bands legend
  STORMS.forEach((st, i) => {
    const x = 70 + i * 230, y = 96;
    c.fillStyle = ['rgba(120,180,240,0.85)', 'rgba(240,248,255,0.95)', 'rgba(255,170,90,0.9)'][i];
    roundRect(c, x, y, 16, 16, 4); c.fill();
    c.fillStyle = '#eaf3fd'; c.font = 'bold 14px system-ui, sans-serif'; c.textAlign = 'left';
    c.fillText(`${st.name} · wind ${st.wind} m/s`, x + 24, y + 14);
  });
  // right panels: refits / feats / helicopters
  panel(c, 908, 96, 344, 150, `REFITS  ${career.refits.length}/24`, REFITS.slice(0, 6).map((r) =>
    `${career.refits.includes(r.id) ? '▣' : '▢'} ${r.name} — ${r.cost}`));
  panel(c, 908, 258, 344, 118, `FEATS  ${career.feats.length}/30`,
    FEATS.slice(0, 4).map((f) => `${career.feats.includes(f.id) ? '★' : '☆'} ${f.name}`));
  c.fillStyle = 'rgba(6,16,30,0.8)'; roundRect(c, 908, 386, 344, 52, 9); c.fill();
  c.fillStyle = '#dcecfb'; c.font = 'bold 13px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText(HELIS.map((h) => h.name.split(' ')[0]).join('  ·  ') + '  — 4 helicopters', 924, 408);
  c.fillStyle = '#ffd98a'; c.fillText(`Scrip: ${career.scrip}   Rescues home: ${career.done.length}/14`, 924, 430);
  titleBlock(c, 'the Vesper Range chart');
  countsStrip(c);
}

function panel(c, x, y, w, h, head, lines) {
  c.fillStyle = 'rgba(6,16,30,0.82)'; roundRect(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = 'rgba(120,200,255,0.45)'; c.lineWidth = 1.4; roundRect(c, x, y, w, h, 10); c.stroke();
  c.fillStyle = '#ffd98a'; c.font = '900 16px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText(head, x + 16, y + 26);
  c.fillStyle = '#e6f0fb'; c.font = '13.5px system-ui, sans-serif';
  lines.forEach((ln, i) => c.fillText(ln, x + 16, y + 50 + i * 19));
}
