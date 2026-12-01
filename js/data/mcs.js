/* ==========================================================
   mcs.js — Dados: finais de aniversário em trio, Nacional, FMS,
   títulos extras e a montagem dos MCs (atributos e OVR).
   Os resultados vêm de fontes públicas; os atributos são estimativas
   fictícias, só para o jogo.
   ========================================================== */

/* Trios campeões das edições de aniversário (2017 a 2026) e MVPs. */
const EDICOES = [
  {ano:2017, ed:"1 Ano",  camp:["César","Dudu","Araps"],      placar:"2–1", mvp:null, nota:"O título de MVP ainda não existia."},
  {ano:2018, ed:"2 Anos", camp:["César","Dudu","Noventa"],    placar:"2–1", mvp:null},
  {ano:2019, ed:"3 Anos", camp:["Noventa","Kant","Salvador"], placar:"2–0", mvp:null},
  {ano:2020, ed:"4 Anos", camp:["Guerra","Nauí","Refel"],     placar:"2–1", mvp:null, nota:"Guerra: primeira e única mulher campeã."},
  {ano:2021, ed:"5 Anos", camp:["Jotapê","Big Mike","Apollo"],placar:"3–0", mvp:null, nota:"Primeira edição com 5 rounds."},
  {ano:2022, ed:"6 Anos", camp:["Neo","Kant","Prado"],        placar:"3–2", mvp:"Neo"},
  {ano:2023, ed:"7 Anos", camp:["Jotapê","Neo","Big Mike"],   placar:"3–0", mvp:"Jotapê"},
  {ano:2024, ed:"8 Anos", camp:["Apollo","Neo","Tavin"],      placar:"3–0", mvp:"Apollo"},
  {ano:2025, ed:"9 Anos", camp:["Bask","Japa","Kroy"],        placar:"3–2", mvp:"Kroy"},
  {ano:2026, ed:"10 Anos",camp:["Jotapê","Apollo","Negrote"], placar:"3–2", mvp:"Jotapê"},
];

/* Duelo de MCs Nacional (individual): só campeões. 2021 não teve edição. */
const NACIONAL = [
  {ano:2012, camp:"Douglas Din"},
  {ano:2013, camp:"Douglas Din"},
  {ano:2014, camp:"Larício"},
  {ano:2015, camp:"Orochi"},
  {ano:2016, camp:"Sid"},
  {ano:2017, camp:"César"},
  {ano:2018, camp:"Miliano"},
  {ano:2019, camp:"MCharles"},
  {ano:2020, camp:"Alves"},
  {ano:2022, camp:"Big Mike"},
  {ano:2023, camp:"Kaemy"},
  {ano:2024, camp:"Martzin"},
  {ano:2025, camp:"Japa"},
  {ano:2026, camp:"Jotapê"},
];

/* Campeões nacionais da Liga dos MC's (antes do Duelo de MCs Nacional). */
const LIGA = [
  {ano:2003, camp:"Big Papo Reto", uf:"RJ"},
  {ano:2004, camp:"Gil Metralha",  uf:"RJ", nota:"edição RJ"},
  {ano:2005, camp:"Beleza",        uf:"RJ"},
  {ano:2006, camp:"Emicida",       uf:"SP"},
  {ano:2007, camp:"Simpson",       uf:"MG"},
  {ano:2008, camp:"Maomé",         uf:"RJ"},
  {ano:2009, camp:"Coé",           uf:"RJ"},
  {ano:2010, camp:"TK",            uf:"RJ"},
  {ano:2013, camp:"Kauan",         uf:"SP", nota:"edição Lapa 10 Anos"},
];

/* Campeões do Interestadual da Batalha da Aldeia. */
const INTERESTADUAL = [
  {ano:2017, camp:"Chris MC"},
  {ano:2019, camp:"Mikezin"},
  {ano:2024, camp:"Jotapê"},
];

/* Extras: UF, estaduais (lista de anos, ou número quando o ano não foi encontrado),
   título do Red Bull FrancaMente (rb). */
const EXTRA = {
  "Ike":{uf:"MG", est:[2026]},
  "Douglas Din":{uf:"MG"}, "Larício":{uf:"BA"},
  "Orochi":{uf:"RJ", est:[2015]}, "Alves":{uf:"DF"}, "Sid":{uf:"DF"},
  "César":{uf:"ES"}, "Noventa":{uf:"ES"},
  "Jotapê":{uf:"SP", est:[2026]}, "Guri":{uf:"SP"}, "Prado":{uf:"SP"},
  "Big Mike":{uf:"SP", est:[2019,2022], rb:"camp", rbAno:2024},
  "Neo":{uf:"RJ", est:[2018,2019,2023]},
  /* Campeões estaduais do RJ que entraram no elenco */
  "WL BXD":{uf:"RJ", est:[2024,2026]},
  "João Vega":{uf:"RJ", est:[2025]},
  "MT":{uf:"RJ", est:["2020/21"]},
  "Choice":{uf:"RJ", est:[2017]},
  "Samurai":{uf:"RJ", est:[2016]},
  /* Campeões estaduais de SP que entraram no elenco */
  "WM":{uf:"SP", est:[2020]},
  "Barreto":{uf:"SP", est:[2025]},
  "Apollo":{uf:"SP", est:[2018,2024]},
  "Japa":{uf:"BA", est:5},
  "Kaemy":{uf:"GO", est:3},
  "MCharles":{uf:"CE", est:3},
  "Miliano":{uf:"MS", est:[2017,2018,2023,2025]},
};
/* Estado de cada MC (usado nos 27 estaduais do Duelo de MCs). estUf guarda o estado do título estadual quando é diferente. */
const UF_MCS = {
  SP:["Kant","Tavin","Bask","Brennuz","Neo","Levinsk","Ajota","Zap","Grafiteh","Thiago","Salvador","Baueb","Mano Ayron","Luh do Click","Magrão","Prado","Mikezin","Schuller","Leozin","Blackout","Nle Doprê","Zuluzão","Guerra","Negrote","Black Panter",
       "Tubarão","Derick","Glaubin","Killua","Maria ZN","Youngui","Lecroy","Lili","Ravena","Winnit","Araps"],
  RJ:["Jhony MC","Torvi","Malagueta","Devilzinha","Nicolas Walter","Refel"],
  ES:["Dudu"], MG:["Chris MC","Martzin"], BA:["Jaya Luuck","Japa","Yoga"], PE:["Vinicius ZN","Vitu","Acuca"], RN:["Naia"],
  RS:["Xamuel","BMO","Btc"], SC:["Sofia"], PR:["Valle"], DF:["Tito","Gomes","Sid"], GO:["Kaemy"], AM:["Menor"], AC:["Nauí"],
};
// Lista de MCs por estado enviada depois (VituReal é de SC, não é o Vitu de PE).
Object.entries({PE:["Hogue"],PA:["Bobby Mídya"],CE:["Martin"],TO:["Santoz"],MT:["Havel","GR"],RR:["Neto"],GO:["Mika"],RO:["Kaell"],MA:["HW"],
  AP:["Mano Gê"],PR:["Subene"],AL:["M4bru"],AM:["Blink"],SC:["VituReal"],RN:["Nick"],AC:["Apaxi"],MS:["Kamui"],PB:["Stash"],DF:["EoJeffe"],
  RJ:["Rico Mesquita"],SE:["Foguinho"],PI:["Gajo"],BA:["Manel do Pastel"]}).forEach(([uf,ns])=>(UF_MCS[uf] ||= []).push(...ns));
// Campeões estaduais de 2025.
Object.entries({"Lorhan": "MG", "Han": "PB", "Snart": "CE", "J Black": "SC", "Onze": "AL", "Cigano": "MT", "Pedog": "DF", "Geovani": "GO", "Épico": "MA", "Felinho": "PI", "Frajola": "TO", "J Beethoven": "SE", "Hope": "AM", "Rian": "PR", "Freeze": "RN", "Ivo": "AP", "21": "AC", "HC": "RO", "LD": "RS", "Hobizin": "ES", "WAD": "MG", "Piri": "AL", "Tony": "PA", "Stff": "PB"}).forEach(([n,uf])=>{ (UF_MCS[uf] ||= []).push(n); const e = (EXTRA[n] ||= {}); e.est = [2025]; });
// Neto e Bobby Mídya são campeões estaduais em 2025 e 2026 (definido na lista de 2026 abaixo).
// Campeões estaduais de 2026.
["Hogue","Bobby Mídya","Martin","Santoz","Havel","Neto","Mika","Kaell","HW","Mano Gê","Subene","M4bru","Blink","VituReal","Nick","GR","Apaxi","Kamui","Stash","EoJeffe","Rico Mesquita","Foguinho","Gajo","Manel do Pastel"]
  .forEach(n=>{ const e = (EXTRA[n] ||= {}); e.est = ["Neto","Bobby Mídya"].includes(n) ? [2025, 2026] : [2026]; });
// Campeões estaduais de 2024 (Davcena, do CE, e JR The Prince, do ES, entram no elenco sem o título de 2024).
Object.entries({"Dadin": "GO", "Druh": "PB", "El Tchuco": "AC", "Frajola": "TO", "Hades": "MA", "Havel": "MT", "HellBala": "SE", "Jason": "PE", "JP": "DF", "Mago Akira": "AL", "Mão no Bolso": "PA", "Martin": "CE", "Menor": "AM", "Miliano": "MS", "Neto": "RR", "Noventa": "ES", "PH21": "MG", "Ranny": "PI", "Subene": "PR", "TK da 14": "AP", "Torris": "RN", "Velhote": "RO", "WG": "SC"}).forEach(([n,uf])=>{
  (UF_MCS[uf] ||= []).push(n);
  const e = (EXTRA[n] ||= {});
  e.est = [...(Array.isArray(e.est) ? e.est : []), 2024].sort((a,b)=>String(a).localeCompare(String(b)));
});
UF_MCS.CE.push("Davcena"); UF_MCS.ES.push("JR The Prince");
// Campeões estaduais de 2023 (Neo, Miliano, Kaemy e MCharles já tinham os títulos deles; K-Hiphop, de SE, entra sem o título).
Object.entries({"Lorhan": "MG", "Pitbull": "SE", "Kire": "AL", "Elle MCs": "AM", "Pugga ZS": "RO", "Aleson": "PI", "WN": "AC", "Hades": "MA", "Barroso": "AP", "Adilsin": "PR", "Cigano": "MT", "Filipin": "TO", "WG": "SC", "Gomes": "DF", "PH Original": "RS", "Texas": "ES", "Rank": "PB", "Nativo": "PA", "Vitu": "PE", "Manel do Pastel": "BA", "Davieno": "RR", "Nick": "RN"}).forEach(([n,uf])=>{
  (UF_MCS[uf] ||= []).push(n);
  const e = (EXTRA[n] ||= {});
  e.est = [...(Array.isArray(e.est) ? e.est : []), 2023].sort((a,b)=>String(a).localeCompare(String(b)));
});
UF_MCS.SE.push("K-Hiphop");
// Estados repetidos nas listas: só um de cada estado foi campeão naquele ano.
[["Martin",2026],["Havel",2026],["Rico Mesquita",2026],["WAD",2025],["Piri",2025],["Tony",2025],["Stff",2025]].forEach(([n,ano])=>{
  const e = EXTRA[n]; if(!e || !Array.isArray(e.est)) return;
  e.est = e.est.filter(a=>a!==ano); if(!e.est.length) delete e.est;
});
Object.entries(UF_MCS).forEach(([uf,ns])=>ns.forEach(n=>{ const e = (EXTRA[n] ||= {}); if(e.uf && e.uf!==uf && e.est) e.estUf = e.uf; e.uf = uf; }));
const estN = v => Array.isArray(v) ? v.length : (v||0);
const estTxt = v => Array.isArray(v) ? v.join(", ") : (v>1 ? `${v}×` : "");

/* Elenco do jogo: campeões nacionais (2003 a 2026), campeões e MVPs das edições
   de aniversário e campeões estaduais do RJ e de SP. Kroy e Guri ficam fora. */
const ELENCO = [
  "Big Papo Reto","Gil Metralha","Beleza","Emicida","Simpson","Maomé","Coé","TK","Douglas Din","Kauan",
  "Larício","Orochi","Sid","César","Miliano","MCharles","Alves","Big Mike","Kaemy","Martzin","Japa","Jotapê",
  "Dudu","Araps","Noventa","Kant","Salvador","Guerra","Refel","Nauí","Apollo","Prado","Neo","Tavin","Bask","Negrote",
  /* Campeões estaduais do RJ */
  "WL BXD","João Vega","MT","Choice","Samurai",
  /* Campeões estaduais de SP */
  "WM","Barreto",
  /* MCs de trios da BDA (OVR definido na mão) */
  "Thiago","Jaya Luuck","Grafiteh","Vitu","Mano Ayron","Brennuz","Xamuel","Ajota","Menor","Zap",
  "Winnit","Vinicius ZN","Tubarão","Devilzinha","Naia","Sofia","Valle","Acuca","Ravena","Magrão",
  "Gomes","Tito","Levinsk","Jhony MC","Malagueta","Torvi","Baueb","Luh do Click",
  "Yoga","Youngui","Lecroy","Derick","Blackout","Lili","Maria ZN","Zuluzão",
  "Black Panter","Schuller","BMO","Mikezin","Nicolas Walter","Leozin","Killua","Nle Doprê","Ike","Btc","Glaubin",
  "Hogue","Bobby Mídya","Martin","Santoz","Havel","Neto","Mika","Kaell","HW","Mano Gê","Subene","M4bru","Blink","VituReal","Nick","GR","Apaxi","Kamui","Stash","EoJeffe","Rico Mesquita","Foguinho","Gajo","Manel do Pastel",
  "Lorhan","Han","Snart","J Black","Onze","Cigano","Pedog","Geovani","Épico","Felinho","Frajola","J Beethoven","Hope","Rian","Freeze","Ivo","21","HC","LD","Hobizin","WAD","Piri","Tony","Stff",
  "Dadin","Davcena","Druh","El Tchuco","Hades","HellBala","Jason","JP","JR The Prince","Mago Akira","Mão no Bolso","PH21","Ranny","TK da 14","Torris","Velhote","WG",
  "Pitbull","Kire","Elle MCs","Pugga ZS","Aleson","WN","Barroso","Adilsin","Filipin","PH Original","Texas","Rank","Nativo","Davieno","K-Hiphop",
  /* Campeões do Interestadual */
  "Chris MC",
];
const noJogo = n => ELENCO.includes(n);

/* Habilidades definidas na mão (passam por cima do cálculo automático). */
const HAB_FIXAS = {
  "Jotapê": {const:99, flow:99, metr:99, ideo:99, gast:96, pres:99, entr:99, punch:99},
  // Forte em tudo menos Gastação; média 93 (OVR definido na mão).
  "Barreto": {const:95, flow:95, metr:95, ideo:95, gast:81, pres:95, entr:95, punch:93},
};

/* Habilidades especiais: exclusivas, não entram no OVR. */
const ESPECIAIS = {
  psicopataX1: {nome:"Psicopata de X1", bonusX1:3, d:"+3 na nota de todo round X1. No mano a mano, ele não dá espaço nenhum."},
  donoDaRoda:  {nome:"Dono da Roda", bonusTodos:4, d:"+4 na nota de todos os rounds, em qualquer formato. Desbloqueada pelo seu MC do Modo Carreira ao chegar a 95 de OVR."},
};
const ESPECIAL_DE = { "Jotapê": ["psicopataX1"] };
const especiais = n => (ESPECIAL_DE[n]||[]).map(k=>ESPECIAIS[k]);

/* OVR definido na mão (passa por cima da regra dos títulos). */
const OVR_FIXO = { "Noventa":89, "Bask":87, "Tavin":86, "WL BXD":89, "MT":85, "Barreto":93,
  "Thiago":84, "Jaya Luuck":86, "Grafiteh":86, "Vitu":88, "Mano Ayron":89, "Brennuz":90, "Xamuel":87,
  "Ajota":87, "Menor":87, "Zap":84, "Winnit":85, "Vinicius ZN":85, "Tubarão":88, "Devilzinha":88,
  "Naia":87, "Sofia":86, "Valle":89, "Acuca":87, "Ravena":86, "Magrão":88, "Gomes":87, "Tito":90,
  "Levinsk":89, "Jhony MC":89, "Malagueta":86, "Torvi":89, "Baueb":82, "Luh do Click":82,
  "Yoga":86, "Youngui":87, "Lecroy":86, "Derick":87, "Blackout":88, "Lili":86, "Maria ZN":87, "Zuluzão":85,
  "Black Panter":87, "Schuller":85, "BMO":85, "Mikezin":85, "Nicolas Walter":85, "Leozin":88, "Killua":87, "Nle Doprê":88, "Ike":89, "Btc":91, "Glaubin":87 };
/* Habilidade que é o ponto mais forte do MC (fica bem acima do OVR). */
const PONTO_FORTE = { "Malagueta":"gast", "Torvi":"gast", "Derick":"flow", "Schuller":"gast" };
/* Selos extras (prêmios e apelidos). */
// Mar de Monstros (folhinha capixaba): só tags, não mexem no OVR.
const MDM_TAGS = {};
["Dudu","Jhony MC","Zuluzão","Neo","Big Mike","Kant"].forEach(n=>(MDM_TAGS[n] ||= []).push("Campeão Mar de Monstros"));
["Jotapê","Barreto"].forEach(n=>(MDM_TAGS[n] ||= []).push("Campeão Mar de Monstros · Armagedom 2023"));
["César","Noventa","Salvador","Ravena","Guerra","Alves"].forEach(n=>(MDM_TAGS[n] ||= []).push("Campeão de etapa do Mar de Monstros"));
const SELOS = { "Brennuz":["Rei do Detroit"], "Torvi":["MC da Galera"],
  "Neo":["Guerreiro do Coliseu","O primeiro MVP"], "Apollo":["Samurai da Aldeia","Japonês Paulista"], "Japa":["Japonês Baiano"],
  "Jhony MC":["10 anos de corre KRLH!"], "Big Mike":["GOAT!"], "Maria ZN":["Rainha do Detroit"], "Levinsk":["Rainha do Twolala"],
  "Magrão":["WadaWadaWell"], "Barreto":["Girassol"] };

/* FMS Brasil */
const FMS = {camp:["Jotapê"]};

/* As 8 habilidades de MC (descrição completa na tela de Regras). */
const ATTRS = [
  {k:"const", l:"Const", full:"Construção",       d:"desenvolver uma ideia ao longo dos versos até um desfecho forte: preparação, desenvolvimento e virada."},
  {k:"flow",  l:"Flow",  full:"Flow",             d:"como organiza, acentua e encaixa as palavras no beat: cadência, pausas, velocidade e entonação."},
  {k:"metr",  l:"Métr",  full:"Métrica",          d:"encaixe no compasso e no BPM, esquema de rimas (AABB, ABAB) e rimas internas e multissilábicas."},
  {k:"ideo",  l:"Ideo",  full:"Ideologia",        d:"visão de mundo e vivência no microfone: crítica social, realidade periférica, cultura e reflexão."},
  {k:"gast",  l:"Gast",  full:"Gastação",         d:"humor, ironia e zoação criativa no improviso, com comparações exageradas para tirar o oponente do sério."},
  {k:"pres",  l:"Pres",  full:"Presença de Palco",d:"comandar a roda: postura, linguagem corporal, respiração e leitura do ambiente."},
  {k:"entr",  l:"Entr",  full:"Entrega",          d:"projetar o verso com voz, dicção, timing e intenção para causar impacto."},
  {k:"punch", l:"Punch", full:"Punchline",        d:"finalização de impacto com duplo sentido, metáfora, referência ou resposta direta ao oponente."},
];

function hash(s){ let h=2166136261; for(const c of s){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; }
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));

/* Monta cada MC: títulos → OVR base → cinco atributos (variação fixa por nome). */
const MCS = (()=>{
  const map = {};
  const get = n => !noJogo(n) ? {titles:[],mvps:[],nTitles:[],lTitles:[],iTitles:[],x:{}} : map[n] || (map[n] = {name:n, titles:[], mvps:[], nTitles:[], lTitles:[], iTitles:[]});
  EDICOES.forEach(e=>{
    e.camp.forEach(n=>get(n).titles.push(e.ano));
    if(e.mvp) get(e.mvp).mvps.push(e.ano);
  });
  NACIONAL.forEach(e=>{ get(e.camp).nTitles.push(e.ano); });
  INTERESTADUAL.forEach(e=>{ get(e.camp).iTitles.push(e.ano); });
  LIGA.forEach(e=>{ const m=get(e.camp); m.lTitles.push(e.ano); if(e.uf && !EXTRA[e.camp]) EXTRA[e.camp]={uf:e.uf}; });
  Object.keys(EXTRA).forEach(n=>get(n));
  ELENCO.forEach(n=>get(n));
  Object.values(map).forEach(m=>{
    m.fms = FMS.camp.includes(m.name) ? "camp" : null;
    m.x = EXTRA[m.name] || {};
  });
  return Object.values(map).map(m=>{
    // Pontos de título → OVR: 80 + pontos (máximo 99). Jotapê soma 20 pontos e fica no teto de 99.
    m.pts = 3*m.titles.length + 1.5*m.mvps.length + 6*m.nTitles.length + 4*m.lTitles.length + 4*m.iTitles.length
      + (m.fms==="camp"?4:0) + Math.min(3, estN(m.x.est)) + (m.x.rb==="camp"?2:0);
    const base = OVR_FIXO[m.name] ?? clamp(Math.round(80 + m.pts), 70, 99);
    // Variação fixa por nome entre as 8 habilidades, com média zero. Ela encolhe perto do 99
    // para nenhuma habilidade passar de 99 e o OVR (média) continuar igual à base.
    const offs = ATTRS.map(a=>(hash(m.name+":"+a.k)%13)-6);
    const mean = offs.reduce((x,y)=>x+y,0)/offs.length;
    const cen = offs.map(o=>o-mean);
    const maxUp = Math.max(...cen);
    const k = maxUp>0 ? Math.min(1, (99-base)/maxUp) : 1;
    m.at = {};
    ATTRS.forEach((a,i)=>m.at[a.k] = clamp(Math.round(base+cen[i]*k),60,99));
    // Ajuste fino: a soma das habilidades fecha exatamente em (nº de habilidades) × OVR (sem sobra de arredondamento).
    const forte = PONTO_FORTE[m.name];
    if(forte) m.at[forte] = Math.min(99, base+9);
    let falta = ATTRS.length*base - ATTRS.reduce((t,a)=>t+m.at[a.k],0);
    const ordem = ATTRS.map((a,i)=>i).filter(i=>ATTRS[i].k!==forte).sort((x,y)=>cen[x]-cen[y]);
    const nO = ordem.length;
    for(let g=0; falta!==0 && g<200; g++){
      const i = falta>0 ? ordem[g%nO] : ordem[nO-1-(g%nO)];
      const v = m.at[ATTRS[i].k] + Math.sign(falta);
      if(v<=99 && v>=60){ m.at[ATTRS[i].k] = v; falta -= Math.sign(falta); }
    }
    Object.assign(m.at, HAB_FIXAS[m.name] || {});
    // OVR = média das 8 habilidades.
    m.ov = Math.round(ATTRS.reduce((t,a)=>t+m.at[a.k],0)/ATTRS.length);
    m.top = ATTRS.slice().sort((a,b)=>m.at[b.k]-m.at[a.k])[0];
    return m;
  }).sort((a,b)=>b.ov-a.ov || a.name.localeCompare(b.name));
})();
const MC = Object.fromEntries(MCS.map(m=>[m.name,m]));
