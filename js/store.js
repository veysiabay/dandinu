// Ayarlar localStorage'da, ses kayıtları IndexedDB'de; hiçbiri cihazdan çıkmaz
const PRESETS = [ // yaşa göre başlangıç karışımı
  { song: 'brahms', kind: 'hum', beds: { womb: 0.6 }, min: 30 }, { song: 'twinkle', kind: 'box', beds: { rain: 0.45 }, min: 30 }, { song: 'boat', kind: 'harp', beds: { waves: 0.45 }, min: 20 },
];
class Store {
  constructor() { this.d = { age: 0, vol: 0.6, all: true, safe: false, count: 0 }; Object.assign(this.d, JSON.parse(JSON.stringify(PRESETS[0]))); try { Object.assign(this.d, JSON.parse(localStorage.getItem('dandinu') || '{}')); } catch (e) {} }
  save() { try { localStorage.setItem('dandinu', JSON.stringify(this.d)); } catch (e) {} }
  age(i) { Object.assign(this.d, JSON.parse(JSON.stringify(PRESETS[i])), { age: i }); this.save(); }
}
class Tapes {
  open() { return this.db || (this.db = new Promise((ok, no) => { const r = indexedDB.open('dandinu', 1); r.onupgradeneeded = () => r.result.createObjectStore('tapes', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); }
  async run(mode, fn) { const db = await this.open(); return new Promise((ok, no) => { const r = fn(db.transaction('tapes', mode).objectStore('tapes')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
  all() { return this.run('readonly', s => s.getAll()); }
  get(id) { return this.run('readonly', s => s.get(id)); }
  put(t) { return this.run('readwrite', s => s.put(t)); }
  del(id) { return this.run('readwrite', s => s.delete(id)); }
}
class Recorder {
  get on() { return !!this.rec; }
  async start(done) {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }), parts = [], at = Date.now(), r = this.rec = new MediaRecorder(st);
    r.ondataavailable = e => parts.push(e.data); r.onstop = () => { st.getTracks().forEach(t => t.stop()); clearTimeout(this.cap); this.rec = null; done(new Blob(parts, { type: r.mimeType }), Math.round((Date.now() - at) / 1000)); };
    r.start(); this.cap = setTimeout(() => this.stop(), 10 * 60e3); // en çok 10 dk
  }
  stop() { if (this.rec && this.rec.state !== 'inactive') this.rec.stop(); }
}
