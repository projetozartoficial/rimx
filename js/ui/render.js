/* ==========================================================
   render.js — Barra superior (padrão Zart), render principal e cliques
   ========================================================== */

const SCREENS = {
  intro:introHTML, carConvites:carConvitesHTML, carEntrada:carEntradaHTML, carHub:carHubHTML, carTreino:carTreinoHTML, carFim:carFimHTML, etapa:etapaHTML, fmsTabela:fmsTabelaScreenHTML, fmsBatalha:fmsBatalhaHTML, formato:formatoHTML, capitao:capitaoHTML, copaDraft:copaDraftHTML, lineup:lineupHTML, nome:nomeHTML, draft:draftHTML, chave:chaveHTML, batalha:batalhaHTML, fim:fimHTML,
  regras:regrasHTML, elenco:elencoHTML, historico:historicoHTML, legal:legalHTML,
};
const PHASE_TAGS = {intro:"Início", carConvites:"Convites", carEntrada:"Carreira", carHub:"Carreira", carTreino:"Treino", carFim:"Carreira", fmsTabela:"FMS", fmsBatalha:"FMS", etapa:"Circuito", formato:"Formato", capitao:"Capitão", copaDraft:"Draft", lineup:"Escalação", nome:"Escalação", draft:"Escalação", chave:"Chave", batalha:"Batalha", fim:"Resultado",
  regras:"Regras", elenco:"Elenco", historico:"Histórico", legal:"Informações"};

function topbarHTML(){
  const tag = state.mode && !["intro","legal","regras","elenco","historico"].includes(state.screen) ? (state.screen==="formato" ? (LIGAS[state.mode]||{}).nome : PHASE_TAGS[state.screen] && state.screen.startsWith("car") ? PHASE_TAGS[state.screen] : modeTagCurto(state)) : PHASE_TAGS[state.screen];
  return `
  <header class="topbar">
    <button type="button" class="brand" id="brand-home-btn" aria-label="RIMX, da Zart Jogos — voltar ao início">
      <svg class="brand-crown" viewBox="0 0 64 50" aria-hidden="true" focusable="false">
        <path d="M9 41 L9 15 L21 25 L32 6 L43 25 L55 15 L55 41 Z" fill="currentColor"/>
        <rect x="9" y="43" width="46" height="6" rx="2" fill="currentColor"/>
        <circle cx="9" cy="13" r="4" fill="currentColor"/><circle cx="32" cy="4.5" r="4" fill="currentColor"/><circle cx="55" cy="13" r="4" fill="currentColor"/>
      </svg>
      <span class="brand-name">ZART</span>
      <span class="brand-area">Jogos</span>
    </button>
    <div class="topbar-right"><span class="phase-tag">${tag||""}</span></div>
  </header>`;
}

let lastRenderedScreen = null;
function render(){
  document.documentElement.classList.toggle("theme-selva", state.screen==="intro" ? selvaPref : isSelva(state));
  const app = document.getElementById("app");
  app.innerHTML = topbarHTML() + (SCREENS[state.screen] || introHTML)();
  if(state.screen==="legal") legalAttachHandlers();
  updateFooter();
  if(state.screen!==lastRenderedScreen){ window.scrollTo(0,0); lastRenderedScreen = state.screen; }
  a11yAfterRender();
  save();
}

function toast(msg){
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  announce(msg);
  setTimeout(()=>t.remove(), 2200);
}

function goHome(){ restaurarRivais(); state = freshState(); render(); }

function onAppClick(e){
  const b = e.target.closest("button");
  if(!b || b.disabled) return;
  if(b.id==="brand-home-btn"){ goHome(); return; }
  if(b.dataset.legal && state.screen!=="legal"){ openLegal(b.dataset.legal); return; }
  if(b.dataset.mode){ startMode(b.dataset.mode); return; }
  if(b.dataset.pick){ pickCand(b.dataset.pick); return; }
  if(b.dataset.fmt){ startFormat(b.dataset.fmt); return; }
  if(b.dataset.convite!==undefined){ carAceitarConvite(+b.dataset.convite); return; }
  if(b.dataset.treino){ carTreinar(b.dataset.treino); focusSel('[data-ponto]:not([disabled]),[data-act="carConcluir"]'); return; }
  if(b.dataset.ponto){ carPonto(b.dataset.ponto); focusSel(`[data-ponto="${b.dataset.ponto}"]:not([disabled]),[data-act="carConcluir"]`); return; }
  if(b.dataset.cap){ pickCaptain(b.dataset.cap); return; }
  if(b.dataset.dpick){ pickDraft(b.dataset.dpick); focusSel('.pick-row'); return; }
  if(b.dataset.lu){ toggleLineup(b.dataset.lu); focusSel(`[data-lu="${b.dataset.lu}"]`); return; }
  if(b.dataset.x1){ simRound(state.series, b.dataset.x1); announceLastRound(); render(); return; }
  const a = b.dataset.act;
  if(!a) return;
  if(a==="resume"){ const sv=loadSave(); if(sv){ restaurarRivais(); state=sv; restaurarLocais(); if(state.car) carAtualizaMC(state.car); render(); } return; }
  if(a==="carreira"){ state = freshState(); state.screen = "carEntrada"; render(); return; }
  if(a==="carNova"){ state = freshState(); state.screen = "carEntrada"; render(); return; }
  if(a==="carContinuar"){ carContinuar(); return; }
  if(a==="carJogar"){ carJogar(); return; }
  if(a==="carVoltar"){ carVoltar(); return; }
  if(a==="carConcluir"){ carConcluirTreino(); return; }
  if(a==="carRecusar"){ carRecusarConvites(); return; }
  if(a==="carTemporada"){ carProxTemporada(); return; }
  if(a==="regras"||a==="historico"||a==="elenco"){ state.screen=a; render(); return; }
  if(a==="home"){ goHome(); return; }
  if(a==="skip"){ skipCands(); return; }
  if(a==="torneio"){ startTournament(); return; }
  if(a==="jogar"){ playStage(); return; }
  if(a==="round"){ simRound(state.series); announceLastRound(); render(); focusSel('[data-act="round"],[data-x1],[data-act="pos"]'); return; }
  if(a==="simall"){ simSeries(state.series); announceSeriesEnd(); render(); focusSel('[data-act="pos"]'); return; }
  if(a==="pos"){ finishStage(); return; }
  if(a==="again"){ const f = state.fmt||"bda"; selvaPref = isSelva(state); startMode(FORMATS[f].liga); startFormat(f); return; }
  if(a==="lineup-ok"){ confirmLineup(); return; }
  if(a==="proxEtapa"){ proxEtapa(); return; }
  if(a==="fmsJogar"){ fmsJogar(); return; }
  if(a==="fmsRound"){ fmsRodar(); focusSel('[data-act="fmsRound"],[data-act="fmsFechar"]'); return; }
  if(a==="fmsSimall"){ fmsSimularResto(); focusSel('[data-act="fmsFechar"]'); return; }
  if(a==="fmsFechar"){ fmsFecharJornada(); return; }
  if(a==="selva"){ selvaPref = !selvaPref; render(); focusSel('[data-act="selva"]'); announce(selvaPref?"Selva ligada: atributos escondidos.":"Selva desligada."); return; }
  if(a==="clearhist"){ try{ localStorage.removeItem(HIST_KEY); }catch(err){} render(); announce("Histórico apagado."); return; }
  if(a==="copy"){
    const txt = shareText();
    if(navigator.clipboard) navigator.clipboard.writeText(txt).then(()=>toast("Resultado copiado")).catch(()=>toast(txt));
    else toast(txt);
  }
}
function focusSel(sel){ const el = document.querySelector("#app "+sel.split(",").map(s=>s.trim()).join(", #app ")); if(el) el.focus(); }

function announceLastRound(){
  const sr = state.series, r = sr.rounds[sr.rounds.length-1];
  const A = trioByIdx(sr.a), B = trioByIdx(sr.b);
  const w = r.x1 ? r.x1[r.w] : (r.w==="a"?A:B).name;
  announce(`Round ${sr.rounds.length}: ${w} vence. ${r.line} Placar ${sr.wa} a ${sr.wb}.${sr.done?" Fim da série.":""}`);
}
function announceSeriesEnd(){
  const sr = state.series;
  announce(`${trioByIdx(sr.winner).name} vence a série por ${Math.max(sr.wa,sr.wb)} a ${Math.min(sr.wa,sr.wb)}.`);
}
