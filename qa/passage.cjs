const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=['passage','passage-seeds'].map(n=>fs.readFileSync(path.join(__dirname,'../sanhaeng2',n+'.js'),'utf8')).join('\n');
const [P,seeds]=Function(src+';return [Passage,PassageSeeds]')();
const seen=new Set(),totals=Array(5).fill(0);
let min=Infinity,max=0;
assert.equal(seeds.length,120);
seeds.forEach((seed,i)=>{
 const board=P.build(i,seed),best=P.solve(board);
 assert(!seen.has(board.map));seen.add(board.map);
 let s=board.start;
 for(const d of best){
    s=P.step(board,s,d);assert.notEqual(s,null);
 }
 assert(P.won(board,s));
 assert.equal(P.solve(board,s).length,0);
 totals[Math.floor(i/24)]+=best.length;
 min=Math.min(min,best.length);max=Math.max(max,best.length);
});
console.log({maps:seen.size,min,max,totals,moves:totals.reduce((a,b)=>a+b,0)});
