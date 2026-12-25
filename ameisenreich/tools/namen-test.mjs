// Alle Quellen teilen sich einen Namensraum. Doppelte Funktionen meldet JavaScript nicht, die letzte gewinnt still. node tools/namen-test.mjs
import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url'; const D = path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/js'), M = {}; let f = 0;
for (const n of fs.readdirSync(D).filter(n => n.endsWith('.js')).sort()) fs.readFileSync(path.join(D,n),'utf8').split('\n').forEach((l,i) => { const m = /^(?:async )?function\*? ([\w$]+)/.exec(l); if (m) (M[m[1]] = M[m[1]] || []).push(n+':'+(i+1)); });
for (const k in M) if (M[k].length > 1){ f++; console.log('DOPPELT',k,M[k].join('  ')); } console.log(f ? f+' doppelte Namen' : 'OK   '+Object.keys(M).length+' Funktionen, kein Name doppelt'); process.exit(f ? 1 : 0);
