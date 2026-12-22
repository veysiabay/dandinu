// Uyuyan kasaba: zamanlayıcı ilerledikçe pencereler tek tek söner; ay yavaş nefes alır
class Scene {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.p = 0; this.live = false; this.still = matchMedia('(prefers-reduced-motion: reduce)').matches; this.size(); addEventListener('resize', () => this.size()); setInterval(() => { if (!document.hidden) this.draw(); }, 90); }
  rnd(i) { const x = Math.sin(i * 127.1 + 11.7) * 43758.5; return x - Math.floor(x); }
  size() {
    const r = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.cv.width = r.width * d; this.cv.height = r.height * d; this.g.setTransform(d, 0, 0, d, 0, 0);
    this.stars = Array.from({ length: 70 }, (_, i) => ({ x: this.rnd(i) * this.w, y: Math.pow(this.rnd(i + 99), 1.3) * this.h * 0.7, r: 0.5 + this.rnd(i + 7) * 1.1, s: this.rnd(i + 3) }));
    const s = Math.min(1.25, Math.max(0.8, this.w / 420)), n = Math.ceil(this.w / (34 * s)) + 1; this.s = s; this.homes = []; this.wins = [];
    for (let i = 0; i < n; i++) { const a = this.rnd(i + 40), w = (24 + a * 14) * s, h = (22 + this.rnd(i + 60) * 26) * s, x = i * 34 * s - 8, y = this.hill(x + w / 2) + 5; this.homes.push({ x, y, w, h, a }); const rows = h > 36 * s ? 2 : 1; for (let k = 0; k < rows; k++) for (let j = 0; j < 2; j++) if (this.rnd(i * 9 + k * 3 + j) > 0.28) this.wins.push({ x: x + w * (j ? 0.6 : 0.2), y: y - h + (7 + k * 15) * s, w: 5.5 * s, h: 7.5 * s, o: this.rnd(i * 5 + k * 17 + j * 31 + 2) }); }
    this.wins.sort((a, b) => a.o - b.o).forEach((q, i) => { q.off = (i + 1) / this.wins.length; }); this.draw();
  }
  hill(x) { return this.h * 0.93 + Math.sin(x / this.w * 5 + 0.6) * this.h * 0.03; }
  draw() {
    const g = this.g, { w, h, s } = this, t = this.still ? 0 : performance.now() / 1000, p = this.p; if (!w) return;
    const sky = g.createLinearGradient(0, 0, 0, h), deep = this.live ? p : 0; sky.addColorStop(0, '#14101c'); sky.addColorStop(0.55, `rgb(${43 - 20 * deep},${27 - 10 * deep},${43 - 12 * deep})`); sky.addColorStop(1, `rgb(${116 - 84 * deep},${62 - 42 * deep},${56 - 24 * deep})`); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    this.stars.forEach(q => { g.globalAlpha = (0.25 + 0.5 * deep + 0.25 * q.s) * (0.75 + 0.25 * Math.sin(t * 0.7 + q.s * 40)); g.fillStyle = '#f6e6cd'; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    const b = Math.sin(t * Math.PI * 2 / 9), mx = w * 0.5, my = h * 0.34, R = Math.min(w, h * 1.4) * 0.145 * (1 + b * 0.035); // 9 sn'de bir soluk
    const halo = g.createRadialGradient(mx, my, R * 0.6, mx, my, R * (3 + b * 0.35)); halo.addColorStop(0, 'rgba(255,206,140,.26)'); halo.addColorStop(1, 'rgba(255,206,140,0)'); g.fillStyle = halo; g.fillRect(0, 0, w, h);
    g.save(); g.translate(mx, my); g.rotate(-0.25 + (this.still ? 0 : Math.sin(t * 0.3) * 0.03)); g.fillStyle = '#f7d9a4'; g.beginPath(); g.arc(0, 0, R, -Math.PI * 0.62, Math.PI * 0.62); g.quadraticCurveTo(R * 0.34, R * 0.42, R * 0.2, 0); g.quadraticCurveTo(R * 0.1, -R * 0.55, Math.cos(-Math.PI * 0.62) * R, Math.sin(-Math.PI * 0.62) * R); g.fill();
    g.strokeStyle = '#7a4a35'; g.lineWidth = R * 0.05; g.lineCap = 'round'; g.beginPath(); g.arc(R * 0.55, -R * 0.12, R * 0.13, 0.35, Math.PI - 0.35); g.stroke(); g.beginPath(); g.arc(R * 0.42, R * 0.2, R * 0.1, 0.2, 1.7); g.stroke(); g.fillStyle = 'rgba(224,122,84,.4)'; g.beginPath(); g.arc(R * 0.7, R * 0.14, R * 0.11, 0, 7); g.fill(); g.restore();
    const ridge = (base, amp, k, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, h * base + Math.sin(x / w * k + 2) * h * amp); g.lineTo(w + 8, h); g.fill(); }; ridge(0.87, 0.04, 6, `rgb(${62 - 34 * deep},${36 - 16 * deep},${45 - 18 * deep})`);
    this.homes.forEach(q => { g.fillStyle = q.a > 0.5 ? '#251926' : '#2c1d29'; g.fillRect(q.x, q.y - q.h, q.w, q.h + 12); g.fillStyle = '#1b121d'; g.beginPath(); g.moveTo(q.x - 3 * s, q.y - q.h); g.lineTo(q.x + q.w / 2, q.y - q.h - (9 + q.a * 9) * s); g.lineTo(q.x + q.w + 3 * s, q.y - q.h); g.fill(); });
    this.wins.forEach(q => { const on = Math.max(0, Math.min(1, (q.off - p) * 40)); g.fillStyle = '#17101a'; g.fillRect(q.x, q.y, q.w, q.h); if (on) { g.globalAlpha = on; g.fillStyle = '#ffc06a'; g.fillRect(q.x, q.y, q.w, q.h); const cx = q.x + q.w / 2, cy = q.y + q.h / 2, l = g.createRadialGradient(cx, cy, 2, cx, cy, 14 * s); l.addColorStop(0, 'rgba(255,192,106,.35)'); l.addColorStop(1, 'rgba(255,192,106,0)'); g.fillStyle = l; g.fillRect(cx - 14 * s, cy - 14 * s, 28 * s, 28 * s); g.globalAlpha = 1; } });
    g.fillStyle = '#140e18'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, this.hill(x)); g.lineTo(w + 8, h); g.fill();
  }
}
