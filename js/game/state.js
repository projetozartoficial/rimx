/* ==========================================================
   state.js — Estado do jogo e salvamento local (só no aparelho)
   ========================================================== */

const SAVE_KEY = "rimx_save_v4";
const HIST_KEY = "rimx_hist_v1";

function freshState(){
  return {screen:"intro", mode:null, fmt:"bda", trioName:"", roster:[], cands:[], skips:2, trios:[], stages:[],
    selva:false, stageIdx:0, series:null, stats:{}, hist:null, result:null, legalPage:null, legalReturn:null,
    draft:null, groups:null, lineupSel:null};
}
let state = freshState();

// Telas que não fazem parte de uma partida em andamento (não sobrescrevem o save).
const NON_GAME_SCREENS = ["intro","regras","historico","elenco","legal","formato"];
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
/* ---------- Formatos de torneio ----------
   size: MCs por equipe · joga: quantos entram em cada batalha (Copa Norte: 3 de 4)
   plan: rounds da série (vence quem fizer mais da metade) · x1Unico: cada MC só faz 1 X1 por série */
const PLANO_BDA = ["Livre","Livre","X1","X1","X1"];
const FORMATS = {
  bda:   {nome:"BDA de Aniversário", curto:"BDA", size:3, teams:16, plan:PLANO_BDA, x1Unico:true,
          stages:["Primeira Fase","Segunda Fase","Semifinal","Grande Final"],
          un:"trio", Un:"Trio", seu:"Seu Trio", do:"do trio", fechado:"Trio fechado", prefixo:"Trio de "},
  solo:  {nome:"Batalha da Norte · Solo", curto:"BDN Solo", size:1, teams:16, plan:["Solo","Solo","Solo"], x1Unico:false,
          stages:["Primeira Fase","Segunda Fase","Semifinal","Final"],
          un:"MC", Un:"MC", seu:"", do:"do MC", fechado:"MC escolhido", prefixo:""},
  duplas:{nome:"Batalha da Norte · Duplas", curto:"BDN Duplas", size:2, teams:16, plan:["Livre","Livre","X1"], x1Unico:true,
          stages:["Primeira Fase","Segunda Fase","Semifinal","Final"],
          un:"dupla", Un:"Dupla", seu:"Sua Dupla", do:"da dupla", fechado:"Dupla fechada", prefixo:"Dupla de "},
  copa:  {nome:"Batalha da Norte · Copa Norte", curto:"Copa Norte", size:4, joga:3, teams:12, plan:PLANO_BDA, x1Unico:true,
          stages:["Grupos · Rodada 1","Grupos · Rodada 2","Grupos · Rodada 3","Semifinal","Final"],
          un:"time", Un:"Time", seu:"Seu Time", do:"do time", fechado:"Time fechado", prefixo:"Time de ", grupos:4},
};
const fmtOf = st => FORMATS[(st && st.fmt) || "bda"] || FORMATS.bda;
const fmt = () => fmtOf(state);
const stageNames = () => fmt().stages;
const lastStage = () => fmt().stages.length-1;
const GRUPOS_FIM = 2;   // Copa Norte: rodadas 0..2 são a fase de grupos
// Nome do modo/formato com " · Selva" quando a Selva estiver ligada.
const modeLabel = st => fmtOf(st).nome;
const modeTag = st => modeLabel(st) + (isSelva(st) ? " · Selva" : "");
const modeTagCurto = st => fmtOf(st).curto + (isSelva(st) ? " · Selva" : "");
