// Ninniler: nota:vuruş; chords her `per` vuruşta bir değişir. own = bu uygulama için yazılmış ezgi, diğerleri anonim ya da telif süresi dolmuş eserler
const SONGS = [
  { id: 'dandini', own: 1, bpm: 62, per: 4, icon: '🐄', words: 'Dandini dandini dastana, danalar girmiş bostana. Kov bostancı danayı, yemesin lahanayı.', chords: 'Am Em Dm Am G Am F Am',
    notes: 'a4:.5 a4:.5 b4:.5 a4:.5 c5:1 b4:1 a4:.5 a4:.5 g4:.5 a4:.5 e4:2 a4:.5 a4:.5 b4:.5 c5:.5 d5:1 c5:1 b4:.5 a4:.5 g4:.5 b4:.5 a4:2 e5:1 d5:.5 c5:.5 d5:2 d5:1 c5:.5 b4:.5 c5:2 c5:.5 b4:.5 a4:.5 b4:.5 c5:1 a4:1 b4:.5 a4:.5 g4:.5 b4:.5 a4:2' },
  { id: 'brahms', bpm: 66, per: 3, icon: '🌹', words: 'Guten Abend, gut’ Nacht, mit Rosen bedacht, mit Näglein besteckt, schlupf unter die Deck’.', chords: 'C C C C G G G G C F C F C F C G C', lead: 1,
    notes: 'r:2 e4:.5 e4:.5 g4:1.5 e4:.5 e4:1 g4:2 e4:.5 g4:.5 c5:1 b4:1.5 a4:.5 a4:1 g4:1 d4:.5 e4:.5 f4:1 d4:1 d4:.5 e4:.5 f4:2 d4:.5 f4:.5 b4:.5 a4:.5 g4:1 b4:1 c5:2 c4:.5 c4:.5 c5:2 a4:.5 f4:.5 g4:2 e4:.5 c4:.5 f4:1 g4:1 a4:1 g4:2 c4:.5 c4:.5 c5:2 a4:.5 f4:.5 g4:2 e4:.5 c4:.5 f4:1 e4:1 d4:1 c4:3' },
  { id: 'twinkle', bpm: 68, per: 2, icon: '⭐', words: 'Twinkle, twinkle, little star, how I wonder what you are!', chords: 'C C F C F C G C C F C G C F C G C C F C F C G C',
    notes: 'c4:1 c4:1 g4:1 g4:1 a4:1 a4:1 g4:2 f4:1 f4:1 e4:1 e4:1 d4:1 d4:1 c4:2 g4:1 g4:1 f4:1 f4:1 e4:1 e4:1 d4:2 g4:1 g4:1 f4:1 f4:1 e4:1 e4:1 d4:2 c4:1 c4:1 g4:1 g4:1 a4:1 a4:1 g4:2 f4:1 f4:1 e4:1 e4:1 d4:1 d4:1 c4:2' },
  { id: 'boat', own: 1, bpm: 64, per: 3, icon: '⛵', chords: 'F F Bb F Gm F C F', notes: 'f4:2 a4:1 c5:2 a4:1 d5:2 c5:1 c5:3 bb4:2 g4:1 a4:2 f4:1 g4:1 a4:1 g4:1 f4:3' },
  { id: 'sheep', own: 1, bpm: 60, per: 4, icon: '🐑', chords: 'G Em G D Em D Em G', notes: 'd4:1 g4:1 b4:2 a4:1 g4:1 e4:2 g4:1 a4:1 b4:1 d5:1 a4:4 b4:1 d5:1 e5:2 d5:1 b4:1 a4:2 g4:1 e4:1 d4:1 a4:1 g4:4' },
  { id: 'jacques', bpm: 70, per: 4, icon: '🔔', words: 'Frère Jacques, frère Jacques, dormez-vous ? Dormez-vous ?', chords: 'C C C C C C C C',
    notes: 'c4:1 d4:1 e4:1 c4:1 c4:1 d4:1 e4:1 c4:1 e4:1 f4:1 g4:2 e4:1 f4:1 g4:2 g4:.5 a4:.5 g4:.5 f4:.5 e4:1 c4:1 g4:.5 a4:.5 g4:.5 f4:.5 e4:1 c4:1 c4:1 g3:1 c4:2 c4:1 g3:1 c4:2' },
  { id: 'snow', own: 1, bpm: 58, per: 3, icon: '❄️', chords: 'Em Em Em Em Am G D Em', notes: 'b4:3 g4:2 a4:1 b4:2 e4:1 e4:3 c5:3 b4:2 a4:1 g4:2 f#4:1 e4:3' },
  { id: 'clair', bpm: 66, per: 2, icon: '🕯️', words: 'Au clair de la lune, mon ami Pierrot, prête-moi ta plume pour écrire un mot.', chords: 'C C C G C G C C C C C G C G C C G G D D G D G G C C C G C G C C',
    notes: 'c4:1 c4:1 c4:1 d4:1 e4:2 d4:2 c4:1 e4:1 d4:1 d4:1 c4:4 c4:1 c4:1 c4:1 d4:1 e4:2 d4:2 c4:1 e4:1 d4:1 d4:1 c4:4 d4:1 d4:1 d4:1 d4:1 a3:2 a3:2 d4:1 c4:1 b3:1 a3:1 g3:4 c4:1 c4:1 c4:1 d4:1 e4:2 d4:2 c4:1 e4:1 d4:1 d4:1 c4:4' },
  { id: 'caravan', own: 1, bpm: 56, per: 4, icon: '🐪', chords: 'D Cm Gm D', notes: 'd4:1 eb4:.5 f#4:.5 g4:2 f#4:1 eb4:.5 d4:.5 eb4:2 f#4:1 g4:.5 a4:.5 bb4:1 a4:1 g4:.5 f#4:.5 eb4:1 d4:2' },
  { id: 'hush', bpm: 66, per: 4, icon: '🐦', words: 'Hush, little baby, don’t say a word, Mama’s gonna buy you a mockingbird.', chords: 'C G G C', notes: 'g4:1 e5:1 e5:.5 e5:.5 f5:.5 e5:.5 d5:1 d5:3 g4:.5 g4:.5 d5:1 d5:.5 d5:.5 e5:.5 d5:.5 c5:4' },
  { id: 'stars', own: 1, bpm: 62, per: 3, icon: '✨', chords: 'C C F C G G G C', notes: 'g4:1 e5:2 d5:1 c5:2 a4:1 c5:2 g4:3 g4:1 d5:2 c5:1 b4:2 a4:1 b4:2 c5:3' },
];
const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = (n, acc, oct) => 12 * (+oct + 1) + SEMI[n.toLowerCase()] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0);
SONGS.forEach(s => { // metni sayıya çevir: line [{at, len, m}], pads [{at, m[3]}]
  let at = 0; s.line = [];
  s.notes.split(' ').forEach(x => { const [n, d] = x.split(':'), p = /^([a-g])([#b])?(\d)$/.exec(n); if (p) s.line.push({ at, len: +d, m: midi(p[1], p[2], p[3]) }); at += +d; });
  s.pads = s.chords.split(' ').map((c, i) => { const p = /^([A-G])([#b])?(m)?$/.exec(c), r = midi(p[1], p[2], 3); return { at: i * s.per, m: [r, r + (p[3] ? 3 : 4), r + 7] }; });
  s.beats = at;
});
if (typeof module !== 'undefined') module.exports = { SONGS };
