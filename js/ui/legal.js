/* ==========================================================
   legal.js — Padrão Zart: rodapé, aviso de cookies, páginas legais e acessibilidade
   (Política de Privacidade, Termos de Uso, Política de Reembolso e Cookies).
   Responsável: wasmorf (Grupo Zart). Sem CPF/CNPJ informado.
   ========================================================== */

const LEGAL_UPDATED = "29/11/2026";
const CONSENT_KEY = "zart_cookie_consent";
const FONTS_URL = "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap";
const ZART_RESPONSIBLE = "wasmorf";
const ZART_CONTACT_EMAIL = "projetozart@gmail.com";

function lgEmailHTML(){ return `<a href="mailto:${ZART_CONTACT_EMAIL}">${ZART_CONTACT_EMAIL}</a>`; }

/* ---------------- CONSENTIMENTO ---------------- */
// O RIMX não usa cookies próprios nem rastreamento. O único serviço de terceiros é o Google Fonts,
// que recebe o IP de quem acessa — por isso ele só carrega DEPOIS que a pessoa aceita.
function getConsent(){ try{ return localStorage.getItem(CONSENT_KEY); }catch(e){ return null; } }
function setConsent(v){
  try{ localStorage.setItem(CONSENT_KEY, v); localStorage.setItem(CONSENT_KEY+"_date", new Date().toISOString()); }catch(e){}
  applyConsent();
}
function applyConsent(){
  const link = document.getElementById("google-fonts-link");
  if(getConsent()==="accepted"){
    if(!link){
      const l = document.createElement("link");
      l.id = "google-fonts-link"; l.rel = "stylesheet"; l.href = FONTS_URL;
      document.head.appendChild(l);
    }
  } else if(link){
    link.remove();
  }
}
let consentOpen = false;
function consentBannerHTML(){
  return `
  <section class="consent" role="region" aria-labelledby="consent-title">
    <h2 id="consent-title" class="consent-title">Cookies e privacidade</h2>
    <p>O RIMX não usa cookies de rastreamento nem anúncios. Só as fontes do site vêm do Google Fonts, que recebe o seu IP. Se você aceitar, carregamos essas fontes; se recusar, usamos as fontes do seu aparelho e o jogo funciona igual.
      <button type="button" class="inline-link" data-legal="privacy">Política de Privacidade</button></p>
    <div class="consent-actions">
      <button type="button" class="btn" id="consent-accept">Aceitar</button>
      <button type="button" class="btn secondary" id="consent-reject">Recusar</button>
    </div>
  </section>`;
}
function renderConsent(){
  const root = document.getElementById("consent-root");
  if(!root) return;
  const show = consentOpen || !getConsent();
  root.innerHTML = show ? consentBannerHTML() : "";
  if(!show) return;
  const done = v=>{
    setConsent(v); consentOpen = false; renderConsent();
    announce(v==="accepted" ? "Escolha salva: aceito." : "Escolha salva: recusado.");
    if(state.screen==="legal") render();
    const main = document.getElementById("app"); if(main) main.focus();
  };
  document.getElementById("consent-accept").onclick = ()=>done("accepted");
  document.getElementById("consent-reject").onclick = ()=>done("rejected");
  root.querySelectorAll("[data-legal]").forEach(b=>b.onclick = ()=>openLegal(b.dataset.legal));
}
function openConsentPrefs(){
  consentOpen = true; renderConsent();
  const b = document.getElementById("consent-accept"); if(b) b.focus();
}

/* ---------------- LEITOR DE TELA E TECLADO ---------------- */
function announce(msg){
  const el = document.getElementById("sr-status");
  if(!el) return;
  el.textContent = "";
  setTimeout(()=>{ el.textContent = msg; }, 30);
}
let lastAnnouncedScreen = null;
// Depois de cada render: avisa a troca de tela e leva o foco pro título dela.
function a11yAfterRender(){
  if(state.screen===lastAnnouncedScreen) return;
  const primeira = lastAnnouncedScreen===null;
  lastAnnouncedScreen = state.screen;
  const h1 = document.querySelector("#app h1");
  if(!h1 || primeira) return;
  // Telas com campo de texto levam o foco direto pro campo (o rótulo dele é lido junto).
  const campo = document.querySelector("#app [data-autofocus]");
  if(campo){ campo.focus(); announce(h1.textContent.trim()); return; }
  h1.setAttribute("tabindex","-1");
  h1.focus({preventScroll:false});
  announce(h1.textContent.trim());
}
// Esc: fecha o aviso de cookies reaberto, sai das páginas legais e das telas de consulta.
const ESC_BACK_SCREENS = ["legal","regras","historico","elenco","nome","formato","capitao","carEntrada"];
document.addEventListener("keydown", e=>{
  if(e.key!=="Escape") return;
  if(consentOpen && getConsent()){ consentOpen = false; renderConsent(); return; }
  if(ESC_BACK_SCREENS.includes(state.screen)){
    if(state.screen==="legal" && state.legalReturn && state.legalReturn!=="legal"){ state.screen = state.legalReturn; render(); }
    else goHome();
  }
});

/* ---------------- RODAPÉ ---------------- */
function updateFooter(){
  document.querySelectorAll("#site-footer [data-legal]").forEach(b=>{ b.onclick = ()=>openLegal(b.dataset.legal); });
  const prefs = document.getElementById("cookie-prefs-btn");
  if(prefs) prefs.onclick = openConsentPrefs;
}

/* ---------------- PÁGINAS LEGAIS ---------------- */
function openLegal(page){
  if(state.screen!=="legal") state.legalReturn = state.screen;
  state.legalPage = page || "privacy";
  state.screen = "legal";
  consentOpen = false; renderConsent();
  render();
  const h1 = document.querySelector("#app h1");
  if(h1){ h1.setAttribute("tabindex","-1"); h1.focus(); }
}

function legalPages(){
  const E = lgEmailHTML();
  const chaves = `<ul>
      <li><code>${SAVE_KEY}</code> — torneio em andamento, incluindo o nome que você deu ao seu trio</li>
      <li><code>${HIST_KEY}</code> — histórico das suas últimas campanhas</li>
      <li><code>${CONSENT_KEY}</code> — a sua escolha sobre cookies e a data dela</li>
    </ul>`;
  const escolha = getConsent()==="accepted" ? "aceito" : getConsent()==="rejected" ? "recusado" : "ainda não escolhida";
  return {
    privacy:{
      title:"Política de Privacidade",
      sections:[
        ["Quem é o responsável",
         `<p>O RIMX, da Zart Jogos, é um projeto do <strong>Grupo Zart</strong>, que é o controlador dos dados tratados neste site (responsável: ${ZART_RESPONSIBLE}), nos termos da Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018). Contato: ${E}.</p>`],
        ["Quais dados são tratados e para quê",
         `<p><strong>Não pedimos cadastro, não temos formulários que enviam dados e não usamos analytics, pixels nem anúncios.</strong></p>
          <p><strong>1. Dados guardados só no seu aparelho.</strong> Para o jogo funcionar, salvamos no armazenamento local do seu navegador (localStorage):</p>${chaves}
          <p>Esses dados nunca são enviados para o Grupo Zart nem para ninguém. Finalidade: salvar o seu progresso e lembrar a sua escolha sobre cookies. O único campo de texto do jogo, o nome do trio, é opcional e fica só nessa lista.</p>
          <p><strong>2. Seu IP, para o Google Fonts (só se você aceitar).</strong> Se você aceitar no aviso de cookies, o navegador baixa as fontes do site dos servidores do Google, que recebem dados técnicos como o seu IP e o navegador usado. Finalidade: exibir as fontes do site.</p>
          <p><strong>3. Dados técnicos de acesso, pela hospedagem.</strong> O site é hospedado no GitHub Pages (GitHub, Inc.), que pode registrar dados técnicos como IP e data do acesso para segurança e funcionamento do serviço. O Grupo Zart não tem acesso a esses registros.</p>`],
        ["Base legal (LGPD)",
         `<ul><li>Dados no seu aparelho: ficam sob o seu controle e não são tratados pelo Grupo Zart. O armazenamento local é estritamente necessário para recursos que você pediu (salvar o torneio e o histórico).</li>
          <li>Google Fonts: <strong>consentimento</strong> (art. 7º, I), dado no aviso de cookies e revogável a qualquer momento.</li>
          <li>Registros da hospedagem: <strong>legítimo interesse</strong> (art. 7º, IX), para segurança e funcionamento do site.</li></ul>`],
        ["Com quem compartilhamos",
         `<p>Não vendemos nem compartilhamos dados. Os únicos terceiros envolvidos são o <strong>Google</strong> (Google Fonts, só com o seu aceite; veja a <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">política do Google<span class="sr-only"> (abre em nova aba)</span></a>) e o <strong>GitHub</strong> (hospedagem; veja a <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">política do GitHub<span class="sr-only"> (abre em nova aba)</span></a>). Ambos podem tratar dados fora do Brasil, sob as próprias políticas. O botão "Copiar resultado" só copia um texto para a sua área de transferência; nada é publicado por nós.</p>`],
        ["Por quanto tempo",
         `<p>Os dados no seu aparelho ficam até você apagá-los (botão "Apagar histórico" ou limpando os dados do site no navegador). O torneio salvo é apagado sozinho quando o torneio termina. A sua escolha sobre cookies fica guardada até você mudá-la. Google e GitHub guardam os próprios registros pelos prazos das políticas deles.</p>`],
        ["Seus direitos e como exercê-los",
         `<p>Pela LGPD (art. 18) você pode pedir: confirmação de que tratamos seus dados, acesso, correção, anonimização, bloqueio ou eliminação, portabilidade, informação sobre com quem compartilhamos, e revogar o consentimento.</p>
          <ul><li><strong>Dados no seu aparelho:</strong> você mesmo acessa, corrige ou apaga, pelo botão "Apagar histórico" ou limpando os dados do site no navegador.</li>
          <li><strong>Consentimento do Google Fonts:</strong> mude quando quiser em "Preferências de cookies", no rodapé.</li>
          <li><strong>Qualquer outro pedido:</strong> escreva para ${E}. Respondemos em até 15 dias.</li></ul>
          <p>Você também pode reclamar à Autoridade Nacional de Proteção de Dados (<a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">ANPD<span class="sr-only"> (abre em nova aba)</span></a>).</p>`],
        ["Crianças e adolescentes",
         `<p>O RIMX não pede nem coleta dados de ninguém, de nenhuma idade. O nome do trio fica só no aparelho.</p>`],
        ["Mudanças nesta política",
         `<p>Se esta política mudar, a data no topo é atualizada. Se um dia o site passar a coletar dados, isso será avisado antes.</p>`]
      ]
    },
    terms:{
      title:"Termos de Uso",
      sections:[
        ["O serviço",
         `<p>O RIMX, da Zart Jogos, é um jogo de simulação de batalha de rima gratuito, feito por fã e sem fins lucrativos, mantido pelo Grupo Zart. Ao usar o site você concorda com estes termos.</p>`],
        ["Nomes reais, marcas de terceiros e fan-made",
         `<p>O RIMX é <strong>fan-made</strong> e <strong>não tem ligação oficial</strong> com nenhuma batalha, liga, evento ou marca citada (como edições de aniversário de batalhas, a Liga dos MC's, o Duelo de MCs Nacional, a FMS ou o Red Bull FrancaMente), nem com os MCs que aparecem no jogo. Nenhum deles endossa ou patrocina o projeto. Os nomes de eventos e marcas pertencem aos seus donos e aparecem só para identificar os resultados históricos.</p>
          <p>Os nomes de MCs reais aparecem como homenagem num jogo de simulação. Os títulos (campeão e vice) vêm de resultados públicos. Atributos, OVR, votações, narrações e resultados das partidas são <strong>fictícios</strong>: não são avaliações oficiais e não dizem nada sobre a pessoa real. O jogo não cria rimas nem atribui falas a ninguém. Quem quiser ser removido ou corrigido pode pedir pelo e-mail ${E}, e o pedido é atendido.</p>`],
        ["Uso permitido",
         `<ul><li>Uso pessoal e para diversão.</li><li>Os resultados são simulados e envolvem sorte: não são previsões e não devem ser usados para apostas.</li><li>Não é permitido copiar ou revender o jogo para fins comerciais, nem usar o site ou os resultados para ofender, assediar ou prejudicar outras pessoas, inclusive os MCs citados.</li></ul>`],
        ["Conteúdo do site",
         `<p>O código, os textos, o desenho da coroa e o ícone do site são do Grupo Zart. O site não usa fotos, logos ou imagens de terceiros. As fontes (Chakra Petch, IBM Plex Sans e JetBrains Mono) são de licença livre (SIL Open Font License), carregadas do Google Fonts só com o seu aceite.</p>`],
        ["Sem garantias",
         `<p>O jogo é oferecido "como está". Ele pode ficar fora do ar, mudar ou ter erros, e os dados históricos podem ter falhas (avise pelo e-mail que a gente corrige). Saves locais podem se perder se o navegador apagar os dados do site. Nada disso afasta os direitos que o Código de Defesa do Consumidor garante a você.</p>`],
        ["Links externos",
         `<p>Alguns links levam a sites de terceiros (Google, GitHub, ANPD), com regras próprias. O RIMX não tem links de afiliado nem patrocinados.</p>`],
        ["Mudanças e lei aplicável",
         `<p>Estes termos podem mudar, e a data no topo é atualizada quando isso acontecer. Vale a lei brasileira. Em caso de disputa, vale o foro do seu domicílio, como prevê o Código de Defesa do Consumidor.</p>`],
        ["Contato",
         `<p>Responsável: ${ZART_RESPONSIBLE} (Grupo Zart) · e-mail: ${E}</p>`]
      ]
    },
    refund:{
      title:"Política de Reembolso",
      sections:[
        ["O RIMX é gratuito",
         `<p>Hoje o RIMX não vende nada: não há compras, assinaturas, itens pagos nem doações pelo site. Por isso não existe cobrança a cancelar nem valor a reembolsar.</p>`],
        ["Se um dia houver vendas",
         `<p>Se o Grupo Zart passar a vender algo pelo site, você poderá desistir da compra em até <strong>7 dias</strong> a partir da compra ou do recebimento, sem precisar dar motivo, e receber de volta tudo o que pagou, com correção (direito de arrependimento, art. 49 do Código de Defesa do Consumidor). Esta página será atualizada antes de qualquer venda, com o passo a passo para pedir o cancelamento.</p>`],
        ["Contato", `<p>Dúvidas: ${E}.</p>`]
      ]
    },
    cookies:{
      title:"Cookies e armazenamento local",
      sections:[
        ["O que usamos",
         `<p>O RIMX <strong>não usa cookies</strong> próprios, nem cookies de rastreamento, publicidade ou analytics. Usamos o armazenamento local do navegador, só para recursos que você mesmo usa:</p>${chaves}<p>Isso é necessário para o jogo funcionar e não sai do seu aparelho.</p>`],
        ["Serviço opcional: Google Fonts",
         `<p>As fontes do site vêm do Google Fonts, que recebe o seu IP. Elas só carregam se você <strong>aceitar</strong> no aviso. Se recusar, o jogo usa as fontes do seu aparelho e funciona igual.</p>`],
        ["Sua escolha",
         `<p>Escolha atual: <strong>${escolha}</strong>. Você pode mudar a qualquer momento:</p><p><button type="button" class="btn secondary" id="legal-consent-btn">Preferências de cookies</button></p>`]
      ]
    }
  };
}

function legalHTML(){
  const pages = legalPages();
  const key = pages[state.legalPage] ? state.legalPage : "privacy";
  const pg = pages[key];
  const tabs = ["privacy","terms","refund","cookies"].map(k=>`<button type="button" class="legal-tab ${k===key?"active":""}" data-legal="${k}" ${k===key?'aria-current="page"':""}>${pages[k].title}</button>`).join("");
  return `
  <section class="panel angle">
    <nav class="legal-tabs" aria-label="Páginas legais">${tabs}</nav>
    <h1 class="h1">${pg.title}</h1>
    <p class="legal-meta">Atualizada em ${LEGAL_UPDATED} · Responsável: ${ZART_RESPONSIBLE} (Grupo Zart)</p>
    ${pg.sections.map(([h,b])=>`<section class="legal-section"><h2>${h}</h2>${b}</section>`).join("")}
    <div class="btn-row"><button type="button" class="btn" id="legal-back-btn">Voltar</button></div>
  </section>`;
}

function legalAttachHandlers(){
  document.querySelectorAll("#app [data-legal]").forEach(b=>b.onclick = ()=>openLegal(b.dataset.legal));
  const back = document.getElementById("legal-back-btn");
  if(back) back.onclick = ()=>{ if(state.legalReturn && state.legalReturn!=="legal"){ state.screen = state.legalReturn; render(); } else goHome(); };
  const cb = document.getElementById("legal-consent-btn"); if(cb) cb.onclick = openConsentPrefs;
}
