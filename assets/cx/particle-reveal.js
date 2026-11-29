/* Particle Reveal · uso:
   <div data-cx="particle-reveal" data-src="assets/logo.png" data-alt="Nome do DJ"></div>
   Opções: data-modo (relativo|caber|preencher|fixo, padrão caber), data-escala (.5, no modo relativo),
           data-largura / data-altura (modo fixo, px), data-particulas (4000), data-tamanho (1.5),
           data-duracao (2.5 s), data-easing (linear|entrada|saida|entrada-saida|quique, padrão entrada-saida),
           data-cor (cor única; sem ela cada partícula pega a cor do pixel da imagem),
           data-gatilho (tela|carregar, padrão tela = começa quando aparece na tela),
           data-mouse (sim|nao, padrão nao = depois de montada, o cursor espalha as partículas).
   Recriado a partir das opções e do comportamento do "Particle" (Particle Reveal) do Framer; nenhum código copiado. */
(function () {
  var poucoMov = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = {
    linear: function (t) { return t; },
    entrada: function (t) { return t * t; },
    saida: function (t) { return t * (2 - t); },
    "entrada-saida": function (t) { return t < .5 ? 2 * t * t : -1 + (4 - 2 * t) * t; },
    quique: function (t) {
      var n = 7.5625, d = 2.75;
      if (t < 1 / d) return n * t * t;
      if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75;
      if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375;
      return n * (t -= 2.625 / d) * t + .984375;
    }
  };

  function carregar(src) {
    return new Promise(function (ok, erro) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = erro; i.src = src; });
  }

  function preparar(el) {
    var o = el.dataset;
    if (!o.src) return;
    el.classList.add("cx-particle-reveal");
    el.setAttribute("role", "img");
    if (o.alt) el.setAttribute("aria-label", o.alt);
    var cv = document.createElement("canvas"); cv.className = "cx-pr-cv"; cv.setAttribute("aria-hidden", "true");
    var img = document.createElement("img"); img.className = "cx-pr-img"; img.alt = ""; img.setAttribute("aria-hidden", "true"); img.src = o.src;
    el.appendChild(cv); el.appendChild(img);
    var ctx = cv.getContext("2d");
    var fonte = null, parts = [], raf = 0, t0 = 0, montado = false, mouse = null, rodando = false;
    var N = parseInt(o.particulas || 4000, 10), TAM = parseFloat(o.tamanho || 1.5), DUR = parseFloat(o.duracao || 2.5) * 1000;
    var ease = EASE[o.easing] || EASE["entrada-saida"];

    function caixaImagem(W, H) {
      var iw = fonte.naturalWidth, ih = fonte.naturalHeight, r = iw / ih, m = o.modo || "caber", w, h;
      if (m === "preencher") { w = W; h = H; }
      else if (m === "fixo") { w = parseFloat(o.largura || 400); h = parseFloat(o.altura || 400); }
      else if (m === "relativo") { w = W * parseFloat(o.escala || .5); h = w / r; }
      else { w = Math.min(W, H * r); h = w / r; }
      return { x: (W - w) / 2, y: (H - h) / 2, w: w, h: h };
    }

    function montar() {
      if (!fonte) return;
      var W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var b = caixaImagem(W, H);
      img.style.left = b.x + "px"; img.style.top = b.y + "px"; img.style.width = b.w + "px"; img.style.height = b.h + "px";
      // amostra a imagem no tamanho exibido
      var off = document.createElement("canvas"), sw = Math.max(1, Math.round(b.w * dpr)), sh = Math.max(1, Math.round(b.h * dpr));
      off.width = sw; off.height = sh;
      var oc = off.getContext("2d"); oc.drawImage(fonte, 0, 0, sw, sh);
      var d = oc.getImageData(0, 0, sw, sh).data;
      var passo = Math.max(1, Math.floor(Math.sqrt((sw * sh) / (N * 5))));
      var cand = [];
      for (var y = 0; y < sh; y += passo) for (var x = 0; x < sw; x += passo) {
        var i = (y * sw + x) * 4; if (d[i + 3] > 128) cand.push([x, y, d[i], d[i + 1], d[i + 2]]);
      }
      for (var k = cand.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = cand[k]; cand[k] = cand[j]; cand[j] = t; }
      cand = cand.slice(0, N);
      parts = cand.map(function (c) {
        var lado = Math.floor(Math.random() * 4), sx, sy;
        if (lado === 0) { sx = Math.random() * W; sy = -100; }
        else if (lado === 1) { sx = W + 100; sy = Math.random() * H; }
        else if (lado === 2) { sx = Math.random() * W; sy = H + 100; }
        else { sx = -100; sy = Math.random() * H; }
        var tx = b.x + c[0] / dpr, ty = b.y + c[1] / dpr;
        return { sx: sx, sy: sy, tx: tx, ty: ty, x: sx, y: sy, vx: 0, vy: 0, atraso: Math.random() * DUR * .5,
          cor: o.cor || "rgb(" + c[2] + "," + c[3] + "," + c[4] + ")" };
      });
      if (o.cor) { img.style.filter = "none"; img.classList.add("cx-pr-tinta"); el.style.setProperty("--cx-pr-cor", o.cor); }
    }

    function desenhar(agora) {
      var W = el.clientWidth, H = el.clientHeight, t = agora - t0;
      ctx.clearRect(0, 0, W, H);
      var total = DUR * 1.5, mexendo = 0;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!montado) {
          var q = Math.min(1, Math.max(0, (t - p.atraso) / DUR)), e = ease(q);
          p.x = p.sx + (p.tx - p.sx) * e; p.y = p.sy + (p.ty - p.sy) * e;
        } else {
          // depois de montada: o cursor afasta as partículas e elas voltam com mola
          if (mouse) {
            var dx = p.x - mouse.x, dy = p.y - mouse.y, dd = dx * dx + dy * dy, R = 70;
            if (dd < R * R) { var dist = Math.sqrt(dd) + .1, f = (1 - dist / R) * 3; p.vx += dx / dist * f; p.vy += dy / dist * f; }
          }
          p.vx += (p.tx - p.x) * .06; p.vy += (p.ty - p.y) * .06; p.vx *= .82; p.vy *= .82; p.x += p.vx; p.y += p.vy;
          mexendo = Math.max(mexendo, Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y));
        }
        ctx.fillStyle = p.cor; ctx.fillRect(p.x, p.y, TAM, TAM);
      }
      if (montado && !mouse && mexendo < .3) { rodando = false; return; }
      if (!montado) {
        var rev = Math.min(1, Math.max(0, (t - total * .8) / (total * .2)));
        img.style.opacity = rev; cv.style.opacity = o.mouse === "sim" ? 1 - rev * .999 : 1 - rev;
        if (t >= total) {
          montado = true; el.classList.add("cx-pr-pronto");
          img.style.opacity = 1;
          // fim: só a imagem original (com a textura dela) fica visível
          if (o.mouse !== "sim") { cv.style.opacity = 0; ctx.clearRect(0, 0, W, H); rodando = false; return; }
          cv.style.opacity = 0;
        }
      }
      raf = requestAnimationFrame(desenhar);
    }

    function iniciar() {
      if (!fonte) return;
      cancelAnimationFrame(raf); montado = false; el.classList.remove("cx-pr-pronto");
      montar();
      if (poucoMov) { img.style.opacity = 1; cv.style.opacity = 0; montado = true; el.classList.add("cx-pr-pronto"); return; }
      img.style.opacity = 0; cv.style.opacity = 1; t0 = performance.now(); rodando = true;
      raf = requestAnimationFrame(desenhar);
    }

    if (o.mouse === "sim" && !poucoMov) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
        if (montado) { cv.style.opacity = 1; img.style.opacity = 0; if (!rodando) { rodando = true; raf = requestAnimationFrame(desenhar); } }
      });
      el.addEventListener("pointerleave", function () {
        mouse = null;
        setTimeout(function () { if (!mouse && montado) { img.style.opacity = 1; cv.style.opacity = 0; } }, 900);
      });
    }

    carregar(o.src).then(function (im) {
      fonte = im;
      var comecou = false;
      function disparar() { if (!comecou) { comecou = true; iniciar(); } }
      if (o.gatilho === "carregar" || !("IntersectionObserver" in window)) disparar();
      else {
        montar(); img.style.opacity = 0;
        var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { disparar(); io.disconnect(); } }, { threshold: .35 });
        io.observe(el);
      }
      var largura = el.clientWidth, tm;
      new ResizeObserver(function () {
        if (!comecou || Math.abs(el.clientWidth - largura) < 2) return; largura = el.clientWidth;
        clearTimeout(tm); tm = setTimeout(iniciar, 200);
      }).observe(el);
    }).catch(function () { img.style.opacity = 1; });
  }

  function iniciarTodos() { document.querySelectorAll('[data-cx="particle-reveal"]').forEach(preparar); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciarTodos);
  else iniciarTodos();
})();
