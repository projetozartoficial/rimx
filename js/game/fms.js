/* ==========================================================
   fms.js — FMS: 10 MCs em 2 grupos de 5 (todos contra todos no grupo, 5 jornadas);
   os 2 melhores de cada grupo vão pra semifinal (1º A x 2º B, 1º B x 2º A) e depois a final.
   Pontos: 3 vitória direta · 2 vitória na réplica · 1 derrota na réplica · 0 derrota direta.
   Cada batalha tem 4 rounds pontuados pelos jurados; se o total ficar muito perto, vai pra réplica.
   ========================================================== */

const FMS_ROUNDS = {
  "Easy/Hard Mode": {nome:"Easy e Hard Mode", d:"Palavras aleatórias no telão: primeiro a cada 10 segundos (Easy), depois a cada 5 (Hard).",
    w:{const:.10, flow:.20, metr:.25, ideo:.07, gast:.08, pres:.05, entr:.10, punch:.15}},
  "Temática":       {nome:"Temática", d:"Improviso sobre um tema sorteado na hora.",
    w:{const:.22, flow:.10, metr:.10, ideo:.20, gast:.08, pres:.05, entr:.10, punch:.15}},
  "Kickback":       {nome:"Kickback", d:"Duelo de perguntas e respostas: 5 perguntas para cada MC.",
    w:{const:.10, flow:.08, metr:.07, ideo:.05, gast:.25, pres:.10, entr:.15, punch:.20}},
  "Personagens":    {nome:"Personagens", d:"Cada MC encarna um personagem oposto ao do adversário.",
    w:{const:.12, flow:.08, metr:.05, ideo:.05, gast:.22, pres:.20, entr:.18, punch:.10}},
  "Deluxe":         {nome:"Round Deluxe", d:"Versos a cappella, sem batida, seguidos de um bate-volta com beat.",
    w:{const:.12, flow:.18, metr:.15, ideo:.05, gast:.10, pres:.10, entr:.15, punch:.15}},
  "Minutos Livres": {nome:"Minutos Livres", d:"60 segundos livres para cada MC atacar e responder.",
    w:{const:.15, flow:.10, metr:.05, ideo:.05, gast:.18, pres:.12, entr:.15, punch:.20}},
  "Réplica":        {nome:"Réplica", d:"Empate técnico: round extra rápido (4x4) pra definir o vencedor.",
    w:{const:.10, flow:.12, metr:.10, ideo:.05, gast:.20, pres:.08, entr:.15, punch:.20}},
};
const FMS_TERCEIRO = ["Kickback","Personagens","Deluxe"];
const FMS_EMPATE = 4;     // diferença de até 4 pontos no total dos jurados = réplica

// Tabela de jogos: método do círculo (10 MCs → 9 jornadas de 5 batalhas).
function fmsCalendario(n){
  const ids = [...Array(n).keys()], jornadas = [];
  for(let r=0;r<n-1;r++){
    const j = [];
    for(let k=0;k<n/2;k++){ const a = ids[k], b = ids[n-1-k]; j.push(r%2 ? [b,a] : [a,b]); }
    jornadas.push(j);
    ids.splice(1, 0, ids.pop());
  }
  return jornadas;
}

const fmsPlano = () => ["Easy/Hard Mode","Temática",pick(FMS_TERCEIRO),"Minutos Livres"];
function startLiga(){
  const eu = state.roster[0];
  const rivais = poolAtual().filter(m=>m.name!==eu).map(m=>({n:m.name, s:m.ov+gauss(3)})).sort((a,b)=>b.s-a.s).slice(0,9).map(x=>x.n);
  state.trios = shuffle([{name:eu, mcs:[eu], you:true}, ...rivais.map(n=>({name:n, mcs:[n], you:false}))]);
  // 2 grupos de 5; cada grupo joga todos contra todos (5 jornadas, 1 MC folga por jornada em cada grupo).
  const grupos = [[0,1,2,3,4],[5,6,7,8,9]];
  const calGrupo = g => fmsCalendario(6).map(j=>j.filter(([a,b])=>a<5 && b<5).map(([a,b])=>[g[a],g[b]]));
  const c0 = calGrupo(grupos[0]), c1 = calGrupo(grupos[1]);
  state.fms = {
    grupos,
    jornadas: c0.map((j,k)=>({fase:"grupos", nome:`Fase de grupos · Jornada ${k+1} de ${c0.length}`, plano:fmsPlano(),
      jogos:[...j, ...c1[k]].map(([a,b])=>fmsNovaBatalha(a,b))})),
    j: 0, atual: null,
  };
  state.screen = "fmsTabela"; render();
}
function fmsNovaBatalha(a,b){ return {a,b,rounds:[],replica:null,ta:0,tb:0,done:false,winner:null,tipo:null}; }

// Nota dos jurados num round: 4 construções de 0 a 4 + extras por técnica, flow e presença.
function fmsNota(n, tipo){
  const w = FMS_ROUNDS[tipo].w, m = MC[n];
  let p = 0; ATTRS.forEach(a=>p += m.at[a.k]*w[a.k]);
  p += gauss(5) + especiais(n).reduce((t,e)=>t+(e.bonusX1||0)+(e.bonusTodos||0),0);
  return {perf:p, pts: clamp(Math.round((p-55)*0.8 + gauss(1.2)), 0, 40)};
}
function fmsRound(bt, tipo){
  const A = state.trios[bt.a].name, B = state.trios[bt.b].name;
  const na = fmsNota(A,tipo), nb = fmsNota(B,tipo);
  let w = na.pts>nb.pts ? "a" : nb.pts>na.pts ? "b" : (na.perf>=nb.perf ? "a" : "b");
  const best = w==="a" ? A : B;
  const wt = FMS_ROUNDS[tipo].w;
  const pesos = ATTRS.map(a=>Math.pow(Math.max(1, MC[best].at[a.k]-68), 2)*wt[a.k]);
  let rr = Math.random()*pesos.reduce((x,y)=>x+y,0), attr = ATTRS[0].k;
  for(let i=0;i<ATTRS.length;i++){ rr -= pesos[i]; if(rr<=0){ attr = ATTRS[i].k; break; } }
  const line = pick(LINES[attr]).replace("{mc}", best);
  [[A,na,w==="a"],[B,nb,w==="b"]].forEach(([n,nt,won])=>{
    const st = state.stats[n] || (state.stats[n] = {r:0,sum:0,dest:0,rw:0});
    st.r++; st.sum += nota(nt.perf); if(won){ st.rw++; st.dest++; }
  });
  return {tipo, pa:na.pts, pb:nb.pts, w, line};
}
function fmsPasso(bt, plano){
  if(bt.done) return;
  if(bt.rounds.length < plano.length){
    const r = fmsRound(bt, plano[bt.rounds.length]);
    bt.rounds.push(r); bt.ta += r.pa; bt.tb += r.pb;
    if(bt.rounds.length===plano.length && Math.abs(bt.ta-bt.tb)>FMS_EMPATE){
      bt.done = true; bt.tipo = "direta"; bt.winner = bt.ta>bt.tb ? bt.a : bt.b;
    }
    return;
  }
  // Réplica
  const r = fmsRound(bt, "Réplica");
  bt.replica = r; bt.done = true; bt.tipo = "replica"; bt.winner = r.w==="a" ? bt.a : bt.b;
}
function fmsSimular(bt, plano){ while(!bt.done) fmsPasso(bt, plano); return bt; }
const fmsPrecisaReplica = (bt, plano) => !bt.done && bt.rounds.length===plano.length;

// Pontos de uma batalha para um MC.
function fmsPontos(bt, i){
  if(!bt.done) return 0;
  const venceu = bt.winner===i;
  return bt.tipo==="direta" ? (venceu?3:0) : (venceu?2:1);
}
function fmsTabelaDados(g){
  const ids = g || state.trios.map((_,i)=>i);
  const rows = ids.map(i=>({i, p:0, j:0, vd:0, vr:0, dr:0, dd:0, pj:0, pc:0}));
  const get = i => rows.find(r=>r.i===i);
  state.fms.jornadas.filter(jr=>jr.fase==="grupos").forEach(jr=>jr.jogos.forEach(bt=>{
    if(!bt.done || !get(bt.a) || !get(bt.b)) return;
    [[bt.a,bt.ta,bt.tb],[bt.b,bt.tb,bt.ta]].forEach(([i,pro,contra])=>{
      const r = get(i), venceu = bt.winner===i;
      r.j++; r.p += fmsPontos(bt,i); r.pj += pro; r.pc += contra;
      if(bt.tipo==="direta"){ if(venceu) r.vd++; else r.dd++; } else { if(venceu) r.vr++; else r.dr++; }
    });
  }));
  return rows.sort((x,y)=>y.p-x.p || y.vd-x.vd || (y.pj-y.pc)-(x.pj-x.pc) || y.pj-x.pj);
}
const fmsClassificados = () => state.fms.grupos.map(g=>fmsTabelaDados(g).slice(0,2).map(r=>r.i));

/* ---------- Fluxo da jornada ---------- */
const fmsJornada = () => state.fms.jornadas[state.fms.j];
const fmsMinha = () => fmsJornada().jogos.find(bt=>state.trios[bt.a].you || state.trios[bt.b].you);
function fmsJogar(){
  if(!fmsMinha()){ fmsFecharJornada(); return; }         // você folga nessa jornada
  state.fms.atual = fmsJornada().jogos.indexOf(fmsMinha()); state.screen = "fmsBatalha"; render();
}
function fmsRodar(){ const bt = fmsMinha(); fmsPasso(bt, fmsJornada().plano); render(); }
function fmsSimularResto(){ fmsSimular(fmsMinha(), fmsJornada().plano); render(); }
const fmsVoceEm = jr => jr.jogos.some(bt=>state.trios[bt.a].you || state.trios[bt.b].you);
function fmsProximaFase(){
  const f = state.fms, ult = f.jornadas[f.jornadas.length-1];
  if(ult.fase==="grupos"){
    const [[a1,a2],[b1,b2]] = fmsClassificados();
    f.jornadas.push({fase:"semi", nome:"Semifinal", plano:fmsPlano(), jogos:[fmsNovaBatalha(a1,b2), fmsNovaBatalha(b1,a2)]});
    return true;
  }
  if(ult.fase==="semi"){
    f.jornadas.push({fase:"final", nome:"Final", plano:fmsPlano(), jogos:[fmsNovaBatalha(ult.jogos[0].winner, ult.jogos[1].winner)]});
    return true;
  }
  return false;
}
function fmsFecharJornada(){
  const f = state.fms;
  const jr = fmsJornada();
  jr.jogos.forEach(bt=>fmsSimular(bt, jr.plano));
  f.atual = null;
  if(f.j < f.jornadas.length-1){ f.j++; state.screen = "fmsTabela"; render(); return; }
  // Acabou a fase: monta a próxima. Se você ficou de fora, simula o resto.
  if(fmsProximaFase()){
    f.j++;
    if(!fmsVoceEm(fmsJornada())){
      while(true){ const atual = fmsJornada(); atual.jogos.forEach(bt=>fmsSimular(bt, atual.plano)); if(!fmsProximaFase()) break; f.j++; }
      fmsFim(); return;
    }
    state.screen = "fmsTabela"; render(); return;
  }
  fmsFim();
}
function fmsFim(){
  const f = state.fms, y = youIdx();
  const final = f.jornadas.find(j=>j.fase==="final").jogos[0];
  const semi = f.jornadas.find(j=>j.fase==="semi");
  const campeao = state.trios[final.winner].name;
  let place, pos;
  if(final.winner===y){ place = "Campeão"; pos = 1; }
  else if(final.a===y || final.b===y){ place = "Vice"; pos = 2; }
  else if(semi.jogos.some(bt=>bt.a===y||bt.b===y)){ place = "Semifinal"; pos = 3; }
  else {
    const g = f.grupos.find(gr=>gr.includes(y));
    const pg = fmsTabelaDados(g).findIndex(r=>r.i===y)+1;
    place = `Fase de grupos (${pg}º no grupo)`; pos = 4 + pg;
  }
  state.result = {liga:true, place, pos, champ:campeao, champMcs:[campeao], mvp:campeao};
  pushHist({d:new Date().toISOString(), mode:state.mode, fmt:state.fmt, trio:state.roster[0], mcs:state.roster, place, champ:campeao, mvp:campeao, selva:state.selva});
  state.screen = "fim"; render();
}
