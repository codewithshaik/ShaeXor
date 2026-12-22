// Extracts the SHÆXOR letter outlines from the display font into src/word.json.
// Run with `npm run build:word --prefix src` after changing the font or the word.
import { readFile, writeFile } from 'node:fs/promises';
import opentype from 'opentype.js';

const file = await readFile('assets/BarlowCondensed-ExtraBold.ttf');
const font = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
const cap = font.charToGlyph('H').getMetrics().yMax;
const round = v => Math.round((v / cap) * 1e4) / 1e4;
const letters = [...'SHÆXOR'].map(char => {
  const glyph = font.charToGlyph(char);
  return {
    char,
    advance: round(glyph.advanceWidth),
    path: glyph.path.commands.map(c => [c.type, ...['x1', 'y1', 'x2', 'y2', 'x', 'y'].filter(k => k in c).map(k => round(c[k]))]),
  };
});
await writeFile('src/word.json', JSON.stringify(letters) + '\n');
