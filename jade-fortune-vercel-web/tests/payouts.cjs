const {evaluate,settle,WEIGHTS,LINES}=require('../dist/game.js'),assert=require('node:assert/strict');
assert.equal(new Set(LINES.map(String)).size,20);
const grid=s=>Array.from(s,c=>Array(3).fill(+c));
assert.equal(evaluate(grid('88888'),20).total,12000);
assert.equal(evaluate(grid('48499'),20).total,280);
assert.equal(evaluate(grid('99999'),20).total,0);
assert.deepEqual(settle(100,20,false,14,0,3),{balance:94,net:-6,free:8});
assert.deepEqual(settle(94,20,true,10,8,4),{balance:104,net:10,free:15});
assert.deepEqual(settle(104,20,true,0,1,0),{balance:104,net:0,free:0});
let ev=0;for(let i=0;i<100000;i++){let g=grid(String(i).padStart(5,'0'));ev+=evaluate(g,20).total/20*g.reduce((v,c)=>v*WEIGHTS[c[0]]/99,1)}
let p=WEIGHTS[9]/99,q=1-p,b=1-q**15-15*p*q**14-105*p*p*q**13;
assert.equal((ev/(1-8*b)).toFixed(6),'0.972123');console.log('All checks passed',ev,b,ev/(1-8*b))
const line=evaluate([[2,1,7],[3,8,6],[0,1,5],[2,4,3],[7,5,6]],20);
assert.equal(line.rows[0].amount,45);assert.equal(line.rows[0].number,1);
for(const bet of [10,20,40,100,200])for(let i=0;i<1000;i++){
 const g=Array.from({length:5},()=>Array.from({length:3},()=>Math.floor(Math.random()*10)));
 const r=evaluate(g,bet);assert.equal(r.rows.reduce((n,l)=>n+l.amount,0),r.total);
}
console.log('5000 ledger checks passed');
