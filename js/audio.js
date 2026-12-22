// Bütün sesler kodla üretilir (dosya yok, telif yok, çevrimdışı)
const NOISES = { womb: '🫀', rain: '🌧️', waves: '🌊', shush: '🤫', fan: '🌀', night: '🦗', fire: '🔥', train: '🚂' };
const VOICES = ['box', 'harp', 'hum'];

class Mixer {
  constructor() { this.vol = 0.6; this.fade = 1; this.beds = {}; }
  wake() { // tarayıcı sesi ilk dokunuştan sonra açar
    if (!this.ctx) {
      const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
      this.out = c.createGain(); this.out.gain.value = 0; const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 12; // ani yükselme olmasın
      this.out.connect(lim); lim.connect(c.destination);
      const n = c.sampleRate * 2.6, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const a = ir.getChannelData(k); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
      this.room = c.createConvolver(); this.room.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.35; this.room.connect(wet); wet.connect(this.out);
      this.white = this.grain(() => Math.random() * 2 - 1); let b = 0; this.brown = this.grain(() => (b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02) * 3.5);
    }
    return this.ctx.resume();
  }
  grain(fn) { // dikişsiz dönen 9 sn gürültü: sonu başına karıştırılır
    const c = this.ctx, r = c.sampleRate, n = r * 9, x = r, buf = c.createBuffer(1, n, r), a = buf.getChannelData(0), t = new Float32Array(n + x);
    for (let i = 0; i < n + x; i++) t[i] = fn(); for (let i = 0; i < n; i++) { const k = i / x; a[i] = i < x ? t[i] * Math.sqrt(k) + t[n + i] * Math.sqrt(1 - k) : t[i]; }
    return buf;
  }
  level(sec) { if (this.ctx) this.out.gain.setTargetAtTime(this.vol * this.vol * this.fade, this.ctx.currentTime, sec || 0.3); }
  bus(room) { const g = this.ctx.createGain(); g.connect(this.out); if (room) g.connect(this.room); return g; }
  drop(g, sec) { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, this.ctx.currentTime, sec / 4); setTimeout(() => g.disconnect(), sec * 1000 + 300); }
  // --- arka plan sesleri ---
  bed(id, v) { // v: 0 kapalı … 1
    let b = this.beds[id]; if (!v) { if (b) { this.drop(b.g, 1.5); clearInterval(b.iv); setTimeout(() => b.src.forEach(s => s.stop()), 1800); delete this.beds[id]; } return; }
    if (!b) { b = this.beds[id] = { g: this.bus(), src: [] }; b.g.gain.value = 0; this['make_' + id](b); }
    b.g.gain.setTargetAtTime(v * v, this.ctx.currentTime, 0.5);
  }
  loop(b, buf, type, freq, vol, q) { // gürültü → süzgeç → ses
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; s.loop = true; f.type = type; f.frequency.value = freq; if (q) f.Q.value = q; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(b.g); s.start(0, Math.random() * 8); b.src.push(s); return { f, g };
  }
  lfo(b, param, hz, depth) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.value = hz; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); b.src.push(o); }
  repeat(b, fn) { let t = this.ctx.currentTime + 0.1; const run = () => { while (t < this.ctx.currentTime + 4) t += fn(t); }; run(); b.iv = setInterval(run, 1000); } // 4 sn ileri yazılır: ekran kapalıyken de kopmaz
  puff(b, buf, type, freq, t, up, len, vol, q) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; s.loop = true; f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + up); g.gain.exponentialRampToValueAtTime(0.0005, t + len); s.connect(f); f.connect(g); g.connect(b.g); s.start(t, Math.random() * 8); s.stop(t + len);
  }
  make_womb(b) { const l = this.loop(b, this.brown, 'lowpass', 320, 0.9); this.lfo(b, l.g.gain, 0.18, 0.25); this.repeat(b, t => { this.thump(b, t, 0.75); this.thump(b, t + 0.3, 0.45); return 0.95; }); }
  thump(b, t, v) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(78, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.16); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.26); o.connect(g); g.connect(b.g); o.start(t); o.stop(t + 0.28); }
  make_rain(b) { this.loop(b, this.white, 'bandpass', 2400, 0.16, 0.4); this.loop(b, this.brown, 'lowpass', 700, 0.45); this.repeat(b, t => { this.puff(b, this.white, 'bandpass', 1500 + Math.random() * 2500, t, 0.004, 0.05, 0.14 * Math.random(), 5); return 0.06 + Math.random() * 0.16; }); }
  make_waves(b) { const l = this.loop(b, this.brown, 'lowpass', 520, 0.8), h = this.loop(b, this.white, 'bandpass', 1400, 0.07, 0.5); this.lfo(b, l.g.gain, 0.09, 0.55); this.lfo(b, h.g.gain, 0.09, 0.065); this.lfo(b, l.f.frequency, 0.09, 260); }
  make_shush(b) { this.repeat(b, t => { this.puff(b, this.white, 'bandpass', 2600, t, 0.35, 1.5, 0.3, 0.7); return 2.2; }); }
  make_fan(b) { this.loop(b, this.brown, 'lowpass', 900, 0.75); const m = this.loop(b, this.white, 'bandpass', 480, 0.12, 1.2); this.lfo(b, m.g.gain, 5.5, 0.025); }
  make_night(b) { this.loop(b, this.brown, 'lowpass', 400, 0.4); this.repeat(b, t => { const f = 3300 + Math.random() * 300, v = 0.03 + Math.random() * 0.03; for (let i = 0; i < 4; i++) this.chirp(b, t + i * 0.06, f, v); return 0.8 + Math.random() * 1.6; }); }
  chirp(b, t, f, v) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.linearRampToValueAtTime(0, t + 0.045); o.connect(g); g.connect(b.g); o.start(t); o.stop(t + 0.05); }
  make_fire(b) { const l = this.loop(b, this.brown, 'lowpass', 480, 0.8); this.lfo(b, l.g.gain, 0.4, 0.15); this.repeat(b, t => { this.puff(b, this.white, 'bandpass', 900 + Math.random() * 1800, t, 0.002, 0.03 + Math.random() * 0.04, 0.3 * Math.random(), 3); return 0.05 + Math.random() * 0.4; }); }
  make_train(b) { this.loop(b, this.brown, 'lowpass', 360, 0.9); this.repeat(b, t => { [0, 0.17].forEach(d => { this.puff(b, this.brown, 'lowpass', 240, t + d, 0.015, 0.15, 1.1); this.puff(b, this.white, 'bandpass', 700, t + d, 0.006, 0.05, 0.05, 1); }); return 1.25; }); }
  // --- çalgılar ---
  note(kind, m, t, len, v, to) {
    const c = this.ctx, f = 440 * Math.pow(2, (m - 69) / 12), g = c.createGain(); g.connect(to);
    const osc = (type, k, vol, out, end) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f * k; a.gain.value = vol; o.connect(a); a.connect(out); o.start(t); o.stop(end); return o; };
    if (kind === 'hum') { // ağız kapalı mırıltı: yumuşak giriş, hafif titreme
      const end = t + len + 0.35, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 620; lp.Q.value = 0.8; lp.connect(g);
      const vib = c.createOscillator(), d = c.createGain(); vib.frequency.value = 4.6; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.7, len)); vib.connect(d); vib.start(t); vib.stop(end);
      [osc('triangle', 0.5, 0.8, lp, end), osc('sawtooth', 0.5, 0.18, lp, end)].forEach(o => d.connect(o.frequency));
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 1.5, t + 0.14); g.gain.setValueAtTime(v * 1.5, t + Math.max(0.15, len - 0.1)); g.gain.linearRampToValueAtTime(0, end); return;
    }
    const box = kind === 'box', dec = box ? 2.4 : 3; if (box) { osc('sine', 2, 1, g, t + dec); osc('sine', 6.03, 0.12, g, t + dec / 3); } else { osc('triangle', 1, 0.8, g, t + dec); osc('sine', 2, 0.25, g, t + dec); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (box ? 0.006 : 0.012)); g.gain.exponentialRampToValueAtTime(0.0004, t + dec);
  }
}

class Player { // tek ninni ya da kayıt; bitince `next` söyler
  constructor(mix) { this.mix = mix; this.tempo = 1; }
  stop(sec) { clearInterval(this.iv); if (this.bus) this.mix.drop(this.bus, sec || 1.2); if (this.src) { const s = this.src; setTimeout(() => s.stop(), (sec || 1.2) * 1000 + 200); } this.bus = this.src = null; }
  play(song, kind, next) { // ninni 3 kez söylenir, her nota hafif oynar ki makine gibi durmasın
    this.stop(); const mix = this.mix, bus = this.bus = mix.bus(true); let base = mix.ctx.currentTime + 0.4, beat = 0, i = 0, j = 0, turn = 0;
    const run = () => {
      const lim = mix.ctx.currentTime + 4;
      while (base < lim) {
        const b = 60 / song.bpm / this.tempo, n = song.line[i], p = song.pads[j], at = Math.min(n ? n.at : 1e9, p ? p.at : 1e9);
        if (at === 1e9) { base += (song.beats - beat + (turn === 2 ? song.per : 0)) * b; beat = i = j = 0; if (++turn === 3) { clearInterval(this.iv); const wait = (base - mix.ctx.currentTime) * 1000; this.iv = setTimeout(next, Math.max(0, wait)); return; } continue; }
        base += (at - beat) * b; beat = at; const t = base + Math.random() * 0.018;
        if (p && p.at === at) { p.m.concat(p.m[1]).slice(0, song.per === 2 ? 2 : song.per).forEach((m, k) => mix.note('harp', m, t + k * b, b, k ? 0.045 : 0.075, bus)); j++; }
        if (n && n.at === at) { mix.note(kind, n.m, t, n.len * b, 0.2 + Math.random() * 0.03, bus); i++; }
      }
    };
    run(); this.iv = setInterval(run, 1000);
  }
  async voice(blob, next) { // anne babanın kaydı
    this.stop(); const mix = this.mix, bus = this.bus = mix.bus(true), buf = await mix.ctx.decodeAudioData(await blob.arrayBuffer()); if (this.bus !== bus) return;
    let peak = 0; const a = buf.getChannelData(0); for (let i = 0; i < a.length; i += 7) peak = Math.max(peak, Math.abs(a[i])); bus.gain.value = Math.min(6, 0.6 / (peak || 1)); // kısık kayıt duyulsun
    const s = this.src = mix.ctx.createBufferSource(); s.buffer = buf; s.connect(bus); s.onended = () => { if (this.src === s) this.iv = setTimeout(next, 1800); }; s.start(mix.ctx.currentTime + 0.3);
  }
}
