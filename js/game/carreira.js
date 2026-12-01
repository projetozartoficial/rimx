/* ==========================================================
   carreira.js — Modo Carreira: crie seu MC e leve ele por 10 temporadas (2027–2036).
   Cada temporada tem um calendário de eventos; fama libera convites para eventos maiores.
   Evolução: depois de cada evento, 1 treino (+2 numa habilidade) e pontos extras de experiência.
   A carreira fica salva no aparelho (localStorage), separada do torneio em andamento.
   ========================================================== */

const CAR_KEY = "rimx_carreira_v1";
const CAR_ANO_INICIAL = 2027;
const CAR_TEMPORADAS = 10;
const CAR_XP_POR_PONTO = 40;
const CAR_NOVATO_MAX = 80;        // MCs fictícios (novatos e locais) nunca passam de 80 de OVR
const CAR_DONO_DA_RODA = 95;

/* Rivais em ascensão: MCs que evoluem durante a carreira, cada um até um teto diferente (máx. 96). */
const CAR_RIVAIS = ["Derick","Tito","WL BXD","Vitu","Torvi","Valle","Mano Ayron","Btc"];
const CAR_RIVAL_TETO_MIN = 91, CAR_RIVAL_TETO_MAX = 96;
const CAR_RIVAL_TETO_FIXO = {"Mano Ayron":97, "Btc":96};   // teto próprio, fora do sorteio
// Habilidades originais dos rivais (pra voltar ao normal fora da carreira).
const RIVAIS_BASE = {};
CAR_RIVAIS.forEach(n=>{ if(MC[n]) RIVAIS_BASE[n] = {at:{...MC[n].at}, ov:MC[n].ov}; });
function carNovosRivais(){
  // Tetos todos diferentes, sorteados entre 91 e 96.
  const tetos = shuffle([...Array(CAR_RIVAL_TETO_MAX-CAR_RIVAL_TETO_MIN+1).keys()].map(i=>CAR_RIVAL_TETO_MIN+i));
  const r = {};
  CAR_RIVAIS.filter(n=>!CAR_RIVAL_TETO_FIXO[n]).forEach((n,i)=>{ if(RIVAIS_BASE[n]) r[n] = {ov:RIVAIS_BASE[n].ov, teto:Math.max(RIVAIS_BASE[n].ov, tetos[i % tetos.length])}; });
  Object.entries(CAR_RIVAL_TETO_FIXO).forEach(([n,t])=>{ if(RIVAIS_BASE[n]) r[n] = {ov:RIVAIS_BASE[n].ov, teto:Math.max(RIVAIS_BASE[n].ov, t)}; });
  return r;
}
// Aplica o OVR atual de cada rival somando a diferença em todas as habilidades (mantém o estilo dele).
function aplicarRivais(rivais){
  Object.entries(rivais||{}).forEach(([n,r])=>{
    const base = RIVAIS_BASE[n]; if(!base || !MC[n]) return;
    const at = {};
    ATTRS.forEach(a=>{ at[a.k] = clamp(base.at[a.k] + (r.ov-base.ov), 50, 99); });
    // Se alguma habilidade travou em 99, completa nas outras pra média bater com o OVR.
    let falta = ATTRS.length*r.ov - ATTRS.reduce((t,a)=>t+at[a.k],0), g = 0;
    while(falta>0 && g++<100){ const k = ATTRS.filter(a=>at[a.k]<99).sort((x,y)=>at[x.k]-at[y.k])[0]; if(!k) break; at[k.k]++; falta--; }
    MC[n].at = at; MC[n].ov = r.ov; MC[n].top = ATTRS.slice().sort((x,y)=>at[y.k]-at[x.k])[0];
  });
}
function restaurarRivais(){
  CAR_CONQ = null; CAR_PAIRS = null;
  Object.entries(RIVAIS_BASE).forEach(([n,b])=>{ MC[n].at = {...b.at}; MC[n].ov = b.ov; MC[n].top = ATTRS.slice().sort((x,y)=>b.at[y.k]-b.at[x.k])[0]; });
}
function carEvoluirRivais(car){
  // Por temporada: 60% +1, 25% +2, 15% fica igual — chegam ao auge lá pelo meio da carreira.
  Object.values(car.rivais||{}).forEach(r=>{ if(r.ov < r.teto){ const x = Math.random(); r.ov = Math.min(r.teto, r.ov + (x<0.6 ? 1 : x<0.85 ? 2 : 0)); } });
}      // OVR em que o seu MC desbloqueia a habilidade especial Dono da Roda
const CAR_ANOS_CRESCIMENTO = 6;   // nas 6 primeiras temporadas o MC ganha +1 em tudo ao virar o ano

/* Estilos de MC na criação: dão o perfil inicial das habilidades (média 65). */
const CAR_ESTILOS = {
  gastacao: {nome:"Gastação", d:"Humor, zoação e punchline. Brilha no X1 e no bate-volta.", forte:["gast","punch"]},
  ideologico:{nome:"Ideológico", d:"Construção e mensagem. Ganha a roda pela consciência.", forte:["ideo","const"]},
  tecnico:  {nome:"Técnico", d:"Flow e métrica afiados. Domina rounds de palavras e beats difíceis.", forte:["flow","metr"]},
  showman:  {nome:"Showman", d:"Presença de palco e entrega. Leva a plateia na mão.", forte:["pres","entr"]},
};
const CAR_UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
const CAR_RUA = ["lesteSolo","arSolo","tanqueSolo","coliseuSolo","solo","lesteDuplas","arDuplas","duplas"];   // inclui edições de duplas (Leste, Ana Rosa e Norte)   // batalhas de rua possíveis na temporada

/* Novatos: MCs fictícios das batalhas pequenas, com nível perto do seu. Não são pessoas reais. */
const CAR_NOMES = ["Kayo","Dandara","Ruan","Tiko","Breno","Luma","Caíque","Nina","Jhow","Vitão","Pérola","Dudão","Kaká","Bela","Rafinha","Zé","Mari","Teteu","Juju","Biel","Lia","Gui","Nando","Iara","Téo","Ravi","Cauã","Sami","Yuri","Tainá"];
const CAR_SOBRENOMES = ["da Vila","do Morro","da Quebrada","do Beco","da Praça","do Conjunto","do Gueto","da Laje","do Escadão","da Ladeira","do Viaduto","da Feira"];
function carNovatos(qtd, ovBase){
  const nomes = new Set();
  while(nomes.size<qtd){
    const n = `${pick(CAR_NOMES)} ${pick(CAR_SOBRENOMES)}`;
    if(!MCS.some(m=>m.name===n) && n!==state.car.mc.name) nomes.add(n);
  }
  return [...nomes].map(n=>{
    const ov = clamp(Math.round(ovBase - 1 + gauss(4)), 56, CAR_NOVATO_MAX);
    const at = {};
    const offs = ATTRS.map(()=>Math.round(gauss(4)));
    const mean = offs.reduce((x,y)=>x+y,0)/offs.length;
    ATTRS.forEach((a,i)=>at[a.k] = clamp(Math.round(ov + offs[i] - mean), 50, 99));
    // Garante o teto: se a média passar de 88, tira das habilidades mais altas.
    while(ATTRS.reduce((t,a)=>t+at[a.k],0)/ATTRS.length > CAR_NOVATO_MAX + 0.49){ const k = ATTRS.slice().sort((x,y)=>at[y.k]-at[x.k])[0].k; at[k]--; }
    const ovr = Math.round(ATTRS.reduce((t,a)=>t+at[a.k],0)/ATTRS.length);
    (state.car.novData = state.car.novData || {})[n] = at;
    MC[n] = {name:n, at, ov:ovr, top:ATTRS.slice().sort((a,b)=>at[b.k]-at[a.k])[0], x:{}, titles:[], mvps:[], nTitles:[], lTitles:[], iTitles:[], fms:null, pts:0, custom:true, novato:true};
    return n;
  });
}
/* Quem enfrenta você em cada evento da carreira. */
function carMontaPool(ev){
  const car = state.car, meuOv = MC[car.mc.name].ov;
  const elencoPerto = MCS.filter(m=>m.ov <= meuOv+6).map(m=>m.name);
  let nov = [], pool = null;
  if(ev.id==="semanal" || ev.id==="rua"){ nov = carNovatos(16*FORMATS[ev.fmt].size, meuOv-5); pool = [...nov, ...(meuOv>=80 ? elencoPerto : [])]; }
  else if(ev.id==="cup"){ nov = carNovatos(5, meuOv-1); pool = [...nov, ...MCS.map(m=>m.name)]; }
  else if(ev.id==="duelo"){ nov = carNovatos(16, meuOv-4); pool = [...nov, ...MCS.map(m=>m.name)]; }
  car.novatos = nov; car.pool = pool;
}

/* Calendário de uma temporada. fama = mínimo para receber o convite. */
function carCalendario(ano){
  // Mar de Monstros: anos ímpares é o Tradicional (1x1); anos pares, a edição especial Armagedom (duplas).
  const mdm = (ano||CAR_ANO_INICIAL)%2===0
    ? {id:"mdm", fmt:"mdmArmagedom", nome:"Mar de Monstros · Armagedom", fama:40, base:15}
    : {id:"mdm", fmt:"mdmSolo",      nome:"Mar de Monstros",             fama:20, base:12};
  const rua = () => ({id:"rua", fmt:pick(CAR_RUA), nome:"Batalha de rua", fama:0, base:3});
  return [
    {id:"interestadual", fmt:"interestadual", nome:"Interestadual da BDA", fama:35, base:18},
    rua(),
    {id:"semanal",       fmt:"semanal",       nome:"Aldeia Semanal",       fama:0,  base:5},
    {id:"cup",           fmt:"cupSolo",       nome:"Aldeia Cup",           fama:15, base:9},
    mdm,
    rua(),
    {id:"bda",           fmt:"bda",           nome:"BDA de Aniversário",   fama:55, base:20},
    rua(),
    {id:"fms",           fmt:"fms",           nome:"FMS",                  fama:75, base:25},
    rua(),
    {id:"duelo",         fmt:"duelo",         nome:"Circuito Duelo de MCs",fama:0,  base:0},
    rua(),
    {id:"coliseu",       fmt:"coliseuAniv",   nome:"Aniversário Coliseu",  fama:45, base:16},
    rua(),
    {id:"jardim",        fmt:"jardim",        nome:"Jardim das Rimas",     fama:40, base:14},
    rua(),
    {id:"copa",          fmt:"copa",          nome:"Copa Norte",           fama:50, base:16},
    rua(),
    rua(),
  ];
}
const carEvNome = ev => ev.id==="rua" ? FORMATS[ev.fmt].nome.replace(" · Solo Tradicional","").replace(" · Solo","").replace(" · Dupla Tradicional"," · Duplas") : ev.nome;

/* ---------- Salvar / carregar ---------- */
function saveCar(){ try{ if(state.car) localStorage.setItem(CAR_KEY, JSON.stringify(state.car)); }catch(e){} }
function loadCar(){ try{ const c = localStorage.getItem(CAR_KEY); return c ? JSON.parse(c) : null; }catch(e){ return null; } }
function apagarCar(){ try{ localStorage.removeItem(CAR_KEY); }catch(e){} }

/* O MC criado entra no mapa MC (para o motor das batalhas), mas não no elenco dos rivais. */
function carAtualizaMC(car){
  if(!car.rivais) car.rivais = carNovosRivais();   // carreiras salvas antes dessa versão
  // Rivais novos entram em carreiras já em andamento.
  const novos = carNovosRivais(); Object.keys(novos).forEach(n=>{ if(!car.rivais[n] && CAR_RIVAL_TETO_FIXO[n]) car.rivais[n] = novos[n]; });
  aplicarRivais(car.rivais);
  CAR_CONQ = car.conq ||= {}; CAR_PAIRS = car.quim ||= {};
  // Novatos do evento em andamento (salvos junto com a carreira).
  Object.entries(car.novData||{}).forEach(([n,at])=>{
    if(!MC[n]) MC[n] = {name:n, at, ov:Math.round(ATTRS.reduce((t,a)=>t+at[a.k],0)/ATTRS.length), top:ATTRS.slice().sort((a,b)=>at[b.k]-at[a.k])[0], x:{}, titles:[], mvps:[], nTitles:[], lTitles:[], iTitles:[], fms:null, pts:0, custom:true, novato:true};
  });
  const m = car.mc;
  const ov = Math.round(ATTRS.reduce((t,a)=>t+m.at[a.k],0)/ATTRS.length);
  MC[m.name] = {name:m.name, at:m.at, ov, top:ATTRS.slice().sort((a,b)=>m.at[b.k]-m.at[a.k])[0],
    x:{uf:m.uf}, titles:[], mvps:[], nTitles:[], lTitles:[], iTitles:[], fms:null, pts:0, custom:true};
  // Dono da Roda: habilidade especial do seu MC a partir de 95 de OVR (fica pra sempre depois de desbloqueada).
  if(ov >= CAR_DONO_DA_RODA) car.donoDaRoda = true;
  if(car.donoDaRoda) ESPECIAL_DE[m.name] = ["donoDaRoda"]; else delete ESPECIAL_DE[m.name];
  return MC[m.name];
}

/* ---------- Criação ---------- */
function carNovo(nome, uf, estilo){
  nome = (nome||"").trim().slice(0,24);
  if(!nome) return "Escolha um nome para o seu MC.";
  if(MCS.some(m=>m.name.toLowerCase()===nome.toLowerCase())) return "Já existe um MC com esse nome no elenco. Escolha outro.";
  if(!CAR_UFS.includes(uf)) return "Escolha o seu estado.";
  const est = CAR_ESTILOS[estilo]; if(!est) return "Escolha um estilo.";
  const at = {};
  ATTRS.forEach(a=>{ at[a.k] = est.forte.includes(a.k) ? 71 : 63; });   // média 65
  const car = {mc:{name:nome, uf, estilo, at}, temporada:1, ano:CAR_ANO_INICIAL, evtIdx:0,
    cal:carCalendario(CAR_ANO_INICIAL), fama:0, xp:0, pontos:0, treinoPendente:false,
    titulos:[], historico:[], fim:false, rivais:carNovosRivais()};
  state = freshState();
  state.car = car;
  carAtualizaMC(car);
  carPularBloqueados();
  saveCar();
  state.screen = "carHub"; render();
  return null;
}
function carContinuar(){
  const car = loadCar(); if(!car) return;
  state = freshState(); state.car = car;
  carAtualizaMC(car);
  state.screen = car.fim ? "carFim" : car.treinoPendente ? "carTreino" : "carHub";
  render();
}

/* ---------- Calendário ---------- */
const carEvento = car => car.cal[car.evtIdx] || null;
/* Eventos em equipe: com pouca fama você recebe convites; com fama de líder, monta a sua equipe. */
const CAR_LIDER_EXTRA = 20;
const carEmEquipe = ev => FORMATS[ev.fmt].size>1;
const carFamaLider = ev => ev.fama + CAR_LIDER_EXTRA;
const carLider = (car, ev) => !carEmEquipe(ev) || car.fama >= carFamaLider(ev);
function carGerarConvites(ev){
  const car = state.car, f = FORMATS[ev.fmt], me = car.mc.name;
  const usados = new Set([me]);
  const conv = [];
  for(let k=0;k<3;k++){
    // Força dos convites varia: um time forte, um médio e um mais fraco.
    // Nas batalhas de rua os convites vêm do mesmo nível do evento (novatos); nos eventos grandes, do elenco.
    const faixa = poolAtual().filter(m=>!usados.has(m.name)).slice().sort((a,b)=>b.ov-a.ov);
    const terco = Math.floor(faixa.length/3);
    const grupo = faixa.slice(k*terco, (k+1)*terco || undefined);
    if(ev.fmt==="copa"){
      const cap = pick(grupo).name; usados.add(cap);
      conv.push({tipo:"copa", cap, nome:f.prefixo+cap, mcs:[cap]});
    } else {
      const precisa = f.size-1, mcs = [];
      while(mcs.length<precisa){ const n = pick(grupo).name; if(!usados.has(n)){ usados.add(n); mcs.push(n); } }
      const lead = mcs.slice().sort((a,b)=>MC[b].ov-MC[a].ov)[0];
      conv.push({tipo:"equipe", nome:f.prefixo+lead, mcs});
    }
  }
  return conv;
}
function carAceitarConvite(i){
  const car = state.car, ev = carEvento(car), c = (car.convites||[])[i];
  if(!c) return;
  car.convites = null;
  state.naoLider = true;
  if(c.tipo==="copa"){ copaComoConvidado(c.cap); return; }
  state.roster = [car.mc.name, ...c.mcs];
  state.trioName = c.nome;
  startTournament();
}
function carRecusarConvites(){
  const car = state.car, ev = carEvento(car);
  if(!ev) return;
  car.convites = null;
  car.historico.push({ano:car.ano, idx:car.evtIdx, evento:carEvNome(ev), place:"Recusou os convites", fama:0});
  car.evtIdx++;
  carPularBloqueados();
  state = freshState(); state.car = car; carAtualizaMC(car);
  saveCar(); state.screen = "carHub"; render();
}
const carLiberado = (car, ev) => car.fama >= ev.fama;
function carPularBloqueados(){
  const car = state.car;
  while(car.evtIdx < car.cal.length && !carLiberado(car, car.cal[car.evtIdx])){
    const ev = car.cal[car.evtIdx];
    car.historico.push({ano:car.ano, idx:car.evtIdx, evento:carEvNome(ev), place:"Sem convite", fama:0});
    car.evtIdx++;
  }
}
function carJogar(){
  const car = state.car, ev = carEvento(car);
  if(!ev || car.treinoPendente) return;
  const f = FORMATS[ev.fmt], me = car.mc.name;
  const sel = selvaPref;
  state = freshState(); state.car = car; state.selva = sel;
  carAtualizaMC(car);
  car.novData = null;
  carMontaPool(ev);
  state.fmt = ev.fmt; state.mode = f.liga;
  state.roster = [me];
  state.trioName = f.size===1 ? me : f.prefixo + me;
  if(carEmEquipe(ev) && !carLider(car, ev)){ car.convites = carGerarConvites(ev); state.screen = "carConvites"; render(); return; }
  if(ev.fmt==="copa"){ state.trioName = `Time de ${me}`; pickCaptain(me); return; }   // Copa Norte: você é o capitão
  if(f.size>1){ state.screen = "draft"; drawCands(); render(); return; }   // trios: você escolhe os parceiros
  startTournament();
}

/* ---------- Depois do evento: fama, experiência, títulos ---------- */
function carRecompensa(ev, r){
  const fator = {"Campeão":1, "Vice":0.55, "Semifinal":0.3};
  if(ev.id==="duelo"){
    // Duelo de MCs: conta a etapa mais alta alcançada.
    let fama = 2;
    const titulos = [];
    (r.hist||[]).forEach(h=>{
      if(h.etapa==="regional" && h.place==="Campeão"){ fama += 6; titulos.push("Seletiva Regional"); }
      if(h.etapa==="estadual"){ if(h.place==="Campeão"){ fama += 12; titulos.push(`Estadual ${state.car.mc.uf}`); } else if(h.place==="Vice") fama += 6; else if(h.place==="Semifinal") fama += 4; }
      if(h.etapa==="repescagem" && h.place==="Classificado") fama += 3;
      // O Nacional é a competição mais importante: a maior fama do jogo.
      if(h.etapa==="nacional"){ fama += h.place==="Campeão" ? 40 : h.place==="Vice" ? 20 : h.place==="Semifinal" ? 12 : 6; if(h.place==="Campeão") titulos.push("Campeão Nacional (Duelo de MCs)"); }
    });
    return {fama, titulos};
  }
  if(ev.id==="fms"){
    const pos = r.pos || 10;
    const f = pos===1 ? 1 : pos===2 ? 0.6 : pos<=4 ? 0.35 : 0.15;
    return {fama:Math.round(ev.base*f), titulos: pos===1 ? ["FMS"] : []};
  }
  const f = fator[r.place] ?? 0.1;
  return {fama:Math.round(ev.base*f), titulos: r.place==="Campeão" ? [carEvNome(ev)] : []};
}
/* ---------- Conquistas da carreira: tags de campeão/MVP e química de quem foi campeão junto ---------- */
let CAR_CONQ = null, CAR_PAIRS = null;   // ativos só durante a carreira
function carAddConq(car, n, t){
  if(!n) return;
  const m = (car.conq[n] ||= {});
  (m[t] ||= []).push(car.ano);
}
// Quando você cai antes do Nacional, o Nacional acontece mesmo assim: sai um campeão entre os mais fortes.
function carSimulaNacional(eu){
  const top = poolAtual().filter(m=>m.name!==eu).sort((a,b)=>b.ov-a.ov).slice(0,8);
  if(!top.length) return null;
  const pesos = top.map(m=>Math.pow(Math.max(1, m.ov-80), 2));
  let x = Math.random()*pesos.reduce((a,b)=>a+b,0);
  for(let i=0;i<top.length;i++){ x -= pesos[i]; if(x<=0) return top[i].name; }
  return top[0].name;
}
function carRegistraConquistas(car, ev, r, rec){
  car.conq ||= {}; car.quim ||= {};
  const me = car.mc.name;
  if(ev.id==="duelo"){
    rec.titulos.filter(t=>!t.startsWith("Campeão Nacional")).forEach(t=>carAddConq(car, me, t==="Seletiva Regional" ? "Campeão Seletiva Regional" : `Campeão ${t}`));
    const nac = (r.hist||[]).find(h=>h.etapa==="nacional");
    carAddConq(car, (nac && nac.campeao) || r.campNac || carSimulaNacional(me), "Campeão Nacional");
    // Os campeões dos 27 estaduais também ganham a tag (o seu já entrou pelos seus títulos).
    Object.entries(r.campEstaduais||{}).forEach(([uf,n])=>{ if(n && n!==me) carAddConq(car, n, `Campeão Estadual ${uf}`); });
    return;
  }
  const nome = ev.id==="fms" ? "FMS" : carEvNome(ev);
  const camps = r.champMcs || [];
  camps.forEach(n=>carAddConq(car, n, `Campeão ${nome}`));
  if(camps.length>1){
    if(r.mvp) carAddConq(car, r.mvp, `MVP ${nome}`);
    // Campeões juntos ganham química (+1,5 por título, igual aos trios históricos).
    for(let i=0;i<camps.length;i++) for(let j=i+1;j<camps.length;j++){
      const k = [camps[i],camps[j]].sort().join("|");
      car.quim[k] = (car.quim[k]||0) + 1.5;
    }
  }
}
function carVoltar(){
  const car = state.car, ev = carEvento(car), r = state.result;
  if(!car || !ev || !r) return;
  const me = car.mc.name;
  const st = state.stats[me] || {rw:0};
  const rec = carRecompensa(ev, r);
  const campeao = rec.titulos.length>0;
  const nacional = rec.titulos.some(t=>t.startsWith("Campeão Nacional"));
  const xp = 4*st.rw + 4 + (campeao ? 20 : 0) + (nacional ? 40 : 0);
  // Bônus de título: pequeno (rua, semanal, seletiva, Aldeia Cup) = +1 ponto; grande = +1 em todas as habilidades; Nacional = +2 em todas.
  // MVP: +2 pontos e +3 de fama.
  const pequeno = x => ["Seletiva Regional","Aldeia Semanal","Aldeia Cup"].some(p=>x.startsWith(p)) || (ev.id==="rua" && !x.startsWith("Campeão Nacional"));
  let bonusTit = 0, bonusPts = 0;
  rec.titulos.forEach(x=>{ if(x.startsWith("Campeão Nacional")) bonusTit += 2; else if(pequeno(x)) bonusPts += 1; else bonusTit += 1; });
  if(bonusTit) ATTRS.forEach(a=>{ car.mc.at[a.k] = Math.min(99, car.mc.at[a.k] + bonusTit); });
  car.pontos += bonusPts;
  const mvp = r.mvp===me;
  if(mvp){ car.pontos += 2; rec.fama += 3; car.mvps = (car.mvps||0) + 1; }
  car.fama = Math.min(100, car.fama + rec.fama);
  car.xp += xp;
  while(car.xp >= CAR_XP_POR_PONTO){ car.xp -= CAR_XP_POR_PONTO; car.pontos++; }
  rec.titulos.forEach(t=>car.titulos.push(`${t} ${car.ano}`));
  carRegistraConquistas(car, ev, r, rec);
  car.historico.push({ano:car.ano, idx:car.evtIdx, evento:carEvNome(ev), place:r.place, fama:rec.fama, xp});
  car.ultimo = {evento:carEvNome(ev), place:r.place, fama:rec.fama, xp, titulos:rec.titulos, bonusTit, bonusPts, mvp, grande:ev.id!=="rua" && ev.id!=="semanal"};
  car.evtIdx++;
  car.treinoPendente = true;
  car.pool = null; car.novatos = null; car.novData = null;
  // Se nenhuma habilidade pode subir nesse treino (todas em 90+ depois de evento pequeno), pula.
  if(ATTRS.every(a=>carGanhoTreino(car.mc.at[a.k], car.ultimo.grande)===0 || car.mc.at[a.k]>=99)) car.treinoPendente = false;
  state = freshState(); state.car = car;
  carAtualizaMC(car);
  saveCar();
  state.screen = "carTreino"; render();
}

/* ---------- Treino ---------- */
// Treino: +3 até 79, +2 de 80 a 89 e +1 a partir de 90 (em qualquer evento).
const carGanhoTreino = (v, grande) => v>=99 ? 0 : v>=90 ? 1 : v>=80 ? 2 : 3;
function carTreinar(k){
  const car = state.car;
  if(!car.treinoPendente || !(k in car.mc.at)) return;
  if(carGanhoTreino(car.mc.at[k], car.ultimo && car.ultimo.grande)===0) return;
  car.mc.at[k] = Math.min(99, car.mc.at[k] + carGanhoTreino(car.mc.at[k], car.ultimo && car.ultimo.grande));
  car.treinoPendente = false;
  carAtualizaMC(car); saveCar(); render();
}
function carPonto(k){
  const car = state.car;
  if(car.pontos<=0 || !(k in car.mc.at) || car.mc.at[k]>=99) return;
  car.mc.at[k]++; car.pontos--;
  carAtualizaMC(car); saveCar(); render();
}
function carConcluirTreino(){
  const car = state.car;
  if(car.treinoPendente) return;
  carPularBloqueados();
  saveCar();
  state.screen = "carHub"; render();
}

/* ---------- Temporadas ---------- */
function carProxTemporada(){
  const car = state.car;
  if(car.evtIdx < car.cal.length) return;
  if(car.temporada >= CAR_TEMPORADAS){ car.fim = true; saveCar(); state.screen = "carFim"; render(); return; }
  if(car.temporada <= CAR_ANOS_CRESCIMENTO) ATTRS.forEach(a=>{ car.mc.at[a.k] = Math.min(99, car.mc.at[a.k]+1); });
  carEvoluirRivais(car);
  car.temporada++; car.ano++; car.evtIdx = 0; car.cal = carCalendario(car.ano);
  carAtualizaMC(car);
  carPularBloqueados();
  saveCar(); render();
}
// Título de carreira no fim (pela fama e pelos títulos).
function carLegado(car){
  const tem = t => car.titulos.some(x=>x.startsWith(t));
  const grandes = ["FMS","Campeão Nacional","BDA de Aniversário","Interestadual da BDA"].filter(tem).length;
  const nacionais = car.titulos.filter(t=>t.startsWith("Campeão Nacional")).length;
  if(nacionais>=2 || (nacionais>=1 && tem("FMS"))) return "Lenda da cena";
  if(nacionais>=1 || grandes>=2 || (grandes>=1 && car.titulos.length>=6)) return "Ícone do freestyle";
  if(grandes>=1 || car.titulos.length>=4 || car.fama>=70) return "Nome forte da cena";
  if(car.fama>=30 || car.titulos.length>=2) return "Respeitado nas rodas";
  return "MC de batalha";
}
