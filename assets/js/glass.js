/* =====================================================================
   glass.js: o marcador da navegação.

   Uma pílula fica atrás do link da seção em que você está e escorrega
   até o link que recebe mouse ou foco. Cada borda tem a sua mola: a
   da frente é firme, a de trás é frouxa. Na viagem a pílula estica um
   pouco, como um elástico, e assenta no tamanho do link ao chegar.

   O que ela NÃO faz (e a versão anterior fazia): deformar o texto de
   trás, afinar no meio, inclinar ou separar cores. O texto dos links
   fica sempre nítido; quem se mexe é só a pílula.

   Sem JavaScript, ou com movimento reduzido, os links funcionam igual.
   Com movimento reduzido a pílula troca de lugar sem viajar.
   ===================================================================== */
(() => {
  const nav = document.querySelector(".site-nav");
  const links = nav ? [...nav.querySelectorAll("a:not(.btn)")] : [];
  if (!links.length) return;

  // Mola: k = rigidez, z = amortecimento (1 = sem passar do ponto).
  const FRENTE = { k: 420, z: 0.82 };
  const TRAS = { k: 190, z: 0.9 };
  const SURGE = { k: 260, z: 1 };
  const APERTO = { k: 600, z: 0.7 };
  const PAD = 12; // sobra da pílula de cada lado do texto (px)

  const reduz = matchMedia("(prefers-reduced-motion: reduce)");
  const pill = document.createElement("span");
  pill.className = "nav-pill";
  pill.setAttribute("aria-hidden", "true");
  nav.prepend(pill);

  const mola = () => ({ x: 0, v: 0, t: 0 });
  const L = mola(), R = mola(), VIS = mola(), P = mola();
  let hover = null, foco = null, secao = links.find((a) => a.getAttribute("aria-current") === "page") || null;
  let ativo = null, raf = 0, t0 = 0;

  const alvo = () => foco || hover || secao;
  const bordas = (a) => ({ l: a.offsetLeft - PAD, r: a.offsetLeft + a.offsetWidth + PAD });

  function passo(m, c, dt) {
    const amort = 2 * c.z * Math.sqrt(c.k);
    for (let i = 0; i < 2; i++) { const h = dt / 2; m.v += ((m.t - m.x) * c.k - m.v * amort) * h; m.x += m.v * h; }
  }

  function mira() {
    const a = alvo();
    if (a !== ativo) { ativo?.classList.remove("is-on"); a?.classList.add("is-on"); ativo = a; }
    VIS.t = a ? 1 : 0;
    if (!a) return;
    const { l, r } = bordas(a);
    if (VIS.x < 0.05) { L.x = l; R.x = r; L.v = R.v = 0; } // aparece no lugar, não voa de longe
    L.t = l; R.t = r;
  }

  function desenha() {
    const w = Math.max(R.x - L.x, 0);
    pill.style.transform = `translate3d(${L.x.toFixed(2)}px, -50%, 0) scale(${(1 - P.x * 0.05).toFixed(3)})`;
    pill.style.width = `${w.toFixed(2)}px`;
    pill.style.opacity = Math.min(1, Math.max(0, VIS.x)).toFixed(3);
  }

  const parado = () => [L, R, VIS, P].every((m) => Math.abs(m.x - m.t) < 0.05 && Math.abs(m.v) < 0.05);

  function quadro(t) {
    raf = 0;
    const dt = Math.min(1 / 30, Math.max(0, (t - t0) / 1000));
    t0 = t;
    const dir = Math.sign((L.t + R.t) / 2 - (L.x + R.x) / 2);
    passo(L, dir < 0 ? FRENTE : TRAS, dt);
    passo(R, dir > 0 ? FRENTE : TRAS, dt);
    passo(VIS, SURGE, dt);
    passo(P, APERTO, dt);
    desenha();
    if (parado()) { [L, R, VIS, P].forEach((m) => { m.x = m.t; m.v = 0; }); desenha(); }
    else raf = requestAnimationFrame(quadro);
  }

  function acorda() {
    mira();
    if (reduz.matches) { [L, R, VIS, P].forEach((m) => { m.x = m.t; m.v = 0; }); desenha(); return; }
    if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(quadro); }
  }

  // ---------- Entradas ----------
  const linkDe = (e) => { const a = e.target.closest?.("a"); return links.includes(a) ? a : null; };
  nav.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") { hover = linkDe(e); acorda(); } });
  nav.addEventListener("pointerleave", () => { hover = null; acorda(); });
  nav.addEventListener("focusin", (e) => { const a = linkDe(e); if (a?.matches(":focus-visible")) { foco = a; acorda(); } });
  nav.addEventListener("focusout", () => { foco = null; acorda(); });
  nav.addEventListener("pointerdown", (e) => { if (linkDe(e)) { P.t = 1; acorda(); } });
  addEventListener("pointerup", () => { if (P.t) { P.t = 0; acorda(); } });

  // ---------- Seção atual (só nos links que apontam para esta página) ----------
  const porId = new Map();
  links.forEach((a) => {
    const u = new URL(a.href, location.href);
    if (u.pathname === location.pathname && u.hash.length > 1) porId.set(u.hash.slice(1), a);
  });
  if (porId.size && "IntersectionObserver" in window) {
    const dentro = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? dentro.add(e.target.id) : dentro.delete(e.target.id)));
      const a = [...porId].filter(([id]) => dentro.has(id)).map(([, a]) => a).pop() || null;
      if (a !== secao) { secao = a; acorda(); }
    }, { rootMargin: "-40% 0px -55% 0px" });
    porId.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  // Fonte trocando ou janela mudando de tamanho mudam a largura dos links: remede sem animar.
  const remede = () => { mira(); [L, R].forEach((m) => { m.x = m.t; m.v = 0; }); desenha(); };
  new ResizeObserver(remede).observe(nav);
  document.fonts?.ready.then(remede);
  reduz.addEventListener("change", acorda);
  remede(); VIS.x = VIS.t; desenha();
})();
