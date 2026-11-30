/* ==========================================================
   fms-screens.js — Telas da FMS: classificação, batalha e fim
   ========================================================== */

function fmsTabelaHTML(){
  const tab = fmsTabelaDados();
  const n = state.trios.length;
  return `<div class="tbl-wrap" tabindex="0" role="region" aria-label="Classificação da FMS"><table class="fms-tab"><caption class="sr-only">Classificação da FMS</caption>
    <thead><tr><th scope="col">#</th><th scope="col">MC</th><th scope="col" class="n"><abbr title="Pontos">Pts</abbr></th><th scope="col" class="n"><abbr title="Batalhas">J</abbr></th><th scope="col" class="n"><abbr title="Vitórias (na réplica entre parênteses)">V</abbr></th><th scope="col" class="n"><abbr title="Derrotas (na réplica entre parênteses)">D</abbr></th><th scope="col" class="n"><abbr title="Saldo de pontos dos jurados">Saldo</abbr></th></tr></thead>
    <tbody>${tab.map((r,pos)=>{ const t = state.trios[r.i]; const s = r.pj-r.pc;
      return `<tr class="${t.you?"you-row":""}${pos===0&&r.j>0?" lider":""}"><td>${pos+1}</td><th scope="row">${esc(t.name)}${t.you?" (você)":""}</th><td class="n"><b>${r.p}</b></td><td class="n">${r.j}</td><td class="n">${r.vd+r.vr}${r.vr?`<small>(${r.vr})</small>`:""}</td><td class="n">${r.dd+r.dr}${r.dr?`<small>(${r.dr})</small>`:""}</td><td class="n">${s>0?"+":""}${s}</td></tr>`; }).join("")}
    </tbody></table></div>
    <p class="field-hint">3 pontos: vitória direta · 2: vitória na réplica · 1: derrota na réplica · 0: derrota direta. Entre parênteses: quantas foram na réplica. Desempate: vitórias diretas, saldo e pontos dos jurados.</p>`;
}
function fmsJogoRow(bt){
  const A = state.trios[bt.a], B = state.trios[bt.b];
  const cls = i => !bt.done ? "" : (bt.winner===i ? "w" : "l");
  const res = bt.done ? `${bt.ta}–${bt.tb}${bt.tipo==="replica"?" (R)":""}` : "vs";
  const label = bt.done ? `${A.name} ${bt.ta} a ${bt.tb} ${B.name}${bt.tipo==="replica"?", decidido na réplica":""}` : `${A.name} contra ${B.name}`;
  return `<li class="mt ${A.you||B.you?"you":""}" aria-label="${esc(label)}">
    <div class="t ${cls(bt.a)}"><div class="tn">${esc(A.name)}${A.you?' <span class="you-tag">você</span>':""}</div></div>
    <div class="sc" aria-hidden="true">${res}</div>
    <div class="t ${cls(bt.b)}"><div class="tn">${esc(B.name)}${B.you?' <span class="you-tag">você</span>':""}</div></div></li>`;
}
function fmsTabelaScreenHTML(){
  const f = state.fms, jr = fmsJornada();
  const ant = f.j>0 ? f.jornadas[f.j-1] : null;
  return `
  <section class="panel">
    <p class="eyebrow">FMS · Jornada ${f.j+1} de ${f.jornadas.length}</p>
    <h1 class="h1">Classificação</h1>
    ${fmsTabelaHTML()}
  </section>
  <section class="panel">
    <h2>Jornada ${f.j+1}</h2>
    <p class="lead">Rounds: ${jr.plano.map(t=>FMS_ROUNDS[t].nome).join(" · ")}. Se empatar, réplica.</p>
    <ul class="mt-list">${jr.jogos.map(fmsJogoRow).join("")}</ul>
    <div class="btn-row"><button type="button" class="btn" data-act="fmsJogar">Jogar jornada ${f.j+1}</button></div>
  </section>
  ${ant?`<section class="panel"><h2>Jornada ${f.j} · resultados</h2><ul class="mt-list">${ant.jogos.map(fmsJogoRow).join("")}</ul></section>`:""}`;
}
function fmsBatalhaHTML(){
  const jr = fmsJornada(), bt = fmsMinha(), A = state.trios[bt.a], B = state.trios[bt.b];
  const rodou = bt.rounds.slice();
  if(bt.replica) rodou.push(bt.replica);
  const cards = rodou.map((r,i)=>`<li class="rd ${r.w}${i===rodou.length-1?" new":""}">
      <div class="h"><span class="rd-t">${esc(FMS_ROUNDS[r.tipo].nome)}</span><span class="rd-w side-${r.w}">${esc(r.w==="a"?A.name:B.name)}</span></div>
      <div class="fms-pts" aria-label="Jurados: ${esc(A.name)} ${r.pa}, ${esc(B.name)} ${r.pb}"><span class="side-a">${r.pa}</span><span class="fms-x">jurados</span><span class="side-b">${r.pb}</span></div>
      <p>${esc(r.line)}</p></li>`).reverse().join("");
  let acao;
  if(bt.done){
    const venc = state.trios[bt.winner];
    const pts = fmsPontos(bt, youIdx());
    acao = `<section class="panel center"><h2>${esc(venc.name)} vence ${bt.tipo==="replica"?"na réplica":"direto"}</h2>
      <p class="lead">Você soma ${pts} ${pts===1?"ponto":"pontos"} nesta jornada.</p>
      <div class="btn-row c"><button type="button" class="btn" data-act="fmsFechar">Ver a classificação</button></div></section>`;
  } else {
    const prox = fmsPrecisaReplica(bt, jr.plano) ? "Réplica" : jr.plano[bt.rounds.length];
    acao = `<section class="panel"><p class="eyebrow">Próximo: ${esc(FMS_ROUNDS[prox].nome)}</p>
      <p class="lead">${esc(FMS_ROUNDS[prox].d)}${prox==="Réplica"?` O total ficou ${bt.ta} a ${bt.tb}: diferença de até ${FMS_EMPATE} pontos vai pra réplica.`:""}</p>
      <div class="btn-row"><button type="button" class="btn" data-act="fmsRound">Rodar round</button><button type="button" class="btn secondary" data-act="fmsSimall">Simular o resto</button></div></section>`;
  }
  return `
  <h1 class="sr-only">FMS, jornada ${state.fms.j+1}: ${esc(A.name)} contra ${esc(B.name)}</h1>
  <div class="board" role="group" aria-label="Pontos dos jurados: ${esc(A.name)} ${bt.ta}, ${esc(B.name)} ${bt.tb}">
    <div class="side"><div class="tn side-a">${esc(A.name)}</div></div>
    <div class="score" aria-hidden="true">${bt.ta}<span>–</span>${bt.tb}</div>
    <div class="side"><div class="tn side-b">${esc(B.name)}</div></div>
    <div class="meta">FMS · Jornada ${state.fms.j+1} · pontos dos jurados</div>
  </div>
  ${acao}
  ${cards?`<section aria-label="Rounds"><ol class="rounds" reversed>${cards}</ol></section>`:""}`;
}
function fimLigaHTML(){
  const r = state.result, won = r.place==="Campeão";
  return `
  <section class="panel center">
    <p class="eyebrow">FMS · ${esc(state.roster[0])}</p>
    <h1 class="big ${won?"win":""}">${won?"Campeão da FMS":esc(r.place)}</h1>
    <p class="lead">${won?"Primeiro lugar depois de 9 jornadas.":`Campeão: ${esc(r.champ)}.`}</p>
  </section>
  <section class="panel"><h2>Classificação final</h2>${fmsTabelaHTML()}</section>
  <section class="panel"><h2>Seu MC</h2>${statsTable(state.roster, null, "Seu desempenho na FMS")}
    ${isSelva(state)?`<div class="cands">${state.roster.map(n=>`<div class="cand static"><span class="nm">${esc(n)}</span><span class="ov">${MC[n].ov}<small>OVR</small></span>${barsHTML(MC[n])}</div>`).join("")}</div>`:""}</section>
  ${endButtons()}`;
}
