// WINCHLIGHT render — chase/cover scene, lit cockpit, dawn hospital pad, HUD.
// The cover is ONE moment: big heli holding a hover, searchlight cone through
// blowing snow, winch cable + rescuer swinging to a climber in a target ring.
import { sky, ridgeLayer, knifeRidge, glacier, snowStreaks, searchlight, climberCamp } from './art.js';
import { drawHeli, drawRescuer, roundRect } from './heli.js';
import { STORMS } from './data.js';
import { lamps, hoverQuality } from './engine.js';

export const W = 1280, H = 480;

export function hud(c, s, extra = {}) {
  const items = [
    ['ALT', `${Math.round(s.alt)} m`], ['SPD', `${Math.round(Math.abs(s.vx) * 3.6)} km/h`],
    ['HDG', `${String(Math.round(s.heading)).padStart(3, '0')}°`],
    ['HOVER', `${Math.round(hoverQuality(s) * 100)}%`],
    ['WIND', `${Math.round(s.wind)} m/s`],
    ['CABLE', `${Math.round(s.cable)} m ${Math.round(Math.abs(s.swing) * 57.3)}°`],
    ['FUEL', `${Math.round(s.fuel)} L`], ['ICE', `${Math.round(s.icing * 100)}%`],
  ];
  c.save();
  items.forEach(([k, v], i) => {
    const x = 356 + i * 112, y = 12;
    c.fillStyle = 'rgba(6,16,30,0.72)'; roundRect(c, x, y, 104, 40, 7); c.fill();
    c.strokeStyle = 'rgba(120,200,255,0.5)'; c.lineWidth = 1.2; roundRect(c, x, y, 104, 40, 7); c.stroke();
    c.fillStyle = '#8fd0ff'; c.font = 'bold 11px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText(k, x + 52, y + 15);
    c.fillStyle = '#f2f8ff'; c.font = 'bold 17px system-ui, sans-serif';
    c.fillText(v, x + 52, y + 34);
  });
  if (extra.phase) {
    c.fillStyle = 'rgba(6,16,30,0.72)'; roundRect(c, 356, 58, 300, 28, 7); c.fill();
    c.fillStyle = '#ffe1a8'; c.font = 'bold 14px system-ui, sans-serif'; c.textAlign = 'left';
    c.fillText(extra.phase, 368, 77);
  }
  c.restore();
}

export function titleBlock(c, sub = 'hold the hover, lift the climber') {
  c.save();
  c.fillStyle = 'rgba(5,13,26,0.66)'; roundRect(c, 18, 14, 318, 66, 10); c.fill();
  c.strokeStyle = 'rgba(255,209,130,0.55)'; c.lineWidth = 1.4; roundRect(c, 18, 14, 318, 66, 10); c.stroke();
  c.fillStyle = '#ffd98a'; c.font = '900 34px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText('WINCHLIGHT', 34, 50);
  c.fillStyle = '#dcecfb'; c.font = 'italic 15px system-ui, sans-serif';
  c.fillText(sub, 35, 72);
  c.restore();
}

export function countsStrip(c, text = '14 rescues  ·  28 peaks  ·  24 refits  ·  30 feats  ·  4 helicopters  ·  3 storms  ·  the Vesper Range') {
  c.save();
  c.fillStyle = 'rgba(4,10,22,0.82)'; c.fillRect(0, H - 30, W, 30);
  c.fillStyle = '#ffd98a'; c.fillRect(0, H - 30, W, 2);
  c.fillStyle = '#eaf3fd'; c.font = 'bold 16px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText(text, W / 2, H - 9);
  c.restore();
}

// Cover / chase scene. s = engine state; view fixes composition for screenshots.
export function drawChase(c, s, t) {
  const storm = STORMS[s.rescue.storm];
  sky(c, W, H, storm.dawn, t);
  ridgeLayer(c, W, H, 300, 190, 11, false, storm.dawn);
  ridgeLayer(c, W, H, 356, 150, 29, true, storm.dawn);
  glacier(c, W, H, storm.dawn);
  const peakX = 972, peakY = 302;
  knifeRidge(c, W, H, peakX, peakY, storm.dawn);
  const hx = 428, hy = 196 + Math.sin(t * 1.3) * 4;
  // searchlight first (behind heli, over terrain)
  searchlight(c, hx + 74, hy + 44, peakX - 6, peakY + 4, t);
  climberCamp(c, peakX - 4, peakY - 2, t, 1.28);
  // winch cable + rescuer swinging toward the ring
  const anchorX = hx + 34, anchorY = hy - 20;
  const swingPx = Math.sin(s.swing + 0.34) * 215;
  const tipX = anchorX + swingPx, tipY = anchorY + 196;
  c.strokeStyle = 'rgba(90,140,200,0.55)'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(anchorX, anchorY); c.lineTo(tipX, tipY - 36); c.stroke();
  c.strokeStyle = 'rgba(245,250,255,0.98)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(anchorX, anchorY); c.lineTo(tipX, tipY - 36); c.stroke();
  c.strokeStyle = 'rgba(120,160,205,0.6)'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(anchorX, anchorY); c.lineTo(tipX, tipY - 36); c.stroke();
  drawRescuer(c, tipX, tipY, 1.34, t, true);
  // rotor wash snow under heli
  const wash = c.createRadialGradient(hx, hy + 128, 8, hx, hy + 128, 210);
  wash.addColorStop(0, 'rgba(235,246,255,0.30)'); wash.addColorStop(1, 'rgba(235,246,255,0)');
  c.fillStyle = wash; c.beginPath(); c.ellipse(hx, hy + 128, 215, 40, 0, 0, 7); c.fill();
  drawHeli(c, hx, hy, 1.06, { bank: -4 + Math.sin(t * 0.9) * 1.6, t });
  snowStreaks(c, W, H, t, 1, 1);
  titleBlock(c);
  hud(c, s, { phase: `${s.rescue.name} — ${s.peak.name} · ${storm.name}` });
  countsStrip(c);
}

function gauge(c, x, y, r, label, frac, text, warn = false) {
  c.save();
  c.fillStyle = '#10161f'; c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.fill();
  c.strokeStyle = warn ? '#ff6a55' : '#3d4c5e'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.stroke();
  const face = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 4, x, y, r);
  face.addColorStop(0, '#2c3a4c'); face.addColorStop(1, '#141d29');
  c.fillStyle = face; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10;
    c.strokeStyle = i >= 8 ? '#ff8a70' : '#cfe4f8'; c.lineWidth = i % 5 === 0 ? 2.4 : 1.2;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7));
    c.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)); c.stroke();
  }
  const a = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  c.strokeStyle = '#ffd98a'; c.lineWidth = 3.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9)); c.stroke();
  c.fillStyle = '#e8f2fc'; c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill();
  c.fillStyle = '#9fc8ee'; c.font = 'bold 10px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText(label, x, y + r - 12);
  c.fillStyle = '#ffffff'; c.font = 'bold 13px system-ui, sans-serif';
  c.fillText(text, x, y + r + 16);
  c.restore();
}

// Cockpit: lit 7-gauge panel, peak + cable + climber through the windshield.
export function drawCockpit(c, s, t) {
  const storm = STORMS[s.rescue.storm];
  sky(c, W, H, storm.dawn, t);
  ridgeLayer(c, W, H, 320, 200, 17, false, storm.dawn);
  const peakX = 856, peakY = 238;
  knifeRidge(c, W, H, peakX, peakY, storm.dawn);
  searchlight(c, 640, 262, peakX - 4, peakY + 2, t);
  climberCamp(c, peakX - 4, peakY - 2, t, 1.0);
  // cable dropping through the windshield view
  const tipX = 700 + Math.sin(s.swing + 0.3) * 120;
  c.strokeStyle = 'rgba(240,248,255,0.95)'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(648, 196); c.lineTo(tipX, 252); c.stroke();
  drawRescuer(c, tipX, 282, 0.92, t, true);
  snowStreaks(c, W, H, t, 0.85, 1);
  // windshield frame + pillars
  c.fillStyle = '#131a24';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 54); c.quadraticCurveTo(W / 2, 6, 0, 54); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(0, 0); c.lineTo(118, 0); c.lineTo(196, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(W, 0); c.lineTo(W - 118, 0); c.lineTo(W - 196, H); c.lineTo(W, H); c.closePath(); c.fill();
  c.fillRect(632, 0, 16, 150); // centre pillar, stops above the panel
  // glare shield + panel
  const panel = c.createLinearGradient(0, 318, 0, H);
  panel.addColorStop(0, '#232f3f'); panel.addColorStop(1, '#0e141e');
  c.fillStyle = panel;
  c.beginPath(); c.moveTo(150, H); c.lineTo(226, 330); c.quadraticCurveTo(W / 2, 302, W - 226, 330);
  c.lineTo(W - 150, H); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(140,190,235,0.4)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(226, 330); c.quadraticCurveTo(W / 2, 302, W - 226, 330); c.stroke();
  // 7 gauges, none covered: collective, rotor, torque, alt, speed, heading, cable
  const gy = 392, gr = 40;
  gauge(c, 316, gy, gr, 'COLLECTIVE', s.collective, `${Math.round(s.collective * 100)}%`);
  gauge(c, 442, gy, gr, 'ROTOR', 1 - s.icing * 0.3 - s.damage.rotor * 0.4, `${Math.round((1 - s.icing * 0.3) * 104)}%`, s.icing > 0.5);
  gauge(c, 568, gy, gr, 'TORQUE', 0.45 + s.loadKg / 700, `${Math.round(45 + s.loadKg / 7)}%`);
  gauge(c, 694, gy, gr, 'ALTITUDE', (s.alt - 1800) / 1800, `${Math.round(s.alt)} m`);
  gauge(c, 820, gy, gr, 'AIRSPEED', Math.abs(s.vx) / 66, `${Math.round(Math.abs(s.vx) * 3.6)}`);
  gauge(c, 946, gy, gr, 'HEADING', s.heading / 360, `${String(Math.round(s.heading)).padStart(3, '0')}°`);
  gauge(c, 1072, gy, gr, 'CABLE', Math.abs(s.swing) / 0.7, `${Math.round(Math.abs(s.swing) * 57.3)}°`, Math.abs(s.swing) > 0.3);
  // warning lamps row
  const L = lamps(s);
  Object.entries(L).forEach(([k, on], i) => {
    const x = 470 + i * 56, y = 330;
    c.fillStyle = on ? '#ff5a44' : '#27313f'; roundRect(c, x, y, 50, 17, 4); c.fill();
    c.fillStyle = on ? '#fff' : '#5d7189'; c.font = 'bold 9.5px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillText(k, x + 25, y + 12);
  });
  // cyclic stick low centre, clear of gauges
  c.strokeStyle = '#0b0f16'; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(640, H); c.lineTo(652, 452); c.stroke();
  c.fillStyle = '#1c2634'; roundRect(c, 634, 436, 36, 22, 7); c.fill();
  c.fillStyle = '#ff5a44'; c.beginPath(); c.arc(652, 444, 4, 0, 7); c.fill();
  titleBlock(c, 'cockpit — hold the hover');
  countsStrip(c);
}

// Dawn arrival at St. Anselm hospital pad: graded hoist panel, unloading.
export function drawPad(c, s, t) {
  sky(c, W, H, 1, t);
  ridgeLayer(c, W, H, 330, 210, 37, false, 1);
  ridgeLayer(c, W, H, 382, 130, 43, true, 1);
  // hospital building with lit windows + cross
  c.fillStyle = '#3a3f58'; c.fillRect(872, 196, 300, 196);
  c.fillStyle = '#2c3049'; c.fillRect(862, 182, 320, 18);
  c.fillStyle = '#f2f5fa'; c.fillRect(996, 214, 52, 16); c.fillRect(1014, 196, 16, 52);
  c.fillStyle = '#c0392b'; c.fillRect(1000, 218, 44, 8); c.fillRect(1018, 200, 8, 44);
  for (let r = 0; r < 4; r++) for (let col = 0; col < 7; col++) {
    c.fillStyle = (r * 7 + col) % 3 ? 'rgba(255,205,130,0.95)' : 'rgba(120,150,190,0.8)';
    c.fillRect(892 + col * 38, 262 + r * 30, 24, 18);
  }
  c.fillStyle = '#eaf3fd'; c.font = 'bold 17px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText('ST. ANSELM', 892, 258);
  // pad apron + ring + H
  c.fillStyle = '#4a4f63'; c.beginPath();
  c.moveTo(60, H); c.lineTo(180, 392); c.lineTo(900, 392); c.lineTo(1020, H); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,240,200,0.9)'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(470, 428, 250, 40, 0, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(90,255,190,0.85)'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(470, 428, 196, 30, 0, 0, 7); c.stroke();
  c.fillStyle = 'rgba(245,248,255,0.92)'; c.font = '900 44px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText('H', 470, 444);
  // pad edge lights + windsock
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    c.fillStyle = '#ffd98a'; c.beginPath();
    c.arc(470 + Math.cos(a) * 250, 428 + Math.sin(a) * 40, 3.4, 0, 7); c.fill();
  }
  c.strokeStyle = '#dfe8f2'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(806, 392); c.lineTo(806, 306); c.stroke();
  c.fillStyle = '#e86a17';
  c.beginPath(); c.moveTo(806, 306); c.lineTo(862, 314 + Math.sin(t * 3) * 3); c.lineTo(806, 324); c.closePath(); c.fill();
  c.fillStyle = '#f2e7d5'; c.beginPath();
  c.moveTo(830, 310); c.lineTo(846, 312); c.lineTo(830, 320); c.closePath(); c.fill();
  // heli settled on pad, shadow, rotor-wash snow, crew unloading stretcher
  c.fillStyle = 'rgba(10,14,26,0.45)'; c.beginPath(); c.ellipse(470, 436, 215, 24, 0, 0, 7); c.fill();
  const wash = c.createRadialGradient(470, 430, 10, 470, 430, 300);
  wash.addColorStop(0, 'rgba(255,244,225,0.28)'); wash.addColorStop(1, 'rgba(255,244,225,0)');
  c.fillStyle = wash; c.beginPath(); c.ellipse(470, 430, 305, 42, 0, 0, 7); c.fill();
  drawHeli(c, 470, 356, 0.94, { bank: 0, t });
  // stretcher team walking to the doors
  drawRescuer(c, 700, 404, 0.78, t, true);
  c.fillStyle = '#26324a';
  for (const dx of [648, 756]) { c.beginPath(); c.ellipse(dx, 408, 8, 16, 0, 0, 7); c.fill();
    c.fillStyle = '#f4c99b'; c.beginPath(); c.arc(dx, 388, 6, 0, 7); c.fill(); c.fillStyle = '#26324a'; }
  snowStreaks(c, W, H, t, 0.35, 0.6);
  // graded hoist result panel
  c.fillStyle = 'rgba(6,18,32,0.88)'; roundRect(c, 36, 96, 330, 196, 12); c.fill();
  c.strokeStyle = 'rgba(90,255,190,0.7)'; c.lineWidth = 2; roundRect(c, 36, 96, 330, 196, 12); c.stroke();
  c.fillStyle = '#8ff5c8'; c.font = '900 30px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText(`${s.grade || 'CLEAN'} HOIST`, 58, 138);
  c.fillStyle = '#eaf3fd'; c.font = '16px system-ui, sans-serif';
  const lines = [
    `${s.rescue.name} — home safe`,
    `${s.peak.name} · ${STORMS[s.rescue.storm].name}`,
    `Cable swing at lift: ${Math.round(Math.abs(s.swing) * 57.3)}°`,
    `Fuel remaining: ${Math.round(s.fuel)} L`,
    `Score: ${s.score || 1480} scrip`,
  ];
  lines.forEach((ln, i) => c.fillText(ln, 58, 170 + i * 26));
  titleBlock(c, 'dawn — St. Anselm pad');
  hud(c, s);
  countsStrip(c);
}
