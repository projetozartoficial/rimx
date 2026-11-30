/* ==========================================================
   chemistry.js — Química: MCs que já foram trio numa final rendem mais juntos.
   Cada título juntos vale 1,5. Máximo de +4 no trio.
   ========================================================== */

const PAIRS = {};
EDICOES.forEach(e=>{
  [[e.camp,1.5]].forEach(([trio,w])=>{
    for(let i=0;i<3;i++) for(let j=i+1;j<3;j++){
      const k = [trio[i],trio[j]].sort().join("|");
      PAIRS[k] = (PAIRS[k]||0) + w;
    }
  });
});
// Na carreira, quem foi campeão junto também soma química (CAR_PAIRS, em carreira.js).
const pairVal = (a,b)=>{ const k=[a,b].sort().join("|"); return (PAIRS[k]||0) + ((typeof CAR_PAIRS!=="undefined" && CAR_PAIRS && CAR_PAIRS[k])||0); };
function chem(names){
  let s = 0;
  for(let i=0;i<names.length;i++) for(let j=i+1;j<names.length;j++) s += pairVal(names[i],names[j]);
  return Math.min(4, s*1.1);
}
const trioOv = names => Math.round(names.reduce((s,n)=>s+MC[n].ov,0)/names.length + chem(names));
