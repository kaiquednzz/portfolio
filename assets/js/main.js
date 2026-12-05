/* =====================================================================
   main.js: comportamentos que valem para todas as páginas.
   O site funciona sem este arquivo. Ele só acrescenta movimento.
   ===================================================================== */

// Avisa o CSS que o JavaScript está ativo. Só a partir daqui algo pode
// começar escondido para depois aparecer (ver .js .reveal em motion.css).
document.documentElement.classList.add("js");

// Cada comportamento roda isolado: se um quebrar, os outros continuam e,
// principalmente, nada que começa escondido (.reveal, .split) fica preso
// invisível. É a "regra de prata" do motion.css levada a sério.
const seguro = (nome, fn) => {
  try { fn(); } catch (erro) {
    console.error(`[main.js] ${nome}:`, erro);
    document.querySelectorAll(".reveal, .split, .stack").forEach((el) => el.classList.add("is-in"));
  }
};
const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)");
const temMouseFino = matchMedia("(hover: hover) and (pointer: fine)");

seguro("bancada", () => {
const bench = document.querySelector(".workbench");
if (!bench) return;
{
  const button = bench.querySelector(".work-zoom");
  const help = bench.querySelector(".zoom-help");
  const lens = document.createElement("div");
  lens.className = "work-lens";
  lens.setAttribute("aria-hidden", "true");
  button.hidden = false;
  let x = 50, y = 50;

  function position(left, top) {
    x = Math.max(0, Math.min(100, left));
    y = Math.max(0, Math.min(100, top));
    lens.style.setProperty("--x", x + "%");
    lens.style.setProperty("--y", y + "%");
  }
  function closeLens() {
    lens.remove();
    button.setAttribute("aria-pressed", "false");
    help.hidden = true;
  }
  bench.addEventListener("change", closeLens);
  button.addEventListener("click", () => {
    if (lens.isConnected) return closeLens();
    const key = bench.querySelector("input:checked").id.slice("preview-".length);
    const frame = bench.querySelector("." + key + " .work-image");
    const copy = frame.querySelector("img").cloneNode();
    copy.removeAttribute("srcset");
    copy.alt = "";
    lens.replaceChildren(copy);
    frame.append(lens);
    position(50, 50);
    help.hidden = false;
    button.setAttribute("aria-pressed", "true");
  });
  function point(event) {
    const frame = event.target.closest(".work-image");
    if (!lens.isConnected || frame !== lens.parentNode) return;
    const rect = frame.getBoundingClientRect();
    position(100 * (event.clientX - rect.left) / rect.width, 100 * (event.clientY - rect.top) / rect.height);
  }
  bench.addEventListener("pointerdown", point);
  bench.addEventListener("pointermove", point);
  button.addEventListener("keydown", (event) => {
    if (!lens.isConnected) return;
    if (event.key === "Escape") return closeLens();
    const steps = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] };
    const step = steps[event.key];
    if (step) {
      event.preventDefault();
      position(x + step[0], y + step[1]);
    }
  });

  // Troca automática: a bancada mostra os três projetos sozinha, um a cada 6 s,
  // com a barra azul embaixo marcando o tempo. Ela pausa com o mouse ou o foco
  // em cima, fora da tela e com a aba escondida, e para de vez assim que o
  // visitante escolhe um projeto ou abre a lupa. Movimento reduzido: não liga.
  if (reduzMovimento.matches) return;
  const radios = [...bench.querySelectorAll('input[name="preview"]')];
  const barra = bench.querySelector(".work-progress");
  if (radios.length < 2 || !barra) return;
  const pausas = new Set();
  const pausa = (motivo, sim) => { sim ? pausas.add(motivo) : pausas.delete(motivo); bench.classList.toggle("is-paused", pausas.size > 0); };
  const recomeca = () => { bench.classList.remove("is-auto"); void barra.offsetWidth; bench.classList.add("is-auto"); };
  const para = () => { bench.classList.remove("is-auto", "is-paused"); barra.removeEventListener("animationend", proximo); };
  function proximo() {
    const i = radios.findIndex((r) => r.checked);
    const r = radios[(i + 1) % radios.length];
    r.checked = true;
    closeLens();
    recomeca();
  }
  barra.addEventListener("animationend", proximo);
  bench.addEventListener("change", (e) => { if (e.isTrusted) para(); });
  button.addEventListener("click", para);
  bench.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") pausa("mouse", true); });
  bench.addEventListener("pointerleave", () => pausa("mouse", false));
  bench.addEventListener("focusin", () => pausa("foco", true));
  bench.addEventListener("focusout", () => pausa("foco", false));
  document.addEventListener("visibilitychange", () => pausa("aba", document.hidden));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => pausa("fora", !e.isIntersecting), { threshold: 0.35 }).observe(bench);
  }
  // Começa depois que a abertura assentou, para não disputar atenção com o título.
  setTimeout(recomeca, 1600);
}
});

seguro("menu", () => {
const mobileMenu = document.querySelector(".mobile-menu");
if (!mobileMenu) return;
{
  const trigger = mobileMenu.querySelector("summary");
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu.open) {
      mobileMenu.open = false;
      trigger.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!mobileMenu.open) return;
    const link = event.target.closest(".mobile-links a");
    if (link || !mobileMenu.contains(event.target)) mobileMenu.open = false;
    if (link && link.pathname === location.pathname && link.hash) {
      const heading = document.querySelector(link.hash)?.querySelector("h2");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }
  });
}
});

// O marcador da navegação mora em glass.js, ao lado deste arquivo. Carregada
// daqui para as sete páginas pegarem sem cada HTML precisar de mais uma tag.
if (document.currentScript) {
  const g = document.createElement("script");
  g.src = document.currentScript.src.replace(/main\.js(\?.*)?$/, "glass.js");
  g.defer = true;
  document.head.append(g);
}

seguro("movimento", () => {
  const reduz = reduzMovimento.matches;

  // Cabeçalho ganha uma linha embaixo quando a página sai do topo.
  const header = document.querySelector(".site-header");
  if (header) {
    const marca = () => header.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", marca, { passive: true });
    marca();
  }

  // Vidro do cabeçalho: o reflexo de luz acompanha o mouse.
  const vidro = header && header.querySelector(".wrap");
  const temMouse = temMouseFino.matches;
  if (vidro && temMouse && !reduz) {
    vidro.addEventListener("pointermove", (e) => {
      const r = vidro.getBoundingClientRect();
      vidro.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
    });
  }

  // Prancheta da abertura: a grade azul acende onde o mouse passa, como uma
  // lanterna sobre o papel. Um quadro por vez (rAF), nunca um cálculo por evento.
  const hero = document.querySelector(".hero");
  if (hero && temMouse && !reduz && CSS.registerProperty !== undefined) {
    let px = 0, py = 0, pendente = 0;
    const aplica = () => {
      pendente = 0;
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--gx", ((px - r.left) / r.width) * 100 + "%");
      hero.style.setProperty("--gy", ((py - r.top + 68) / (r.height + 68)) * 100 + "%");
    };
    hero.addEventListener("pointermove", (e) => {
      px = e.clientX; py = e.clientY;
      hero.classList.add("is-tracing");
      if (!pendente) pendente = requestAnimationFrame(aplica);
    });
    hero.addEventListener("pointerleave", () => hero.classList.remove("is-tracing"));
  }

  // Títulos .split: cada palavra vira <span class="w"><span>palavra</span></span>
  // para subir sozinha (ver motion.css). O texto continua o mesmo para leitor
  // de tela, porque só acrescentamos caixas em volta das palavras.
  document.querySelectorAll(".split").forEach((titulo) => {
    let i = 0;
    const embrulha = (no) => {
      [...no.childNodes].forEach((filho) => {
        if (filho.nodeType === 1) return embrulha(filho);
        if (filho.nodeType !== 3 || !filho.textContent.trim()) return;
        const pedacos = filho.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        pedacos.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.append(p); return; }
          const w = document.createElement("span"), dentro = document.createElement("span");
          w.className = "w"; dentro.textContent = p; dentro.style.setProperty("--i", i++);
          w.append(dentro); frag.append(w);
        });
        filho.replaceWith(frag);
      });
    };
    embrulha(titulo);
  });

  // Elementos com .reveal (e títulos .split) aparecem uma vez quando entram na tela.
  const alvos = document.querySelectorAll(".reveal, .split");
  if (!("IntersectionObserver" in window) || reduz) {
    alvos.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    alvos.forEach((el) => io.observe(el));
  }

  // Cards que inclinam em 3D seguindo o mouse (.tilt). No máximo 6 graus.
  if (temMouse && !reduz) {
    document.querySelectorAll(".tilt").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add("is-tilting");
        el.style.setProperty("--ry", (x * 6).toFixed(2) + "deg");
        el.style.setProperty("--rx", (y * -6).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", () => {
        el.classList.remove("is-tilting");
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      });
    });

    // Botões magnéticos (.magnet): andam até 8px na direção do mouse.
    document.querySelectorAll(".magnet").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--bx", ((e.clientX - r.left) / r.width - 0.5) * 16 + "px");
        btn.style.setProperty("--by", ((e.clientY - r.top) / r.height - 0.5) * 16 + "px");
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--bx", "0px");
        btn.style.setProperty("--by", "0px");
      });
    });
  }

  // Sobre mim, "com o que eu construo": escolher um ícone troca a frase.
  // Hover já escolhe (computador); toque e teclado escolhem pelo clique.
  const stack = document.querySelector(".stack");
  if (stack) {
    const frase = document.getElementById("stack-frase");
    const aviso = document.getElementById("stack-aviso");
    const tools = [...stack.querySelectorAll(".tool")];
    const escolhe = (t) => {
      if (t.getAttribute("aria-pressed") === "true") return;
      tools.forEach((x) => x.setAttribute("aria-pressed", String(x === t)));
      const nome = document.createElement("strong");
      nome.textContent = t.querySelector(".sr-only").textContent;
      frase.replaceChildren(nome, " " + t.dataset.frase);
      frase.classList.remove("troca"); void frase.offsetWidth; frase.classList.add("troca");
    };
    tools.forEach((t) => {
      // Só o clique (toque ou teclado) é anunciado ao leitor de tela; passar o mouse
      // pela fileira troca a frase na tela sem disparar dez avisos seguidos.
      t.addEventListener("click", () => { escolhe(t); if (aviso) aviso.textContent = frase.textContent; });
      if (temMouse) t.addEventListener("pointerenter", () => escolhe(t));
    });
    if (reduz || !("IntersectionObserver" in window)) stack.classList.add("is-in");
    else {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { stack.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.3 });
      io.observe(stack);
    }
  }

  // "Como funciona": os passos acendem em ordem e a linha cresce até eles.
  // No computador os quatro estão lado a lado, então acendem em sequência
  // quando a lista aparece. No celular, um embaixo do outro, cada passo
  // acende quando passa pelo meio da tela, acompanhando a rolagem.
  const lista = document.getElementById("steps");
  if (lista) {
    const passos = [...lista.querySelectorAll(".step")];
    const acende = (ate) => {
      passos.forEach((p, i) => p.classList.toggle("on", i <= ate));
      lista.style.setProperty("--p", passos.length > 1 ? Math.max(0, ate) / (passos.length - 1) : 1);
    };
    if (reduz || !("IntersectionObserver" in window)) {
      acende(passos.length - 1);
    } else if (matchMedia("(min-width: 861px)").matches) {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        passos.forEach((_, i) => setTimeout(() => acende(i), 250 + i * 380));
      }, { threshold: 0.5 });
      io.observe(lista);
    } else {
      const io = new IntersectionObserver((entradas) => {
        entradas.forEach((e) => { if (e.isIntersecting) acende(passos.indexOf(e.target)); });
      }, { rootMargin: "-40% 0px -45% 0px" });
      passos.forEach((p) => io.observe(p));
    }
  }
});
