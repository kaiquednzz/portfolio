/* =====================================================================
   main.js: comportamentos que valem para todas as páginas.
   O site funciona sem este arquivo. Ele só acrescenta movimento.
   ===================================================================== */

// Avisa o CSS que o JavaScript está ativo. Só a partir daqui algo pode
// começar escondido para depois aparecer (ver .js .reveal em motion.css).
document.documentElement.classList.add("js");

(() => {
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Cabeçalho ganha uma linha embaixo quando a página sai do topo.
  const header = document.querySelector(".site-header");
  if (header) {
    const marca = () => header.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", marca, { passive: true });
    marca();
  }

  // Vidro do cabeçalho: o reflexo de luz acompanha o mouse.
  const vidro = header && header.querySelector(".wrap");
  const temMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (vidro && temMouse && !reduz) {
    vidro.addEventListener("pointermove", (e) => {
      const r = vidro.getBoundingClientRect();
      vidro.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
    });
  }

  // Peças flutuando na abertura: parallax leve com o mouse e pausa fora da tela.
  const zona = document.getElementById("float-zone");
  if (zona && !reduz) {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => zona.classList.toggle("is-paused", !e.isIntersecting)).observe(zona);
    }
    if (temMouse) {
      let quadro = 0;
      addEventListener("pointermove", (e) => {
        if (quadro) return; // no máximo uma atualização por quadro de tela
        quadro = requestAnimationFrame(() => {
          quadro = 0;
          if (zona.classList.contains("is-paused")) return;
          const x = (e.clientX / innerWidth - 0.5) * 12, y = (e.clientY / innerHeight - 0.5) * 12;
          zona.style.setProperty("--px", x.toFixed(2));
          zona.style.setProperty("--py", y.toFixed(2));
        });
      }, { passive: true });
    }
  }

  // Elementos com .reveal aparecem uma vez quando entram na tela.
  const alvos = document.querySelectorAll(".reveal");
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

  // "Como eu trabalho": os passos acendem em ordem e a linha cresce até eles.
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
})();
