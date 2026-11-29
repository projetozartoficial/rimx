/* ==========================================================
   main.js — Início: liga os eventos, o aviso de cookies e a primeira tela
   ========================================================== */

document.addEventListener("DOMContentLoaded", ()=>{
  const app = document.getElementById("app");
  app.addEventListener("click", onAppClick);
  app.addEventListener("submit", e=>{ if(e.target.id==="nome-form"){ e.preventDefault(); startDraft(); } });
  applyConsent();
  renderConsent();
  render();
});
