// Ekran, uyku akışı (zamanlayıcı, kısılma) ve karanlık ekran kilidi
const $ = q => document.querySelector(q), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const MINS = [10, 20, 30, 45, 60, 0];

class App {
  constructor() {
    Lang.init(); this.store = new Store(); this.tapes = new Tapes(); this.mix = new Mixer(); this.player = new Player(this.mix); this.rec = new Recorder(); this.scene = new Scene($('#sky')); this.list = []; this.tab = 'lull';
    this.native = window.Capacitor && Capacitor.isNativePlatform() ? Capacitor.Plugins.Night : null;
    document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) this[b.dataset.do](b.dataset.v, b); });
    $('#vol').addEventListener('input', e => { this.d.vol = +e.target.value; this.store.save(); this.mix.vol = this.d.vol; this.mix.level(); });
    $('#beds').addEventListener('input', e => { this.d.beds[e.target.dataset.v] = +e.target.value; this.store.save(); if (this.on) this.mix.bed(e.target.dataset.v, +e.target.value); });
    ['pointerdown', 'keydown', 'input'].forEach(n => document.addEventListener(n, () => { this.touched = Date.now(); }, true));
    this.lock(); setInterval(() => this.tick(), 1000); if (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App) Capacitor.Plugins.App.addListener('backButton', () => { if (!document.body.classList.contains('dark')) Capacitor.Plugins.App.minimizeApp(); });
    $('#safe').hidden = this.d.safe; this.load();
  }
  get d() { return this.store.d; }
  t(k, n) { return Lang.t(k, n); }
  async load() { try { this.list = await this.tapes.all(); } catch (e) {} this.draw(); }
  chip(act, v, text, on) { return `<button class="chip" data-do="${act}" data-v="${v}" aria-pressed="${!!on}">${text}</button>`; }
  title() { const d = this.d; if (d.song === 'none') return Object.keys(d.beds).filter(k => d.beds[k]).map(k => this.bedName(k)).join(' · ') || this.t('none'); const tape = this.list.find(x => x.id === +d.song); return tape ? tape.name : this.t('s_' + (SONGS.some(s => s.id === d.song) ? d.song : 'brahms')); }
  bedName(k) { return this.t(k === 'night' ? 'night_' : k); }
  draw() {
    const d = this.d, song = SONGS.find(s => s.id === d.song), t = k => this.t(k); document.body.classList.toggle('on', !!this.on);
    $('#ages').innerHTML = [0, 1, 2].map(i => this.chip('age', i, t('a' + i), d.age === i)).join(''); $('#mins').innerHTML = MINS.map(m => this.chip('time', m, m ? this.t('min', m) : t('endless'), d.min === m)).join('');
    $('#title').textContent = this.title(); $('#words').textContent = song && song.words || ''; $('#go').setAttribute('aria-label', t(this.on ? 'stop' : 'play')); $('#golabel').textContent = t(this.on ? 'stop' : 'play'); $('#vol').value = d.vol;
    document.querySelectorAll('[role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.v === this.tab)); ['lull', 'noise', 'mine'].forEach(k => { $('#p-' + k).hidden = k !== this.tab; });
    const row = (v, icon, name, sub, extra) => `<li class="row" ${String(d.song) === String(v) ? 'data-now' : ''}><button data-do="song" data-v="${v}" aria-pressed="${String(d.song) === String(v)}"><i>${icon}</i><span><b>${esc(name)}</b><small>${sub}</small></span></button>${extra || ''}</li>`;
    $('#kinds').innerHTML = VOICES.map(k => this.chip('kind', k, t(k), d.kind === k)).join(''); $('#order').innerHTML = this.chip('order', 1, t('all'), d.all) + this.chip('order', '', t('one'), !d.all);
    $('#songs').innerHTML = SONGS.map(s => row(s.id, s.icon, t('s_' + s.id), t(s.own ? 'own' : 'trad'))).join('') + row('none', '🔇', t('none'), '');
    $('#beds').innerHTML = Object.keys(NOISES).map(k => `<li class="bed" ${d.beds[k] ? 'data-now' : ''}><button data-do="bed" data-v="${k}" aria-pressed="${!!d.beds[k]}"><i>${NOISES[k]}</i><b>${this.bedName(k)}</b></button><input type="range" min="0.1" max="1" step="0.05" value="${d.beds[k] || 0.5}" data-v="${k}" aria-label="${this.bedName(k)}" ${d.beds[k] ? '' : 'disabled'}></li>`).join('');
    $('#rec').textContent = t(this.rec.on ? 'recstop' : 'rec'); $('#rec').classList.toggle('hot', this.rec.on);
    $('#tapes').innerHTML = this.list.map(x => row(x.id, '🎙️', x.name, `${Math.floor(x.sec / 60)}:${String(x.sec % 60).padStart(2, '0')}`, this.asking === x.id ? `<button class="chip bad" data-do="erase" data-v="${x.id}">${t('yes')}</button><button class="chip" data-do="ask" data-v="">${t('no')}</button>` : `<button class="chip" data-do="ask" data-v="${x.id}">${t('del')}</button>`)).join('');
    this.tick();
  }
  // --- düğmeler ---
  shut() { this.d.safe = true; this.store.save(); $('#safe').hidden = true; }
  async age(i) { this.store.age(+i); if (this.on) await this.begin(); this.draw(); }
  time(m) { this.d.min = +m; this.store.save(); if (this.on) this.from = Date.now(); this.draw(); }
  show(k) { this.tab = k; this.draw(); }
  kind(k) { this.d.kind = k; this.store.save(); if (this.on) this.sing(); this.draw(); }
  order(v) { this.d.all = !!v; this.store.save(); this.draw(); }
  async song(id) { this.d.song = id; this.store.save(); if (this.on) this.sing(); else await this.begin(); this.draw(); }
  bed(k) { const b = this.d.beds; if (b[k]) delete b[k]; else b[k] = 0.5; this.store.save(); if (this.on) this.mix.bed(k, b[k] || 0); this.draw(); }
  ask(id) { this.asking = +id; this.draw(); }
  async erase(id) { await this.tapes.del(+id); if (+this.d.song === +id) { this.d.song = 'brahms'; this.store.save(); if (this.on) this.sing(); } this.load(); }
  async record() {
    if (this.rec.on) return this.rec.stop(); if (this.on) this.end(0.4); $('#mic').hidden = true;
    try { await this.rec.start(async (blob, sec) => { if (sec) { const id = Date.now(); await this.tapes.put({ id, blob, sec, name: this.t('recname', ++this.d.count) }); this.d.song = String(id); this.store.save(); } this.load(); }); if (this.on) this.end(0.4); } catch (e) { this.warn('nomic'); }
    this.draw();
  }
  warn(k) { $('#mic').textContent = this.t(k); $('#mic').hidden = false; this.show('mine'); }
  async go() { if (this.on) this.end(1.5); else await this.begin(); this.draw(); }
  // --- uyku akışı ---
  async begin() {
    if (this.rec.on) this.rec.stop(); await this.mix.wake(); this.on = true; this.finished = false; this.from = this.touched = Date.now(); this.mix.vol = this.d.vol; this.mix.fade = 1; this.mix.level(0.8); this.player.tempo = 1;
    Object.keys(NOISES).forEach(k => this.mix.bed(k, this.d.beds[k] || 0)); this.sing(); this.awake(true); if (this.native) this.native.start({ title: this.title() }).catch(() => {});
  }
  async sing() {
    const id = this.d.song, song = SONGS.find(s => s.id === id), more = () => { if (this.on) { if (this.d.all) this.after(); this.sing(); this.draw(); } };
    if (song) return this.player.play(song, this.d.kind, more); this.player.stop(); if (id === 'none') return;
    try { const x = await this.tapes.get(+id); if (this.on && this.d.song === id) await this.player.voice(x.blob, more); } catch (e) { this.d.song = 'brahms'; this.store.save(); this.sing(); this.warn('recbad'); }
  }
  after() { const all = this.list.some(x => String(x.id) === String(this.d.song)) ? this.list : SONGS, i = all.findIndex(x => String(x.id) === String(this.d.song)); this.d.song = String(all[(i + 1) % all.length].id); this.store.save(); }
  end(sec) { this.on = false; this.player.stop(sec); this.mix.fade = 0; this.mix.level(sec / 4); setTimeout(() => { if (!this.on) { Object.keys(NOISES).forEach(k => this.mix.bed(k, 0)); this.mix.ctx.suspend(); } }, sec * 1000 + 600); this.awake(false); if (this.native) this.native.stop().catch(() => {}); }
  tick() {
    const gone = this.on ? (Date.now() - this.from) / 6e4 : 0, m = this.d.min, p = this.on && m ? Math.min(1, gone / m) : 0, asleep = !this.on && this.finished; this.scene.live = this.on || asleep; this.scene.p = asleep ? 1 : p;
    $('#left').textContent = this.on ? (m ? this.t('left', Math.max(1, Math.ceil(m - gone))) : this.t('noend')) : '';
    if (!this.on) return; const f = p < 0.65 ? 1 : Math.pow(1 - (p - 0.65) / 0.35, 1.5); this.player.tempo = 1 - 0.2 * p; if (Math.abs(f - this.mix.fade) > 0.001) { this.mix.fade = f; this.mix.level(1); } // son üçte birde yavaşça kısılır
    if (p >= 1) { this.end(2); this.finished = true; this.dark(); this.draw(); } else if (Date.now() - this.touched > 25e3 && !this.rec.on) this.dark();
  }
  async awake(on) { try { if (on && navigator.wakeLock && !this.wl) this.wl = await navigator.wakeLock.request('screen'); if (!on && this.wl) { this.wl.release(); this.wl = null; } } catch (e) {} }
  // --- karanlık ekran: çocuk dokununca bir şey olmaz, açmak için basılı tutulur ---
  bars(show) { const b = this.native && Capacitor.Plugins.SystemBars; if (b) b[show ? 'show' : 'hide']().catch(() => {}); }
  dark() { if (document.body.classList.contains('dark')) return; this.bars(false); document.body.classList.add('dark'); $('#veil').hidden = false; $('#veil').focus(); }
  lock() {
    const v = $('#veil'), up = () => { clearTimeout(this.hold); v.classList.remove('press'); }, down = () => { if (v.classList.contains('press')) return; v.classList.add('press', 'seen'); clearTimeout(this.seen); this.seen = setTimeout(() => v.classList.remove('seen'), 3000); this.hold = setTimeout(() => { up(); v.classList.remove('seen'); v.hidden = true; this.bars(true); this.finished = false; document.body.classList.remove('dark'); this.touched = Date.now(); }, 1200); };
    v.addEventListener('pointerdown', down); ['pointerup', 'pointercancel', 'pointerleave', 'keyup', 'blur'].forEach(n => v.addEventListener(n, up)); v.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); down(); } }); v.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('visibilitychange', () => { if (!document.hidden && this.on) { this.wl = null; this.awake(true); } });
  }
}
window.addEventListener('load', () => { window.app = new App(); if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor) navigator.serviceWorker.register('sw.js'); });
