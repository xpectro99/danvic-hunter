// Marca game.js y style.css con su huella en index.html para que ningun navegador reutilice una version anterior
import fs from 'fs'; import { createHash } from 'crypto';
let h = fs.readFileSync('index.html', 'utf8');
for (const f of ['game.js', 'style.css']) { const v = createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8), r = new RegExp(`"${f.replace('.', '\\.')}(\\?v=\\w+)?"`, 'g'); if ((h.match(r) || []).length !== 1) throw Error('No encuentro ' + f + ' en index.html'); h = h.replace(r, `"${f}?v=${v}"`); }
fs.writeFileSync('index.html', h);
