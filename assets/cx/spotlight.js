/* Spotlight
   Uso (dentro de uma seção com position relative; conteúdo depois com z-index 1):
   <div data-cx="spotlight"></div>
   Opções: data-cor (cor da luz; padrão --texto. Ex.: "var(--acento)"),
           data-intensidade (0.21), data-grade (sim|nao, padrão sim), data-passo-grade (40). */
(function () {
  var n = 0;
  function preparar(el) {
    var area = el.parentElement;
    if (getComputedStyle(area).position === "static") area.style.position = "relative";
    el.classList.add("cx-spotlight");
    el.setAttribute("aria-hidden", "true");
    if (el.dataset.grade !== "nao") el.classList.add("cx-sp-grade");
    if (el.dataset.cor) el.style.setProperty("--cx-sp-cor", el.dataset.cor);
    if (el.dataset.passoGrade) el.style.setProperty("--cx-sp-passo", el.dataset.passoGrade + "px");
    var op = parseFloat(el.dataset.intensidade) || .21, id = "cx-sp-blur-" + (++n);
    el.innerHTML =
      '<svg viewBox="0 0 3787 2842" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<g filter="url(#' + id + ')"><ellipse cx="1924.71" cy="273.501" rx="1924.71" ry="273.501" fill="currentColor" fill-opacity="' + op + '" ' +
      'transform="matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)"/></g>' +
      '<defs><filter id="' + id + '" x="0.86" y="0.84" width="3785.16" height="2840.26" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">' +
      '<feGaussianBlur in="SourceGraphic" stdDeviation="151"/></filter></defs></svg>';
  }
  function iniciar() { document.querySelectorAll('[data-cx="spotlight"]').forEach(preparar); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
