/* ============================================================
   DJ WESS · configuração
   Troque só os valores abaixo quando o DJ mandar os dados reais.
   Campo vazio = aparece como espaço reservado [A DEFINIR].
   ============================================================ */
const CONFIG = {
  whatsapp: "5518991221923",                      // só números, com DDI e DDD
  mensagemWhatsapp: "Olá, Wess! Vi seu site e quero um orçamento para um evento. Data:  · Cidade:  · Tipo de evento: ",
  email: "weslerdj@hotmail.com",
  instagram: "djwess_weslerhess",                 // usuário sem @
  soundcloud: "https://soundcloud.com/weslerdj",  // perfil
  soundcloudFaixa: "https://soundcloud.com/weslerdj", // o player toca o perfil (faixas mais recentes)
  spotify: "https://open.spotify.com/artist/49b3RmFKHrfDUonqpn2Ymr", // perfil de artista
};

/* Ao vivo · vídeos do Instagram.
   Quando os MP4 chegarem em Entrada/Videos, eles são preparados em assets/videos/ e entram em "src" e "poster".
   Sem "src", o card vira um atalho para o post no Instagram. */
const VIDEOS = [
  { titulo: "Ao vivo · pista ao ar livre", post: "https://instagram.com/djwess_weslerhess", src: "assets/videos/aovivo-06.mp4", poster: "assets/videos/aovivo-06.webp" },
  { titulo: "Ao vivo · na cabine", post: "https://instagram.com/djwess_weslerhess", src: "assets/videos/aovivo-07.mp4", poster: "assets/videos/aovivo-07.webp" },
  { titulo: "Ao vivo · set", post: "https://instagram.com/djwess_weslerhess", src: "assets/videos/aovivo-08.mp4", poster: "assets/videos/aovivo-08.webp" },
  { titulo: "Ao vivo · telão", post: "https://www.instagram.com/p/DVDtPuNAHSp/", src: "assets/videos/aovivo-01.mp4", poster: "assets/videos/aovivo-01.webp" },
  { titulo: "Café da manhã · Carnatech", post: "https://www.instagram.com/p/DQ1heTcADZ8/", src: "assets/videos/aovivo-02.mp4", poster: "assets/videos/aovivo-02.webp" },
  { titulo: "Pista cheia", post: "https://www.instagram.com/p/Ddxk9iOACex/", src: "assets/videos/aovivo-03.mp4", poster: "assets/videos/aovivo-03.webp" },
  { titulo: "DJ Wess ao vivo", post: "https://www.instagram.com/p/DVWAOMxAIF7/", src: "assets/videos/aovivo-05.mp4", poster: "assets/videos/aovivo-05.webp" },
];

/* Trajetória · exatamente como o DJ informou (sem datas inventadas) */
const TRAJETORIA = [
  { nome: "Discoteca São Vicente", periodo: "4 anos", texto: "Início da trajetória profissional." },
  { nome: "Bar Barril", periodo: "2 anos", destaque: true },
  { nome: "Mirante Bar", periodo: "1 ano e meio", destaque: true },
  { nome: "Domingueira do Corinthians", periodo: "3 meses" },
  { nome: "VM Eventos", periodo: "2005 — 2013", texto: "Parceria em eventos sociais." },
  { nome: "Grupo Cervejaria Avenida", periodo: "2010 — hoje", texto: "Parceria iniciada em 2010, mantida até hoje.", atual: true },
  { nome: "Ibizaa Eventos", periodo: "2017 — 2020", texto: "Responsável pelo som dos eventos, em Birigui." },
];

/* ============================================================ */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const A_DEFINIR = (o) => `[${o} a definir]`;

/* Links */
function linkDe(tipo) {
  if (tipo === "whatsapp" && CONFIG.whatsapp)
    return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(CONFIG.mensagemWhatsapp)}`;
  if (tipo === "email" && CONFIG.email) return `mailto:${CONFIG.email}`;
  if (tipo === "instagram" && CONFIG.instagram) return `https://instagram.com/${CONFIG.instagram}`;
  if (tipo === "soundcloud" && CONFIG.soundcloud) return CONFIG.soundcloud;
  if (tipo === "spotify" && CONFIG.spotify) return CONFIG.spotify;
  return null;
}
const textoDe = {
  email: () => CONFIG.email || A_DEFINIR("e-mail"),
  instagram: () => (CONFIG.instagram ? "@" + CONFIG.instagram : A_DEFINIR("Instagram")),
  soundcloud: () => (CONFIG.soundcloud ? CONFIG.soundcloud.replace(/^https?:\/\/(www\.)?/, "") : A_DEFINIR("link")),
  spotify: () => (CONFIG.spotify ? "WessHess no Spotify" : A_DEFINIR("link")),
};
$$("[data-link]").forEach((a) => {
  const tipo = a.dataset.link;
  const url = linkDe(tipo);
  if (url) a.href = url;
  else {
    if (tipo !== "whatsapp") a.classList.add("pendente");
    a.removeAttribute("target");
    if (tipo === "whatsapp") a.href = "#booking";
    a.title = "Placeholder: " + tipo + " ainda não informado";
  }
  if (a.dataset.texto) a.textContent = textoDe[a.dataset.texto]();
});

/* Trajetória */
$("#linha").innerHTML = TRAJETORIA.map((t, i) => `
  <li class="marco revela${t.destaque ? " marco--destaque" : ""}${t.atual ? " marco--atual" : ""}">
    <span class="marco-num">${String(i + 1).padStart(2, "0")}</span>
    <div>
      <p class="marco-periodo">${t.periodo}${t.atual ? ' <em>Residência atual</em>' : ""}${t.destaque ? ' <em>Residência</em>' : ""}</p>
      <h3 class="marco-nome">${t.nome}</h3>
      ${t.texto ? `<p class="marco-texto">${t.texto}</p>` : ""}
    </div>
  </li>`).join("");

/* Som: player do lançamento "Let Go" (Spotify) + botões para Spotify e SoundCloud */

/* Ao vivo · Video Slide Show (com MP4) ou atalhos para os posts do Instagram (sem MP4) */
const aoVivo = $("#aovivo-videos");
if (aoVivo) {
  const comArquivo = VIDEOS.filter((v) => v.src);
  if (comArquivo.length) {
    aoVivo.dataset.cx = "video-slide-show";
    Object.assign(aoVivo.dataset, { auto: "6", formato: "9/16", largura: "300", espaco: "40" });
    aoVivo.innerHTML = comArquivo.map((v) =>
      `<video data-item src="${v.src}" poster="${v.poster}" title="${v.titulo}" playsinline muted loop preload="metadata"></video>`).join("");
  } else {
    aoVivo.classList.add("aovivo-atalhos");
    aoVivo.innerHTML = VIDEOS.map((v, i) => `
      <a class="aovivo-card revela" href="${v.post}" target="_blank" rel="noopener" aria-label="Assistir ${v.titulo} no Instagram">
        <span class="aovivo-num">${String(i + 1).padStart(2, "0")}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
        <span class="aovivo-txt">Assistir no Instagram ↗</span>
      </a>`).join("");
  }
}

/* Linha do tempo: a linha dourada acende conforme a rolagem */
const linhaEl = $("#linha");
const progresso = () => {
  const r = linhaEl.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
  linhaEl.style.setProperty("--progresso", p.toFixed(3));
  $$(".marco", linhaEl).forEach((m) => {
    const mr = m.getBoundingClientRect();
    m.classList.toggle("aceso", mr.top < innerHeight * .6);
  });
};
addEventListener("scroll", progresso, { passive: true }); progresso();

/* Cabeçalho ao rolar */
const topo = $("#topo");
const aoRolar = () => topo.classList.toggle("rolado", scrollY > 40);
addEventListener("scroll", aoRolar, { passive: true }); aoRolar();

/* Menu mobile */
const btn = $(".topo-menu");
btn.addEventListener("click", () => {
  const aberto = topo.classList.toggle("aberto");
  btn.setAttribute("aria-expanded", aberto);
  btn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
});
$$("#menu a").forEach((a) => a.addEventListener("click", () => {
  topo.classList.remove("aberto"); btn.setAttribute("aria-expanded", false);
}));

/* Botão flutuante: some no hero e no booking */
const flutua = $(".flutua");
const atualizaFlutua = () => {
  const hero = $("#inicio").getBoundingClientRect();
  const book = $("#booking").getBoundingClientRect();
  flutua.classList.toggle("mostra", hero.bottom < innerHeight * 0.4 && book.top > innerHeight * 0.85);
};
addEventListener("scroll", atualizaFlutua, { passive: true });
addEventListener("resize", atualizaFlutua); atualizaFlutua();

/* Entradas discretas */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); }
}), { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
$$(".revela").forEach((el) => io.observe(el));

/* Menu ativo */
const links = $$("#menu a");
$$("main section[id]").forEach((s) => new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) links.forEach((l) => l.classList.toggle("ativo", l.hash === "#" + s.id));
}), { rootMargin: "-45% 0px -50% 0px" }).observe(s));

$("#ano").textContent = new Date().getFullYear();

/* Copiar release: bio + trajetória em texto puro, pronto para colar */
const btnCopiar = $("#copiar-release");
btnCopiar.addEventListener("click", async () => {
  const bio = $$(".sobre-bio p").map((p) => p.textContent.trim()).join("\n\n");
  const traj = TRAJETORIA.map((t) => `• ${t.nome} (${t.periodo})${t.texto ? " — " + t.texto : ""}`).join("\n");
  const texto = `DJ WESS — Release\n\n${bio}\n\nTrajetória:\n${traj}`;
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    const ta = Object.assign(document.createElement("textarea"), { value: texto });
    document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
  }
  const rot = $("span", btnCopiar);
  btnCopiar.classList.add("ok"); rot.textContent = "Release copiado ✓";
  setTimeout(() => { btnCopiar.classList.remove("ok"); rot.textContent = "Copiar release"; }, 2400);
});
