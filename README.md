# RIMX, da Zart Jogos — simulador de batalha de rima

Jogo fan-made e gratuito de batalha de rima em trios: escale 3 MCs, dispute o torneio de 8 trios em MD5 (2 rounds livres + 3 X1), jogue o modo Selva (atributos escondidos) ou rejogue uma final real de 2017 a 2026. Um projeto do grupo Zart.

Feito na mesma base do VALX (padrão Zart: coroa, azul meia-noite, azul-escuro e preto).

## Estrutura

```
index.html            página (HTML semântico: <header>, <main>, <footer>) que carrega tudo
css/style.css         estilos (base Zart do VALX + componentes do RIMX)
img/favicon.png       ícone (coroa com o Z)
js/
  data/mcs.js         edições, Nacional, FMS, títulos extras e as 8 habilidades dos MCs
  game/chemistry.js   química entre MCs que já foram trio
  game/state.js       estado e salvamento local
  game/engine.js      motor dos rounds (Livre e X1) e narração
  game/flow.js        escalação, chave, edições históricas
  ui/screens.js       telas (HTML gerado)
  ui/legal.js         rodapé, aviso de cookies, páginas legais, leitor de tela e teclado
  ui/render.js        barra superior, render e cliques
  main.js             inicialização
tools/build.py        gera o jogo em um arquivo só (dist/index.html)
dist/index.html       jogo completo em UM arquivo
```

A ordem dos `<script>` no `index.html` importa: dados → regras → telas → legal → início.

## Habilidades dos MCs

Construção, Flow, Métrica, Ideologia, Gastação, Presença de Palco, Entrega e Punchline. Os títulos vêm de resultados públicos; os valores das habilidades são estimativas fictícias.

## Como publicar

- **Pasta completa:** suba `index.html`, `css/`, `js/` e `img/` para o repositório (GitHub Pages).
- **Um arquivo só:** rode `python3 tools/build.py` e suba `dist/index.html` como `index.html`.

## Padrão legal (checklist de 17 itens)

Política de Privacidade, Termos de Uso, Política de Reembolso e Cookies no rodapé; aviso de cookies com Aceitar/Recusar; Google Fonts só carrega depois do aceite; nenhum dado sai do aparelho; aviso de fan-made sem ligação oficial com batalhas, ligas ou MCs.
