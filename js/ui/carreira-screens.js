/* ==========================================================
   carreira-screens.js — Telas do Modo Carreira
   ========================================================== */

function carBarra(v, max, rotulo){
  const pct = Math.round(100*Math.min(v,max)/max);
  return `<div class="car-bar" role="img" aria-label="${esc(rotulo)}: ${v} de ${max}"><u style="width:${pct}%"></u></div>`;
}
const carMvpsBda = car => (((car.conq||{})[car.mc.name]||{})["MVP BDA de Aniversário"]||[]).length;
function carMcCard(car){
  const m = MC[car.mc.name];
  return `<div class="cand static car-mc">
    <span class="nm">${esc(m.name)}</span><span class="ov">${m.ov}<small>OVR</small></span>
    ${barsHTML(m)}
    <span class="chips">${especialChips(m)}${!car.donoDaRoda?`<span class="chip">Dono da Roda aos ${CAR_DONO_DA_RODA} de OVR</span>`:""}<span class="chip">${esc(car.mc.uf)}</span><span class="chip">${esc(CAR_ESTILOS[car.mc.estilo].nome)}</span><span class="chip">Forte em ${m.top.full}</span>${carConqChips(m.name)}</span>
  </div>`;
}

/* ---------- Entrada: continuar ou criar ---------- */
function carEntradaHTML(){
  const sv = loadCar();
  return `
  <section class="panel">
    <p class="eyebrow">Modo Carreira</p>
    <h1 class="h1">Do bairro à lenda</h1>
    <p class="lead">Crie o seu MC e leve ele por ${CAR_TEMPORADAS} temporadas (${CAR_ANO_INICIAL} a ${CAR_ANO_INICIAL+CAR_TEMPORADAS-1}). Batalhe nas semanais e nas batalhas de rua, ganhe fama para receber convites para eventos maiores e treine entre um evento e outro.</p>
    ${sv?`<div class="modes"><button type="button" class="mode resume" data-act="carContinuar"><span class="k" aria-hidden="true">▶</span><span class="mode-txt"><span class="mode-t">Continuar carreira</span><span class="mode-d">${esc(sv.mc.name)} · ${sv.fim?"carreira encerrada":`temporada ${sv.temporada} (${sv.ano})`} · fama ${sv.fama}</span></span><span class="arr" aria-hidden="true">›</span></button></div>`:""}
    <form id="car-form" novalidate class="car-form">
      <h2>${sv?"Ou comece uma nova carreira":"Crie o seu MC"}</h2>
      ${sv?`<p class="field-hint">Começar uma nova carreira apaga a carreira salva.</p>`:""}
      <label for="car-nome" class="field-label">Nome artístico</label>
      <input type="text" id="car-nome" maxlength="24" autocomplete="off" placeholder="Ex.: MC Fulano" data-autofocus aria-describedby="car-nome-hint">
      <p class="field-hint" id="car-nome-hint">Fica só no seu aparelho. Não use o nome de um MC que já está no elenco.</p>
      <label for="car-uf" class="field-label">Estado</label>
      <select id="car-uf">${CAR_UFS.map(u=>`<option value="${u}" ${u==="SP"?"selected":""}>${u}</option>`).join("")}</select>
      <fieldset class="car-estilos"><legend class="field-label">Estilo</legend>
        ${Object.entries(CAR_ESTILOS).map(([k,e],i)=>`<label class="car-estilo"><input type="radio" name="car-estilo" value="${k}" ${i===0?"checked":""}><span><b>${e.nome}</b><span class="mode-d">${e.d} Começa com ${e.forte.map(x=>ATTRS.find(a=>a.k===x).full).join(" e ")} mais altos.</span></span></label>`).join("")}
      </fieldset>
      <p class="car-erro" id="car-erro" role="alert"></p>
      <div class="btn-row"><button type="submit" class="btn">Começar carreira</button><button type="button" class="btn secondary" data-act="home">Voltar</button></div>
    </form>
  </section>`;
}

/* ---------- Painel da temporada ---------- */
function carHubHTML(){
  const car = state.car, ev = carEvento(car);
  const fimTemporada = !ev;
  const cal = car.cal.map((e,i)=>{
    const h = car.historico.find(x=>x.ano===car.ano && (x.idx===undefined ? x.evento===carEvNome(e) : x.idx===i));
    const papel = carEmEquipe(e) && carLiberado(car,e) ? (carLider(car,e) ? " · líder" : " · convite") : "";
    const status = i<car.evtIdx ? (h?h.place:"—") : (i===car.evtIdx ? "Próximo" : carLiberado(car,e) ? "Liberado" : `Fama ${e.fama}`) + (i>=car.evtIdx ? papel : "");
    const cls = i===car.evtIdx ? "agora" : i<car.evtIdx ? "feito" : carLiberado(car,e) ? "" : "travado";
    return `<li class="car-ev ${cls}"><span class="ce-n">${esc(carEvNome(e))}</span><span class="ce-s">${esc(status)}</span></li>`;
  }).join("");
  return `
  <section class="panel">
    <p class="eyebrow">Modo Carreira · Temporada ${car.temporada} de ${CAR_TEMPORADAS} · ${car.ano}</p>
    <h1 class="h1">${esc(car.mc.name)}</h1>
    ${carMcCard(car)}
    <div class="car-stats">
      <div><span class="eyebrow">Fama</span><b>${car.fama}</b>${carBarra(car.fama,100,"Fama")}</div>
      <div><span class="eyebrow">Experiência</span><b>${car.xp}/${CAR_XP_POR_PONTO}</b>${carBarra(car.xp,CAR_XP_POR_PONTO,"Experiência até o próximo ponto")}</div>
      <div><span class="eyebrow">Títulos</span><b>${car.titulos.length}</b></div>
      <div><span class="eyebrow">MVPs</span><b>${Math.max(0,(car.mvps||0)-carMvpsBda(car))}</b></div>
      <div><span class="eyebrow">MVPs da BDA</span><b>${carMvpsBda(car)}</b></div>
    </div>
  </section>
  <section class="panel">
    <h2>Calendário ${car.ano}</h2>
    <ol class="car-cal">${cal}</ol>
    <p class="field-hint">Eventos com "Fama" só mandam convite quando você chega nesse nível. Sem convite, o evento passa sem você. Nos eventos em equipe, com pouca fama você entra por convite de outra equipe; com ${CAR_LIDER_EXTRA} de fama acima do mínimo, você vira líder e monta a sua.</p>
    ${fimTemporada
      ? `<div class="btn-row"><button type="button" class="btn" data-act="carTemporada">${car.temporada>=CAR_TEMPORADAS?"Encerrar a carreira":`Começar a temporada ${car.ano+1}`}</button></div>`
      : `<div class="btn-row"><button type="button" class="btn" data-act="carJogar">Jogar: ${esc(carEvNome(ev))}</button></div>
         <p class="field-hint">${esc(FORMATS[ev.fmt].nome)}</p>`}
  </section>
  <section class="panel"><h2>Rivais em ascensão</h2>
    <p class="lead">Esses MCs também evoluem a cada temporada, cada um até o seu limite.</p>
    <ul class="car-rivais">${Object.entries(car.rivais||{}).sort((a,b)=>b[1].ov-a[1].ov).map(([n,r])=>`<li><span class="cr-n">${esc(n)}</span><span class="cr-o">${hiddenStats()?"??":r.ov}${!hiddenStats()&&r.ov>=r.teto?' <small>no auge</small>':""}</span>${carConqChips(n)?`<span class="chips cr-t">${carConqChips(n)}</span>`:""}</li>`).join("")}</ul>
  </section>
  ${car.titulos.length?`<section class="panel"><h2>Títulos</h2><ul class="car-tit">${car.titulos.map(t=>`<li class="${t.startsWith("Campeão Nacional")?"tit-nac":""}">${t.startsWith("Campeão Nacional")?"♛ ":""}${esc(t)}</li>`).join("")}</ul></section>`:""}
  <div class="btn-row c"><button type="button" class="btn secondary" data-act="home">Início</button></div>`;
}

/* ---------- Treino ---------- */
function carTreinoHTML(){
  const car = state.car, m = MC[car.mc.name], u = car.ultimo || {};
  return `
  <section class="panel center">
    <p class="eyebrow">${esc(u.evento||"")} · ${car.ano}</p>
    <h1 class="h1">${esc(/^(Primeira|Segunda|Quartas|Oitavas|16-avos|Semifinal|Fase)/.test(u.place||"") ? "Caiu na "+u.place.toLowerCase() : (u.place||""))}</h1>
    <p class="lead">+${u.fama||0} de fama · +${u.xp||0} de experiência${(u.titulos||[]).length?` · Título: ${u.titulos.map(esc).join(", ")}`:""}</p>
    ${u.bonusTit||u.bonusPts||u.mvp?`<ul class="car-bonus">${u.bonusTit?`<li>Bônus de título: +${u.bonusTit} em todas as habilidades</li>`:""}${u.bonusPts?`<li>Bônus de título: +${u.bonusPts} ${u.bonusPts===1?"ponto":"pontos"} pra distribuir</li>`:""}${u.mvp?`<li>Bônus de MVP: +2 pontos pra distribuir e +3 de fama</li>`:""}</ul>`:""}
  </section>
  <section class="panel">
    <h2>${car.treinoPendente?"Treino: escolha uma habilidade":"Treino feito"}</h2>
    <p class="lead">${car.treinoPendente?"O treino dá +3 numa habilidade até 79, +2 de 80 a 89 e +1 a partir de 90.":`Você tem ${car.pontos} ${car.pontos===1?"ponto":"pontos"} de experiência pra distribuir (+1 cada). A cada ${CAR_XP_POR_PONTO} de experiência você ganha mais 1.`}</p>
    <ul class="car-treino">${ATTRS.map(a=>{ const v = car.mc.at[a.k];
      const btn = car.treinoPendente
        ? `<button type="button" class="btn sm" data-treino="${a.k}" ${v>=99||carGanhoTreino(v,u.grande)===0?"disabled":""} aria-label="Treinar ${a.full}, hoje ${v}">Treinar +${carGanhoTreino(v, u.grande)}</button>`
        : `<button type="button" class="btn secondary sm" data-ponto="${a.k}" ${car.pontos<=0||v>=99?"disabled":""} aria-label="Gastar 1 ponto em ${a.full}, hoje ${v}">+1</button>`;
      return `<li><span class="ct-n">${a.full}</span><span class="ct-v">${v}</span>${btn}</li>`; }).join("")}</ul>
    <p class="eyebrow">OVR atual: ${m.ov}</p>
    <div class="btn-row"><button type="button" class="btn" data-act="carConcluir" ${car.treinoPendente?"disabled":""}>Voltar ao calendário</button></div>
  </section>`;
}

/* ---------- Fim de carreira ---------- */
function carFimHTML(){
  const car = state.car, m = MC[car.mc.name];
  const legado = carLegado(car);
  const porAno = [...new Set(car.historico.map(h=>h.ano))].map(a=>`<li><b>${a}</b>: ${car.historico.filter(h=>h.ano===a && h.place!=="Sem convite").map(h=>`${esc(h.evento)} (${esc(h.place)})`).join(" · ")||"sem eventos"}</li>`).join("");
  return `
  <section class="panel center">
    <p class="eyebrow">Fim de carreira · ${CAR_ANO_INICIAL}–${car.ano}</p>
    <h1 class="big win">${esc(legado)}</h1>
    <p class="lead">${esc(m.name)} (${esc(car.mc.uf)}) termina com OVR ${m.ov}, fama ${car.fama} e ${car.titulos.length} ${car.titulos.length===1?"título":"títulos"}.</p>
  </section>
  ${carMcCard(car)}
  <section class="panel"><h2>Títulos</h2>${car.titulos.length?`<ul class="car-tit">${car.titulos.map(t=>`<li class="${t.startsWith("Campeão Nacional")?"tit-nac":""}">${t.startsWith("Campeão Nacional")?"♛ ":""}${esc(t)}</li>`).join("")}</ul>`:`<p class="lead">Nenhum título dessa vez.</p>`}</section>
  <section class="panel"><h2>Ano a ano</h2><ul class="car-anos">${porAno}</ul></section>
  <div class="btn-row c"><button type="button" class="btn" data-act="carNova">Nova carreira</button><button type="button" class="btn secondary" data-act="home">Início</button></div>`;
}

/* ---------- Convites para eventos em equipe ---------- */
function carConvitesHTML(){
  const car = state.car, ev = carEvento(car), f = FORMATS[ev.fmt], me = car.mc.name;
  const copa = ev.fmt==="copa";
  return `
  <section class="panel">
    <p class="eyebrow">${esc(carEvNome(ev))} · ${car.ano}</p>
    <h1 class="h1">Convites</h1>
    <p class="lead">Você tem fama ${car.fama}: dá pra entrar, mas ainda não pra ${copa?"ser capitão":"montar o seu "+f.un} (precisa de ${carFamaLider(ev)}). ${copa?"Esses capitães querem você no time. O capitão faz o draft e escolhe quem batalha.":`Esses ${f.un}s querem você:`}</p>
    <div class="cands">${(car.convites||[]).map((c,i)=>{
      const time = copa ? [c.cap, me] : [...c.mcs, me];
      const forca = hiddenStats() ? "??" : Math.round(time.reduce((t,n)=>t+MC[n].ov,0)/time.length);
      return `<button type="button" class="cand convite" data-convite="${i}" aria-label="Aceitar convite: ${esc(c.nome)}, ${copa?"capitão "+esc(c.cap):"com "+c.mcs.map(esc).join(" e ")}">
        <span class="nm">${esc(c.nome)}</span>
        <span class="ov">${forca}<small>${copa?"CAPITÃO":"FORÇA"}</small></span>
        <span class="chips">${(copa?[c.cap]:c.mcs).map(n=>`<span class="chip">${esc(n)}${hiddenStats()?"":" "+MC[n].ov}</span>`).join("")}<span class="chip gold">+ você</span>${!copa&&!hiddenStats()&&chem(time)>0?`<span class="chip green">química +${chem(time).toFixed(1)}</span>`:""}</span>
        <span class="hidden-note">Aceitar convite</span>
      </button>`;}).join("")}</div>
    <div class="btn-row"><button type="button" class="btn secondary" data-act="carRecusar">Recusar todos (o evento passa sem você)</button></div>
  </section>`;
}
