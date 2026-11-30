/* ==========================================================
   flow.js — Fluxo dos torneios
   BDA de Aniversário (16 trios) · Batalha da Norte: Solo (16 MCs),
   Duplas (16 duplas) e Copa Norte (12 times de 4, grupos + mata-mata).
   ========================================================== */

/* ---------- Início ---------- */
function startMode(mode){
  restaurarRivais();
  state = freshState();
  state.selva = selvaPref;
  state.mode = LIGAS[mode] ? mode : "aldeia";
  state.screen = "formato"; render();
}
function startFormat(f){
  if(!FORMATS[f]) return;
  state.fmt = f; state.mode = FORMATS[f].liga;
  if(FORMATS[f].size===1){ state.screen = "draft"; drawCands(); render(); return; }
  state.screen = "nome"; render();
}
function startDraft(){
  const inp = document.getElementById("trio-name");
  state.trioName = (inp && inp.value.trim().slice(0,28)) || fmt().seu;
  if(state.fmt==="copa"){ state.screen = "capitao"; render(); return; }
  state.screen = "draft"; drawCands(); render();
}

/* ---------- Escalação por sorteio (BDA, Solo, Duplas) ---------- */
function drawCands(){
  const taken = new Set(state.roster);
  state.cands = shuffle(MCS.filter(m=>!taken.has(m.name))).slice(0,4).map(m=>m.name);
}
function pickCand(n){
  const size = fmt().size;
  if(!state.cands.includes(n) || state.roster.length>=size) return;
  state.roster.push(n);
  if(size===1) state.trioName = n;
  if(state.roster.length<size) drawCands(); else state.cands = [];
  announce(size===1 ? `${n} escolhido.` : `${n} entrou. ${state.roster.length} de ${size}.`);
  render();
}
function skipCands(){ if(state.skips>0){ state.skips--; drawCands(); announce("Novos MCs sorteados."); render(); } }

/* ---------- Equipes da IA ---------- */
function teamName(mcs){
  const lead = mcs.slice().sort((a,b)=>MC[b].ov-MC[a].ov)[0];
  return fmt().prefixo + lead;
}
function buildAITeams(n, size, taken){
  const pool = poolAtual().filter(m=>!taken.has(m.name)).map(m=>({n:m.name, s:m.ov+gauss(4)}))
    .sort((a,b)=>b.s-a.s).slice(0,n*size).map(x=>x.n);
  // Divisão em "cobra" para as equipes da IA ficarem equilibradas.
  const teams = Array.from({length:n}, ()=>[]);
  pool.forEach((m,i)=>{ const r=Math.floor(i/n), c=i%n; teams[r%2===0?c:n-1-c].push(m); });
  return teams.map(mcs=>({name:teamName(mcs), mcs:shuffle(mcs), you:false, tag: mcs.length===1 && MC[mcs[0]].novato ? "Novato" : undefined}));
}

function pairUp(arr){ const m=[]; for(let i=0;i<arr.length;i+=2) m.push(newSeries(arr[i],arr[i+1])); return m; }
function youIdx(){ return state.trios.findIndex(t=>t.you); }
function yourSeries(){ const st=state.stages[state.stageIdx]; return st && st.find(s=>s.a===youIdx()||s.b===youIdx()); }

/* Mata-mata (BDA, Solo, Duplas) */
function startTournament(){
  const f = fmt();
  const you = {name:state.trioName, mcs:state.roster.slice(), you:true};
  const ia = f.circuito ? [] : f.ia==="interestadual" ? interestadualField(new Set(state.roster)) : f.ia==="semanal" ? semanalField(new Set(state.roster)) : buildAITeams(f.teams-1, f.size, new Set(state.roster));
  if(f.circuito){ startCircuito(); return; }
  if(f.pontos){ startLiga(); return; }
  state.trios = shuffle([you, ...ia]);
  if(f.fase==="grupos"){ startCopa(); return; }          // Jardim das Rimas: grupos + mata-mata
  if(f.fase==="preliminar"){                             // Aniversário Coliseu: só parte dos trios joga a preliminar
    state.stages = [pairUp([...Array(f.preliminar*2).keys()])];
    state.stageIdx = 0; state.screen = "chave"; render(); return;
  }
  state.stages = [pairUp([...Array(f.teams).keys()])];
  state.stageIdx = 0;
  state.screen = "chave"; render();
}

/* ---------- Duelo de MCs: circuito regional → estadual → (repescagem) → Nacional ---------- */
function startCircuito(){
  state.circ = {etapa:"regional", hist:[], usados:[], campEstadual:null, next:null};
  startEtapa();
}
function circuitoField(etapa){
  const c = state.circ, eu = state.roster[0];
  const fora = new Set([eu, ...c.usados]);
  const pool = poolAtual().filter(m=>!fora.has(m.name));
  const forte = (k,sd) => pool.map(m=>({n:m.name, s:m.ov+gauss(sd)})).sort((a,b)=>b.s-a.s).slice(0,k).map(x=>x.n);
  const n = ETAPAS[etapa].teams-1;
  if(etapa==="regional"){
    const base = state.car && state.car.novatos ? pool.filter(m=>state.car.novatos.includes(m.name)) : pool;
    return shuffle(base.map(m=>m.name)).slice(0,n).map(x=>({x, tag:"Regional"}));
  }
  if(etapa==="estadual")   return forte(n,6).map(x=>({x, tag:"Campeão regional"}));
  if(etapa==="repescagem") return forte(n,6).map((x,i)=>({x, tag:i%2?"Semifinalista estadual":"Vice estadual"}));
  // Nacional: o campeão do seu estadual (se não foi você) + os mais fortes do resto.
  const lista = c.campEstadual && c.campEstadual!==eu ? [c.campEstadual] : [];
  forte(n+1,4).forEach(x=>{ if(lista.length<n && !lista.includes(x)) lista.push(x); });
  return lista.map((x,i)=>({x, tag: i<27 ? "Campeão estadual" : "Repescagem"}));
}
function startEtapa(){
  const c = state.circ, eu = state.roster[0];
  const tagEu = {regional:"Você", estadual:"Campeão regional", repescagem:"Repescagem", nacional: c.hist.some(h=>h.etapa==="repescagem")?"Repescagem":"Campeão estadual"}[c.etapa];
  state.trios = shuffle([{name:eu, mcs:[eu], you:true, tag:tagEu}, ...circuitoField(c.etapa).map(o=>({name:o.x, mcs:[o.x], tag:o.tag, you:false}))]);
  state.stages = [pairUp([...Array(state.trios.length).keys()])];
  state.stageIdx = 0; state.series = null;
  state.screen = "chave"; render();
}
function endEtapa(){
  const c = state.circ, y = youIdx(), last = lastStage();
  let place, campeao;
  if(c.etapa==="repescagem"){
    place = state.stages[0].some(s=>s.winner===y) ? "Classificado" : "Eliminado";
    campeao = null;
  } else {
    const final = state.stages[last][0];
    campeao = state.trios[final.winner].name;
    if(final.winner===y) place = "Campeão";
    else if(final.a===y || final.b===y) place = "Vice";
    else place = stageNames()[Math.max(...state.stages.map((st,i)=>st.some(s=>s.a===y||s.b===y)?i:0))];
  }
  c.hist.push({etapa:c.etapa, nome:ETAPAS[c.etapa].nome, place, campeao});
  if(c.etapa==="estadual") c.campEstadual = campeao;
  state.trios.forEach(t=>{ if(!t.you && !c.usados.includes(t.name)) c.usados.push(t.name); });
  // Para onde vai?
  let next = null;
  if(c.etapa==="regional" && place==="Campeão") next = "estadual";
  else if(c.etapa==="estadual") next = place==="Campeão" ? "nacional" : (place==="Vice" || place==="Semifinal") ? "repescagem" : null;
  else if(c.etapa==="repescagem" && place==="Classificado") next = "nacional";
  if(next){
    if(next==="nacional" && c.campEstadual) c.usados = c.usados.filter(n=>n!==c.campEstadual);
    c.next = next; state.screen = "etapa"; render(); return;
  }
  finishCircuito();
}
function proxEtapa(){
  const c = state.circ;
  if(!c || !c.next) return;
  c.etapa = c.next; c.next = null;
  startEtapa();
}
function finishCircuito(){
  const c = state.circ, h = c.hist[c.hist.length-1];
  let place;
  if(h.etapa==="nacional") place = h.place==="Campeão" ? "Campeão Nacional" : h.place==="Vice" ? "Vice Nacional" : `Nacional · ${h.place}`;
  else place = `${h.nome} · ${h.place==="Eliminado"?"eliminado":h.place}`;
  state.result = {circuito:true, place, hist:c.hist.slice(), champ:h.campeao||"", champMcs:[], mvp: (h.etapa==="nacional" && h.place==="Campeão") ? state.roster[0] : ""};
  pushHist({d:new Date().toISOString(), mode:state.mode, fmt:state.fmt, trio:state.roster[0], mcs:state.roster, place, champ:h.campeao||"", mvp:"", selva:state.selva});
  state.screen = "fim"; render();
}

/* Interestadual: os 31 rivais saem dos mais fortes do elenco (com sorte), cada um com o estado dele. */
function interestadualField(taken){
  return poolAtual().filter(m=>!taken.has(m.name)).map(m=>({n:m.name, s:m.ov+gauss(6)})).sort((a,b)=>b.s-a.s).slice(0,fmt().teams-1)
    .map(x=>({name:x.n, mcs:[x.n], tag: MC[x.n].x.uf || "Convidado", you:false}));
}

/* Aldeia Semanal: metade das vagas para convidados (os mais fortes), metade por sorteio. */
function semanalField(taken){
  const n = fmt().teams-1, nConv = Math.ceil(n/2);
  const conv = poolAtual().filter(m=>!taken.has(m.name)).map(m=>({n:m.name, s:m.ov+gauss(2)})).sort((a,b)=>b.s-a.s).slice(0,nConv).map(x=>x.n);
  conv.forEach(c=>taken.add(c));
  const sort = shuffle(poolAtual().filter(m=>!taken.has(m.name)).map(m=>m.name)).slice(0,n-nConv);
  return [...conv.map(c=>({name:c, mcs:[c], tag:"Convidado", you:false})), ...sort.map(c=>({name:c, mcs:[c], tag:"Sorteio", you:false}))];
}

/* ---------- Copa Norte: capitão + draft em cobra ---------- */
// Capitães = os mais fortes; mas, se um MC de grupo especial (Tartarugas Ninjas de GR) já é capitão,
// os parceiros dele costumam ficar fora da lista de capitães pra poderem ser escolhidos no draft.
function escolherCapitaes(cands, n){
  const ord = cands.map(m=>({n:m.name, s:m.ov+gauss(2)})).sort((a,b)=>b.s-a.s).map(x=>x.n);
  const caps = [], pulados = [];
  ord.forEach(x=>{
    if(caps.length>=n) return;
    if(caps.some(c=>mesmoGrupo(c,x)) && Math.random()<0.75){ pulados.push(x); return; }
    caps.push(x);
  });
  pulados.forEach(x=>{ if(caps.length<n) caps.push(x); });
  return caps;
}
function pickCaptain(n){
  if(!MC[n] || state.fmt!=="copa") return;
  const f = fmt();
  const caps = escolherCapitaes(poolAtual().filter(m=>m.name!==n), f.teams-1);
  state.roster = [n];
  state.trios = shuffle([{name:state.trioName, mcs:[n], cap:n, you:true}, ...caps.map(c=>({name:f.prefixo+c, mcs:[c], cap:c, you:false}))]);
  // Ordem do draft: 3 voltas em cobra pelos 12 capitães.
  const ids = [...Array(f.teams).keys()], order = [];
  for(let r=0;r<f.size-1;r++) order.push(...(r%2===0 ? ids : ids.slice().reverse()));
  state.draft = {order, pos:0, log:[], pacto:Math.random()<0.4};
  state.screen = "copaDraft";
  aiDraftUntilYou();
}
// Copa Norte como convidado: o capitão (IA) chama você e faz o draft do time.
function copaComoConvidado(cap){
  const f = fmt(), eu = state.roster[0];
  const caps = escolherCapitaes(poolAtual().filter(m=>m.name!==cap && m.name!==eu), f.teams-1);
  state.trios = shuffle([{name:f.prefixo+cap, mcs:[cap, eu], cap, you:true, lider:false}, ...caps.map(c=>({name:f.prefixo+c, mcs:[c], cap:c, you:false}))]);
  state.trioName = f.prefixo+cap;
  const ids = [...Array(f.teams).keys()], order = [];
  for(let r=0;r<f.size-1;r++) order.push(...(r%2===0 ? ids : ids.slice().reverse()));
  state.draft = {order, pos:0, log:[], auto:true, pacto:Math.random()<0.4};
  state.naoLider = true;
  aiDraftUntilYou();
}
function draftAvailable(){
  const taken = new Set(state.trios.flatMap(t=>t.mcs));
  return poolAtual().filter(m=>!taken.has(m.name));
}
function aiDraftUntilYou(){
  const d = state.draft;
  // d.auto: você foi convidado (não é capitão), então o capitão do seu time escolhe por você.
  while(d.pos<d.order.length && (!state.trios[d.order[d.pos]].you || d.auto)){
    const t = state.trios[d.order[d.pos]];
    if(t.mcs.length>=fmt().size){ d.pos++; continue; }
    const best = draftAvailable().map(m=>({n:m.name, s:m.ov + gauss(2) + t.mcs.reduce((x,o)=>x+pairVal(o,m.name)+(mesmoGrupo(o,m.name)?4:0),0)
        // Pacto (40% das Copas): os outros capitães respeitam e deixam os parceiros do grupo pro time que já tem um deles.
        - (d.pacto && !t.mcs.some(o=>mesmoGrupo(o,m.name)) && state.trios.some(o=>o!==t && !o.you && o.mcs.some(x=>mesmoGrupo(x,m.name))) ? 30 : 0)}))
      .sort((a,b)=>b.s-a.s)[0];
    t.mcs.push(best.n);
    d.log.push({team:t.name, mc:best.n});
    d.pos++;
  }
  if(d.pos>=d.order.length){ startCopa(); return; }
  render();
}
function pickDraft(n){
  const d = state.draft;
  if(!d || d.pos>=d.order.length) return;
  const t = state.trios[d.order[d.pos]];
  if(!t.you || !draftAvailable().some(m=>m.name===n)) return;
  t.mcs.push(n); state.roster = t.mcs.slice();
  d.log.push({team:t.name, mc:n});
  d.pos++;
  announce(`${n} entrou no seu time.`);
  aiDraftUntilYou();
}

/* ---------- Fase de grupos (Copa Norte e Jardim das Rimas): grupos de 3, todos contra todos ---------- */
function startCopa(){
  const f = fmt();
  const ids = shuffle([...Array(f.teams).keys()]);
  const pg = f.porGrupo || 3;
  state.groups = Array.from({length:f.grupos}, (_,g)=>ids.slice(g*pg, g*pg+pg));
  // Grupos de 3: 1 jogo por rodada (um descansa). Grupos de 4: 2 jogos por rodada, todos contra todos em 3 rodadas.
  const rodada = r => state.groups.flatMap(g=> pg===4
    ? [[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]][r].map(([a,b])=>[g[a],g[b]])
    : [[[g[0],g[1]],[g[0],g[2]],[g[1],g[2]]][r]]).map(([a,b])=>newSeries(a,b));
  state.stages = [rodada(0), rodada(1), rodada(2)];
  state.stageIdx = 0;
  state.draft = null;
  state.screen = "chave"; render();
}
function groupTable(g){
  const rows = g.map(i=>({i, v:0, d:0, rf:0, ra:0}));
  const get = i => rows.find(r=>r.i===i);
  state.stages.slice(0, GRUPOS_FIM+1).flat().forEach(s=>{
    if(!s.done || !g.includes(s.a)) return;
    const A=get(s.a), B=get(s.b);
    A.rf+=s.wa; A.ra+=s.wb; B.rf+=s.wb; B.ra+=s.wa;
    if(s.winner===s.a){ A.v++; B.d++; } else { B.v++; A.d++; }
  });
  return rows.sort((x,y)=>y.v-x.v || (y.rf-y.ra)-(x.rf-x.ra) || y.rf-x.rf || trioOv(state.trios[y.i].mcs)-trioOv(state.trios[x.i].mcs));
}
const groupWinners = () => state.groups.map(g=>groupTable(g)[0].i);
// Quem passa da fase de grupos (Armagedom: os 2 melhores de cada grupo).
const groupQualified = () => state.groups.flatMap(g=>groupTable(g).slice(0, fmt().passam||1).map(r=>r.i));

/* ---------- Aldeia Cup: suíço (3 rodadas; pareia quem tem a mesma campanha, sem repetir confronto) ---------- */
const swissTable = () => groupTable([...Array(fmt().teams).keys()]);
function swissPairing(){
  const order = swissTable().map(r=>r.i);
  const played = new Set(state.stages.slice(0,GRUPOS_FIM+1).flat().map(s=>[s.a,s.b].sort((x,y)=>x-y).join("-")));
  const jaJogou = (a,b) => played.has([a,b].sort((x,y)=>x-y).join("-"));
  // Busca com volta atrás: pega o mais bem colocado livre e tenta o próximo da tabela que ele ainda não enfrentou.
  const parear = livres => {
    if(!livres.length) return [];
    const [a, ...resto] = livres;
    for(let j=0;j<resto.length;j++){
      if(jaJogou(a,resto[j])) continue;
      const sub = parear(resto.filter((_,k)=>k!==j));
      if(sub) return [[a,resto[j]], ...sub];
    }
    return null;
  };
  const pares = parear(order) || order.reduce((acc,x,i)=>i%2 ? acc : [...acc,[x,order[i+1]]], []);
  return pares.map(([a,b])=>newSeries(a,b));
}
const swissTop4 = () => swissTable().slice(0,4).map(r=>r.i);

/* Escalação: quem entra na série (Copa Norte: 3 dos 4). */
function bestLineup(team){
  const k = fmt().joga;
  if(!k || team.mcs.length<=k) return team.mcs.slice();
  const combos = team.mcs.map(fora=>team.mcs.filter(n=>n!==fora));
  return combos.map(c=>({c, s:c.reduce((t,n)=>t+MC[n].ov,0)/c.length + chem(c)})).sort((a,b)=>b.s-a.s)[0].c;
}
function prepSeries(s){
  if(fmt().joga){
    if(!s.la) s.la = bestLineup(state.trios[s.a]);
    if(!s.lb) s.lb = bestLineup(state.trios[s.b]);
  }
  return s;
}

/* ---------- Jogar / avançar ---------- */
function playStage(){
  const sr = yourSeries();
  if(!sr){ finishStage(); return; }          // Copa Norte: seu time folga nessa rodada
  state.series = sr;
  if(fmt().joga && state.naoLider){ prepSeries(sr); state.screen = "batalha"; render(); return; }   // o capitão escala
  if(fmt().joga){
    state.lineupSel = bestLineup(state.trios[youIdx()]);
    state.screen = "lineup"; render(); return;
  }
  state.screen = "batalha"; render();
}
function toggleLineup(n){
  const sel = state.lineupSel || [];
  const i = sel.indexOf(n);
  if(i>=0) sel.splice(i,1); else if(sel.length<fmt().joga) sel.push(n);
  state.lineupSel = sel; render();
}
function confirmLineup(){
  const sr = state.series, k = fmt().joga;
  if(!sr || !state.lineupSel || state.lineupSel.length!==k) return;
  sr[youKey(sr)==="a"?"la":"lb"] = state.lineupSel.slice();
  prepSeries(sr);
  state.screen = "batalha"; render();
}

function advanceFrom(i){
  const fase = fmt().fase;
  if(fase==="grupos"){
    if(i<GRUPOS_FIM) return state.stages[i+1];
    if(i===GRUPOS_FIM && (fmt().passam||1)===2){
      // Estilo Copa do Mundo: 1º A × 2º B, 1º C × 2º D, 1º B × 2º A, 1º D × 2º C (cada metade da chave se cruza na semi).
      const t = state.groups.map(g=>groupTable(g).map(r=>r.i));
      return [[0,1],[2,3],[1,0],[3,2]].map(([x,y])=>newSeries(t[x][0], t[y][1]));
    }
    if(i===GRUPOS_FIM){ const w = groupWinners(); return [newSeries(w[0],w[2]), newSeries(w[1],w[3])]; }
  }
  if(fase==="preliminar" && i===0){
    // Vencedores da preliminar + quem entrou direto; cada vencedor pega um dos que entraram direto.
    const w = state.stages[0].map(s=>s.winner);
    const diretos = [...Array(fmt().teams).keys()].slice(fmt().preliminar*2);
    const ordem = []; w.forEach((x,k)=>ordem.push(x, diretos[k])); ordem.push(...diretos.slice(w.length));
    return pairUp(ordem);
  }
  if(fase==="suico"){
    if(i<GRUPOS_FIM) return swissPairing();
    if(i===GRUPOS_FIM){ const t = swissTop4(); return [newSeries(t[0],t[3]), newSeries(t[1],t[2])]; }
  }
  return pairUp(state.stages[i].map(s=>s.winner));
}
function aliveAfter(i){
  const y = youIdx();
  const fase = fmt().fase;
  if(fase==="preliminar" && i===0) return !state.stages[0].some(s=>(s.a===y||s.b===y) && s.winner!==y);
  if((fase==="grupos"||fase==="suico") && i<GRUPOS_FIM) return true;
  if(fase==="grupos" && i===GRUPOS_FIM) return groupQualified().includes(y);
  if(fase==="suico" && i===GRUPOS_FIM) return swissTop4().includes(y);
  return state.stages[i].some(s=>s.winner===y);
}
function finishStage(){
  const i = state.stageIdx, last = lastStage();
  state.stages[i].forEach(s=>{ if(!s.done) simSeries(prepSeries(s)); });
  if(i===last || !aliveAfter(i)){
    let j = i;
    while(j<last){
      if(!state.stages[j+1]) state.stages.push(advanceFrom(j));
      state.stages[j+1].forEach(s=>{ if(!s.done) simSeries(prepSeries(s)); });
      j++;
    }
    state.stageIdx = last;
    endTournament();
    return;
  }
  if(!state.stages[i+1]) state.stages.push(advanceFrom(i));
  state.stageIdx++;
  state.series = null; state.screen = "chave"; render();
}

/* ---------- Fim ---------- */
function mvpOf(names){
  return names.map(n=>{ const s=state.stats[n]||{r:1,sum:0,dest:0,rw:0}; return {n, v:(s.sum/Math.max(1,s.r)) + s.dest*0.35}; })
    .sort((a,b)=>b.v-a.v)[0];
}
function endTournament(){
  if(state.circ){ endEtapa(); return; }
  const last = lastStage();
  const final = state.stages[last][0];
  const champ = trioByIdx(final.winner), vice = trioByIdx(final.winner===final.a ? final.b : final.a);
  const y = youIdx();
  let place;
  if(final.winner===y) place = "Campeão";
  else if(final.a===y || final.b===y) place = "Vice";
  else {
    const maxI = Math.max(...state.stages.map((st,i)=>st.some(s=>s.a===y||s.b===y)?i:0));
    const fase = fmt().fase;
    place = (fase==="grupos"||fase==="suico") && maxI<=GRUPOS_FIM ? (fase==="grupos" ? "Fase de grupos" : "Fase suíça") : stageNames()[maxI];
  }
  const mvp = mvpOf(champ.mcs);
  state.result = {place, champ:champ.name, champMcs:champ.mcs, vice:vice.name,
    placar:`${Math.max(final.wa,final.wb)}⁠–⁠${Math.min(final.wa,final.wb)}`, mvp:mvp.n};
  pushHist({d:new Date().toISOString(), mode:state.mode, fmt:state.fmt, trio:state.trioName, mcs:state.roster, place, champ:champ.name, mvp:mvp.n, selva:state.selva});
  state.screen = "fim"; render();
}

function shareText(){
  const r = state.result, f = fmt();
  if(r.circuito) return `Levei ${state.roster[0]} pelo circuito do Duelo de MCs no RIMX, da Zart Jogos: ${r.hist.map(h=>`${h.nome}: ${h.place}`).join(" → ")}.`;
  const quem = f.size===1 ? `Joguei com ${state.roster[0]}` : `Montei ${f.un==="dupla"?"a dupla":"o "+f.un} ${state.trioName} (${state.roster.join(", ")})`;
  return `${quem} e terminei como ${r.place} no RIMX (${f.nome}), da Zart Jogos. Campeão: ${r.champ}. MVP: ${r.mvp}.`;
}
