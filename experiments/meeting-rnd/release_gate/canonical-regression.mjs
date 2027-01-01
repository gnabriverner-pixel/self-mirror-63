// Usage: node canonical-regression.mjs (static legacy formula replay)
// Or import compareCanonical into a test for a replacement engine that returns {date,positions:[{key,chain}]}.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
export const fixtures=JSON.parse(readFileSync(new URL('./canonical-fixtures.json',import.meta.url),'utf8')).cases;
export function compareCanonical(engine){
  let checked=0;const errors=[];
  for(const f of fixtures){const result=engine(f.date);const actual=new Map((result?.positions??[]).map(p=>[p.key,p.chain]));
    for(const p of f.positions){checked++;if(JSON.stringify(actual.get(p.key))!==JSON.stringify(p.chain))errors.push({date:f.date,position:p.key,expected:p.chain,actual:actual.get(p.key)??null});}
  }return {checked,errors};
}
const digits=n=>[...String(n)].map(Number);function chain(n){const c=[n];while(n>9){n=digits(n).reduce((a,b)=>a+b,0);c.push(n);}return c;}
// Replays expressions from inspected src/lib/numerology.ts, not an import/execution of the original application.
function replayLegacy(date){const [y,m,d]=date.split('-').map(Number);const sum=[...digits(d),...digits(m),...digits(y)].reduce((a,b)=>a+b,0);return {date,positions:[{key:'chu',chain:chain(d)},{key:'chv',chain:chain(d+m)},{key:'chd',chain:chain(sum)},{key:'chr',chain:chain(chain(d).at(-1)+chain(sum).at(-1))}]};}
if(process.argv[1]===fileURLToPath(import.meta.url)){const r=compareCanonical(replayLegacy),counts={};for(const e of r.errors)counts[e.position]=(counts[e.position]??0)+1;console.log(JSON.stringify({status:'EXPECTED_LEGACY_MISMATCH',scope:'static replay, not app runtime',dates:fixtures.length,positionChecks:r.checked,errorsByPosition:counts},null,2));if(!r.errors.length)process.exitCode=1;}
