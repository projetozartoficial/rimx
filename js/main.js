/* ==========================================================
   main.js — Início: liga os eventos, o aviso de cookies e a primeira tela
   ========================================================== */

document.addEventListener("DOMContentLoaded", ()=>{
  const app = document.getElementById("app");
  app.addEventListener("click", onAppClick);
  app.addEventListener("submit", e=>{
    if(e.target.id==="nome-form"){ e.preventDefault(); startDraft(); }
    if(e.target.id==="car-form"){
      e.preventDefault();
      const est = document.querySelector('input[name="car-estilo"]:checked');
      const erro = carNovo(document.getElementById("car-nome").value, document.getElementById("car-uf").value, est && est.value);
      if(erro){ const el = document.getElementById("car-erro"); el.textContent = erro; document.getElementById("car-nome").focus(); }
    }
  });
  applyConsent();
  renderConsent();
  render();
});
