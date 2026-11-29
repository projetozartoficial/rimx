/* ==========================================================
   state.js — Estado do jogo e salvamento local (só no aparelho)
   ========================================================== */

const SAVE_KEY = "rimx_save_v3";
const HIST_KEY = "rimx_hist_v1";

function freshState(){
  return {screen:"intro", mode:null, trioName:"", roster:[], cands:[], skips:2, trios:[], stages:[],
    selva:false, stageIdx:0, series:null, stats:{}, hist:null, result:null, legalPage:null, legalReturn:null};
}
let state = freshState();

// Telas que não fazem parte de uma partida em andamento (não sobrescrevem o save).
const NON_GAME_SCREENS = ["intro","regras","historico","elenco","legal"];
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
/* BDA de Aniversário: 16 trios, 4 fases, todas em MD5. */
const N_TRIOS = 16;
const STAGE_NAMES = ["Primeira Fase","Segunda Fase","Semifinal","Grande Final"];
const BEST = STAGE_NAMES.map(()=>5);
const LAST_STAGE = STAGE_NAMES.length-1;
const MODE_LABELS = {classico:"BDA de Aniversário", selva:"BDA de Aniversário"};
const modeLabel = m => MODE_LABELS[m] || "";
// Nome do modo com " · Selva" quando a Selva estiver ligada.
const modeTag = st => modeLabel(st.mode) + (isSelva(st) ? " · Selva" : "");
