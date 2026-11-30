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
