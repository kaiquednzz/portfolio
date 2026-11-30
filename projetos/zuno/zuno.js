/* Zuno: o mesmo texto começa sem identidade e o visitante liga
   cores, tipografia e espaço, uma peça por vez. */
(() => {
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.getElementById("spec")) return;

  // Liga e desliga cada peça da identidade
  const spec = document.getElementById("spec"), tgs = [...document.querySelectorAll(".tg")];
  const kitMsg = document.getElementById("kit-msg"), tudo = document.getElementById("tudo");
  const atualiza = () => {
    const n = tgs.filter((t) => t.getAttribute("aria-pressed") === "true").length;
    kitMsg.textContent = n === 3 ? "Essa é a Zuno." : n === 0 ? "" : `${n} de 3 peças`;
    tudo.textContent = n === 3 ? "Desligar tudo" : "Ligar tudo";
  };
  tgs.forEach((t) => t.addEventListener("click", () => {
    const on = t.getAttribute("aria-pressed") !== "true";
    t.setAttribute("aria-pressed", on);
    spec.classList.toggle(t.dataset.k, on);
    atualiza();
  }));
  tudo.addEventListener("click", () => {
    const ligar = tgs.some((t) => t.getAttribute("aria-pressed") !== "true");
    tgs.forEach((t, i) => setTimeout(() => {
      t.setAttribute("aria-pressed", ligar);
      spec.classList.toggle(t.dataset.k, ligar);
      atualiza();
    }, reduz ? 0 : i * 260));
  });

})();
