/* =====================================================================
   home.js: a lente da abertura e as cenas da home.

   LENTE. A folha mostra um site em rascunho. Uma lente de vidro segue o
   mouse (no celular passeia sozinha e pode ser arrastada) e revela, por
   baixo, o mesmo site pronto e levemente ampliado. A lente é uma forma de
   verdade, não um círculo escalado: o contorno estica na direção em que
   ela corre, afina dos lados e volta com uma mola quando para. A borda
   acende conforme a tensão. "Ver pronto" abre a lente até cobrir tudo.
   O que é real e o que é aproximação: a ampliação acontece de fato no
   conteúdo sob a lente (é o mesmo site, controlado por nós). Não há
   refração do resto da página.

   CENAS. Cada situação entra em ondas quando chega na tela e o site de
   exemplo se monta bloco a bloco: rascunho, depois a tinta.

   Sem JavaScript: o site pronto aparece inteiro e as cenas já vêm prontas.
   Movimento reduzido: a lente fica parada e as cenas aparecem montadas.
   ===================================================================== */
(() => {
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seguro = (nome, fn) => {
    try { fn(); } catch (erro) {
      console.error(`[home.js] ${nome}:`, erro);
      document.querySelectorAll(".cena").forEach((c) => { c.classList.add("is-on"); c.dataset.phase = "cor"; });
    }
  };

  seguro("lente", () => {
    const folha = document.getElementById("folha");
    if (!folha || !CSS.supports("clip-path", 'path("M0 0L1 0L1 1Z")')) return;
    const tela = folha.querySelector(".folha-tela");
    const pronto = tela.querySelector(".pronto");
    const site = pronto.querySelector(".site");
    const svg = tela.querySelector(".lente");
    const caminhos = [...svg.querySelectorAll("path")];
    const ver = folha.querySelector(".folha-ver");

    // O rascunho é uma cópia do site pronto: mesma grade, outro acabamento (home.css).
    const rascunho = pronto.cloneNode(true);
    rascunho.className = "camada rascunho";
    tela.prepend(rascunho);
    folha.classList.add("is-viva");
    ver.hidden = false;

    // ---------- Ajustes ----------
    // Mola: k = rigidez, z = amortecimento (abaixo de 1 passa um pouco do ponto).
    const POS = { k: 180, z: 0.76 };     // o corpo da lente indo atrás do cursor
    const RAIO = { k: 230, z: 0.72 };    // crescer, apertar, abrir tudo
    const ESTICA = { k: 300, z: 0.46 };  // o esticão e o balanço ao parar
    const R_BASE = 0.165;   // raio da lente, em fração da largura da folha
    const R_APERTO = 0.86;  // raio ao pressionar
    const ESTICA_MAX = 0.4; // esticão máximo (0,4 = 40% mais comprida)
    const VEL_CHEIA = 2000; // velocidade (px/s) que dá o esticão máximo
    const BOJO = 0.22;      // a frente fica mais cheia que a traseira
    const LUPA = 1.08;      // ampliação dentro da lente
    const PONTOS = 48;      // pontos do contorno
    const VOLTA_MOUSE = 1400, VOLTA_TOQUE = 2600; // ms até voltar a passear

    const mola = (x) => ({ x, v: 0, t: x });
    const X = mola(0), Y = mola(0), R = mola(0), S = mola(0);
    let W = 1, H = 1, dx = 1, dy = 0, raf = 0, t0 = 0, tPasseio = 0, volta = 0;
    let modo = "passeio", cheio = false, apertado = false, arrastando = false, visivel = true;

    function passo(m, c, dt) {
      m.v += ((m.t - m.x) * c.k - m.v * 2 * c.z * Math.sqrt(c.k)) * dt;
      m.x += m.v * dt;
    }

    function mede() {
      const w = tela.clientWidth, h = tela.clientHeight;
      if (!w || !h) return;
      // Mudou o tamanho: a lente fica no mesmo lugar relativo, sem viajar.
      [X, Y].forEach((m, i) => { const f = i ? h / H : w / W; m.x *= f; m.t *= f; });
      R.x *= w / W;
      W = w; H = h;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    }

    // Raio de "Ver pronto": o bastante para cobrir o canto mais distante.
    const raioCheio = () => Math.max(Math.hypot(X.x, Y.x), Math.hypot(W - X.x, Y.x), Math.hypot(X.x, H - Y.x), Math.hypot(W - X.x, H - Y.x)) * 1.08;
    const raioAlvo = () => (cheio ? raioCheio() : W * R_BASE * (apertado ? R_APERTO : 1));

    // Passeio: uma curva de Lissajous lenta, sempre dentro da folha.
    function passeio(t) {
      const u = (t - tPasseio) / 1000;
      X.t = W * (0.55 + 0.27 * Math.sin(u * 0.5));
      Y.t = H * (0.5 + 0.24 * Math.sin(u * 0.77 + 1.1));
    }

    // O contorno: uma elipse alongada na direção do movimento (a área quase não
    // muda: estica de um lado, afina do outro), com a frente um pouco mais cheia.
    // Passa por pontos médios usando cada ponto como controle: curva sem quinas.
    function contorno() {
      const r = Math.max(0, R.x);
      if (r < 0.5) return "M0 0Z";
      const s = Math.max(-0.25, Math.min(S.x, ESTICA_MAX + 0.2));
      const a = r * (1 + s), b = r / (1 + s);
      const ang = Math.atan2(dy, dx);
      const p = [];
      for (let i = 0; i < PONTOS; i++) {
        const th = (i / PONTOS) * Math.PI * 2, c = Math.cos(th - ang), sn = Math.sin(th - ang);
        const rr = (1 / Math.hypot(c / a, sn / b)) * (1 + BOJO * s * c);
        p.push([X.x + rr * Math.cos(th), Y.x + rr * Math.sin(th)]);
      }
      const meio = (u, v) => `${((u[0] + v[0]) / 2).toFixed(1)} ${((u[1] + v[1]) / 2).toFixed(1)}`;
      let d = `M${meio(p[PONTOS - 1], p[0])}`;
      for (let i = 0; i < PONTOS; i++) d += `Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${meio(p[i], p[(i + 1) % PONTOS])}`;
      return d + "Z";
    }

    function desenha() {
      const d = contorno();
      pronto.style.clipPath = `path("${d}")`;
      caminhos.forEach((c) => c.setAttribute("d", d));
      // A lupa some conforme a lente cresce: aberta por inteiro, o site fica no tamanho real.
      const base = W * R_BASE, lupa = 1 + (LUPA - 1) * Math.max(0, Math.min(1, 1 - (R.x - base) / (base * 2)));
      site.style.transformOrigin = `${X.x.toFixed(1)}px ${Y.x.toFixed(1)}px`;
      site.style.transform = `scale(${lupa.toFixed(4)})`;
      svg.style.setProperty("--tensao", Math.min(1, Math.abs(S.x) / ESTICA_MAX).toFixed(3));
      svg.style.opacity = Math.min(1, R.x / 14).toFixed(3);
    }

    function quadro(t) {
      raf = 0;
      const dt = Math.min(1 / 30, Math.max(0, (t - t0) / 1000));
      t0 = t;
      if (modo === "passeio") passeio(t);
      R.t = raioAlvo();
      for (let i = 0; i < 2; i++) { const h = dt / 2; passo(X, POS, h); passo(Y, POS, h); passo(R, RAIO, h); }
      // Direção suavizada: virar a lente de repente faria o bojo "pular" de lado.
      const vel = Math.hypot(X.v, Y.v);
      if (vel > 25) { dx += (X.v / vel - dx) * 0.22; dy += (Y.v / vel - dy) * 0.22; }
      S.t = cheio ? 0 : Math.min(ESTICA_MAX, (vel / VEL_CHEIA) * ESTICA_MAX);
      for (let i = 0; i < 2; i++) passo(S, ESTICA, dt / 2);
      desenha();
      const parado = [X, Y, R, S].every((m) => Math.abs(m.x - m.t) < 0.2 && Math.abs(m.v) < 0.2);
      if (visivel && (modo === "passeio" || !parado)) raf = requestAnimationFrame(quadro);
    }

    function acorda() {
      if (reduz) { R.t = raioAlvo(); [X, Y, R, S].forEach((m) => { m.x = m.t; m.v = 0; }); S.x = 0; desenha(); return; }
      if (!raf && visivel) { t0 = performance.now(); raf = requestAnimationFrame(quadro); }
    }

    function voltaAPassear(ms) {
      clearTimeout(volta);
      volta = setTimeout(() => { modo = "passeio"; tPasseio = performance.now() - 2600; acorda(); }, ms);
    }

    const local = (e) => {
      const r = tela.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    };
    const segue = (e) => { clearTimeout(volta); modo = "mão"; [X.t, Y.t] = local(e); acorda(); };

    // ---------- Entradas ----------
    tela.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") segue(e); });
    tela.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || arrastando) segue(e); });
    tela.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") voltaAPassear(VOLTA_MOUSE); });
    tela.addEventListener("pointerdown", (e) => {
      apertado = true;
      if (e.pointerType !== "mouse") arrastando = true;
      segue(e);
    });
    const solta = () => {
      if (!apertado) return;
      apertado = false;
      if (arrastando) { arrastando = false; voltaAPassear(VOLTA_TOQUE); }
      acorda();
    };
    addEventListener("pointerup", solta);
    addEventListener("pointercancel", solta); // o toque virou rolagem da página

    ver.addEventListener("click", () => {
      cheio = !cheio;
      ver.setAttribute("aria-pressed", String(cheio));
      acorda();
    });

    // Fora da tela ou com a aba escondida, nada roda.
    const pausa = (sim) => { visivel = !sim; if (sim) { cancelAnimationFrame(raf); raf = 0; } else acorda(); };
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => pausa(!e.isIntersecting)).observe(tela);
    document.addEventListener("visibilitychange", () => pausa(document.hidden));
    new ResizeObserver(() => { mede(); if (reduz || !raf) desenha(); }).observe(tela);

    // ---------- Começo ----------
    mede();
    X.x = X.t = W * 0.66; Y.x = Y.t = H * 0.46;
    if (reduz) { R.t = R.x = W * R_BASE * 1.15; desenha(); return; }
    desenha();
    // A lente nasce depois que a abertura assentou, para não disputar com o título.
    setTimeout(() => { tPasseio = performance.now() - 4200; acorda(); }, 900);
  });

  seguro("cenas", () => {
    const cenas = [...document.querySelectorAll(".cena")];
    if (!cenas.length) return;
    if (reduz || !("IntersectionObserver" in window)) { cenas.forEach((c) => c.classList.add("is-on")); return; }
    cenas.forEach((c) => { c.dataset.phase = "idle"; });
    const monta = (c) => {
      c.classList.add("is-on");
      const blocos = c.querySelectorAll(".b").length;
      setTimeout(() => { c.dataset.phase = "wire"; }, 650);
      setTimeout(() => { c.dataset.phase = "cor"; }, 650 + blocos * 110 + 750);
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { io.unobserve(e.target); monta(e.target); }
    }), { threshold: 0.35 });
    cenas.forEach((c) => io.observe(c));
  });
})();
