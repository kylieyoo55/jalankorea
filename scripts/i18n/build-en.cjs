// Gabungkan terjemahan Inggris (baris demi baris) menjadi peta teks Indonesia → Inggris untuk bank soal Tryout.
const fs = require('fs'), path = require('path');
const D = __dirname, lines = (f) => fs.readFileSync(path.join(D, f), 'utf8').replace(/\r/g, '').replace(/\n$/, '').split('\n');
const map = {};
for (const [a, b] of [['short.id.txt', 'short.en.txt'], ['expl.id.txt', 'expl.en.txt']]) {
  const id = lines(a), en = lines(b);
  if (id.length !== en.length) throw new Error(`${a}: ${id.length} vs ${en.length}`);
  id.forEach((t, i) => { if (t && en[i]) map[t] = en[i]; });
}
fs.writeFileSync(path.join(D, '../../src/data/questions.en.json'), JSON.stringify(map));
console.log('entries', Object.keys(map).length);
