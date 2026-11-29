/* ==========================================================
   screens.js — Telas do jogo (HTML gerado)
   Cada tela tem um único <h1>, para leitores de tela.
   ========================================================== */

const esc = s => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function achChips(m){
  const c = [];
  if(m.x.uf) c.push(`<span class="chip">${m.x.uf}</span>`);
  (SELOS[m.name]||[]).forEach(t=>c.push(`<span class="chip gold">${esc(t)}</span>`));
  if(m.fms==="camp") c.push(`<span class="chip gold">Campeão FMS</span>`);
  if(m.nTitles.length) c.push(`<span class="chip gold">Campeão Nacional ${m.nTitles.join(", ")}</span>`);
  if(m.lTitles.length) c.push(`<span class="chip gold">Campeão Liga dos MC's ${m.lTitles.join(", ")}</span>`);
  if(m.titles.length) c.push(`<span class="chip gold">${m.titles.length}× campeão de trio</span>`);
  if(m.mvps.length) c.push(`<span class="chip gold">${m.mvps.length}× MVP</span>`);
  if(estN(m.x.est)) c.push(`<span class="chip gold">Campeão estadual${m.x.uf?" "+m.x.uf:""} ${estTxt(m.x.est)}</span>`);
  if(m.x.rb) c.push(`<span class="chip gold">Campeão Red Bull FrancaMente ${m.x.rbAno}</span>`);
  return c.join("");
}
function especialChips(m){
  if(hiddenStats()) return "";
  return especiais(m.name).map(e=>`<span class="chip especial" title="${esc(e.d)}">★ ${esc(e.nome)}</span>`).join("");
}
function barsHTML(m){
  return `<div class="bars">${ATTRS.map(a=>`<div class="bar"><span>${a.l}<b>${m.at[a.k]}</b></span><i aria-hidden="true"><u style="width:${(m.at[a.k]-50)*2}%"></u></i></div>`).join("")}</div>`;
}
// Texto lido por leitor de tela no botão do candidato.
function mcAria(m){
  if(hiddenStats()) return `${m.name}, atributos escondidos`;
  const esp = especiais(m.name).map(e=>`, habilidade especial ${e.nome}`).join("");
  return `${m.name}, OVR ${m.ov}, ` + ATTRS.map(a=>`${a.full} ${m.at[a.k]}`).join(", ") + esp;
}

/* ---------------- INÍCIO ---------------- */
function introHTML(){
  const sv = loadSave();
  return `
  <section class="panel angle">
    <p class="eyebrow">Fantasy de batalha de rima · Trios</p>
    <h1 class="hero">RIMX<span class="hero-sub">Monte o seu trio e leve a roda</span></h1>
    <p class="lead">Escale 3 MCs entre ${MCS.length} nomes da cena: campeões nacionais (2003 a 2026), das edições de aniversário e estaduais, e MCs de trios da BDA, e dispute o torneio contra outros 15 trios. Toda batalha é MD5: dois rounds livres de trio contra trio e três X1. Química conta: quem já foi trio junto rende mais.</p>
    <div class="modes">
      ${sv?`<button type="button" class="mode resume" data-act="resume"><span class="k" aria-hidden="true">▶</span><span class="mode-txt"><span class="mode-t">Continuar</span><span class="mode-d">${esc(sv.trioName||"Torneio em andamento")} · ${modeTag(sv)}</span></span><span class="arr" aria-hidden="true">›</span></button>`:""}
      <button type="button" class="mode" data-mode="classico"><span class="k" aria-hidden="true">01</span><span class="mode-txt"><span class="mode-t">BDA de Aniversário</span><span class="mode-d">Escale seu trio e jogue o torneio${selvaPref?" · Selva":""}</span></span><span class="arr" aria-hidden="true">›</span></button>
    </div>
    <div class="selva-row">
      <button type="button" class="selva-toggle ${selvaPref?"on":""}" data-act="selva" aria-pressed="${selvaPref}">
        <span class="sw" aria-hidden="true"><i></i></span>
        <span class="mode-txt"><span class="mode-t">Modo Selva ${selvaPref?"ligado":"desligado"}</span><span class="mode-d">Vale para qualquer modo: OVR, habilidades e química escondidos até o fim</span></span>
      </button>
    </div>
    <nav class="links" aria-label="Mais do RIMX">
      <button type="button" class="inline-link" data-act="regras">Regras</button>
      <button type="button" class="inline-link" data-act="historico">Histórico</button>
      <button type="button" class="inline-link" data-act="elenco">Elenco</button>
    </nav>
  </section>
  <p class="disc">Jogo fan-made, gratuito e sem fins lucrativos, sem ligação oficial com batalhas, ligas ou MCs citados. Os nomes de MCs reais aparecem como homenagem. Atributos e resultados são estimativas fictícias, não avaliações oficiais. O jogo não cria rimas: a narração só descreve o round.</p>`;
}

/* ---------------- NOME DO TRIO ---------------- */
function nomeHTML(){
  return `
  <section class="panel">
    <h1 class="h1">Nome do trio</h1>
    <form id="nome-form" novalidate>
      <label for="trio-name" class="field-label">Como seu trio vai ser chamado na chave?</label>
      <input type="text" id="trio-name" name="trio" maxlength="28" placeholder="Seu Trio" autocomplete="off" data-autofocus aria-describedby="trio-hint" value="${esc(state.trioName)}">
      <p class="field-hint" id="trio-hint">Opcional. O nome fica só no seu aparelho e serve só para aparecer na chave. Nada é enviado. <button type="button" class="inline-link" data-legal="privacy">Política de Privacidade</button></p>
      <div class="btn-row"><button type="submit" class="btn">Começar a escalação</button><button type="button" class="btn secondary" data-act="home">Voltar</button></div>
    </form>
  </section>`;
}

/* ---------------- ESCALAÇÃO ---------------- */
function draftHTML(){
  const slots = [0,1,2].map(i=>{
    const n = state.roster[i];
    return n ? `<li class="slot on"><span class="n">${esc(n)}</span><span class="s">${hiddenStats()?"??":MC[n].ov}</span></li>`
             : `<li class="slot"><span class="s">MC ${i+1}: vaga aberta</span></li>`;
  }).join("");
  let body;
  if(state.roster.length>=3){
    const c = chem(state.roster);
    body = `<section class="panel center">
      <h2>Trio fechado</h2>
      <p class="lead">${hiddenStats()?"Os números ficam escondidos até o fim.":`Força do trio: <b class="gold-txt">${trioOv(state.roster)}</b>${c>0?` · química +${c.toFixed(1)}`:""}`}</p>
      <div class="btn-row c"><button type="button" class="btn" data-act="torneio">Ir pro torneio</button></div>
    </section>`;
  } else {
    body = `<section class="panel">
      <div class="row-between"><h2>Escolha o MC ${state.roster.length+1}</h2><button type="button" class="btn secondary sm" data-act="skip" ${state.skips?"":"disabled"}>Sortear outros (${state.skips})</button></div>
      <div class="cands">${state.cands.map(n=>{
        const m = MC[n];
        const mates = state.roster.filter(r=>pairVal(r,n)>0);
        const showChem = mates.length && !hiddenStats();
        const chemChip = showChem ? `<span class="chip green">Já fez trio com ${mates.map(esc).join(" e ")}</span>` : "";
        return `<button type="button" class="cand ${showChem?"chem":""}" data-pick="${esc(n)}" aria-label="Escolher ${esc(mcAria(m))}${showChem?", já fez trio com "+esc(mates.join(" e ")):""}">
          <span class="nm">${esc(n)}</span>
          ${hiddenStats()?`<span class="ov">??<small>OVR</small></span><span class="hidden-note">Atributos escondidos no modo Selva</span>`:`<span class="ov">${m.ov}<small>OVR</small></span>${barsHTML(m)}`}
          <span class="chips">${especialChips(m)}${hiddenStats()?"":`<span class="chip">Forte em ${m.top.full}</span>`}${achChips(m)}${chemChip}</span>
        </button>`;}).join("")}</div>
    </section>`;
  }
  return `
  <section class="panel">
    <div class="row-between"><h1 class="h1">${esc(state.trioName)}</h1><span class="eyebrow">${state.roster.length}/3</span></div>
    <ul class="slots" aria-label="Vagas do trio">${slots}</ul>
  </section>
  ${body}`;
}

/* ---------------- CHAVE ---------------- */
function matchRow(s){
  const A = trioByIdx(s.a), B = trioByIdx(s.b);
  const cls = t => !s.done ? "" : (s.winner===t ? "w" : "l");
  const team = (t,i)=>`<div class="t ${cls(i)}"><div class="tn">${esc(t.name)}${t.you?' <span class="you-tag">você</span>':""}${hiddenStats()?"":` <span class="eyebrow">${trioOv(t.mcs)}</span>`}</div><div class="tm">${t.mcs.map(esc).join(" · ")}</div></div>`;
  const label = s.done ? `${A.name} ${s.wa} a ${s.wb} ${B.name}` : `${A.name} contra ${B.name}`;
  return `<li class="mt ${A.you||B.you?"you":""}" aria-label="${esc(label)}">${team(A,s.a)}<div class="sc" aria-hidden="true">${s.done?`${s.wa}–${s.wb}`:"vs"}</div>${team(B,s.b)}</li>`;
}
function stageList(s,i){ return `<div class="stage"><h3 class="eyebrow">${STAGE_NAMES[i]}</h3><ul class="mt-list">${s.map(matchRow).join("")}</ul></div>`; }
function chaveHTML(){
  const st = state.stages[state.stageIdx];
  const prev = state.stages.slice(0,state.stageIdx).map(stageList).join("");
  return `
  <section class="panel">
    <p class="eyebrow">${STAGE_NAMES[state.stageIdx]} · melhor de ${BEST[state.stageIdx]}</p>
    <h1 class="h1">Chave</h1>
    <ul class="mt-list">${st.map(matchRow).join("")}</ul>
    <div class="btn-row"><button type="button" class="btn" data-act="jogar">Jogar ${STAGE_NAMES[state.stageIdx].toLowerCase()}</button></div>
  </section>
  ${prev?`<section class="panel"><h2>Fases anteriores</h2>${prev}</section>`:""}`;
}

/* ---------------- BATALHA ---------------- */
function batalhaHTML(){
  const sr = state.series, A = trioByIdx(sr.a), B = trioByIdx(sr.b);
  const stageLabel = STAGE_NAMES[state.stageIdx];
  const next = roundPlan(sr.best)[sr.rounds.length];
  const rounds = sr.rounds.map((r,i)=>{
    const wt = r.w==="a" ? A : B;
    const pa = r.w==="a" ? r.pct : 100-r.pct;
    const winnerName = r.x1 ? r.x1[r.w] : wt.name;
    return `<li class="rd ${r.w}${i===sr.rounds.length-1?" new":""}">
      <div class="h"><span class="rd-t">Round ${i+1} · ${r.x1?`X1 · ${esc(r.x1.a)} vs ${esc(r.x1.b)}`:"Livre"}</span><span class="rd-w side-${r.w}">${esc(winnerName)}</span></div>
      <div class="vote" role="img" aria-label="Votação da plateia: ${pa}% para ${esc(A.name)}, ${100-pa}% para ${esc(B.name)}"><u style="width:${pa}%"></u></div>
      <div class="vl" aria-hidden="true"><span>${pa}%</span><span>votação da plateia</span><span>${100-pa}%</span></div>
      <p>${esc(r.line)}</p>
    </li>`;}).reverse().join("");
  let actions;
  if(sr.done){
    actions = `<section class="panel center"><h2>${esc(trioByIdx(sr.winner).name)} vence ${Math.max(sr.wa,sr.wb)}–${Math.min(sr.wa,sr.wb)}</h2><div class="btn-row c"><button type="button" class="btn" data-act="pos">Continuar</button></div></section>`;
  } else if(next==="X1" && youKey(sr)){
    const yk = youKey(sr);
    actions = `<section class="panel"><p class="eyebrow">Próximo: round ${sr.rounds.length+1} · X1</p><h2>Quem do seu trio vai pro X1?</h2><p class="lead">O adversário escolhe sem você ver.</p>
      <div class="cands">${x1Left(sr,yk).map(n=>{ const m=MC[n]; return `<button type="button" class="cand" data-x1="${esc(n)}" aria-label="Mandar ${esc(mcAria(m))} pro X1"><span class="nm">${esc(n)}</span>${hiddenStats()?`<span class="ov">??<small>OVR</small></span>`:`<span class="ov">${m.ov}<small>OVR</small></span>${barsHTML(m)}${especialChips(m)?`<span class="chips">${especialChips(m)}</span>`:""}`}</button>`; }).join("")}</div>
      <p class="eyebrow">Ainda no outro trio: ${x1Left(sr,yk==="a"?"b":"a").map(esc).join(" · ")}</p>
      <div class="btn-row"><button type="button" class="btn secondary" data-act="simall">Simular o resto</button></div></section>`;
  } else {
    actions = `<section class="panel"><p class="eyebrow">Próximo: round ${sr.rounds.length+1} · ${next}</p><p class="lead">${ROUND_TYPES[next].d}</p><div class="btn-row"><button type="button" class="btn" data-act="round">Rodar round</button><button type="button" class="btn secondary" data-act="simall">Simular o resto</button></div></section>`;
  }
  return `
  <h1 class="sr-only">Batalha: ${esc(A.name)} contra ${esc(B.name)}</h1>
  <div class="board" aria-label="Placar: ${esc(A.name)} ${sr.wa}, ${esc(B.name)} ${sr.wb}" role="group">
    <div class="side"><div class="tn side-a">${esc(A.name)}</div><div class="tm">${A.mcs.map(esc).join(" · ")}</div></div>
    <div class="score" aria-hidden="true">${sr.wa}<span>–</span>${sr.wb}</div>
    <div class="side"><div class="tn side-b">${esc(B.name)}</div><div class="tm">${B.mcs.map(esc).join(" · ")}</div></div>
    <div class="meta">${stageLabel} · melhor de ${sr.best}</div>
  </div>
  ${actions}
  ${rounds?`<section aria-label="Rounds"><ol class="rounds" reversed>${rounds}</ol></section>`:""}`;
}

/* ---------------- FIM ---------------- */
function statsTable(names, mvp, caption){
  return `<div class="tbl-wrap" tabindex="0" role="region" aria-label="${esc(caption)}"><table><caption class="sr-only">${esc(caption)}</caption><thead><tr><th scope="col">MC</th><th scope="col" class="n">Nota</th><th scope="col" class="n">Destaques</th><th scope="col" class="n">Rounds</th><th scope="col" class="n">OVR</th></tr></thead><tbody>
  ${names.map(n=>{ const s=state.stats[n]||{r:0,sum:0,dest:0,rw:0}; return `<tr class="${n===mvp?"mvp":""}"><th scope="row">${esc(n)}${n===mvp?" · MVP":""}</th><td class="n">${s.r?(s.sum/s.r).toFixed(1):"–"}</td><td class="n">${s.dest}</td><td class="n">${s.rw}/${s.r}</td><td class="n">${MC[n].ov}</td></tr>`; }).join("")}
  </tbody></table></div>`;
}
function endButtons(){
  return `<div class="btn-row c"><button type="button" class="btn" data-act="again">Jogar de novo</button><button type="button" class="btn secondary" data-act="copy">Copiar resultado</button><button type="button" class="btn secondary" data-act="home">Início</button></div>`;
}
function fimHTML(){
  const r = state.result;
  const won = r.place==="Campeão";
  return `
  <section class="panel center">
    <p class="eyebrow">${esc(state.trioName)}</p>
    <h1 class="big ${won?"win":""}">${won?"Campeões":r.place==="Vice"?"Vice-campeões":"Eliminados"}</h1>
    <p class="lead">${won?`Título em cima de ${esc(r.vice)} por ${r.placar}.`:r.place==="Vice"?`Perderam a final para ${esc(r.champ)} por ${r.placar}.`:`Caíram na ${r.place.toLowerCase()}. Campeão: ${esc(r.champ)} (${r.champMcs.map(esc).join(", ")}).`}</p>
  </section>
  <div class="mvpbox"><p class="eyebrow">MVP do torneio</p><p class="nm">${esc(r.mvp)}</p><p class="lead">${esc(r.champ)}</p></div>
  <section class="panel"><h2>Seu trio</h2>${statsTable(state.roster, r.mvp, "Desempenho do seu trio")}
    ${isSelva(state)?`<div class="cands">${state.roster.map(n=>`<div class="cand static"><span class="nm">${esc(n)}</span><span class="ov">${MC[n].ov}<small>OVR</small></span>${barsHTML(MC[n])}</div>`).join("")}</div>`:""}</section>
  <section class="panel"><h2>Chave completa</h2>${state.stages.map(stageList).join("")}</section>
  ${endButtons()}`;
}

/* ---------------- REGRAS ---------------- */
function regrasHTML(){
  return `
  <section class="panel rules">
    <h1 class="h1">Regras</h1>
    <h2>Escalação</h2>
    <p>Seu trio tem 3 vagas. A cada escolha aparecem 4 MCs sorteados e você fica com 1. Dá pra pedir outro sorteio 2 vezes na escalação toda.</p>
    <h2>As 8 habilidades</h2>
    <ul>${ATTRS.map(a=>`<li><b>${a.full}:</b> ${a.d}</li>`).join("")}</ul>
    <p>O OVR vem dos títulos: todo MC começa com 80 e soma 4 por título nacional (Liga dos MC's ou Duelo de MCs Nacional), 4 pelo título da FMS, 3 por título de trio nas edições de aniversário, 2 pelo Red Bull FrancaMente, 1,5 por MVP e 1 por título estadual (até 3). O máximo é 99. Alguns MCs têm o OVR ajustado na mão. As 8 habilidades variam em volta do OVR, e a média delas é o próprio OVR. Vices não contam. Nada disso é avaliação oficial.</p>
    <h2>Formato da batalha (MD5)</h2>
    <ul>
      <li><b>Rounds 1 e 2 · Livre:</b> trio contra trio. Os três rimam, pesa mais construção, flow, presença de palco, entrega e punchline, e a química do trio conta.</li>
      <li><b>Rounds 3, 4 e 5 · X1:</b> um MC de cada trio, frente a frente. Você escolhe quem manda em cada X1, e cada MC só faz um X1 por série. Pesa mais gastação, entrega, construção e punchline. A química não entra.</li>
    </ul>
    <p>Quem fechar 3 rounds primeiro vence, então o round 5 só acontece se estiver 2–2. Quem ganha um round entra no seguinte com um pouco de embalo.</p>
    <h2>Química</h2>
    <p>MCs que já foram trio campeão juntos rendem mais juntos. Quanto mais títulos juntos, maior o bônus.</p>
    <h2>Torneio</h2>
    <p>BDA de Aniversário: 16 trios e 4 fases, todas em melhor de 5: Primeira Fase, Segunda Fase, Semifinal e Grande Final. O MVP é o MC do trio campeão com a melhor nota média e mais destaques.</p>
    <h2>Habilidade especial</h2>
    <ul>${Object.entries(ESPECIAL_DE).map(([n,ks])=>ks.map(k=>`<li><b>${ESPECIAIS[k].nome}</b> (só ${esc(n)}): ${ESPECIAIS[k].d} Não muda o OVR.</li>`).join("")).join("")}</ul>
    <h2>Selva</h2>
    <p>A Selva é um liga/desliga na tela inicial e vale para qualquer modo. Com ela ligada, OVR, habilidades, habilidade especial e química ficam escondidos até o fim do torneio.</p>
    <h2>Teclado</h2>
    <p>Use Tab para andar entre os botões, Enter para escolher e Esc para voltar ao início nas telas de consulta.</p>
    <div class="btn-row"><button type="button" class="btn secondary" data-act="home">Voltar</button></div>
  </section>`;
}

/* ---------------- ELENCO ---------------- */
function elencoHTML(){
  return `
  <section class="panel">
    <h1 class="h1">Elenco</h1>
    <p class="lead">${MCS.length} MCs: campeões nacionais da Liga dos MC's (2003 a 2013) e do Duelo de MCs Nacional (2012 a 2026), campeões e MVPs das edições de aniversário em trio (2017 a 2026) campeões estaduais do RJ (2015 a 2026) e de SP (2018 a 2026), e MCs de trios da BDA. Os títulos vêm de fontes públicas; os atributos são fictícios.</p>
    <div class="tbl-wrap" tabindex="0" role="region" aria-label="Tabela do elenco, role para o lado para ver tudo"><table><caption class="sr-only">Elenco completo com atributos e títulos</caption><thead><tr><th scope="col">MC</th><th scope="col" class="n">OVR</th>${ATTRS.map(a=>`<th scope="col" class="n"><abbr title="${a.full}">${a.l}</abbr></th>`).join("")}<th scope="col" class="n">Nac.</th><th scope="col" class="n">Trio</th><th scope="col" class="n">MVP</th><th scope="col">FMS</th><th scope="col" class="n">Estad.</th><th scope="col">UF</th></tr></thead><tbody>
    ${MCS.map(m=>`<tr><th scope="row">${esc(m.name)}${especiais(m.name).length?` <span class="gold-txt" title="${esc(especiais(m.name).map(e=>e.nome).join(", "))}">★</span><span class="sr-only"> (${esc(especiais(m.name).map(e=>e.nome).join(", "))})</span>`:""}</th><td class="n gold-txt">${m.ov}</td>${ATTRS.map(a=>`<td class="n">${m.at[a.k]}</td>`).join("")}<td class="n">${m.nTitles.length+m.lTitles.length}</td><td class="n">${m.titles.length}</td><td class="n">${m.mvps.length}</td><td>${m.fms==="camp"?"Campeão":""}</td><td class="n">${estN(m.x.est)||""}</td><td>${m.x.uf||""}</td></tr>`).join("")}
    </tbody></table></div>
    <p class="field-hint">Viu algum título errado ou faltando? Mande a correção pelo e-mail do rodapé.</p>
    <div class="btn-row"><button type="button" class="btn secondary" data-act="home">Voltar</button></div>
  </section>`;
}

/* ---------------- HISTÓRICO ---------------- */
function historicoHTML(){
  const h = loadHist();
  return `
  <section class="panel">
    <h1 class="h1">Histórico</h1>
    ${h.length?`<div class="tbl-wrap" tabindex="0" role="region" aria-label="Suas campanhas"><table><caption class="sr-only">Suas últimas campanhas</caption><thead><tr><th scope="col">Data</th><th scope="col">Modo</th><th scope="col">Trio</th><th scope="col">Resultado</th><th scope="col">MVP</th></tr></thead><tbody>
    ${h.map(x=>`<tr><td>${new Date(x.d).toLocaleDateString("pt-BR")}</td><td>${modeTag(x)}${x.ano?` ${x.ano}`:""}</td><td>${(x.mcs||[]).map(esc).join(", ")}</td><td class="${x.place==="Campeão"?"gold-txt":""}">${esc(x.place)}</td><td>${esc(x.mvp)}</td></tr>`).join("")}
    </tbody></table></div>
    <div class="btn-row"><button type="button" class="btn secondary" data-act="clearhist">Apagar histórico</button></div>`
    :`<p class="lead">Nenhuma campanha ainda. Termine um torneio e ele aparece aqui.</p>`}
    <div class="btn-row"><button type="button" class="btn secondary" data-act="home">Voltar</button></div>
  </section>`;
}
