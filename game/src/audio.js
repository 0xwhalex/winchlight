// WINCHLIGHT audio — WebAudio synth only, no audio files: rotor chop, wind,
// winch whine, radio blips. Starts on first user gesture.
export class WinchAudio {
  constructor() { this.ctx = null; }
  start() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    const ctx = this.ctx;
    this.master = ctx.createGain(); this.master.gain.value = 0.5;
    this.master.connect(ctx.destination);
    // rotor: filtered noise chopped by an LFO
    const noise = ctx.createBufferSource();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noise.buffer = buf; noise.loop = true;
    this.rotorFilter = ctx.createBiquadFilter();
    this.rotorFilter.type = 'lowpass'; this.rotorFilter.frequency.value = 420;
    this.rotorGain = ctx.createGain(); this.rotorGain.gain.value = 0.16;
    const chop = ctx.createOscillator(); chop.frequency.value = 13;
    const chopGain = ctx.createGain(); chopGain.gain.value = 0.09;
    chop.connect(chopGain); chopGain.connect(this.rotorGain.gain);
    noise.connect(this.rotorFilter); this.rotorFilter.connect(this.rotorGain);
    this.rotorGain.connect(this.master); noise.start(); chop.start();
    // wind: bandpassed noise, gain follows gust
    const wind = ctx.createBufferSource(); wind.buffer = buf; wind.loop = true;
    wind.playbackRate.value = 0.6;
    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass'; this.windFilter.frequency.value = 700; this.windFilter.Q.value = 0.6;
    this.windGain = ctx.createGain(); this.windGain.gain.value = 0.05;
    wind.connect(this.windFilter); this.windFilter.connect(this.windGain);
    this.windGain.connect(this.master); wind.start();
    // winch whine
    this.winch = ctx.createOscillator(); this.winch.type = 'sawtooth'; this.winch.frequency.value = 180;
    this.winchGain = ctx.createGain(); this.winchGain.gain.value = 0;
    this.winch.connect(this.winchGain); this.winchGain.connect(this.master); this.winch.start();
  }
  update(s) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.rotorFilter.frequency.setTargetAtTime(320 + s.collective * 320, t, 0.1);
    this.windGain.gain.setTargetAtTime(0.02 + Math.abs(s.wind) * 0.008, t, 0.2);
    this.winchGain.gain.setTargetAtTime(Math.abs(s.cableVel) > 0.2 ? 0.035 : 0, t, 0.08);
    this.winch.frequency.setTargetAtTime(150 + Math.abs(s.cableVel) * 22, t, 0.08);
  }
  radio(ok = true) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [ok ? 880 : 440, ok ? 1174 : 392].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.13);
      g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.13 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.13 + 0.12);
      o.connect(g); g.connect(this.master); o.start(t + i * 0.13); o.stop(t + i * 0.13 + 0.14);
    });
  }
}
