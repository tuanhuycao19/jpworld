import { writeFileSync } from 'node:fs';
import { speechList } from '../src/data/speech-list.js';
import { speechKey } from '../src/lib/speech.js';
const list = speechList().map((x) => ({ ...x, key: speechKey(x.k, x.v) }));
writeFileSync('speech.json', JSON.stringify(list, null, 1));
console.log(`${list.length} câu -> speech.json`);
