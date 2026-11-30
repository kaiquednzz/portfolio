/* A Barbearia: a mensagem do WhatsApp se monta enquanto o visitante escolhe,
   e o botão alterna a tela entre computador e celular. */
(() => {
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vt = (fn) => (document.startViewTransition && !reduz ? document.startViewTransition(fn) : fn());

  // A mensagem do WhatsApp se monta enquanto o visitante escolhe.
  // Mesma estrutura do site real. Aqui nada é enviado e não há número de telefone.
  const form = document.getElementById("agenda"), bolha = document.getElementById("bolha");
  const enviar = document.getElementById("enviar"), refazer = document.getElementById("refazer"), msg = document.getElementById("flow-msg");
  let antes = {};
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const valor = (k, v, vazio) => `<span class="v${v ? "" : " empty"}${antes[k] !== undefined && antes[k] !== v ? " pop" : ""}">${esc(v || vazio)}</span>`;
  const monta = () => {
    const d = new FormData(form);
    const agora = {
      nome: (document.getElementById("nome").value || "").trim(),
      servico: d.getAll("s").join(", "),
      dia: d.get("d") || "", hora: d.get("h") || ""
    };
    bolha.innerHTML =
      `Olá! Meu nome é ${valor("nome", agora.nome, "seu nome")}.\n\nGostaria de solicitar um agendamento.\n\n` +
      `Serviço: ${valor("servico", agora.servico, "escolha um serviço")}\n` +
      `Dia: ${valor("dia", agora.dia, "—")}\nHorário: ${valor("hora", agora.hora, "—")}`;
    antes = agora;
    enviar.disabled = !agora.servico;
  };
  form.addEventListener("submit", (e) => e.preventDefault()); // nada é enviado de verdade
  form.addEventListener("input", monta);
  monta();

  enviar.addEventListener("click", () => {
    vt(() => {
      bolha.classList.remove("draft");
      bolha.insertAdjacentHTML("beforeend", '<span class="meta">14:02 <span class="tick">✓✓</span></span>');
      form.inert = true;
    });
    enviar.disabled = true; refazer.hidden = false; refazer.focus();
    msg.textContent = "No site real, este botão abre o WhatsApp da barbearia com a mensagem pronta.";
  });
  refazer.addEventListener("click", () => {
    vt(() => { form.inert = false; bolha.classList.add("draft"); antes = {}; monta(); });
    refazer.hidden = true; msg.textContent = "";
    document.getElementById("nome").focus();
  });


  // Computador / celular
  const device = document.getElementById("device"), dimg = document.getElementById("device-img");
  const telas = {
    desk: { src: "img/barb-home.webp", w: 1200, h: 867, alt: "A página inicial da barbearia no computador." },
    mob: { src: "img/barb-mobile.webp", w: 390, h: 844, alt: "A página inicial da barbearia no celular, com menu compacto e botões grandes." }
  };
  document.querySelectorAll(".switch button").forEach((b) => b.addEventListener("click", () => {
    const m = b.dataset.mode;
    if (device.dataset.mode === m) return;
    document.querySelectorAll(".switch button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    vt(() => {
      device.dataset.mode = m;
      Object.assign(dimg, { src: telas[m].src, width: telas[m].w, height: telas[m].h, alt: telas[m].alt });
    });
  }));
})();
