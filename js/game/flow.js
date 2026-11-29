/* ==========================================================
   flow.js — Fluxo: escalação, chave de 16 trios
   ========================================================== */

function startMode(mode){
  state = freshState();
  state.mode = mode;
  state.selva = selvaPref;
  state.screen = "nome";
  render();
}
function drawCands(){
  const taken = new Set(state.roster);
  state.cands = shuffle(MCS.filter(m=>!taken.has(m.name))).slice(0,4).map(m=>m.name);
}
function startDraft(){
  const inp = document.getElementById("trio-name");
  state.trioName = (inp && inp.value.trim().slice(0,28)) || "Seu Trio";
  state.screen = "draft"; drawCands(); render();
}
function pickCand(n){
  if(!state.cands.includes(n) || state.roster.length>=3) return;
  state.roster.push(n);
  if(state.roster.length<3) drawCands(); else state.cands = [];
  announce(`${n} entrou no trio. ${state.roster.length} de 3.`);
  render();
}
function skipCands(){ if(state.skips>0){ state.skips--; drawCands(); announce("Novos MCs sorteados."); render(); } }

function buildAITrios(){
  const taken = new Set(state.roster);
  const pool = MCS.filter(m=>!taken.has(m.name)).map(m=>({n:m.name, s:m.ov+gauss(4)}))
    .sort((a,b)=>b.s-a.s).slice(0,(N_TRIOS-1)*3).map(x=>x.n);
  // Divisão em "cobra" para os trios da IA ficarem equilibrados.
  const nIA = N_TRIOS-1;
  const trios = Array.from({length:nIA}, ()=>[]);
  pool.forEach((n,i)=>{ const r=Math.floor(i/nIA), c=i%nIA; trios[r%2===0?c:nIA-1-c].push(n); });
  return trios.map(mcs=>{
    const lead = mcs.slice().sort((a,b)=>MC[b].ov-MC[a].ov)[0];
    return {name:"Trio de "+lead, mcs:shuffle(mcs), you:false};
  });
}
function pairUp(arr,stage){ const m=[]; for(let i=0;i<arr.length;i+=2) m.push(newSeries(arr[i],arr[i+1],BEST[stage])); return m; }
function youIdx(){ return state.trios.findIndex(t=>t.you); }
function yourSeries(){ const st=state.stages[state.stageIdx]; return st && st.find(s=>s.a===youIdx()||s.b===youIdx()); }

function startTournament(){
  const you = {name:state.trioName, mcs:state.roster.slice(), you:true};
  state.trios = shuffle([you, ...buildAITrios()]);
  state.stages = [pairUp([...Array(N_TRIOS).keys()],0)];
  state.stageIdx = 0;
  state.screen = "chave"; render();
}
function playStage(){ state.series = yourSeries(); state.screen = "batalha"; render(); }

function finishStage(){
  const st = state.stages[state.stageIdx];
  st.forEach(s=>{ if(!s.done) simSeries(s); });
  const youAlive = st.some(s=>s.winner===youIdx());
  if(state.stageIdx===LAST_STAGE || !youAlive){
    let i = state.stageIdx;
    while(i<LAST_STAGE){
      const next = pairUp(state.stages[i].map(s=>s.winner), i+1);
      next.forEach(simSeries);
      state.stages.push(next); i++;
    }
    state.stageIdx = LAST_STAGE;
    endTournament();
    return;
  }
  state.stages.push(pairUp(st.map(s=>s.winner), state.stageIdx+1));
  state.stageIdx++;
  state.series = null; state.screen = "chave"; render();
}
function mvpOf(names){
  return names.map(n=>{ const s=state.stats[n]||{r:1,sum:0,dest:0,rw:0}; return {n, v:(s.sum/Math.max(1,s.r)) + s.dest*0.35}; })
    .sort((a,b)=>b.v-a.v)[0];
}
function endTournament(){
  const final = state.stages[LAST_STAGE][0];
  const champ = trioByIdx(final.winner), vice = trioByIdx(final.winner===final.a ? final.b : final.a);
  const y = youIdx();
  let place;
  if(final.winner===y) place = "Campeão";
  else if(final.a===y || final.b===y) place = "Vice";
  else place = STAGE_NAMES[Math.max(...state.stages.map((st,i)=>st.some(s=>s.a===y||s.b===y)?i:0))];
  const mvp = mvpOf(champ.mcs);
  state.result = {place, champ:champ.name, champMcs:champ.mcs, vice:vice.name,
    placar:`${Math.max(final.wa,final.wb)}\u2060–\u2060${Math.min(final.wa,final.wb)}`, mvp:mvp.n};
  pushHist({d:new Date().toISOString(), mode:state.mode, trio:state.trioName, mcs:state.roster, place, champ:champ.name, mvp:mvp.n, selva:state.selva});
  state.screen = "fim"; render();
}

function shareText(){
  const r = state.result;
  return `Meu trio ${state.trioName} (${state.roster.join(", ")}) terminou como ${r.place} no RIMX, da Zart Jogos. Campeão: ${r.champ}. MVP: ${r.mvp}.`;
}
