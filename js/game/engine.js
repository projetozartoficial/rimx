/* ==========================================================
   engine.js — Motor das batalhas (MD5: 2 rounds livres + 3 X1)
   A narração só descreve o round. O jogo não cria rimas nem
   coloca falas na boca de pessoas reais.
   ========================================================== */

function gauss(sd){ let u=0,v=0; while(!u)u=Math.random(); while(!v)v=Math.random(); return sd*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const pick = arr => arr[Math.floor(Math.random()*arr.length)];

const ROUND_TYPES = {
  "Livre": {const:.16, flow:.13, metr:.11, ideo:.11, gast:.11, pres:.13, entr:.13, punch:.12, d:"Round livre: trio contra trio, os três rimam e a química conta. Pesa construção, flow, presença, entrega e punchline."},
  "Duelo": {const:.15, flow:.10, metr:.10, ideo:.12, gast:.17, pres:.10, entr:.13, punch:.13, d:"Round 45–90–45."},
  "Ataque": {const:.15, flow:.11, metr:.10, ideo:.11, gast:.16, pres:.11, entr:.13, punch:.13, d:"Ataque e resposta."},
  "Bate-volta": {const:.07, flow:.10, metr:.10, ideo:.08, gast:.22, pres:.10, entr:.15, punch:.18, d:"Bate-volta."},
  "Solo":  {const:.14, flow:.09, metr:.09, ideo:.12, gast:.19, pres:.10, entr:.14, punch:.13, d:"Round 1 contra 1."},
  "X1":    {const:.14, flow:.09, metr:.09, ideo:.12, gast:.19, pres:.10, entr:.14, punch:.13, d:"X1: um MC de cada trio, frente a frente. Pesa gastação, entrega, construção e punchline. Cada MC só faz um X1 na série."},
};
function x1Score(n){ const w=ROUND_TYPES.X1; return ATTRS.reduce((s,a)=>s+MC[n].at[a.k]*w[a.k],0); }
function trioByIdx(i){ return state.trios[i]; }
// Quem está escalado nessa série (Copa Norte: 3 dos 4; nos outros formatos, todos).
function lineupOf(sr,key){ return sr[key==="a"?"la":"lb"] || trioByIdx(sr[key]).mcs; }
function x1Left(sr,key){
  const l = lineupOf(sr,key);
  if(sr.x1Unico===false) return l;
  const used = sr.rounds.filter(r=>r.x1).map(r=>r.x1[key]);
  const left = l.filter(n=>!used.includes(n));
  return left.length ? left : l;
}
function youKey(sr){ return trioByIdx(sr.a).you ? "a" : trioByIdx(sr.b).you ? "b" : null; }

const LINES = {
  const:["{mc} armou a ideia desde o primeiro verso e fechou com uma virada que levantou a roda.","A construção de {mc} foi crescendo até o desfecho e pesou na votação.","{mc} plantou a premissa no começo e só revelou o golpe no fim."],
  flow:["{mc} deslizou no beat com um flow que o outro lado não acompanhou.","{mc} mudou a cadência no meio e colou no instrumental.","As pausas de {mc} antes da punchline deixaram a roda em silêncio."],
  metr:["{mc} encaixou rima interna atrás de rima interna sem sair do compasso.","{mc} manteve a métrica cravada no BPM mesmo sob pressão.","{mc} emendou multissilábicas e não atravessou o beat nenhuma vez."],
  ideo:["{mc} trouxe vivência e crítica social e a roda abraçou a mensagem.","{mc} levou o round pro lado da consciência e ganhou o público.","{mc} transformou o tema numa reflexão que fez a plateia concordar em coro."],
  gast:["{mc} achou um detalhe do adversário e a gastação fez a roda inteira rir.","{mc} veio com uma comparação tão exagerada que o outro lado não segurou o riso.","{mc} improvisou uma zoação na hora e tirou o oponente do sério."],
  pres:["{mc} tomou conta da roda só com a postura.","{mc} encarou o adversário e puxou a plateia pro lado do trio.","{mc} leu o ambiente, segurou a calma e cresceu no fim do round."],
  punch:["{mc} fechou com uma punchline de duplo sentido e a roda demorou pra entender, depois explodiu.","A punchline de {mc} veio em resposta direta ao oponente e decidiu a votação.","{mc} guardou a metáfora pro final e a última linha derrubou o round."],
  entr:["{mc} projetou cada palavra com clareza e a punchline chegou inteira.","A entrega de {mc} teve o timing certo: calmo na hora certa, agressivo na hora certa.","{mc} soltou a última linha com tanta firmeza que a votação nem ficou perto."],
};

const LINES_PSICOPATA = [
  "Psicopata de X1: {mc} cresceu no mano a mano e não deixou o adversário respirar.",
  "Psicopata de X1: {mc} encarou, respondeu cada linha e fechou o X1 sem dar brecha.",
  "Psicopata de X1: no um contra um, {mc} virou outro MC e a roda explodiu.",
];

function perf(name,type){
  const w = ROUND_TYPES[type], m = MC[name];
  let s = 0; ATTRS.forEach(a=>s+=m.at[a.k]*w[a.k]);
  return s + gauss(5) + especiais(name).reduce((t,e)=>t+(e.bonusTodos||0),0);
}
const nota = p => clamp((p-62)/3.6, 0, 10);

function newSeries(a,b){
  const f = fmt();
  return {a,b,plan:f.plan.slice(),x1Unico:f.x1Unico,la:null,lb:null,rounds:[],wa:0,wb:0,done:false,winner:null};
}
// Rounds de 1 MC de cada lado (X1 e Solo).
const isUmContraUm = type => type!=="Livre";

// MCs fictícios (novatos da carreira e locais dos estaduais) e MCs reais do elenco.
const ehFicticio = n => !MC[n] || !!(MC[n].novato || MC[n].local);
const ehReal = n => !!MC[n] && !MC[n].custom;
// Lado real contra lado fictício: o real sempre vence. Devolve "a", "b" ou null.
function realVence(na, nb){
  if(na.every(ehReal) && nb.every(ehFicticio)) return "a";
  if(nb.every(ehReal) && na.every(ehFicticio)) return "b";
  return null;
}
function simRound(sr, yourPick){
  const type = sr.plan[sr.rounds.length];
  const A = trioByIdx(sr.a), B = trioByIdx(sr.b);
  const last = sr.rounds[sr.rounds.length-1];
  let x1 = null;
  if(isUmContraUm(type)){
    const yk = youKey(sr);
    const choose = key=>{
      const left = x1Left(sr,key);
      if(key===yk){
        if(yourPick && left.includes(yourPick)) return yourPick;
        return left.slice().sort((p,q)=>x1Score(q)-x1Score(p))[0];
      }
      return pick(left);
    };
    x1 = {a:choose("a"), b:choose("b")};
  }
  const side = (t,key)=>{
    const lineup = lineupOf(sr,key);
    const names = x1 ? [x1[key]] : lineup;
    // Habilidade especial: bônus no X1 (ex.: Psicopata de X1).
    const ps = names.map(n=>({n, p:perf(n,type) + (x1 ? especiais(n).reduce((t,e)=>t+(e.bonusX1||0),0) : 0)}));
    const avg = ps.reduce((s,x)=>s+x.p,0)/ps.length;
    const mom = last && last.w===key ? 0.8 : 0;
    return {ps, score: avg + (x1?0:chem(lineup)) + mom + gauss(x1?3:2.2)};
  };
  const sa = side(A,"a"), sb = side(B,"b");
  const w = realVence(sa.ps.map(x=>x.n), sb.ps.map(x=>x.n)) || (sa.score>=sb.score ? "a" : "b");
  const diff = Math.abs(sa.score-sb.score);
  const pct = Math.round(clamp(51 + diff*2.6 + gauss(2), 51, 89));
  const ws = w==="a" ? sa : sb;
  const best = ws.ps.slice().sort((x,y)=>y.p-x.p)[0];
  const wt = ROUND_TYPES[type];
  // Habilidade que decidiu o round: sorteio ponderado pelo peso do round e pelo nível do MC nela.
  const pesos = ATTRS.map(a=>Math.pow(Math.max(1, MC[best.n].at[a.k]-68), 2)*wt[a.k]);
  let rr = Math.random()*pesos.reduce((x,y)=>x+y,0), attr = ATTRS[0].k;
  for(let i=0;i<ATTRS.length;i++){ rr -= pesos[i]; if(rr<=0){ attr = ATTRS[i].k; break; } }
  const psicopata = x1 && especiais(best.n).some(e=>e.bonusX1) && Math.random()<0.6;
  const line = psicopata ? pick(LINES_PSICOPATA).replace(/\{mc\}/g, best.n) : pick(LINES[attr]).replace("{mc}", best.n);
  [[sa,w==="a"],[sb,w==="b"]].forEach(([s,won])=>s.ps.forEach(x=>{
    const st = state.stats[x.n] || (state.stats[x.n] = {r:0,sum:0,dest:0,rw:0});
    st.r++; st.sum += nota(x.p); if(won) st.rw++; if(x.n===best.n) st.dest++;
  }));
  sr.rounds.push({type,w,pct,dest:best.n,line,x1});
  if(w==="a") sr.wa++; else sr.wb++;
  const need = Math.ceil(sr.plan.length/2);
  if(sr.wa>=need || sr.wb>=need){ sr.done = true; sr.winner = sr.wa>sr.wb ? sr.a : sr.b; }
}
function simSeries(sr){ while(!sr.done) simRound(sr); return sr; }
