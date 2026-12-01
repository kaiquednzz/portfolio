/* =====================================================================
   glass.js: a lente de vidro da navegação.

   Uma cápsula de vidro marca o link da seção atual e escorrega até o
   link que recebe mouse ou foco. Ela é elástica de verdade:
   - A FORMA é um caminho SVG recalculado a cada quadro. Cada ponta da
     cápsula tem a sua própria mola: a que vai na frente é firme, a que
     fica para trás é frouxa. A diferença estica o corpo, afina a altura
     e faz o meio "afunilar", como um gel sendo puxado.
   - A LUZ acompanha a forma: borda, brilho, sombra e (no Chromium) a
     refração dependem da tensão da mola. Parou de esticar, assenta.
   - Dá para arrastar: pointer capture, borracha nas pontas e, ao soltar,
     o link mais próximo é aberto. Sem arrastar, os links funcionam como
     sempre (teclado incluso). O vidro nunca é o único caminho.

   Arrastar na diagonal inclina a cápsula: o lado da frente segue o ponteiro na
   vertical, o de trás fica para trás. A tensão também liga uma separação
   cromática bem sutil nas bordas (só enquanto a lente estica).

   Estados: idle -> pressed -> dragging -> releasing -> settled.
   O laço de animação para sozinho quando tudo assenta.
   Movimento reduzido: a lente troca de lugar sem mola e sem deformar.

   Honestidade técnica: a refração do que está atrás (o texto dos links)
   só existe no Chromium, via backdrop-filter com mapa de deslocamento.
   Nos outros navegadores a lente é desfoque + brilho + borda, sem dobrar
   o conteúdo. Nada aqui é o renderizador privado da Apple.
   ===================================================================== */
(() => {
  const nav = document.querySelector(".site-nav");
  const links = nav ? [...nav.querySelectorAll("a:not(.btn)")] : [];
  if (!links.length) return;

  // Tudo que se ajusta fica aqui. Mola: k = rigidez, z = amortecimento (1 = sem sobra).
  const CFG = {
    padX: 9,                          // sobra da lente de cada lado do link (px)
    altura: 38,                       // altura em repouso (px)
    folga: { x: 18, y: 12 },          // área de desenho além do nav, para a lente crescer
    lider: { k: 340, z: 0.86 },       // ponta que vai na frente: firme
    seguidora: { k: 150, z: 0.74 },   // ponta que fica para trás: frouxa, é ela que estica (sobra pequena, mesmo em viagens longas)
    toque: { k: 480, z: 0.72 },       // "crescer" ao pressionar
    visivel: { k: 260, z: 1 },        // aparecer e sumir
    inclinar: { k: 260, z: 0.7 },     // a lente "deita" para onde o dedo puxa na vertical
    refracaoRepouso: 2.5, refracaoMax: 12, // força da refração: quase nada parada, mais forte esticando
    inclinaMax: 7,                    // px que o lado da frente sobe ou desce
    velMax: 1200,                     // px/s que contam como tensão máxima
    espremer: 0.16,                   // quanto a altura afina na tensão máxima
    afunilar: 0.22,                   // quanto o meio afunda na tensão máxima
    crescer: 0.1,                     // quanto a lente cresce ao pressionar
    borracha: 0.3, borrachaMax: 24,   // resistência fora dos limites ao arrastar
    limiarArrasto: 6,                 // px até um toque virar arrasto
    passoMax: 1 / 30                  // nunca simula mais que isso por quadro
  };
  const K = 0.5523; // aproximação de um quarto de elipse por Bézier

  const reduz = matchMedia("(prefers-reduced-motion: reduce)");
  const NS = "http://www.w3.org/2000/svg";
  const mk = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- DOM da lente ----------
  const gl = document.createElement("div");
  gl.className = "gl";
  gl.setAttribute("aria-hidden", "true");
  gl.dataset.state = "idle";
  const corpo = document.createElement("div");
  corpo.className = "gl-body";
  const svg = mk("svg", { class: "gl-svg" });
  const defs = mk("defs");
  const forma = mk("path", { id: "gl-forma" });
  const grad = mk("linearGradient", { id: "gl-borda", x1: "0", y1: "0", x2: "1", y2: "1" });
  [[0, "#fff", 1], [0.45, "#fff", 0.15], [0.6, "#2f4cf0", 0.12], [1, "#0d1014", 0.4]].forEach(([o, c, a]) =>
    grad.append(mk("stop", { offset: o, "stop-color": c, "stop-opacity": a })));
  const recorte = mk("clipPath", { id: "gl-dentro" }); recorte.append(mk("use", { href: "#gl-forma" }));
  const mascara = mk("mask", { id: "gl-fora", maskUnits: "userSpaceOnUse", x: "-200", y: "-200", width: "4000", height: "4000" });
  mascara.append(mk("rect", { x: "-200", y: "-200", width: "4000", height: "4000", fill: "#fff" }), mk("use", { href: "#gl-forma", fill: "#000" }));
  const borrao = mk("filter", { id: "gl-borrao", x: "-30%", y: "-60%", width: "160%", height: "240%" });
  borrao.append(mk("feGaussianBlur", { stdDeviation: "5" }));
  defs.append(forma, grad, recorte, mascara, borrao);
  const sombra = mk("g", { mask: "url(#gl-fora)" });
  const sombraUso = mk("use", { href: "#gl-forma", fill: "#0d1014", filter: "url(#gl-borrao)" });
  sombra.append(sombraUso);
  const sombraInterna = mk("use", { href: "#gl-forma", fill: "none", stroke: "#0d1014", "stroke-opacity": "0.14", "stroke-width": "4", "clip-path": "url(#gl-dentro)" });
  const borda = mk("use", { href: "#gl-forma", fill: "none", stroke: "url(#gl-borda)" });
  // Separação cromática: duas cópias da borda, deslocadas em lados opostos, só sob tensão.
  const cromaA = mk("use", { href: "#gl-forma", fill: "none", stroke: "#ff3d7f", "stroke-width": "1", opacity: "0" });
  const cromaB = mk("use", { href: "#gl-forma", fill: "none", stroke: "#2fa8ff", "stroke-width": "1", opacity: "0" });
  svg.append(defs, sombra, sombraInterna, cromaA, cromaB, borda);
  gl.append(corpo, svg);
  nav.append(gl);

  // Refração só no Chromium (onde o backdrop-filter aceita um filtro SVG). Mapa: a borda
  // empurra os pixels de trás para o centro, como o aro de uma lente.
  let desloc = null; // feDisplacementMap: a força da refração acompanha a tensão
  if (window.chrome && window.CSS && CSS.supports("backdrop-filter", "url(#gl-refrata)")) {
    const mapa = "data:image/svg+xml," + encodeURIComponent(
      "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='10' preserveAspectRatio='none'><defs><linearGradient id='g' x1='0' x2='1'>" +
      "<stop offset='0' stop-color='rgb(255,128,128)'/><stop offset='.28' stop-color='rgb(128,128,128)'/>" +
      "<stop offset='.72' stop-color='rgb(128,128,128)'/><stop offset='1' stop-color='rgb(0,128,128)'/></linearGradient></defs>" +
      "<rect width='100' height='10' fill='url(#g)'/></svg>");
    const f = mk("filter", { id: "gl-refrata", x: "0", y: "0", width: "100%", height: "100%", "color-interpolation-filters": "sRGB" });
    desloc = mk("feDisplacementMap", { in: "SourceGraphic", in2: "mapa", scale: String(CFG.refracaoRepouso), xChannelSelector: "R", yChannelSelector: "B" });
    f.append(mk("feImage", { href: mapa, preserveAspectRatio: "none", result: "mapa" }), desloc);
    defs.append(f);
    gl.classList.add("gl-refrata");
  }

  // ---------- Estado e física ----------
  const mola = (x = 0) => ({ x, v: 0, t: x });
  const L = mola(), R = mola(), PRESS = mola(), VIS = mola(), Y = mola();
  let tensao = 0, W = 0, H = 0, hx = 0, lado = 0;
  let hover = null, foco = null, repouso = null, ativo = null;
  let toque = null, arrasto = null, suprime = false, raf = 0, t0 = 0;

  const estado = (s) => { if (gl.dataset.state !== s) gl.dataset.state = s; };
  const centro = (a) => a.offsetLeft + a.offsetWidth / 2;
  const vizinho = (cx) => links.reduce((m, a) => (Math.abs(centro(a) - cx) < Math.abs(centro(m) - cx) ? a : m), links[0]);
  const limita = (cx) => {
    const a = centro(links[0]), b = centro(links[links.length - 1]);
    if (cx < a) return a - Math.min(CFG.borrachaMax, (a - cx) * CFG.borracha);
    if (cx > b) return b + Math.min(CFG.borrachaMax, (cx - b) * CFG.borracha);
    return cx;
  };

  // Quem a lente persegue agora: arrasto > foco do teclado > mouse > seção atual.
  const alvoEl = () => (arrasto ? vizinho(arrasto.cx) : foco || hover || repouso);

  function mede() {
    const ok = nav.offsetWidth > 0 && links[0].offsetWidth > 0; // some no celular, onde os links se escondem
    gl.style.display = ok ? "" : "none";
    if (!ok) return;
    W = nav.offsetWidth + CFG.folga.x * 2; H = nav.offsetHeight + CFG.folga.y * 2;
    gl.style.cssText += `;left:${-CFG.folga.x}px;top:${-CFG.folga.y}px;width:${W}px;height:${H}px`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const el = alvoEl();
    if (el) { const { a, b } = bordas(el); L.x = L.t = a; R.x = R.t = b; L.v = R.v = 0; VIS.x = VIS.t = 1; }
    desenha();
  }

  function bordas(el) {
    const cx = arrasto ? limita(arrasto.cx) : centro(el), w = el.offsetWidth + CFG.padX * 2;
    return { a: cx - w / 2, b: cx + w / 2 };
  }

  const passo = (m, c, dt) => {
    const amort = 2 * c.z * Math.sqrt(c.k), n = 2, h = dt / n;
    for (let i = 0; i < n; i++) { m.v += ((m.t - m.x) * c.k - m.v * amort) * h; m.x += m.v * h; }
  };

  function avanca(dt) {
    const el = alvoEl();
    if (el !== ativo) { if (ativo) ativo.classList.remove("gl-on"); if (el) el.classList.add("gl-on"); ativo = el; }
    if (el) {
      const { a, b } = bordas(el);
      if (VIS.x < 0.02) { L.x = a; R.x = b; L.v = R.v = 0; } // aparece no lugar, sem voar de longe
      L.t = a; R.t = b;
    }
    VIS.t = el ? 1 : 0;
    PRESS.t = toque ? 1 : 0;
    Y.t = arrasto ? clamp((arrasto.cy - nav.offsetHeight / 2) * 0.5, -CFG.inclinaMax, CFG.inclinaMax) : 0;

    if (reduz.matches) { // sem mola, sem deformar: só troca de lugar
      [L, R, PRESS, VIS, Y].forEach((m) => { m.x = m.t; m.v = 0; });
      tensao = 0;
      return;
    }
    const dir = Math.sign((L.t + R.t) / 2 - (L.x + R.x) / 2);
    lado = dir;
    passo(L, dir < 0 ? CFG.lider : CFG.seguidora, dt);
    passo(R, dir > 0 ? CFG.lider : CFG.seguidora, dt);
    passo(PRESS, CFG.toque, dt);
    passo(VIS, CFG.visivel, dt);
    passo(Y, CFG.inclinar, dt);
    const bruto = clamp(Math.max(Math.abs(L.v), Math.abs(R.v)) / CFG.velMax, 0, 1);
    tensao += (bruto - tensao) * Math.min(1, dt * 16);
  }

  const assentou = () => [L, R, PRESS, VIS, Y].every((m) => Math.abs(m.x - m.t) < 0.05 && Math.abs(m.v) < 0.05) && tensao < 0.01;

  // Cápsula com topo e base que podem afundar no meio (pinch). Cada ponta tem o seu centro
  // vertical (cyl, cyr): é a diferença entre eles que inclina a lente. Origem em xl.
  function caminho(xl, xr, cyl, cyr, hh, pinch) {
    const w = xr - xl, rx = Math.min(hh, w / 2), m = (xl + xr) / 2, cm = (cyl + cyr) / 2, f = (n) => n.toFixed(2);
    return `M${f(xl + rx)} ${f(cyl - hh)}Q${f(m)} ${f(cm - hh + 2 * pinch)} ${f(xr - rx)} ${f(cyr - hh)}` +
      `C${f(xr - rx + K * rx)} ${f(cyr - hh)} ${f(xr)} ${f(cyr - K * hh)} ${f(xr)} ${f(cyr)}` +
      `C${f(xr)} ${f(cyr + K * hh)} ${f(xr - rx + K * rx)} ${f(cyr + hh)} ${f(xr - rx)} ${f(cyr + hh)}` +
      `Q${f(m)} ${f(cm + hh - 2 * pinch)} ${f(xl + rx)} ${f(cyl + hh)}` +
      `C${f(xl + rx - K * rx)} ${f(cyl + hh)} ${f(xl)} ${f(cyl + K * hh)} ${f(xl)} ${f(cyl)}` +
      `C${f(xl)} ${f(cyl - K * hh)} ${f(xl + rx - K * rx)} ${f(cyl - hh)} ${f(xl + rx)} ${f(cyl - hh)}Z`;
  }

  let ultimaRef = -1;
  function desloca(v) { if (Math.abs(v - ultimaRef) > 0.15) { ultimaRef = v; desloc.setAttribute("scale", v.toFixed(1)); } }

  function desenha() {
    if (!W) return;
    const mx = CFG.folga.x, cy = H / 2, p = PRESS.x, s = tensao;
    const hh = (CFG.altura / 2) * (1 - CFG.espremer * s + CFG.crescer * p);
    const xl = L.x + mx - p * 4, xr = R.x + mx + p * 4, w = Math.max(xr - xl, 2 * hh);
    const pinch = CFG.afunilar * hh * s;
    // lado da frente segue a inclinação inteira; o de trás só um pouco
    const cyl = cy + Y.x * (lado < 0 ? 1 : lado > 0 ? 0.35 : 0.7), cyr = cy + Y.x * (lado > 0 ? 1 : lado < 0 ? 0.35 : 0.7);
    forma.setAttribute("d", caminho(xl, xl + w, cyl, cyr, hh, pinch));
    corpo.style.translate = `${xl}px 0`;
    corpo.style.width = `${w}px`;
    corpo.style.clipPath = `path("${caminho(0, w, cyl, cyr, hh, pinch)}")`;
    // A luz acompanha a forma: mais tensão, borda mais viva e sombra mais funda.
    gl.style.setProperty("--s", s.toFixed(3));
    gl.style.setProperty("--p", p.toFixed(3));
    gl.style.setProperty("--hx", `${clamp(hx + mx - xl, 0, w).toFixed(1)}px`);
    // A opacidade vai nos filhos: opacity < 1 no contêiner o transformaria num "backdrop root"
    // e o backdrop-filter do corpo deixaria de enxergar o que está atrás.
    corpo.style.opacity = svg.style.opacity = clamp(VIS.x, 0, 1).toFixed(3);
    borda.setAttribute("stroke-width", (1.2 + 0.7 * s).toFixed(2));
    borda.style.opacity = (0.8 + 0.2 * s).toFixed(2);
    if (desloc) desloca(CFG.refracaoRepouso + (CFG.refracaoMax - CFG.refracaoRepouso) * clamp(s + p * 0.4, 0, 1));
    const croma = clamp((s - 0.12) / 0.5, 0, 1);
    cromaA.setAttribute("opacity", (croma * 0.5).toFixed(2)); cromaA.setAttribute("transform", `translate(${(-0.5 - 1.1 * s).toFixed(2)} 0)`);
    cromaB.setAttribute("opacity", (croma * 0.5).toFixed(2)); cromaB.setAttribute("transform", `translate(${(0.5 + 1.1 * s).toFixed(2)} 0)`);
    sombraUso.setAttribute("transform", `translate(0 ${(4 + 3 * p + 4 * s).toFixed(2)})`);
    sombraUso.setAttribute("fill-opacity", (0.2 + 0.16 * s + 0.06 * p).toFixed(3));
  }

  function quadro(t) {
    raf = 0;
    avanca(clamp((t - t0) / 1000, 0, CFG.passoMax)); // o primeiro quadro pode chegar "antes" do t0
    t0 = t;
    desenha();
    if (assentou()) {
      [L, R, PRESS, VIS, Y].forEach((m) => { m.x = m.t; m.v = 0; }); tensao = 0; desenha();
      estado(toque ? gl.dataset.state : arrasto ? "dragging" : "settled");
    } else raf = requestAnimationFrame(quadro); // continua só enquanto algo ainda se mexe
  }
  function acorda() {
    if (reduz.matches) { avanca(0); desenha(); estado("settled"); return; }
    if (!toque && !arrasto) estado("releasing"); // mola em voo (hover, foco ou soltura)
    if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(quadro); }
  }

  // ---------- Entradas ----------
  const linkDe = (e) => { const a = e.target.closest && e.target.closest("a:not(.btn)"); return a && links.includes(a) ? a : null; };

  nav.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse" && !toque) { hover = linkDe(e); acorda(); } });
  nav.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !toque) { hover = null; acorda(); } });
  nav.addEventListener("focusin", (e) => { const a = linkDe(e); if (a && a.matches(":focus-visible")) { foco = a; acorda(); } });
  nav.addEventListener("focusout", () => { foco = null; acorda(); });

  // Um <a> é arrastável por padrão: o navegador iniciaria um drag-and-drop de link, cancelaria o
  // ponteiro (pointercancel) e a lente nunca chegaria a ser arrastada.
  links.forEach((a) => { a.draggable = false; });
  nav.addEventListener("dragstart", (e) => e.preventDefault());

  nav.addEventListener("pointerdown", (e) => {
    const a = linkDe(e);
    if (e.button !== 0 || !a) return;
    suprime = false;
    toque = { id: e.pointerId, x0: e.clientX, a, arrastando: false };
    estado("pressed"); acorda();
  });
  nav.addEventListener("pointermove", (e) => {
    const r = nav.getBoundingClientRect();
    hx = e.clientX - r.left;
    if (!toque || e.pointerId !== toque.id) return;
    if (!toque.arrastando && Math.abs(e.clientX - toque.x0) > CFG.limiarArrasto) {
      toque.arrastando = true;
      try { nav.setPointerCapture(e.pointerId); } catch (_) { /* sem captura, o arrasto ainda funciona dentro do nav */ }
      estado("dragging");
    }
    if (toque.arrastando) { arrasto = { cx: e.clientX - r.left, cy: e.clientY - r.top }; acorda(); }
    else if (!raf) desenha();
  });
  const solta = (e, cancelado) => {
    if (!toque || e.pointerId !== toque.id) return;
    const t = toque, alvo = arrasto && !cancelado ? vizinho(limita(arrasto.cx)) : null;
    toque = null; arrasto = null;
    estado("releasing"); acorda();
    suprime = false;
    if (alvo && alvo !== t.a) alvo.click(); // soltar sobre outro link = escolher esse link
    if (t.arrastando) { // arrastar não pode disparar o clique nativo do link de onde saiu
      suprime = true;
      setTimeout(() => { suprime = false; }, 300);
    }
  };
  nav.addEventListener("pointerup", (e) => solta(e, false));
  nav.addEventListener("pointercancel", (e) => solta(e, true));
  // No toque o navegador captura o ponteiro no link; ao passar a captura para a nav, o link "perde"
  // a dele e o evento sobe até aqui. Só a perda da captura da própria nav cancela o arrasto.
  nav.addEventListener("lostpointercapture", (e) => { if (e.target === nav) solta(e, true); });
  nav.addEventListener("click", (e) => { if (suprime) { e.preventDefault(); e.stopPropagation(); suprime = false; } }, true);

  // ---------- Seção atual ----------
  const atual = links.find((a) => a.getAttribute("aria-current") === "page");
  if (atual) repouso = atual;
  const porId = new Map(links.filter((a) => /^#.+/.test(a.getAttribute("href") || "")).map((a) => [a.getAttribute("href").slice(1), a]));
  if (porId.size && "IntersectionObserver" in window) {
    const dentro = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? dentro.add(e.target.id) : dentro.delete(e.target.id)));
      const a = links.filter((l) => dentro.has((l.getAttribute("href") || "").slice(1))).pop() || null;
      if (a !== repouso) { repouso = a; acorda(); }
    }, { rootMargin: "-40% 0px -55% 0px" });
    porId.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  new ResizeObserver(() => { mede(); acorda(); }).observe(nav);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { mede(); acorda(); });
  reduz.addEventListener("change", acorda);
  mede(); acorda();
})();
