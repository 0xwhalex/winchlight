// WINCHLIGHT main — modes (chart / chase / cockpit / pad), keyboard+mouse
// input, career save, and the ?shot= scenes that play the real rules forward.
import { RESCUES, HELIS } from './data.js';
import { startRescue, step, autopilotInput, newCareer } from './engine.js';
import { drawChase, drawCockpit, drawPad, W, H } from './render.js';
import { drawChart } from './chart.js';
import { WinchAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const career = loadCareer();
let mode = 'chart';           // chart | chase | cockpit | pad
let state = null;
let rescueIdx = Math.min(career.done.length, RESCUES.length - 1);
const keys = new Set();
const audio = new WinchAudio();

function loadCareer() {
  try {
    const raw = localStorage.getItem('winchlight-career');
    if (raw) return { ...newCareer(), ...JSON.parse(raw) };
  } catch (e) { /* offline/private mode: fresh career */ }
  return newCareer();
}
function saveCareer() {
  try { localStorage.setItem('winchlight-career', JSON.stringify(career)); } catch (e) { /* ignore */ }
}

function launch(idx) {
  rescueIdx = idx;
  state = startRescue(idx, career.heli, career, 7);
  mode = 'chase';
  audio.start();
}

function playerInput() {
  const inp = { collective: 0, cyclic: 0, yaw: 0, hoist: 0 };
  if (keys.has('w') || keys.has('arrowup')) inp.collective += 1;
  if (keys.has('s') || keys.has('arrowdown')) inp.collective -= 1;
  if (keys.has('a') || keys.has('arrowleft')) inp.cyclic -= 1;
  if (keys.has('d') || keys.has('arrowright')) inp.cyclic += 1;
  if (keys.has('q')) inp.yaw -= 1;
  if (keys.has('e')) inp.yaw += 1;
  if (keys.has('r')) inp.hoist -= 1;   // reel in
  if (keys.has('f')) inp.hoist += 1;   // pay out cable
  if (keys.has('h') && state) return autopilotInput(state); // hover-hold assist
  return inp;
}

addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  keys.add(k);
  if (k === 'c') mode = mode === 'cockpit' ? 'chase' : 'cockpit';
  if (k === 'm') mode = 'chart';
  if (k === 'enter' && mode === 'chart') launch(rescueIdx);
  if (k === 'tab') { ev.preventDefault(); career.heli = (career.heli + 1) % HELIS.length; saveCareer(); }
  if (mode === 'chart' && k >= '1' && k <= '9') launch(Number(k) - 1);
});
addEventListener('keyup', (ev) => keys.delete(ev.key.toLowerCase()));
canvas.addEventListener('pointerdown', () => { audio.start(); if (mode === 'chart') launch(rescueIdx); });

function settle() {
  if (!state || !state.over) return;
  if (state.won) {
    if (!career.done.includes(rescueIdx)) career.done.push(rescueIdx);
    career.scrip += Math.round(state.score / 10);
    career.bestGrade[rescueIdx] = state.grade;
    if (career.done.length >= 14 && !career.feats.includes(6)) career.feats.push(6);
    mode = 'pad'; audio.radio(true);
  } else { mode = 'chart'; audio.radio(false); }
  saveCareer();
  state = state.won ? state : null;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (state && (mode === 'chase' || mode === 'cockpit') && !state.over) {
    step(state, playerInput(), dt);
    audio.update(state);
    if (state.over) settle();
  }
  if (mode === 'chart') drawChart(ctx, career, t);
  else if (mode === 'cockpit' && state) drawCockpit(ctx, state, t);
  else if (mode === 'pad' && state) drawPad(ctx, state, t);
  else if (state) drawChase(ctx, state, t);
  else drawChart(ctx, career, t);
  requestAnimationFrame(frame);
}

// Screenshot scenes: play the real engine forward with the autopilot to a
// fixed moment, then freeze that frame. Same seed -> same frame.
function shotScene(name) {
  const t = 12.4;
  if (name === 'cover') {
    const s = startRescue(5, 1, career, 7); // June Okafor, Vesper Major, Whiteout
    for (let i = 0; i < 30 * 240 && s.phase !== 'lower'; i++) step(s, autopilotInput(s), 1 / 30);
    s.cable = 44; s.swing = 0.21; s.vx = 1.8; s.wind = 13;
    drawChase(ctx, s, t);
  } else if (name === 'cockpit') {
    const s = startRescue(7, 3, career, 7); // Kovač twins, the Needle
    for (let i = 0; i < 30 * 300 && s.phase !== 'lower'; i++) step(s, autopilotInput(s), 1 / 30);
    s.cable = 38; s.swing = -0.26; s.icing = 0.52; s.wind = 15;
    drawCockpit(ctx, s, t);
  } else if (name === 'chart') {
    career.done = [0, 1, 2, 3]; career.refits = [0, 1, 4, 12]; career.feats = [0, 1, 5];
    drawChart(ctx, career, t);
  } else if (name === 'pad') {
    const s = startRescue(13, 1, career, 7); // Dawn Bastion party
    for (let i = 0; i < 30 * 1000 && !s.over; i++) step(s, autopilotInput(s), 1 / 30);
    s.swing = 0.07;
    drawPad(ctx, s, t);
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  document.getElementById('help').style.display = 'none';
  document.getElementById('wrap').style.padding = '0';
  shotScene(shot);
}
else requestAnimationFrame(frame);
