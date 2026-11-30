/* ==========================================================
   fms.js — FMS: liga de pontos corridos com 10 MCs (9 jornadas, todos contra todos)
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

function startLiga(){
  const eu = state.roster[0];
  const rivais = poolAtual().filter(m=>m.name!==eu).map(m=>({n:m.name, s:m.ov+gauss(3)})).sort((a,b)=>b.s-a.s).slice(0,9).map(x=>x.n);
  state.trios = shuffle([{name:eu, mcs:[eu], you:true}, ...rivais.map(n=>({name:n, mcs:[n], you:false}))]);
  const cal = fmsCalendario(state.trios.length);
  state.fms = {
    jornadas: cal.map(j=>({plano:["Easy/Hard Mode","Temática",pick(FMS_TERCEIRO),"Minutos Livres"], jogos:j.map(([a,b])=>fmsNovaBatalha(a,b))})),
    j: 0, atual: null,
  };
  state.screen = "fmsTabela"; render();
}
function fmsNovaBatalha(a,b){ return {a,b,rounds:[],replica:null,ta:0,tb:0,done:false,winner:null,tipo:null}; }

// Nota dos jurados num round: 4 construções de 0 a 4 + extras por técnica, flow e presença.
function fmsNota(n, tipo){
  const w = FMS_ROUNDS[tipo].w, m = MC[n];
  let p = 0; ATTRS.forEach(a=>p += m.at[a.k]*w[a.k]);
  p += gauss(5) + especiais(n).reduce((t,e)=>t+(e.bonusX1||0),0);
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
function fmsTabelaDados(){
  const rows = state.trios.map((t,i)=>({i, p:0, j:0, vd:0, vr:0, dr:0, dd:0, pj:0, pc:0}));
  state.fms.jornadas.forEach(jr=>jr.jogos.forEach(bt=>{
    if(!bt.done) return;
    [[bt.a,bt.ta,bt.tb],[bt.b,bt.tb,bt.ta]].forEach(([i,pro,contra])=>{
      const r = rows[i], venceu = bt.winner===i;
      r.j++; r.p += fmsPontos(bt,i); r.pj += pro; r.pc += contra;
      if(bt.tipo==="direta"){ if(venceu) r.vd++; else r.dd++; } else { if(venceu) r.vr++; else r.dr++; }
    });
  }));
  return rows.sort((x,y)=>y.p-x.p || y.vd-x.vd || (y.pj-y.pc)-(x.pj-x.pc) || y.pj-x.pj);
}

/* ---------- Fluxo da jornada ---------- */
const fmsJornada = () => state.fms.jornadas[state.fms.j];
const fmsMinha = () => fmsJornada().jogos.find(bt=>state.trios[bt.a].you || state.trios[bt.b].you);
function fmsJogar(){ state.fms.atual = fmsJornada().jogos.indexOf(fmsMinha()); state.screen = "fmsBatalha"; render(); }
function fmsRodar(){ const bt = fmsMinha(); fmsPasso(bt, fmsJornada().plano); render(); }
function fmsSimularResto(){ fmsSimular(fmsMinha(), fmsJornada().plano); render(); }
function fmsFecharJornada(){
  const jr = fmsJornada();
  jr.jogos.forEach(bt=>fmsSimular(bt, jr.plano));
  state.fms.atual = null;
  if(state.fms.j < state.fms.jornadas.length-1){ state.fms.j++; state.screen = "fmsTabela"; render(); return; }
  fmsFim();
}
function fmsFim(){
  const tab = fmsTabelaDados(), y = youIdx();
  const pos = tab.findIndex(r=>r.i===y)+1;
  const campeao = state.trios[tab[0].i].name;
  const place = pos===1 ? "Campeão" : `${pos}º lugar`;
  state.result = {liga:true, place, pos, champ:campeao, champMcs:[campeao], mvp:campeao};
  pushHist({d:new Date().toISOString(), mode:state.mode, fmt:state.fmt, trio:state.roster[0], mcs:state.roster, place, champ:campeao, mvp:campeao, selva:state.selva});
  state.screen = "fim"; render();
}
