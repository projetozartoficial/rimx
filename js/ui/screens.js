/* ==========================================================
   screens.js — Telas do jogo (HTML gerado)
   Cada tela tem um único <h1>, para leitores de tela.
   ========================================================== */

const esc = s => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function achChips(m){
  const c = [];
  if(m.nTitles.length) c.push(`<span class="chip nacional">♛ Campeão Nacional ${m.nTitles.join(", ")}</span>`);
  if(m.x.uf) c.push(`<span class="chip">${m.x.uf}</span>`);
  (SELOS[m.name]||[]).forEach(t=>c.push(`<span class="chip gold">${esc(t)}</span>`));
  if(m.fms==="camp") c.push(`<span class="chip gold">Campeão FMS</span>`);
  if(m.iTitles.length) c.push(`<span class="chip gold">Campeão Interestadual ${m.iTitles.join(", ")}</span>`);
  if(m.lTitles.length) c.push(`<span class="chip gold">Campeão Liga dos MC's ${m.lTitles.join(", ")}</span>`);
  if(m.titles.length) c.push(`<span class="chip gold">${m.titles.length>1?m.titles.length+"× ":""}Campeão BDA ${m.titles.join(", ")}</span>`);
  if(m.mvps.length) c.push(`<span class="chip gold">${m.mvps.length>1?m.mvps.length+"× ":""}MVP BDA ${m.mvps.join(", ")}</span>`);
  if(estN(m.x.est)) c.push(`<span class="chip gold">Campeão estadual${(m.x.estUf||m.x.uf)?" "+(m.x.estUf||m.x.uf):""} ${estTxt(m.x.est)}</span>`);
  GRUPOS_ESPECIAIS.filter(g=>g.mcs.includes(m.name)).forEach(g=>c.push(`<span class="chip">${esc(g.nome)}</span>`));
  (MDM_TAGS[m.name]||[]).forEach(t=>c.push(`<span class="chip gold">${esc(t)}</span>`));
  if(m.x.rb) c.push(`<span class="chip gold">Campeão Red Bull FrancaMente ${m.x.rbAno}</span>`);
  return c.join("") + carConqChips(m.name);
}
// Tags conquistadas no modo carreira (você e os outros MCs).
function carConqChips(n){
  const t = (typeof CAR_CONQ!=="undefined" && CAR_CONQ && CAR_CONQ[n]) || null;
  if(!t) return "";
  const ord = k => k==="Campeão Nacional" ? 0 : k.startsWith("Campeão") ? 1 : 2;
  return Object.entries(t).sort((a,b)=>ord(a[0])-ord(b[0])).map(([k,anos])=>{
    const nac = k==="Campeão Nacional";
    return `<span class="chip ${nac?"nacional":"gold"}">${nac?"♛ ":""}${anos.length>1?anos.length+"× ":""}${esc(k)} ${anos.join(", ")}</span>`;
  }).join("");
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
  const sel = selvaPref?" · Selva":"";
  return `
  <section class="panel angle">
    <p class="eyebrow">Fantasy de batalha de rima</p>
    <h1 class="hero">RIMX<span class="hero-sub">Monte o seu time e leve a roda</span></h1>
    <p class="lead">Escale MCs entre ${MCS.length} nomes da cena: campeões nacionais (2003 a 2026), das edições de aniversário e estaduais, e MCs de trios da BDA. Química conta: quem já foi campeão junto rende mais.</p>
    <div class="modes">
      <button type="button" class="mode car-mode" data-act="carreira"><span class="k" aria-hidden="true">★</span><span class="mode-txt"><span class="mode-t">Modo Carreira</span><span class="mode-d">Crie o seu MC e leve ele por 10 temporadas, do bairro à FMS</span></span><span class="arr" aria-hidden="true">›</span></button>
      ${sv?`<button type="button" class="mode resume" data-act="resume"><span class="k" aria-hidden="true">▶</span><span class="mode-txt"><span class="mode-t">Continuar</span><span class="mode-d">${esc(sv.trioName||"Torneio em andamento")} · ${modeTag(sv)}</span></span><span class="arr" aria-hidden="true">›</span></button>`:""}
      ${Object.entries(LIGAS).map(([k,l],i)=>`<button type="button" class="mode" data-mode="${k}"><span class="k" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><span class="mode-txt"><span class="mode-t">${l.nome}</span><span class="mode-d">${l.formatos.map(f=>f[1]).join(", ")}${sel}</span></span><span class="arr" aria-hidden="true">›</span></button>`).join("")}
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

/* ---------------- FORMATOS DA LIGA ---------------- */
function formatoHTML(){
  const sel = selvaPref?" · Selva":"";
  const liga = LIGAS[state.mode] || LIGAS.aldeia;
  return `
  <section class="panel">
    <p class="eyebrow">${esc(liga.nome)}</p>
    <h1 class="h1">Escolha o formato</h1>
    <div class="modes">
      ${liga.formatos.map(([k,t,d],i)=>`<button type="button" class="mode" data-fmt="${k}"><span class="k" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><span class="mode-txt"><span class="mode-t">${t}</span><span class="mode-d">${d}${sel}</span></span><span class="arr" aria-hidden="true">›</span></button>`).join("")}
    </div>
    <div class="btn-row"><button type="button" class="btn secondary" data-act="home">Voltar</button></div>
  </section>`;
}

/* ---------------- NOME DA EQUIPE ---------------- */
function nomeHTML(){
  const f = fmt();
  return `
  <section class="panel">
    <p class="eyebrow">${esc(f.nome)}</p>
    <h1 class="h1">Nome ${f.do}</h1>
    <form id="nome-form" novalidate>
      <label for="trio-name" class="field-label">Como ${f.un==="dupla"?"sua dupla":"seu "+f.un} vai ser chamad${f.un==="dupla"?"a":"o"} na chave?</label>
      <input type="text" id="trio-name" name="trio" maxlength="28" placeholder="${esc(f.seu)}" autocomplete="off" data-autofocus aria-describedby="trio-hint" value="${esc(state.trioName)}">
      <p class="field-hint" id="trio-hint">Opcional. O nome fica só no seu aparelho e serve só para aparecer na chave. Nada é enviado. <button type="button" class="inline-link" data-legal="privacy">Política de Privacidade</button></p>
      <div class="btn-row"><button type="submit" class="btn">${state.fmt==="copa"?"Escolher o capitão":"Começar a escalação"}</button><button type="button" class="btn secondary" data-act="home">Voltar</button></div>
    </form>
  </section>`;
}

/* ---------------- CARD DE MC (reaproveitado) ---------------- */
function mcCard(n, attrs, label, extraChips){
  const m = MC[n];
  return `<button type="button" class="cand${extraChips&&extraChips.chem?" chem":""}" ${attrs} aria-label="${esc(label)}">
    <span class="nm">${esc(n)}</span>
    ${hiddenStats()?`<span class="ov">??<small>OVR</small></span><span class="hidden-note">Atributos escondidos no modo Selva</span>`:`<span class="ov">${m.ov}<small>OVR</small></span>${barsHTML(m)}`}
    <span class="chips">${especialChips(m)}${hiddenStats()?"":`<span class="chip">Forte em ${m.top.full}</span>`}${achChips(m)}${extraChips&&extraChips.html||""}</span>
  </button>`;
}
// Lista compacta (capitão e draft da Copa Norte).
function pickList(names, dataAttr, verbo){
  return `<ul class="picklist">${names.map(n=>{ const m=MC[n]; return `<li><button type="button" class="pick-row" data-${dataAttr}="${esc(n)}" aria-label="${esc(verbo+" "+mcAria(m))}">
    <span class="pr-nm">${esc(n)}${especiais(n).length&&!hiddenStats()?' <span class="gold-txt" aria-hidden="true">★</span>':""}</span>
    <span class="pr-top">${hiddenStats()?"":esc("Forte em "+m.top.full)}</span>
    <span class="pr-ov">${hiddenStats()?"??":m.ov}</span></button></li>`; }).join("")}</ul>`;
}

/* ---------------- ESCALAÇÃO POR SORTEIO ---------------- */
function draftHTML(){
  const f = fmt(), size = f.size;
  const slots = [...Array(size).keys()].map(i=>{
    const n = state.roster[i];
    return n ? `<li class="slot on"><span class="n">${esc(n)}</span><span class="s">${hiddenStats()?"??":MC[n].ov}</span></li>`
             : `<li class="slot"><span class="s">MC ${i+1}: vaga aberta</span></li>`;
  }).join("");
  let body;
  if(state.roster.length>=size){
    const c = chem(state.roster);
    body = `<section class="panel center">
      <h2>${f.fechado}</h2>
      <p class="lead">${hiddenStats()?"Os números ficam escondidos até o fim.":`Força ${f.do}: <b class="gold-txt">${trioOv(state.roster)}</b>${c>0?` · química +${c.toFixed(1)}`:""}${gruposDe(state.roster).map(x=>` · ${esc(x.g.nome)}`).join("")}`}</p>
      <div class="btn-row c"><button type="button" class="btn" data-act="torneio">Ir pro torneio</button></div>
    </section>`;
  } else {
    body = `<section class="panel">
      <div class="row-between"><h2>${size===1?"Escolha o seu MC":`Escolha o MC ${state.roster.length+1}`}</h2><button type="button" class="btn secondary sm" data-act="skip" ${state.skips?"":"disabled"}>Sortear outros (${state.skips})</button></div>
      <div class="cands">${state.cands.map(n=>{
        const mates = state.roster.filter(r=>pairVal(r,n)>0);
        const grupo = GRUPOS_ESPECIAIS.find(g=>g.mcs.includes(n) && state.roster.some(r=>g.mcs.includes(r)));
        const showChem = (mates.length || grupo) && !hiddenStats();
        const txt = [mates.length?"já foi campeão com "+mates.join(" e "):"", grupo?"fecha com "+grupo.nome:""].filter(Boolean).join(", ");
        return mcCard(n, `data-pick="${esc(n)}"`, `Escolher ${mcAria(MC[n])}${showChem?", "+txt:""}`,
          {chem:showChem, html: showChem?`${mates.length?`<span class="chip green">Já foi campeão com ${mates.map(esc).join(" e ")}</span>`:""}${grupo?`<span class="chip green">${esc(grupo.nome)}</span>`:""}`:""});
      }).join("")}</div>
    </section>`;
  }
  return `
  <section class="panel">
    <p class="eyebrow">${esc(f.nome)}</p>
    <div class="row-between"><h1 class="h1">${size===1?"Seu MC":esc(state.trioName)}</h1><span class="eyebrow">${state.roster.length}/${size}</span></div>
    <ul class="slots${size!==3?" s"+size:""}" aria-label="Vagas">${slots}</ul>
  </section>
  ${body}`;
}

/* ---------------- COPA NORTE: CAPITÃO E DRAFT ---------------- */
function capitaoHTML(){
  return `
  <section class="panel">
    <p class="eyebrow">Copa Norte · ${esc(state.trioName)}</p>
    <h1 class="h1">Escolha o capitão</h1>
    <p class="lead">O capitão abre o seu time. Depois os 12 capitães escolhem mais 3 MCs cada, em cobra (quem escolhe por último numa volta escolhe primeiro na próxima).</p>
    ${pickList(MCS.map(m=>m.name), "cap", "Escolher como capitão")}
    <div class="btn-row"><button type="button" class="btn secondary" data-act="home">Voltar</button></div>
  </section>`;
}
function copaDraftHTML(){
  const d = state.draft, me = state.trios[youIdx()], f = fmt();
  const volta = Math.floor(d.pos/f.teams)+1;
  const slots = [...Array(f.size).keys()].map(i=>{
    const n = me.mcs[i];
    return n ? `<li class="slot on"><span class="n">${esc(n)}${i===0?" (C)":""}</span><span class="s">${hiddenStats()?"??":MC[n].ov}</span></li>`
             : `<li class="slot"><span class="s">Vaga ${i+1}</span></li>`;
  }).join("");
  const ultimas = d.log.slice(-11).reverse().map(x=>`<li><b>${esc(x.mc)}</b> → ${esc(x.team)}</li>`).join("");
  return `
  <section class="panel">
    <p class="eyebrow">Copa Norte · draft · volta ${volta} de ${f.size-1}</p>
    <div class="row-between"><h1 class="h1">Sua vez: ${esc(me.name)}</h1><span class="eyebrow">${me.mcs.length}/${f.size}</span></div>
    <ul class="slots s4" aria-label="Seu time">${slots}</ul>
  </section>
  ${ultimas?`<section class="panel"><h2>Últimas escolhas</h2><ul class="draft-log">${ultimas}</ul></section>`:""}
  <section class="panel">
    <h2>MCs disponíveis</h2>
    ${pickList(draftAvailable().map(m=>m.name), "dpick", "Escolher")}
  </section>`;
}
function lineupHTML(){
  const sr = state.series, yk = youKey(sr), me = state.trios[youIdx()], opp = state.trios[yk==="a"?sr.b:sr.a];
  const sel = state.lineupSel || [], k = fmt().joga;
  return `
  <section class="panel">
    <p class="eyebrow">${stageNames()[state.stageIdx]} · contra ${esc(opp.name)}</p>
    <h1 class="h1">Quem batalha?</h1>
    <p class="lead">Escolha ${k} dos ${me.mcs.length} do seu time. Quem ficar de fora descansa nessa série. Adversário: ${opp.mcs.map(esc).join(", ")}.</p>
    <div class="cands">${me.mcs.map(n=>{
      const on = sel.includes(n);
      const m = MC[n];
      return `<button type="button" class="cand lu ${on?"on":""}" data-lu="${esc(n)}" aria-pressed="${on}" aria-label="${esc(mcAria(m))}">
        <span class="nm">${esc(n)}</span>
        ${hiddenStats()?`<span class="ov">??<small>OVR</small></span>`:`<span class="ov">${m.ov}<small>OVR</small></span>${barsHTML(m)}`}
        <span class="chips"><span class="chip ${on?"gold":""}">${on?"Escalado":"Fora"}</span>${especialChips(m)}</span>
      </button>`;}).join("")}</div>
    <p class="eyebrow" aria-live="polite">${sel.length} de ${k} escolhidos${!hiddenStats()&&sel.length===k&&chem(sel)>0?` · química +${chem(sel).toFixed(1)}`:""}</p>
    <div class="btn-row"><button type="button" class="btn" data-act="lineup-ok" ${sel.length===k?"":"disabled"}>Confirmar e batalhar</button></div>
  </section>`;
}

/* ---------------- CHAVE ---------------- */
function matchRow(s){
  const A = trioByIdx(s.a), B = trioByIdx(s.b);
  const cls = t => !s.done ? "" : (s.winner===t ? "w" : "l");
  const team = (t,i,key)=>{
    const lineup = s[key==="a"?"la":"lb"];
    const mcs = t.mcs.map(n=>lineup&&!lineup.includes(n)?`<s>${esc(n)}</s>`:esc(n));
    return `<div class="t ${cls(i)}"><div class="tn">${esc(t.name)}${t.you?' <span class="you-tag">você</span>':""}${hiddenStats()?"":` <span class="eyebrow">${trioOv(lineup||t.mcs)}</span>`}</div><div class="tm">${t.mcs.length>1?mcs.join(" · "):t.tag?esc(t.tag):""}</div></div>`;
  };
  const label = s.done ? `${A.name} ${s.wa} a ${s.wb} ${B.name}` : `${A.name} contra ${B.name}`;
  return `<li class="mt ${A.you||B.you?"you":""}" aria-label="${esc(label)}">${team(A,s.a,"a")}<div class="sc" aria-hidden="true">${s.done?`${s.wa}–${s.wb}`:"vs"}</div>${team(B,s.b,"b")}</li>`;
}
function stageList(s,i){ return `<div class="stage"><h3 class="eyebrow">${stageNames()[i]}</h3><ul class="mt-list">${s.map(matchRow).join("")}</ul></div>`; }
function gruposHTML(){
  if(!state.groups) return "";
  return `<div class="grupos">${state.groups.map((g,gi)=>`
    <div class="grupo"><h3 class="eyebrow">Grupo ${"ABCD"[gi]}</h3>
    <table><caption class="sr-only">Classificação do grupo ${"ABCD"[gi]}</caption><thead><tr><th scope="col">Time</th><th scope="col" class="n">V</th><th scope="col" class="n">D</th><th scope="col" class="n">Saldo</th></tr></thead><tbody>
    ${groupTable(g).map((r,pos)=>{ const t=state.trios[r.i]; return `<tr class="${t.you?"you-row":""}${pos<(fmt().passam||1)&&r.v>0?" lider":""}"><th scope="row">${esc(t.name)}${t.you?" (você)":""}</th><td class="n">${r.v}</td><td class="n">${r.d}</td><td class="n">${r.rf-r.ra>0?"+":""}${r.rf-r.ra}</td></tr>`; }).join("")}
    </tbody></table></div>`).join("")}</div>
    <p class="field-hint">${(fmt().passam||1)===2?"Os 2 melhores de cada grupo vão às quartas (1º A x 2º B, 1º C x 2º D, 1º B x 2º A e 1º D x 2º C).":"O 1º de cada grupo vai pra semifinal (A x C e B x D)."}</p>`;
}
function suicoHTML(){
  return `<div class="tbl-wrap" tabindex="0" role="region" aria-label="Classificação do suíço"><table><caption class="sr-only">Classificação do suíço</caption><thead><tr><th scope="col">#</th><th scope="col">${fmt().Un}</th><th scope="col" class="n">V</th><th scope="col" class="n">D</th><th scope="col" class="n">Saldo</th></tr></thead><tbody>
    ${swissTable().map((r,pos)=>{ const t=state.trios[r.i]; return `<tr class="${t.you?"you-row":""}${pos<4&&(r.v+r.d)>0?" lider":""}"><td>${pos+1}</td><th scope="row">${esc(t.name)}${t.you?" (você)":""}</th><td class="n">${r.v}</td><td class="n">${r.d}</td><td class="n">${r.rf-r.ra>0?"+":""}${r.rf-r.ra}</td></tr>`; }).join("")}
    </tbody></table></div>
    <p class="field-hint">Depois de 3 rodadas, os 4 primeiros vão pra semifinal (1º x 4º e 2º x 3º). Desempate: vitórias, saldo de rounds, rounds vencidos.</p>`;
}
function faseInicialHTML(){ return fmt().fase==="grupos" ? gruposHTML() : fmt().fase==="suico" ? suicoHTML() : ""; }
const faseInicialNome = () => fmt().fase==="grupos" ? "Fase de grupos" : "Fase suíça";
function chaveHTML(){
  const st = state.stages[state.stageIdx], f = fmt();
  const prev = state.stages.slice(0,state.stageIdx).map(stageList).join("");
  const voceJoga = !!yourSeries();
  const nome = stageNames()[state.stageIdx];
  const curto = nome.replace("Grupos · ","").replace("Suíço · ","").toLowerCase();
  const btn = voceJoga ? `Jogar ${curto}` : `Simular ${curto} (${f.un==="dupla"?"sua dupla folga":"seu "+f.un+" folga"})`;
  return `
  <section class="panel">
    <p class="eyebrow">${esc(f.nome)}${state.circ?" · "+etapaNome(state.circ.etapa):""} · ${nome} · melhor de ${f.plan.length}</p>
    <h1 class="h1">${temFaseInicial()&&state.stageIdx<=GRUPOS_FIM?faseInicialNome():state.circ?etapaNome(state.circ.etapa):"Chave"}</h1>
    ${state.circ&&state.circ.etapa==="nacional"?`<p class="lead">32 MCs em Belo Horizonte: os 27 campeões estaduais e os 5 classificados da repescagem.</p>`:""}
    ${state.circ&&state.circ.etapa==="estadual"?`<p class="lead">Estadual de ${esc(UF_NOMES[state.circ.uf])}: só MCs do seu estado. O campeão vai direto para o Nacional; vice e semifinalistas ainda podem ir pela repescagem.</p>`:""}
    ${state.circ&&state.circ.etapa==="repescagem"?`<p class="lead">Vices e semifinalistas estaduais disputam as últimas vagas do Nacional. Vença o seu confronto e você está em BH.</p>`:""}
    ${temFaseInicial()&&state.stageIdx<=GRUPOS_FIM?faseInicialHTML():""}
    <ul class="mt-list">${st.map(matchRow).join("")}</ul>
    ${f.fase==="preliminar"&&state.stageIdx===0?`<h2 class="mt-gap">Já classificados para as quartas</h2><ul class="mt-list">${[...Array(f.teams).keys()].slice(f.preliminar*2).map(i=>{ const t=state.trios[i]; return `<li class="mt direto ${t.you?"you":""}"><div class="t"><div class="tn">${esc(t.name)}${t.you?' <span class="you-tag">você</span>':""}${hiddenStats()?"":` <span class="eyebrow">${trioOv(t.mcs)}</span>`}</div><div class="tm">${t.mcs.map(esc).join(" · ")}</div></div></li>`; }).join("")}</ul>`:""}
    <div class="btn-row"><button type="button" class="btn" data-act="jogar">${btn}</button></div>
  </section>
  ${temFaseInicial()&&state.stageIdx>GRUPOS_FIM?`<section class="panel"><h2>${faseInicialNome()}</h2>${faseInicialHTML()}</section>`:""}
  ${prev?`<section class="panel"><h2>Fases anteriores</h2>${prev}</section>`:""}`;
}

/* ---------------- BATALHA ---------------- */
function roundDesc(type){
  const f = fmt();
  if(type==="Solo") return "Round 1 contra 1. Quem fechar 2 rounds primeiro vence.";
  if(type==="Ataque") return "Ataque e resposta: cada MC tem cerca de 45 segundos pra atacar e responder. Quem fechar 2 rounds vence; se empatar 1 a 1, tem bate-volta.";
  if(type==="Duelo") return "Round 45–90–45: um MC ataca por 45 segundos, o outro tem 90 (45 pra responder e 45 pra atacar) e o primeiro volta por mais 45 pra responder. Quem fechar 2 rounds vence.";
  if(type==="Bate-volta") return "Empatou 1 a 1: desempate no bate-volta, com versos alternados. Pesa mais gastação, punchline e entrega.";
  if(type==="Livre") return f.un==="dupla" ? "Dupla contra dupla: os dois rimam e a química conta." : "Trio contra trio: os três rimam e a química conta.";
  return f.un==="dupla" ? "X1 de desempate: um MC de cada dupla, frente a frente." : "X1: um MC de cada lado, frente a frente. Cada MC só faz um X1 na série.";
}
function batalhaHTML(){
  const sr = state.series, A = trioByIdx(sr.a), B = trioByIdx(sr.b), f = fmt();
  const stageLabel = stageNames()[state.stageIdx];
  const next = sr.plan[sr.rounds.length];
  const la = lineupOf(sr,"a"), lb = lineupOf(sr,"b");
  const rounds = sr.rounds.map((r,i)=>{
    const wt = r.w==="a" ? A : B;
    const pa = r.w==="a" ? r.pct : 100-r.pct;
    const winnerName = r.x1 ? r.x1[r.w] : wt.name;
    const titulo = r.type==="Solo" ? "1 contra 1" : r.type==="Ataque" ? "Ataque e resposta" : r.type==="Duelo" ? "45–90–45" : r.type==="Bate-volta" ? "Bate-volta (desempate)" : r.x1 ? `X1 · ${esc(r.x1.a)} vs ${esc(r.x1.b)}` : "Livre";
    return `<li class="rd ${r.w}${i===sr.rounds.length-1?" new":""}">
      <div class="h"><span class="rd-t">Round ${i+1} · ${titulo}</span><span class="rd-w side-${r.w}">${esc(winnerName)}</span></div>
      <div class="vote" role="img" aria-label="Votação da plateia: ${pa}% para ${esc(A.name)}, ${100-pa}% para ${esc(B.name)}"><u style="width:${pa}%"></u></div>
      <div class="vl" aria-hidden="true"><span>${pa}%</span><span>votação ${esc(f.voto||"da plateia")}</span><span>${100-pa}%</span></div>
      <p>${esc(r.line)}</p>
    </li>`;}).reverse().join("");
  let actions;
  const yk = youKey(sr);
  if(sr.done){
    actions = `<section class="panel center"><h2>${esc(trioByIdx(sr.winner).name)} vence ${Math.max(sr.wa,sr.wb)}–${Math.min(sr.wa,sr.wb)}</h2><div class="btn-row c"><button type="button" class="btn" data-act="pos">Continuar</button></div></section>`;
  } else if(next==="X1" && yk && x1Left(sr,yk).length>1){
    actions = `<section class="panel"><p class="eyebrow">Próximo: round ${sr.rounds.length+1} · X1</p><h2>Quem ${f.do} vai pro X1?</h2><p class="lead">O adversário escolhe sem você ver.</p>
      <div class="cands">${x1Left(sr,yk).map(n=>{ const m=MC[n]; return `<button type="button" class="cand" data-x1="${esc(n)}" aria-label="Mandar ${esc(mcAria(m))} pro X1"><span class="nm">${esc(n)}</span>${hiddenStats()?`<span class="ov">??<small>OVR</small></span>`:`<span class="ov">${m.ov}<small>OVR</small></span>${barsHTML(m)}${especialChips(m)?`<span class="chips">${especialChips(m)}</span>`:""}`}</button>`; }).join("")}</div>
      <p class="eyebrow">Do outro lado ainda podem ir: ${x1Left(sr,yk==="a"?"b":"a").map(esc).join(" · ")}</p>
      <div class="btn-row"><button type="button" class="btn secondary" data-act="simall">Simular o resto</button></div></section>`;
  } else {
    const rotulo = next==="Solo" ? "1 contra 1" : next==="Ataque" ? "ataque e resposta" : next==="Duelo" ? "45–90–45" : next;
    actions = `<section class="panel"><p class="eyebrow">Próximo: round ${sr.rounds.length+1} · ${rotulo}</p><p class="lead">${roundDesc(next)}</p><div class="btn-row"><button type="button" class="btn" data-act="round">Rodar round</button><button type="button" class="btn secondary" data-act="simall">Simular o resto</button></div></section>`;
  }
  return `
  <h1 class="sr-only">Batalha: ${esc(A.name)} contra ${esc(B.name)}</h1>
  <div class="board" aria-label="Placar: ${esc(A.name)} ${sr.wa}, ${esc(B.name)} ${sr.wb}" role="group">
    <div class="side"><div class="tn side-a">${esc(A.name)}</div><div class="tm">${la.length>1?la.map(esc).join(" · "):""}</div></div>
    <div class="score" aria-hidden="true">${sr.wa}<span>–</span>${sr.wb}</div>
    <div class="side"><div class="tn side-b">${esc(B.name)}</div><div class="tm">${lb.length>1?lb.map(esc).join(" · "):""}</div></div>
    <div class="meta">${stageLabel} · melhor de ${sr.plan.length}</div>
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
  if(state.car) return `<div class="btn-row c"><button type="button" class="btn" data-act="carVoltar">Voltar à carreira</button><button type="button" class="btn secondary" data-act="copy">Copiar resultado</button></div>`;
  return `<div class="btn-row c"><button type="button" class="btn" data-act="again">Jogar de novo</button><button type="button" class="btn secondary" data-act="copy">Copiar resultado</button><button type="button" class="btn secondary" data-act="home">Início</button></div>`;
}
function trajetoriaHTML(hist){
  return `<ol class="trajetoria">${hist.map(h=>`<li><span class="tj-e">${esc(h.nome)}</span><span class="tj-p ${h.place==="Campeão"||h.place==="Classificado"?"gold-txt":""}">${esc(h.place)}</span>${h.campeao&&h.place!=="Campeão"?`<span class="tj-c">Campeão: ${esc(h.campeao)}</span>`:""}</li>`).join("")}</ol>`;
}
// Lista dos campeões dos 27 estaduais (o seu estado aparece quando já tiver campeão).
function estaduaisHTML(camps, meuUf){
  const linhas = UFS.filter(uf=>camps[uf]).map(uf=>`<li class="${uf===meuUf?"you-row":""}"><span class="cr-n">${uf} · ${esc(UF_NOMES[uf])}</span><span class="tj-c">${esc(camps[uf])}${MC[camps[uf]]&&!hiddenStats()?` · ${MC[camps[uf]].ov}`:""}</span></li>`).join("");
  return linhas ? `<section class="panel"><h2>Campeões estaduais</h2><ul class="estaduais">${linhas}</ul></section>` : "";
}
function etapaHTML(){
  const c = state.circ, h = c.hist[c.hist.length-1];
  const msg = h.etapa==="regional" ? "Campeão da seletiva regional! A vaga no estadual é sua." :
              h.etapa==="estadual" && h.place==="Campeão" ? "Campeão estadual! Vaga direta para o Nacional em Belo Horizonte." :
              h.etapa==="estadual" ? `${h.place==="Vice"?"Vice":"Semifinalista"} estadual: ainda dá pra chegar ao Nacional pela repescagem.` :
              "Classificado na repescagem! Você vai para o Nacional em Belo Horizonte.";
  return `
  <section class="panel center">
    <p class="eyebrow">Duelo de MCs · ${esc(state.roster[0])}</p>
    <h1 class="big win">${esc(h.place==="Classificado"?"Classificado":h.place)}</h1>
    <p class="lead">${msg}</p>
    <div class="btn-row c"><button type="button" class="btn" data-act="proxEtapa">Ir para ${c.next==="estadual"?"o Estadual":c.next==="repescagem"?"a Repescagem":"o Nacional"}</button></div>
  </section>
  <section class="panel"><h2>Sua campanha</h2>${trajetoriaHTML(c.hist)}</section>
  <section class="panel"><h2>${esc(h.nome)}: chave</h2>${state.stages.map(stageList).join("")}</section>
  ${estaduaisHTML({...Object.fromEntries(Object.entries(c.estaduais||{}).map(([u,e])=>[u,e.campeao])), ...(c.campEstadual||c.hist.some(x=>x.etapa==="estadual"&&x.place==="Campeão")?{[c.uf]:c.campEstadual||state.roster[0]}:{})}, c.uf)}`;
}
function fimCircuitoHTML(){
  const r = state.result, won = r.place==="Campeão Nacional";
  return `
  <section class="panel center">
    <p class="eyebrow">Duelo de MCs · ${esc(state.roster[0])}</p>
    <h1 class="big ${won?"win":""}">${won?"♛ Campeão Nacional":"Fim da campanha"}</h1>
    <p class="lead">${won?"Do bairro até Belo Horizonte: o título mais importante do freestyle brasileiro.":esc(r.place)+"."}</p>
  </section>
  <section class="panel"><h2>Sua campanha</h2>${trajetoriaHTML(r.hist)}</section>
  <section class="panel"><h2>Seu MC</h2>${statsTable(state.roster, null, "Seu desempenho no circuito")}
    ${isSelva(state)?`<div class="cands">${state.roster.map(n=>`<div class="cand static"><span class="nm">${esc(n)}</span><span class="ov">${MC[n].ov}<small>OVR</small></span>${barsHTML(MC[n])}</div>`).join("")}</div>`:""}</section>
  <section class="panel"><h2>${esc(r.hist[r.hist.length-1].nome)}: chave</h2>${state.stages.map(stageList).join("")}</section>
  ${r.campNac&&r.hist[r.hist.length-1].etapa!=="nacional"?`<section class="panel"><h2>Nacional</h2><p class="lead">Campeão Nacional: <b>${esc(r.campNac)}</b>.</p></section>`:""}
  ${estaduaisHTML(r.campEstaduais||{}, state.circ&&state.circ.uf)}
  ${endButtons()}`;
}
function fimHTML(){
  if(state.result && state.result.circuito) return fimCircuitoHTML();
  if(state.result && state.result.liga) return fimLigaHTML();
  const r = state.result, f = fmt(), solo = f.size===1;
  const won = r.place==="Campeão";
  const titulo = won ? (solo?"Campeão":"Campeões") : r.place==="Vice" ? (solo?"Vice-campeão":"Vice-campeões") : (solo?"Eliminado":"Eliminados");
  const caiu = r.place==="Fase de grupos" ? "Ficaram na fase de grupos." : r.place==="Fase suíça" ? `${solo?"Ficou":"Ficaram"} fora dos 4 primeiros no suíço.` : `${solo?"Caiu":"Caíram"} na ${r.place.toLowerCase()}.`;
  return `
  <section class="panel center">
    <p class="eyebrow">${esc(f.nome)} · ${esc(state.trioName)}</p>
    <h1 class="big ${won?"win":""}">${titulo}</h1>
    <p class="lead">${won?`Título em cima de ${esc(r.vice)} por ${r.placar}.`:r.place==="Vice"?`${solo?"Perdeu":"Perderam"} a final para ${esc(r.champ)} por ${r.placar}.`:`${caiu} Campeão: ${esc(r.champ)}${r.champMcs.length>1?` (${r.champMcs.map(esc).join(", ")})`:""}.`}</p>
  </section>
  <div class="mvpbox"><p class="eyebrow">MVP do torneio</p><p class="nm">${esc(r.mvp)}</p><p class="lead">${esc(r.champ)}</p></div>
  <section class="panel"><h2>${solo?"Seu MC":f.un==="dupla"?"Sua dupla":"Seu "+f.un}</h2>${statsTable(state.roster, r.mvp, "Seu desempenho")}
    ${isSelva(state)?`<div class="cands">${state.roster.map(n=>`<div class="cand static"><span class="nm">${esc(n)}</span><span class="ov">${MC[n].ov}<small>OVR</small></span>${barsHTML(MC[n])}</div>`).join("")}</div>`:""}</section>
  ${temFaseInicial()&&state.stages.length?`<section class="panel"><h2>${faseInicialNome()}</h2>${faseInicialHTML()}</section>`:""}
  <section class="panel"><h2>Chave completa</h2>${state.stages.map(stageList).join("")}</section>
  ${state.nacx&&state.nacx.campEstaduais?estaduaisHTML(state.nacx.campEstaduais, state.nacx.uf):""}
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
    <p>O OVR vem dos títulos: todo MC começa com 80 e soma 6 por título do Nacional do Duelo de MCs (a competição mais importante), 4 por título da Liga dos MC's, 4 pelo Interestadual da BDA, 4 pelo título da FMS, 3 por título de trio nas edições de aniversário, 2 pelo Red Bull FrancaMente, 1,5 por MVP e 1 por título estadual (até 3). O máximo é 99. Alguns MCs têm o OVR ajustado na mão. As 8 habilidades variam em volta do OVR, e a média delas é o próprio OVR. Vices não contam. Nada disso é avaliação oficial.</p>
    <h2>Formato da batalha (MD5)</h2>
    <ul>
      <li><b>Rounds 1 e 2 · Livre:</b> trio contra trio. Os três rimam, pesa mais construção, flow, presença de palco, entrega e punchline, e a química do trio conta.</li>
      <li><b>Rounds 3, 4 e 5 · X1:</b> um MC de cada trio, frente a frente. Você escolhe quem manda em cada X1, e cada MC só faz um X1 por série. Pesa mais gastação, entrega, construção e punchline. A química não entra.</li>
    </ul>
    <p>Quem fechar 3 rounds primeiro vence, então o round 5 só acontece se estiver 2–2. Quem ganha um round entra no seguinte com um pouco de embalo.</p>
    <h2>Batalha da Aldeia</h2>
    <ul>
      <li><b>BDA de Aniversário:</b> 16 trios em MD5 (regras acima).</li>
      <li><b>Aldeia Semanal:</b> 16 MCs em mata-mata direto, MD3. Metade das vagas vai para convidados (os MCs mais fortes) e metade é sorteada entre o resto do elenco.</li>
      <li><b>Interestadual:</b> 32 MCs de vários estados num dia só, mata-mata 1x1: 16-avos, oitavas, quartas, semifinal e final. Dois rounds de ataque e resposta (cerca de 45 segundos cada) e, se empatar, bate-volta. Quem decide é a bancada de jurados junto com a plateia.</li>
      <li><b>Aldeia Cup:</b> 8 MCs ou 8 duplas. Primeiro, 3 rodadas no formato suíço: quem tem a mesma campanha se enfrenta, sem repetir confronto. Os 4 melhores vão pra semifinal (1º x 4º e 2º x 3º) e depois a final. Batalhas em MD3; nas duplas, o round 3 é um X1.</li>
    </ul>
    <h2>Batalha da Norte</h2>
    <ul>
      <li><b>Solo:</b> 16 MCs, 1 contra 1. Cada batalha é MD3: quem fechar 2 rounds primeiro vence. Fases: primeira fase, segunda fase, semifinal e final.</li>
      <li><b>Duplas:</b> 16 duplas, MD3. Os rounds 1 e 2 são dupla contra dupla; se empatar, o round 3 é um X1 e você escolhe quem vai.</li>
      <li><b>Copa Norte:</b> 12 times de 4. Você escolhe o capitão e os 12 capitães fazem um draft em cobra até cada time ter 4 MCs. Fase de grupos (4 grupos de 3, todos contra todos); o 1º de cada grupo vai pra semifinal. Antes de cada série você escolhe 3 dos 4 pra batalhar, no formato da BDA: MD5 com 2 rounds livres e 3 X1.</li>
    </ul>
    <h2>Batalha da Leste e Batalha do Ana Rosa</h2>
    <ul>
      <li><b>Solo Tradicional:</b> 16 MCs, 1 contra 1 em MD3, com primeira fase, segunda fase, semifinal e final.</li>
      <li><b>Dupla Tradicional:</b> 16 duplas em MD3; rounds 1 e 2 de dupla contra dupla e, se empatar, um X1.</li>
      <li><b>Jardim das Rimas (Ana Rosa):</b> edição especial em trios (3x3) com 12 trios, 36 MCs. Fase de grupos (4 grupos de 3, todos contra todos); o 1º de cada grupo vai pra semifinal. Batalhas no formato BDA: MD5 com 2 rounds livres e 3 X1.</li>
    </ul>
    <h2>Batalha do Tanque e Batalha do Coliseu</h2>
    <ul>
      <li><b>Solo Tradicional:</b> 16 MCs, 1 contra 1 em MD3, com primeira fase, segunda fase, semifinal e final.</li>
      <li><b>Aniversário Coliseu:</b> 30 MCs em 10 trios, batalhas em MD5 (2 rounds livres e 3 X1). Na fase preliminar, 4 trios se enfrentam; os 2 vencedores se juntam aos 6 que entraram direto nas quartas de final. Depois vêm semifinal e grande final.</li>
    </ul>
    <h2>Duelo de MCs</h2>
    <ul>
      <li><b>O título mais importante:</b> o Nacional do Duelo de MCs vale mais que qualquer outro: +6 no OVR dos MCs do elenco e, na carreira, mais fama que qualquer outro evento.</li>
      <li><b>27 estaduais:</b> cada estado (os 26 e o Distrito Federal) tem o seu estadual, só com MCs daquele estado. Onde o elenco não tem MCs suficientes, entram MCs locais fictícios. Você joga o estadual do estado do seu MC; os outros 26 acontecem ao mesmo tempo.</li>
      <li><b>Circuito:</b> você leva um MC por todas as etapas. Seletiva regional do seu estado (16 MCs, mata-mata): só o campeão vai pro estadual. Estadual (16 MCs do estado): o campeão tem vaga direta no Nacional; vice e semifinalistas vão pra repescagem. Repescagem (10 vices e semifinalistas de vários estados, 5 vagas): vença o seu confronto e vá pro Nacional.</li>
      <li><b>Nacional em Belo Horizonte:</b> 32 MCs, os 27 campeões estaduais mais os 5 da repescagem, em mata-mata da primeira fase à final. No modo Nacional direto, o seu MC entra como campeão do estado dele.</li>
      <li><b>MCs sem estado definido:</b> quem do elenco ainda não tem estado cadastrado é sorteado num estado a cada circuito.</li>
      <li><b>Rounds:</b> 45–90–45. Um MC ataca por 45 segundos; o outro tem 90 (45 pra responder e 45 pra atacar); o primeiro volta por mais 45 pra responder. Quem fechar 2 rounds vence. Se empatar 1 a 1, o desempate é no bate-volta (versos alternados), que pesa mais gastação, punchline e entrega.</li>
    </ul>
    <h2>Mar de Monstros</h2>
    <ul>
      <li><b>Tradicional:</b> 16 MCs, 1 contra 1 em mata-mata direto: oitavas, quartas, semifinal e final. Os rounds são de ataque e defesa; se empatar 1 a 1, o desempate é no bate-volta.</li>
      <li><b>Armagedom:</b> edição especial em duplas, inspirada na Copa do Mundo. São 32 MCs em 16 duplas, divididas em 4 grupos de 4. No grupo, todos contra todos em 3 rodadas, em MD3 (2 rounds de dupla e X1 de desempate). Os 2 melhores de cada grupo vão às quartas (1º A x 2º B, 1º C x 2º D, 1º B x 2º A, 1º D x 2º C), depois semifinal e final.</li>
    </ul>
    <h2>FMS</h2>
    <ul>
      <li><b>Formato:</b> 10 MCs em 2 grupos de 5. Dentro do grupo, todos contra todos (5 jornadas; em cada jornada um MC de cada grupo folga). Os 2 melhores de cada grupo vão pra semifinal (1º A x 2º B e 1º B x 2º A) e os vencedores fazem a final.</li>
      <li><b>Pontos na fase de grupos:</b> 3 pela vitória direta, 2 pela vitória na réplica, 1 pela derrota na réplica e 0 pela derrota direta.</li>
      <li><b>Batalha:</b> 4 rounds com nota dos jurados: Easy e Hard Mode (palavras no telão), Temática, um round que varia por jornada (Kickback, Personagens ou Round Deluxe) e Minutos Livres. Se a diferença no total for de até 4 pontos, tem réplica.</li>
    </ul>
    <h2>Modo Carreira</h2>
    <ul>
      <li><b>Seu MC:</b> você cria nome, estado e estilo (Gastação, Ideológico, Técnico ou Showman). Começa com OVR 65, com as 2 habilidades do estilo mais altas.</li>
      <li><b>Temporada:</b> 10 temporadas, de 2027 a 2036, com 19 eventos cada, nesta ordem: Interestadual, batalha de rua, Aldeia Semanal, Aldeia Cup, Mar de Monstros (Tradicional nos anos ímpares e Armagedom, em duplas, nos anos pares), batalha de rua, BDA de Aniversário, batalha de rua, FMS, batalha de rua, Circuito Duelo de MCs, batalha de rua, Aniversário Coliseu, batalha de rua, Jardim das Rimas, batalha de rua, Copa Norte e mais duas batalhas de rua.</li>
      <li><b>Batalhas de rua:</b> cada uma é sorteada entre Leste, Ana Rosa, Tanque, Coliseu e Norte, no solo ou, na Leste, no Ana Rosa e na Norte, também em edição de duplas. Nas duplas, com pouca fama você entra por convite; com 20 de fama ou mais, escolhe o seu parceiro.</li>
      <li><b>Fama e convites:</b> resultados dão fama. Aldeia Cup pede fama 15, Interestadual 35, Jardim das Rimas 40, Aniversário Coliseu 45, Copa Norte 50, BDA de Aniversário 55 e FMS 75. Sem a fama, o evento passa sem você.</li>
      <li><b>Rivais em ascensão:</b> Derick, Tito, WL BXD, Vitu, Torvi e Valle evoluem durante a carreira, até +2 de OVR por temporada, cada um até um limite diferente entre 91 e 96, sorteado no começo da carreira. Mano Ayron também evolui, até 97, e Btc até 96.</li>
      <li><b>Tags da carreira:</b> quem for campeão de um evento durante a carreira (você ou qualquer outro MC) ganha a tag, como "Campeão BDA de Aniversário 2028". Nos eventos em equipe, o MVP ganha "MVP" do evento. O Nacional sai todo ano, mesmo se você cair antes.</li>
      <li><b>Campeões juntos:</b> MCs que ganham um título em equipe juntos na carreira ganham química (+1,5 por título, até +4 no time), igual aos trios campeões da história.</li>
      <li><b>Dono da Roda:</b> quando o seu MC chega a 95 de OVR, desbloqueia essa habilidade especial: +4 em todos os rounds, em qualquer formato. Ela fica pra sempre.</li>
      <li><b>MCs fictícios:</b> os MCs criados pelo jogo (novatos da carreira e MCs locais dos estaduais) nunca passam de 80 de OVR e sempre perdem para os MCs de verdade do elenco. Só você, com o seu MC, pode vencê-los ou perder para eles.</li>
      <li><b>Bônus:</b> título de batalha de rua, Aldeia Semanal, Seletiva Regional ou Aldeia Cup dá +1 ponto pra distribuir; títulos grandes (Estadual, Interestadual, BDA de Aniversário, Aniversário Coliseu, Jardim das Rimas, Copa Norte e FMS) dão +1 em todas as habilidades; o Nacional dá +2 em todas. Ser MVP do evento dá +2 pontos pra distribuir e +3 de fama. Nas batalhas solo, o campeão também é o MVP.</li>
      <li><b>Eventos em equipe:</b> no BDA de Aniversário, no Aniversário Coliseu, no Jardim das Rimas e na Copa Norte, com pouca fama você recebe 3 convites de equipes (um forte, um médio e um mais fraco) e escolhe uma, ou recusa. Com 20 de fama acima do mínimo do evento, você vira líder e monta a sua equipe; na Copa Norte, vira capitão.</li>
      <li><b>Evolução:</b> depois de cada evento, 1 treino: +3 numa habilidade até 79, +2 de 80 a 89 e +1 a partir de 90. Rounds vencidos e títulos dão experiência; a cada 40 você ganha 1 ponto pra colocar onde quiser. Nas 6 primeiras viradas de ano o MC ainda cresce +1 em tudo.</li>
      <li><b>Rivais:</b> nas semanais, batalhas de rua e seletivas regionais você enfrenta novatos fictícios do seu nível. Nos eventos grandes, os MCs do elenco.</li>
    </ul>
    <h2>Química</h2>
    <p>MCs que já foram trio campeão juntos rendem mais juntos. Quanto mais títulos juntos, maior o bônus.</p>
    <ul><li><b>Tartarugas Ninjas de GR:</b> Jotapê, Barreto, Brennuz e Nle Doprê. Quando 2 ou mais estão no mesmo time, ganham um buff extra nos rounds em equipe: +1 em dupla, +1,5 em trio e +2 com os 4 juntos (somado à química normal). Na Copa Norte, eles têm mais chance de cair no mesmo time.</li></ul>
    <h2>BDA de Aniversário</h2>
    <p> 16 trios e 4 fases, todas em melhor de 5: Primeira Fase, Segunda Fase, Semifinal e Grande Final. O MVP é o MC do trio campeão com a melhor nota média e mais destaques.</p>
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
    ${MCS.map(m=>`<tr><th scope="row">${esc(m.name)}${especiais(m.name).length?` <span class="gold-txt" title="${esc(especiais(m.name).map(e=>e.nome).join(", "))}">★</span><span class="sr-only"> (${esc(especiais(m.name).map(e=>e.nome).join(", "))})</span>`:""}</th><td class="n gold-txt">${m.ov}</td>${ATTRS.map(a=>`<td class="n">${m.at[a.k]}</td>`).join("")}<td class="n">${m.nTitles.length+m.lTitles.length+m.iTitles.length}</td><td class="n">${m.titles.length}</td><td class="n">${m.mvps.length}</td><td>${m.fms==="camp"?"Campeão":""}</td><td class="n">${estN(m.x.est)||""}</td><td>${m.x.uf||""}</td></tr>`).join("")}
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
