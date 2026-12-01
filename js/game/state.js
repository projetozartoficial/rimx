/* ==========================================================
   state.js — Estado do jogo e salvamento local (só no aparelho)
   ========================================================== */

const SAVE_KEY = "rimx_save_v4";
const HIST_KEY = "rimx_hist_v1";

function freshState(){
  return {screen:"intro", mode:null, fmt:"bda", trioName:"", roster:[], cands:[], skips:2, trios:[], stages:[],
    selva:false, stageIdx:0, series:null, stats:{}, hist:null, result:null, legalPage:null, legalReturn:null,
    draft:null, groups:null, lineupSel:null, circ:null, nacx:null, fms:null, car:null, naoLider:false};
}
let state = freshState();

// Telas que não fazem parte de uma partida em andamento (não sobrescrevem o save).
const NON_GAME_SCREENS = ["intro","regras","historico","elenco","legal","formato","carEntrada","carHub","carTreino","carFim","carConvites"];   // a carreira tem save próprio
function save(){
  try{
    if(NON_GAME_SCREENS.includes(state.screen)) return;
    if(state.result) localStorage.removeItem(SAVE_KEY);
    else localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  }catch(e){}
}
function loadSave(){ try{ const s=localStorage.getItem(SAVE_KEY); return s?JSON.parse(s):null; }catch(e){ return null; } }
function loadHist(){ try{ return JSON.parse(localStorage.getItem(HIST_KEY)||"[]"); }catch(e){ return []; } }
function pushHist(entry){ try{ const h=loadHist(); h.unshift(entry); localStorage.setItem(HIST_KEY, JSON.stringify(h.slice(0,40))); }catch(e){} }

// Selva: liga/desliga que vale para qualquer modo (atributos escondidos até o fim).
let selvaPref = false;
const isSelva = st => !!(st && (st.selva || st.mode==="selva"));   // "selva" antigo = save de versões anteriores
const hiddenStats = () => isSelva(state) && !state.result;
// Quem pode aparecer como rival: o elenco; no Modo Carreira, o grupo do evento (com novatos).
const poolAtual = () => state.car && state.car.pool ? state.car.pool.filter(n=>MC[n]).map(n=>MC[n]) : MCS;
/* ---------- Formatos de torneio ----------
   size: MCs por equipe · joga: quantos entram em cada batalha (Copa Norte: 3 de 4)
   plan: rounds da série (vence quem fizer mais da metade) · x1Unico: cada MC só faz 1 X1 por série */
const PLANO_BDA = ["Livre","Livre","X1","X1","X1"];
const FORMATS = {
  bda:   {liga:"aldeia", nome:"Batalha da Aldeia · BDA de Aniversário", curto:"BDA Aniversário", size:3, teams:16, plan:PLANO_BDA, x1Unico:true,
          stages:["Primeira Fase","Segunda Fase","Semifinal","Grande Final"],
          un:"trio", Un:"Trio", seu:"Seu Trio", do:"do trio", fechado:"Trio fechado", prefixo:"Trio de "},
  solo:  {liga:"bdn", nome:"Batalha da Norte · Solo", curto:"BDN Solo", size:1, teams:16, plan:["Solo","Solo","Solo"], x1Unico:false,
          stages:["Primeira Fase","Segunda Fase","Semifinal","Final"],
          un:"MC", Un:"MC", seu:"", do:"do MC", fechado:"MC escolhido", prefixo:""},
  duplas:{liga:"bdn", nome:"Batalha da Norte · Duplas", curto:"BDN Duplas", size:2, teams:16, plan:["Livre","Livre","X1"], x1Unico:true,
          stages:["Primeira Fase","Segunda Fase","Semifinal","Final"],
          un:"dupla", Un:"Dupla", seu:"Sua Dupla", do:"da dupla", fechado:"Dupla fechada", prefixo:"Dupla de "},
  copa:  {liga:"bdn", fase:"grupos", nome:"Batalha da Norte · Copa Norte", curto:"Copa Norte", size:4, joga:3, teams:12, plan:PLANO_BDA, x1Unico:true,
          stages:["Grupos · Rodada 1","Grupos · Rodada 2","Grupos · Rodada 3","Semifinal","Final"],
          un:"time", Un:"Time", seu:"Seu Time", do:"do time", fechado:"Time fechado", prefixo:"Time de ", grupos:4},
  semanal:{liga:"aldeia", nome:"Batalha da Aldeia · Aldeia Semanal", curto:"Aldeia Semanal", size:1, teams:16, plan:["Solo","Solo","Solo"], x1Unico:false, ia:"semanal",
          stages:["Primeira Fase","Segunda Fase","Semifinal","Final"],
          un:"MC", Un:"MC", seu:"", do:"do MC", fechado:"MC escolhido", prefixo:""},
  cupSolo:{liga:"aldeia", fase:"suico", nome:"Batalha da Aldeia · Aldeia Cup (Solo)", curto:"Aldeia Cup", size:1, teams:8, plan:["Solo","Solo","Solo"], x1Unico:false,
          stages:["Suíço · Rodada 1","Suíço · Rodada 2","Suíço · Rodada 3","Semifinal","Final"],
          un:"MC", Un:"MC", seu:"", do:"do MC", fechado:"MC escolhido", prefixo:""},
  cupDuplas:{liga:"aldeia", fase:"suico", nome:"Batalha da Aldeia · Aldeia Cup (Duplas)", curto:"Aldeia Cup Duplas", size:2, teams:8, plan:["Livre","Livre","X1"], x1Unico:true,
          stages:["Suíço · Rodada 1","Suíço · Rodada 2","Suíço · Rodada 3","Semifinal","Final"],
          un:"dupla", Un:"Dupla", seu:"Sua Dupla", do:"da dupla", fechado:"Dupla fechada", prefixo:"Dupla de "},
};
// Solo e Duplas tradicionais (16, MD3) são iguais em várias ligas: copia o formato e troca liga/nome.
const tradicional = (base, liga, nome, curto) => Object.assign({}, FORMATS[base], {liga, nome, curto});
Object.assign(FORMATS, {
  lesteSolo:   tradicional("solo",   "leste",   "Batalha da Leste · Solo Tradicional",   "Leste Solo"),
  lesteDuplas: tradicional("duplas", "leste",   "Batalha da Leste · Dupla Tradicional",  "Leste Duplas"),
  arSolo:      tradicional("solo",   "anarosa", "Batalha do Ana Rosa · Solo Tradicional",  "Ana Rosa Solo"),
  arDuplas:    tradicional("duplas", "anarosa", "Batalha do Ana Rosa · Dupla Tradicional", "Ana Rosa Duplas"),
  jardim:{liga:"anarosa", fase:"grupos", nome:"Batalha do Ana Rosa · Jardim das Rimas", curto:"Jardim das Rimas", size:3, teams:12, plan:PLANO_BDA, x1Unico:true,
          stages:["Grupos · Rodada 1","Grupos · Rodada 2","Grupos · Rodada 3","Semifinal","Final"],
          un:"trio", Un:"Trio", seu:"Seu Trio", do:"do trio", fechado:"Trio fechado", prefixo:"Trio de ", grupos:4},
  tanqueSolo:  tradicional("solo", "tanque",  "Batalha do Tanque · Solo Tradicional",  "Tanque Solo"),
  coliseuSolo: tradicional("solo", "coliseu", "Batalha do Coliseu · Solo Tradicional", "Coliseu Solo"),
  // 10 trios: fase preliminar com 4 trios (2 confrontos); os 2 vencedores se juntam aos 6 que entram direto nas quartas.
  coliseuAniv:{liga:"coliseu", fase:"preliminar", preliminar:2, nome:"Batalha do Coliseu · Aniversário Coliseu", curto:"Aniversário Coliseu", size:3, teams:10, plan:PLANO_BDA, x1Unico:true,
          stages:["Fase Preliminar","Quartas de Final","Semifinal","Grande Final"],
          un:"trio", Un:"Trio", seu:"Seu Trio", do:"do trio", fechado:"Trio fechado", prefixo:"Trio de "},
  // Duelo de MCs: rounds 45–90–45 e, se empatar 1 a 1, desempate no bate-volta.
  duelo:  {liga:"duelo", circuito:true, nome:"Duelo de MCs · Circuito", curto:"Duelo de MCs", size:1, teams:16, plan:["Duelo","Duelo","Bate-volta"], x1Unico:false,
          stages:["Primeira Fase","Quartas de Final","Semifinal","Final"],
          un:"MC", Un:"MC", seu:"", do:"do MC", fechado:"MC escolhido", prefixo:""},
  nacional:{liga:"duelo", nome:"Duelo de MCs · Nacional", curto:"Nacional", size:1, teams:32, plan:["Duelo","Duelo","Bate-volta"], x1Unico:false,
          stages:["Primeira Fase","Oitavas de Final","Quartas de Final","Semifinal","Final"],
          un:"MC", Un:"MC", seu:"", do:"do MC", fechado:"MC escolhido", prefixo:""},
});
// Mar de Monstros (ES): tradicional 1x1 com 16 MCs em mata-mata (ataque e defesa, bate-volta no desempate)
// e a edição especial Armagedom: 16 duplas em 4 grupos de 4 (estilo Copa do Mundo), os 2 melhores de cada grupo vão às quartas.
FORMATS.mdmSolo = {liga:"mdm", nome:"Mar de Monstros · Tradicional", curto:"Mar de Monstros", size:1, teams:16,
  plan:["Ataque","Ataque","Bate-volta"], x1Unico:false,
  stages:["Oitavas de Final","Quartas de Final","Semifinal","Final"],
  un:"MC", Un:"MC", seu:"", do:"do MC", fechado:"MC escolhido", prefixo:""};
FORMATS.mdmArmagedom = {liga:"mdm", fase:"grupos", nome:"Mar de Monstros · Armagedom", curto:"Armagedom", size:2, teams:16, grupos:4, porGrupo:4, passam:2,
  plan:["Livre","Livre","X1"], x1Unico:true,
  stages:["Grupos · Rodada 1","Grupos · Rodada 2","Grupos · Rodada 3","Quartas de Final","Semifinal","Final"],
  un:"dupla", Un:"Dupla", seu:"Sua Dupla", do:"da dupla", fechado:"Dupla fechada", prefixo:"Dupla de "};
// Interestadual da BDA: 32 MCs de vários estados, mata-mata 1x1 num dia só.
FORMATS.interestadual = {liga:"aldeia", ia:"interestadual", nome:"Batalha da Aldeia · Interestadual", curto:"Interestadual", size:1, teams:32,
  plan:["Ataque","Ataque","Bate-volta"], x1Unico:false, voto:"jurados + plateia",
  stages:["16-avos de Final","Oitavas de Final","Quartas de Final","Semifinal","Final"],
  un:"MC", Un:"MC", seu:"", do:"do MC", fechado:"MC escolhido", prefixo:""};
FORMATS.fms = {liga:"fms", pontos:true, nome:"FMS · Liga", curto:"FMS", size:1, teams:10, plan:["Solo"], x1Unico:false,
  stages:["Liga"], un:"MC", Un:"MC", seu:"", do:"do MC", fechado:"MC escolhido", prefixo:""};
/* Etapas do circuito do Duelo de MCs (o vencedor de cada uma avança). */
const ETAPAS = {
  regional:  {nome:"Seletiva Regional", teams:16, stages:["Primeira Fase","Quartas de Final","Semifinal","Final"]},
  estadual:  {nome:"Estadual",          teams:16, stages:["Primeira Fase","Quartas de Final","Semifinal","Final"]},
  repescagem:{nome:"Repescagem",        teams:10, stages:["Repescagem"]},
  nacional:  {nome:"Nacional (BH)",     teams:32, stages:["Primeira Fase","Oitavas de Final","Quartas de Final","Semifinal","Final"]},
};
/* Ligas (tela inicial) e os formatos de cada uma, na ordem do menu. */
const LIGAS = {
  aldeia:{nome:"Batalha da Aldeia", formatos:[
    ["bda","BDA de Aniversário","16 trios, tudo em MD5: 2 rounds livres e 3 X1"],
    ["semanal","Aldeia Semanal","16 MCs em mata-mata direto (MD3); metade das vagas para convidados, metade por sorteio"],
    ["cupSolo","Aldeia Cup · Solo","8 MCs: 3 rodadas no suíço e os 4 melhores vão pra semifinal (MD3)"],
    ["cupDuplas","Aldeia Cup · Duplas","8 duplas: 3 rodadas no suíço e as 4 melhores vão pra semifinal (MD3)"],
    ["interestadual","Interestadual","32 MCs de vários estados, 1x1 em mata-mata: 16-avos, oitavas, quartas, semifinal e final"]]},
  bdn:{nome:"Batalha da Norte", formatos:[
    ["solo","Solo","16 MCs, 1 contra 1 em MD3: primeira fase, segunda fase, semifinal e final"],
    ["duplas","Duplas","16 duplas em MD3: 2 rounds de dupla e X1 de desempate"],
    ["copa","Copa Norte","12 times de 4 com capitão e draft; 3 batalham em MD5, estilo BDA"]]},
  leste:{nome:"Batalha da Leste", formatos:[
    ["lesteSolo","Solo Tradicional","16 MCs, 1 contra 1 em MD3: primeira fase, segunda fase, semifinal e final"],
    ["lesteDuplas","Dupla Tradicional","16 duplas em MD3: 2 rounds de dupla e X1 de desempate"]]},
  anarosa:{nome:"Batalha do Ana Rosa", formatos:[
    ["arSolo","Solo Tradicional","16 MCs, 1 contra 1 em MD3: primeira fase, segunda fase, semifinal e final"],
    ["arDuplas","Dupla Tradicional","16 duplas em MD3: 2 rounds de dupla e X1 de desempate"],
    ["jardim","Jardim das Rimas","Edição especial em trios (3x3): 12 trios, fase de grupos e mata-mata, MD5"]]},
  tanque:{nome:"Batalha do Tanque", formatos:[
    ["tanqueSolo","Solo Tradicional","16 MCs, 1 contra 1 em MD3: primeira fase, segunda fase, semifinal e final"]]},
  coliseu:{nome:"Batalha do Coliseu", formatos:[
    ["coliseuSolo","Solo Tradicional","16 MCs, 1 contra 1 em MD3: primeira fase, segunda fase, semifinal e final"],
    ["coliseuAniv","Aniversário Coliseu","30 MCs em 10 trios, MD5: fase preliminar, quartas, semifinal e grande final"]]},
  duelo:{nome:"Duelo de MCs", formatos:[
    ["duelo","Circuito","Leve seu MC da seletiva regional ao estadual, à repescagem se precisar, e ao Nacional em BH"],
    ["nacional","Nacional","Direto no Nacional: 32 MCs em mata-mata, da primeira fase à final"]]},
  mdm:{nome:"Mar de Monstros", formatos:[
    ["mdmSolo","Tradicional","16 MCs, 1 contra 1 em mata-mata: oitavas, quartas, semifinal e final, com ataque e defesa e bate-volta no desempate"],
    ["mdmArmagedom","Armagedom","Edição especial em duplas: 32 MCs em 16 duplas, 4 grupos de 4 estilo Copa do Mundo, os 2 melhores de cada grupo vão às quartas"]]},
  fms:{nome:"FMS", formatos:[
    ["fms","Liga","10 MCs em 2 grupos de 5; os 2 melhores de cada grupo vão pra semifinal e depois a final"]]},
};
const fmtOf = st => FORMATS[(st && st.fmt) || "bda"] || FORMATS.bda;
const fmt = () => fmtOf(state);
const stageNames = () => state.circ ? ETAPAS[state.circ.etapa].stages : fmt().stages;
const lastStage = () => stageNames().length-1;
const GRUPOS_FIM = 2;   // Copa Norte (grupos) e Aldeia Cup (suíço): rodadas 0..2 vêm antes do mata-mata
const temFaseInicial = () => fmt().fase==="grupos" || fmt().fase==="suico";
// Nome do modo/formato com " · Selva" quando a Selva estiver ligada.
const modeLabel = st => fmtOf(st).nome;
const modeTag = st => modeLabel(st) + (isSelva(st) ? " · Selva" : "");
const modeTagCurto = st => fmtOf(st).curto + (isSelva(st) ? " · Selva" : "");
