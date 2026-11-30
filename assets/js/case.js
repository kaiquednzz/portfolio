/* =====================================================================
   case.js: as interações que todas as páginas de projeto têm em comum.
   - números que contam quando aparecem
   - antes e depois de arrastar (.compare)
   - tela que troca conforme a rolagem (.story)
   O que é exclusivo de um projeto fica no .js da pasta dele.
   ===================================================================== */
(() => {
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const temIO = "IntersectionObserver" in window;

  // Números: o valor final já está escrito no HTML, então a página fica
  // completa mesmo sem JavaScript. Aqui só animamos a contagem até ele.
  const conta = (el) => {
    const alvo = Number(el.dataset.count), pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    const t0 = performance.now(), dur = 900;
    const passo = (t) => {
      const x = Math.min(1, (t - t0) / dur);
      const v = Math.max(1, Math.round(alvo * (1 - Math.pow(1 - x, 3))));
      el.textContent = pre + v + suf;
      if (x < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  if (!reduz && temIO) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { conta(e.target); io.unobserve(e.target); }
    }), { threshold: 0.6 });
    document.querySelectorAll("[data-count]").forEach((el) => io.observe(el));
  }

  // Antes e depois: um input range invisível cobre a imagem. Usar um
  // controle nativo dá teclado (setas) e leitor de tela de graça.
  document.querySelectorAll(".compare").forEach((box) => {
    const range = box.querySelector("input[type=range]");
    if (!range) return;
    const move = () => box.style.setProperty("--x", range.value + "%");
    range.addEventListener("input", move);
    move();
  });

  // Tela que troca: o passo que passa pelo meio da tela acende, e a
  // imagem correspondente aparece no quadro fixo ao lado.
  document.querySelectorAll(".story").forEach((story) => {
    const passos = [...story.querySelectorAll(".story-step")];
    const imgs = [...story.querySelectorAll(".screens img")];
    const dots = [...story.querySelectorAll(".dots i")];
    if (!temIO) return;
    const ativa = (i) => [passos, imgs, dots].forEach((grupo) => grupo.forEach((el, k) => el.classList.toggle("on", k === i)));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) ativa(passos.indexOf(e.target));
    }), { rootMargin: "-45% 0px -45% 0px" });
    passos.forEach((p) => io.observe(p));
  });
})();
