// The walking a careful player does: out from under a pinecone, against a slide, up to the edge. Installed in the page.
exports.steer=()=>{window.steer=()=>{
 const a=run,b=a.levels[a.i],q=a.cone,o=a.offset||0;
 if(b.hz==='drop'&&q&&q.i===a.i&&!q.hit&&q.t>.25&&Math.abs(o-q.x)<27)return q.x>0?-1:1;
 const n=Walk.need();if(n)return n;
 if(b.hz==='slip'&&o*Walk.lean(a)>-b.w*.1)return -Walk.lean(a);
 return 0
}};
