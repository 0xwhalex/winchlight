// WINCHLIGHT render — chase/cover scene, lit cockpit, dawn hospital pad, HUD.
// The cover is ONE moment: big heli holding a hover, searchlight cone through
// blowing snow, winch cable + rescuer swinging to a climber in a target ring.
import { sky, ridgeLayer, knifeRidge, glacier, snowStreaks, searchlight, climberCamp, cloudWrap, softEllipse } from './art.js';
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
// v2 composition: ONE contact moment at thumbnail scale — the heli fills the
// upper centre, banked nose-up against the gust; the cable is at the top of
// its swing with the rescuer stretched out, hand almost on the climber's
// outstretched hand inside the ring; searchlight cone pins the ring. No
// subject hugs an edge and no dark void sits between the actors.
export function drawChase(c, s, t) {
  const storm = STORMS[s.rescue.storm];
  sky(c, W, H, storm.dawn, t);
  ridgeLayer(c, W, H, 308, 208, 11, false, storm.dawn);
  ridgeLayer(c, W, H, 366, 160, 29, true, storm.dawn);
  glacier(c, W, H, storm.dawn);
  // foreground spur entering bottom-left: depth framing, fills the dark void
  const spur = c.createLinearGradient(0, 340, 0, H);
  spur.addColorStop(0, '#22385c'); spur.addColorStop(1, '#0c1a30');
  c.fillStyle = spur;
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, 404); c.lineTo(96, 362); c.lineTo(168, 388);
  c.lineTo(258, 352); c.lineTo(352, 410); c.lineTo(430, H); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(220,238,255,0.55)'; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 404); c.lineTo(96, 362); c.lineTo(168, 388); c.lineTo(258, 352);
  c.lineTo(352, 410); c.stroke();
  c.fillStyle = '#a9c3e2'; // snow caps on the spur crests
  for (const [sx, sy] of [[96, 362], [258, 352]]) {
    c.beginPath(); c.moveTo(sx - 20, sy + 10); c.lineTo(sx, sy); c.lineTo(sx + 18, sy + 9);
    c.lineTo(sx + 5, sy + 6); c.lineTo(sx - 6, sy + 11); c.closePath(); c.fill();
  }
  c.strokeStyle = 'rgba(8,16,30,0.4)'; c.lineWidth = 2; // rock hatch on the spur
  for (let i = 0; i < 12; i++) {
    const sx = 24 + i * 30, sy = 402 + (i % 3) * 16;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 16, sy + 26); c.stroke();
  }
  const peakX = 905, peakY = 348;
  knifeRidge(c, W, H, peakX, peakY, storm.dawn, 0.45);
  const hx = 562, hy = 170 + Math.sin(t * 1.3) * 3;
  // searchlight first (behind heli, over terrain): nose lamp -> target ring
  searchlight(c, hx + 111, hy + 46, peakX - 6, peakY + 4, t, 1.3);
  climberCamp(c, peakX - 4, peakY - 2, t, 1.66, true);
  // warm glow where the two hands are about to meet + rescuer headlamp beam
  softEllipse(c, 872, 304, 62, 40, [[0, 'rgba(255,226,160,0.30)'], [1, 'rgba(255,226,160,0)']]);
  c.fillStyle = 'rgba(255,244,196,0.16)';
  c.beginPath(); c.moveTo(832, 276); c.lineTo(928, 302); c.lineTo(922, 328); c.closePath(); c.fill();
  // rotor wash: snow blasted sideways under the heli and off the ring
  softEllipse(c, hx + 40, hy + 138, 310, 46, [[0, 'rgba(235,246,255,0.34)'], [1, 'rgba(235,246,255,0)']]);
  softEllipse(c, peakX - 40, peakY + 36, 195, 30, [[0, 'rgba(235,246,255,0.30)'], [1, 'rgba(235,246,255,0)']]);
  drawHeli(c, hx, hy, 1.44, { bank: -8 + Math.sin(t * 0.9) * 1.2, t });
  // winch cable at the top of its swing, drawn over the fuselage from the
  // hoist drum so the whole diagonal reads: rescuer stretched to the climber
  const anchorX = hx + 78, anchorY = hy - 12;
  const tipX = 830, tipY = 310;
  const hookX = tipX, hookY = tipY - 57;
  // hoist arm + drum proud of the door, so the cable origin reads at a glance
  c.strokeStyle = '#23282f'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(hx + 34, hy - 34); c.lineTo(anchorX, anchorY); c.stroke();
  c.fillStyle = '#454c55'; c.beginPath(); c.arc(anchorX, anchorY, 9, 0, 7); c.fill();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(anchorX, anchorY, 3.4, 0, 7); c.fill();
  c.strokeStyle = 'rgba(90,140,200,0.55)'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(anchorX, anchorY); c.lineTo(hookX, hookY); c.stroke();
  c.strokeStyle = 'rgba(245,250,255,0.98)'; c.lineWidth = 3.4;
  c.beginPath(); c.moveTo(anchorX, anchorY); c.lineTo(hookX, hookY); c.stroke();
  drawRescuer(c, tipX, tipY, 1.58, t, true, true);
  // gust streaks raking past the heli and down the cable line
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const gx = 300 + ((i * 173 + Math.floor(t * 260)) % 760);
    const gy = 96 + ((i * 67) % 230);
    const gl = 34 + (i % 5) * 13;
    c.strokeStyle = `rgba(230,244,255,${0.10 + (i % 4) * 0.05})`;
    c.lineWidth = 1.6 + (i % 3);
    c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + gl, gy + gl * 0.22); c.stroke();
  }
  c.restore();
  snowStreaks(c, W, H, t, 1.35, 1.5);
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
  ridgeLayer(c, W, H, 368, 128, 23, true, storm.dawn);
  // cloud bank drifting across the upper windshield + one wrapping the slopes
  cloudWrap(c, W, 108, 71, storm.dawn, 1.5);
  cloudWrap(c, W, 196, 83, storm.dawn, 1.1);
  const peakX = 856, peakY = 238;
  knifeRidge(c, W, H, peakX, peakY, storm.dawn);
  // distant basecamp in the valley left of the peak: tents, warm lights, mast
  c.save(); c.translate(352, 292);
  softEllipse(c, 0, -6, 96, 34, [[0, 'rgba(255,196,110,0.30)'], [1, 'rgba(255,196,110,0)']]);
  c.fillStyle = '#3d5982'; // snow shelf the camp sits on
  c.beginPath(); c.ellipse(0, 6, 88, 13, 0, 0, 7); c.fill();
  for (const [tx, ts, col] of [[-58, 1, '#c6530f'], [-24, 1.25, '#a83a2e'], [14, 1.05, '#c6530f'], [46, 0.85, '#8c5a24']]) {
    c.fillStyle = col;
    c.beginPath(); c.moveTo(tx - 15 * ts, 4); c.quadraticCurveTo(tx, -17 * ts, tx + 15 * ts, 4); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,220,150,0.95)'; // lit tent door
    c.beginPath(); c.moveTo(tx - 4 * ts, 4); c.quadraticCurveTo(tx, -9 * ts, tx + 4 * ts, 4); c.closePath(); c.fill();
  }
  c.strokeStyle = '#9db9dc'; c.lineWidth = 1.6; // antenna mast + beacon
  c.beginPath(); c.moveTo(70, 4); c.lineTo(70, -34); c.moveTo(62, -26); c.lineTo(78, -26); c.stroke();
  c.fillStyle = (t % 1.4) < 0.7 ? '#ff5544' : '#8c2f24';
  c.beginPath(); c.arc(70, -36, 2.6, 0, 7); c.fill();
  for (let i = 0; i < 12; i++) { // string of camp lights
    const lx = -72 + i * 13, ly = -12 + Math.sin(i * 1.1) * 3;
    c.fillStyle = 'rgba(255,205,130,0.95)'; c.beginPath(); c.arc(lx, ly, 1.9, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,190,100,0.25)'; c.beginPath(); c.arc(lx, ly, 5.5, 0, 7); c.fill();
  }
  c.restore();
  // searchlight spill: broad warm scatter on the snow around the ring
  softEllipse(c, peakX, peakY + 22, 245, 62, [[0, 'rgba(255,240,195,0.34)'],
    [0.6, 'rgba(255,236,185,0.14)'], [1, 'rgba(255,236,185,0)']]);
  searchlight(c, 640, 262, peakX - 4, peakY + 2, t);
  climberCamp(c, peakX - 4, peakY - 2, t, 1.0);
  // cable dropping through the windshield view
  const tipX = 700 + Math.sin(s.swing + 0.3) * 120;
  c.strokeStyle = 'rgba(240,248,255,0.95)'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(648, 196); c.lineTo(tipX, 252); c.stroke();
  drawRescuer(c, tipX, 282, 0.80, t, true);
  // snow in two depth layers: far fine streaks, near fast ones
  snowStreaks(c, W, H, t * 0.7, 0.55, 0.8);
  snowStreaks(c, W, H, t, 0.9, 1.25);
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
  // hospital: shaded side wall, parapet roof with snow, antenna, cross sign,
  // varied windows (lit / dark / curtained), entrance canopy, ambulance bay
  c.fillStyle = '#2e324c'; // side wall (depth)
  c.beginPath(); c.moveTo(1172, 196); c.lineTo(1204, 214); c.lineTo(1204, 392); c.lineTo(1172, 392); c.closePath(); c.fill();
  const wall = c.createLinearGradient(872, 196, 1172, 392);
  wall.addColorStop(0, '#454b68'); wall.addColorStop(0.6, '#3a3f58'); wall.addColorStop(1, '#30354e');
  c.fillStyle = wall; c.fillRect(872, 196, 300, 196);
  c.strokeStyle = 'rgba(16,20,36,0.45)'; c.lineWidth = 2; // floor slab lines
  for (const fy of [256, 286, 316, 346]) { c.beginPath(); c.moveTo(872, fy); c.lineTo(1172, fy); c.stroke(); }
  c.fillStyle = '#262b42'; c.fillRect(862, 180, 322, 18); // parapet
  c.fillStyle = '#3d4260'; c.fillRect(862, 180, 322, 5);
  c.fillStyle = '#f6e9dc'; c.fillRect(862, 176, 322, 5); // snow on the parapet
  c.fillStyle = '#2c3049'; c.fillRect(902, 158, 44, 20); c.fillRect(1096, 164, 34, 14); // roof plant
  c.fillStyle = '#f6e9dc'; c.fillRect(902, 155, 44, 4); c.fillRect(1096, 161, 34, 4);
  c.strokeStyle = '#c8d2de'; c.lineWidth = 2.2; // antenna + beacon
  c.beginPath(); c.moveTo(1152, 178); c.lineTo(1152, 128); c.moveTo(1138, 142); c.lineTo(1166, 142);
  c.moveTo(1142, 154); c.lineTo(1162, 154); c.stroke();
  c.fillStyle = (t % 1.4) < 0.7 ? '#ff5544' : '#8c2f24';
  c.beginPath(); c.arc(1152, 125, 3.2, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,90,70,0.28)'; c.beginPath(); c.arc(1152, 125, 10, 0, 7); c.fill();
  // cross sign on a lit backing panel
  c.fillStyle = 'rgba(242,245,250,0.96)'; roundRect(c, 1002, 202, 44, 44, 6); c.fill();
  c.fillStyle = '#c0392b'; c.fillRect(1009, 219, 30, 10); c.fillRect(1019, 209, 10, 30);
  c.fillStyle = '#eaf3fd'; c.font = 'bold 17px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText('ST. ANSELM', 892, 232);
  c.fillStyle = '#ffd98a'; c.font = 'bold 11px system-ui, sans-serif';
  c.fillText('RESCUE WARD', 892, 248);
  // windows with variation: warm lit, cool lit, dark, curtained, blinds
  for (let r = 0; r < 4; r++) for (let col = 0; col < 7; col++) {
    const wx = 892 + col * 38, wy = 262 + r * 30, kind = (r * 11 + col * 5 + 3) % 6;
    c.fillStyle = '#20263c'; c.fillRect(wx - 2, wy - 2, 28, 22); // frame
    c.fillStyle = kind === 0 ? '#232c44' : kind === 1 ? 'rgba(150,190,225,0.9)'
      : kind === 2 ? 'rgba(255,190,110,0.95)' : 'rgba(255,214,150,0.95)';
    c.fillRect(wx, wy, 24, 18);
    if (kind === 3) { c.fillStyle = 'rgba(240,232,216,0.92)'; c.fillRect(wx, wy, 24, 8); } // curtain top
    if (kind === 4) { c.fillStyle = 'rgba(90,70,50,0.55)'; for (let b = 0; b < 4; b++) c.fillRect(wx, wy + 2 + b * 4, 24, 1.8); } // blinds
    if (kind === 5) { c.fillStyle = 'rgba(70,50,40,0.8)'; c.fillRect(wx + 15, wy + 6, 5, 12); } // figure silhouette
    c.strokeStyle = 'rgba(24,30,48,0.8)'; c.lineWidth = 1.4; // mullion cross
    c.beginPath(); c.moveTo(wx + 12, wy); c.lineTo(wx + 12, wy + 18); c.stroke();
  }
  // entrance: canopy on posts, lit double door, steps, path lights
  c.fillStyle = '#1f2438'; c.fillRect(890, 348, 84, 44);
  const doorGlow = c.createLinearGradient(896, 352, 968, 392);
  doorGlow.addColorStop(0, '#ffe2ae'); doorGlow.addColorStop(1, '#f0b96e');
  c.fillStyle = doorGlow; c.fillRect(914, 356, 36, 36);
  c.strokeStyle = '#5d4a2c'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(932, 356); c.lineTo(932, 392); c.stroke();
  c.fillStyle = '#39414b'; c.fillRect(908, 366, 3, 9); c.fillRect(953, 366, 3, 9); // handles
  c.fillStyle = '#262b42'; c.fillRect(882, 340, 100, 9); // canopy slab
  c.fillStyle = '#f6e9dc'; c.fillRect(882, 337, 100, 4); // snow on canopy
  c.fillStyle = '#ffd98a'; c.font = 'bold 10.5px system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText('EMERGENCY', 932, 347);
  c.strokeStyle = '#4a5068'; c.lineWidth = 3.4; // canopy posts
  c.beginPath(); c.moveTo(890, 349); c.lineTo(890, 392); c.moveTo(974, 349); c.lineTo(974, 392); c.stroke();
  c.fillStyle = '#565d78'; c.fillRect(900, 392, 64, 5); // step
  for (const lx of [896, 968]) { // path lights
    c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(lx, 386, 2.8, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,205,130,0.3)'; c.beginPath(); c.arc(lx, 386, 8, 0, 7); c.fill();
  }
  // parked ambulance in the bay: box body, cab, stripe, cross, light bar
  c.save(); c.translate(1002, 392);
  c.fillStyle = 'rgba(10,14,26,0.4)'; c.beginPath(); c.ellipse(78, 2, 86, 7, 0, 0, 7); c.fill();
  const amb = c.createLinearGradient(0, -52, 0, 0);
  amb.addColorStop(0, '#f4f1ea'); amb.addColorStop(1, '#cfc9bc');
  c.fillStyle = amb; roundRect(c, 0, -52, 104, 44, 5); c.fill(); // box body
  c.beginPath(); c.moveTo(104, -38); c.lineTo(128, -38); c.quadraticCurveTo(146, -36, 152, -20);
  c.lineTo(154, -8); c.lineTo(104, -8); c.closePath(); c.fill(); // cab
  c.fillStyle = '#31435e'; // cab glass
  c.beginPath(); c.moveTo(110, -34); c.lineTo(127, -34); c.quadraticCurveTo(140, -32, 145, -21); c.lineTo(110, -21); c.closePath(); c.fill();
  c.fillStyle = '#c0392b'; c.fillRect(0, -26, 154, 7); // rescue stripe
  c.fillStyle = '#c0392b'; c.fillRect(38, -46, 22, 7); c.fillRect(45.5, -50.5, 7, 16); // cross
  c.fillStyle = '#31435e'; c.fillRect(74, -46, 20, 13); // side window
  c.strokeStyle = 'rgba(60,64,74,0.6)'; c.lineWidth = 1.6;
  roundRect(c, 6, -50, 30, 40, 3); c.stroke(); // rear door seam
  c.fillStyle = '#ffd98a'; c.fillRect(148, -17, 6, 5); // headlamp
  const flash = (t % 0.9) < 0.45; // light bar, alternating red/blue
  c.fillStyle = '#2c3049'; roundRect(c, 34, -58, 40, 7, 3); c.fill();
  c.fillStyle = flash ? '#ff4438' : '#7a2018'; roundRect(c, 36, -57, 17, 5, 2); c.fill();
  c.fillStyle = flash ? '#28418c' : '#4a7aff'; roundRect(c, 55, -57, 17, 5, 2); c.fill();
  c.fillStyle = flash ? 'rgba(255,80,60,0.30)' : 'rgba(90,140,255,0.30)';
  c.beginPath(); c.ellipse(54, -55, 42, 13, 0, 0, 7); c.fill();
  for (const wx of [24, 122]) { // wheels + arches
    c.fillStyle = '#3a3f4c'; c.beginPath(); c.arc(wx, -8, 13, Math.PI, 7); c.fill();
    c.fillStyle = '#14181e'; c.beginPath(); c.arc(wx, -7, 10.5, 0, 7); c.fill();
    c.fillStyle = '#9aa4ae'; c.beginPath(); c.arc(wx, -7, 4.6, 0, 7); c.fill();
  }
  c.restore();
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
  softEllipse(c, 470, 430, 305, 42, [[0, 'rgba(255,244,225,0.28)'], [1, 'rgba(255,244,225,0)']]);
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
