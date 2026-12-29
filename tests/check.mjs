import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {cases,reading,parseState,profileCSV} from '../model.mjs';
const approx=(a,b)=>assert(Math.abs(a-b)<1e-8, a+' vs '+b);
const dry=reading({z:3,wt:5,q:10,ru:100});
approx(dry.total,61);approx(dry.pore,0);approx(dry.effective,61);
const after=reading({z:6,wt:1,q:0,ru:75});
approx(after.total,117);approx(after.hydro,49.05);
approx(after.initial,67.95);approx(after.excess,50.9625);approx(after.effective,16.9875);
approx(reading(cases[0]).initial,88.38);
assert.deepEqual(parseState('?z=1.44&wt=9&q=foo&ru=110'),{z:1.4,wt:9,q:0,ru:75});
let n=0;
for(let i=5;i<=100;i+=5)for(let j=0;j<=100;j+=5)for(const q of [0,15,80]){
  const z=i/10,wt=j/10;
  let prev=Infinity;
  for(const ru of [0,10,65,93,100]){
    const m=reading({z,wt,q,ru});
    approx(m.effective+m.pore,m.total);
    approx(m.initial-m.effective,m.excess);
    assert(m.effective>=0&&m.effective<=prev);prev=m.effective;
    if(z<=wt){approx(m.excess,0);approx(m.total,m.effective)}
    else if(ru===100)approx(m.effective,0);
    n++;
  }
}
const csv=profileCSV(cases[2]),lines=csv.trim().split('\r\n');
assert.equal(lines.length,102);
assert.equal(lines.filter(s=>s.split(',')[6]==='1').length,1);
assert(lines[61].endsWith(',1,0.75,50.9625,100.0125,16.9875'));
if(process.argv.includes('--sample'))writeFileSync('samples/profile.csv',csv);
console.log(n+' states plus reference calculations and CSV checks passed.');
