// WINCHLIGHT helicopter — one big painted rescue heli, drawn with layered
// canvas shapes: fuselage shading, panel lines, rivets, markings, crew
// silhouette, hoist arm, rotor blur disc, tail rotor blur, skids, stretcher.
export function drawHeli(c, x, y, s, o = {}) {
  const bank = o.bank || 0, t = o.t || 0, flip = o.flip ? -1 : 1;
  c.save(); c.translate(x, y); c.rotate(bank * Math.PI / 180); c.scale(flip * s, s);
  // rotor blur disc (behind mast)
  const disc = c.createRadialGradient(0, -52, 6, 0, -52, 168);
  disc.addColorStop(0, 'rgba(200,220,240,0.20)'); disc.addColorStop(0.82, 'rgba(190,210,235,0.10)');
  disc.addColorStop(0.97, 'rgba(220,235,250,0.34)'); disc.addColorStop(1, 'rgba(220,235,250,0)');
  c.fillStyle = disc; c.beginPath(); c.ellipse(0, -52, 170, 17, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(225,240,255,0.5)'; c.lineWidth = 1.6;
  c.beginPath(); c.ellipse(0, -52, 168, 16, 0, 0, 7); c.stroke();
  // blade streaks
  c.strokeStyle = 'rgba(160,185,215,0.55)'; c.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const a = t * 31 + i * Math.PI / 2;
    c.beginPath(); c.moveTo(Math.cos(a) * 14, -52 + Math.sin(a) * 2.2);
    c.lineTo(Math.cos(a) * 164, -52 + Math.sin(a) * 15); c.stroke();
  }
  // tail boom
  const boom = c.createLinearGradient(0, -34, 0, 2);
  boom.addColorStop(0, '#7d2a24'); boom.addColorStop(0.45, '#a83a2e'); boom.addColorStop(1, '#5d1f1a');
  c.fillStyle = boom;
  c.beginPath(); c.moveTo(-58, -30); c.lineTo(-196, -40); c.lineTo(-200, -22); c.lineTo(-62, -2); c.closePath(); c.fill();
  // tail fin + tail rotor blur
  c.fillStyle = '#8c322a';
  c.beginPath(); c.moveTo(-198, -66); c.lineTo(-184, -66); c.lineTo(-188, -14); c.lineTo(-202, -14); c.closePath(); c.fill();
  c.fillStyle = '#f2e7d5'; c.fillRect(-199, -64, 13, 7);
  const tr = c.createRadialGradient(-193, -40, 2, -193, -40, 30);
  tr.addColorStop(0, 'rgba(210,228,248,0.28)'); tr.addColorStop(1, 'rgba(210,228,248,0)');
  c.fillStyle = tr; c.beginPath(); c.ellipse(-193, -40, 9, 31, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(200,220,245,0.65)'; c.lineWidth = 2.4;
  const ta = t * 47;
  c.beginPath(); c.moveTo(-193, -40 - Math.cos(ta) * 29); c.lineTo(-193, -40 + Math.cos(ta) * 29); c.stroke();
  // horizontal stabilizer
  c.fillStyle = '#6e2721'; c.beginPath();
  c.moveTo(-168, -30); c.lineTo(-128, -38); c.lineTo(-126, -30); c.lineTo(-164, -22); c.closePath(); c.fill();
  // fuselage body
  const body = c.createLinearGradient(0, -48, 0, 42);
  body.addColorStop(0, '#c44a38'); body.addColorStop(0.38, '#a83a2e');
  body.addColorStop(0.72, '#7e2a22'); body.addColorStop(1, '#571c17');
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(-72, -34); c.quadraticCurveTo(-30, -50, 22, -48);
  c.quadraticCurveTo(78, -46, 104, -18); c.quadraticCurveTo(118, 2, 104, 20);
  c.quadraticCurveTo(88, 40, 40, 42); c.lineTo(-38, 40);
  c.quadraticCurveTo(-72, 34, -76, 4); c.quadraticCurveTo(-78, -18, -72, -34);
  c.closePath(); c.fill();
  // belly shadow + top highlight
  c.fillStyle = 'rgba(20,8,10,0.35)';
  c.beginPath(); c.ellipse(8, 34, 78, 13, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,214,180,0.55)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(-58, -40); c.quadraticCurveTo(10, -51, 66, -42); c.stroke();
  // white rescue stripe + cheatline
  c.fillStyle = '#f2e7d5';
  c.beginPath(); c.moveTo(-74, 8); c.quadraticCurveTo(20, 0, 108, 10);
  c.lineTo(104, 22); c.quadraticCurveTo(18, 13, -72, 20); c.closePath(); c.fill();
  c.fillStyle = '#d96f2e'; c.fillRect(-74, 20, 178, 3.4);
  // engine deck + exhaust
  c.fillStyle = '#4a2320'; c.beginPath();
  c.moveTo(-34, -48); c.lineTo(30, -48); c.lineTo(38, -36); c.lineTo(-28, -36); c.closePath(); c.fill();
  c.fillStyle = '#2c1a18'; c.fillRect(-30, -45, 26, 7); c.fillRect(8, -45, 22, 7);
  c.fillStyle = 'rgba(255,150,70,0.8)'; c.fillRect(-28, -44, 4, 5);
  // mast + hub
  c.fillStyle = '#33383f'; c.fillRect(-4, -58, 8, 14);
  c.beginPath(); c.ellipse(0, -57, 15, 5, 0, 0, 7); c.fill();
  // cockpit glass with crew silhouette
  const glass = c.createLinearGradient(48, -44, 104, 8);
  glass.addColorStop(0, '#bfe0f2'); glass.addColorStop(0.4, '#5d84a3'); glass.addColorStop(1, '#22384c');
  c.fillStyle = glass;
  c.beginPath(); c.moveTo(44, -42); c.quadraticCurveTo(84, -42, 100, -20);
  c.quadraticCurveTo(108, -4, 100, 6); c.lineTo(56, 6); c.quadraticCurveTo(44, -16, 44, -42);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(12,18,28,0.88)'; // pilot head + shoulders
  c.beginPath(); c.arc(74, -20, 8.5, 0, 7); c.fill();
  c.beginPath(); c.ellipse(74, -4, 13, 9, 0, Math.PI, 7); c.fill();
  c.fillStyle = 'rgba(12,18,28,0.7)';
  c.beginPath(); c.arc(54, -17, 6.5, 0, 7); c.fill();
  c.strokeStyle = 'rgba(240,250,255,0.75)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(52, -38); c.lineTo(84, -12); c.stroke(); // glass glint
  c.strokeStyle = '#3a1d1a'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(70, -43); c.lineTo(72, 6); c.stroke(); // pillar
  // cabin windows + sliding door outline
  for (const wx of [-52, -22, 8]) {
    const wg = c.createLinearGradient(wx, -34, wx, -6);
    wg.addColorStop(0, '#9fc4dc'); wg.addColorStop(1, '#2a4258');
    c.fillStyle = wg; roundRect(c, wx, -34, 22, 26, 5); c.fill();
    c.strokeStyle = 'rgba(30,14,12,0.8)'; c.lineWidth = 1.8; roundRect(c, wx, -34, 22, 26, 5); c.stroke();
  }
  c.strokeStyle = 'rgba(40,16,14,0.65)'; c.lineWidth = 1.6;
  roundRect(c, -58, -38, 96, 66, 7); c.stroke(); // door seam
  // panel lines + rivets
  c.strokeStyle = 'rgba(46,18,16,0.5)'; c.lineWidth = 1.1;
  for (const px of [-64, -34, 34]) { c.beginPath(); c.moveTo(px, -40); c.lineTo(px - 2, 34); c.stroke(); }
  c.fillStyle = 'rgba(255,225,200,0.5)';
  for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(-66 + i * 6.6, 30 - Math.sin(i) * 1.5, 1.05, 0, 7); c.fill(); }
  // markings: RESCUE + registration + cross
  c.fillStyle = '#f6ecd9'; c.font = 'bold 15px system-ui, sans-serif'; c.textAlign = 'left';
  c.fillText('RESCUE', -58, 2);
  c.font = 'bold 10px system-ui, sans-serif'; c.fillText('VESPER 9', -196, -26);
  c.fillStyle = '#f6ecd9'; c.fillRect(88, 24, 16, 5); c.fillRect(93.5, 18.5, 5, 16);
  c.fillStyle = '#c0392b'; c.fillRect(89.5, 25.5, 13, 2.2); c.fillRect(95, 20, 2.2, 13);
  // hoist arm over the door + winch drum
  c.strokeStyle = '#2e333a'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(6, -34); c.lineTo(30, -30); c.lineTo(34, -18); c.stroke();
  c.fillStyle = '#454c55'; c.beginPath(); c.arc(30, -28, 7, 0, 7); c.fill();
  c.fillStyle = '#20242a'; c.beginPath(); c.arc(30, -28, 3.2, 0, 7); c.fill();
  // skids
  c.strokeStyle = '#262b31'; c.lineWidth = 4.4;
  c.beginPath(); c.moveTo(-56, 62); c.lineTo(74, 62); c.quadraticCurveTo(92, 62, 94, 50); c.stroke();
  c.lineWidth = 3.6;
  c.beginPath(); c.moveTo(-38, 40); c.lineTo(-44, 62); c.moveTo(44, 40); c.lineTo(52, 62); c.stroke();
  // nav lights + beacon
  const blink = (t % 1.1) < 0.12;
  c.fillStyle = blink ? '#ff5544' : '#7a2018';
  c.beginPath(); c.arc(-4, -60, 3.4, 0, 7); c.fill();
  if (blink) { c.fillStyle = 'rgba(255,80,60,0.35)'; c.beginPath(); c.arc(-4, -60, 11, 0, 7); c.fill(); }
  c.fillStyle = '#51ff8a'; c.beginPath(); c.arc(106, 14, 3, 0, 7); c.fill();
  c.fillStyle = '#ffdf6b'; c.beginPath(); c.arc(-200, -30, 2.8, 0, 7); c.fill();
  // searchlight housing under nose
  c.fillStyle = '#2e333a'; c.beginPath(); c.ellipse(66, 40, 11, 7, 0.5, 0, 7); c.fill();
  c.fillStyle = '#fff3c4'; c.beginPath(); c.ellipse(70, 43, 6.5, 4, 0.5, 0, 7); c.fill();
  c.restore();
}

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

// Dangling rescuer on the cable: harness figure + stretcher, swinging.
export function drawRescuer(c, x, y, s, t = 0, stretcher = true) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 1.7) * 0.08);
  c.strokeStyle = '#1d2126'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -34); c.lineTo(0, -16); c.stroke(); // strop
  // body in orange suit
  c.fillStyle = '#e86a17';
  c.beginPath(); c.ellipse(0, 2, 8, 15, 0.12, 0, 7); c.fill();
  c.fillStyle = '#f4c99b'; c.beginPath(); c.arc(1, -15, 6, 0, 7); c.fill(); // head
  c.fillStyle = '#f2e7d5'; c.beginPath(); c.arc(1, -17, 6.4, Math.PI, 7); c.fill(); // helmet
  c.strokeStyle = '#c6530f'; c.lineWidth = 4.6;
  c.beginPath(); c.moveTo(-3, -8); c.lineTo(-13, 4); c.moveTo(4, -8); c.lineTo(13, -2); c.stroke(); // arms
  c.strokeStyle = '#8c3d0c'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-3, 14); c.lineTo(-7, 30); c.moveTo(4, 14); c.lineTo(9, 29); c.stroke(); // legs
  c.fillStyle = '#22262c'; c.fillRect(-11, 29, 8, 4); c.fillRect(6, 28, 8, 4); // boots
  if (stretcher) {
    c.save(); c.translate(4, 38); c.rotate(-0.06);
    c.fillStyle = '#d8dee6'; roundRect(c, -34, -5, 68, 10, 5); c.fill();
    c.fillStyle = '#b8433a'; roundRect(c, -30, -8, 52, 7, 3); c.fill(); // blanket
    c.fillStyle = '#e8b98d'; c.beginPath(); c.arc(26, -6, 5, 0, 7); c.fill(); // patient head
    c.strokeStyle = '#39414b'; c.lineWidth = 2;
    for (const sx of [-20, 0, 18]) { c.beginPath(); c.moveTo(sx, -9); c.lineTo(sx, 5); c.stroke(); }
    c.restore();
  }
  c.restore();
}
