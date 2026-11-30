/* IEJB: o evento cadastrado no app aparece sozinho no site. */
(() => {
  const ev = document.getElementById("evento");
  if (!ev) return;
  const hub = document.getElementById("hub-slot"), site = document.getElementById("site-slot");
  const status = document.getElementById("hub-status");
  const pub = document.getElementById("publicar"), des = document.getElementById("desfazer"), msg = document.getElementById("flow-msg");
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vt = (fn) => (document.startViewTransition && !reduz ? document.startViewTransition(fn) : fn());

  const vazio = (texto) => Object.assign(document.createElement("div"), { className: "slot", textContent: texto });

  pub.addEventListener("click", () => {
    vt(() => {
      site.replaceChildren(ev);
      const extra = Object.assign(document.createElement("span"), { className: "count mono", textContent: "Faltam 20 dias · Adicionar à agenda" });
      ev.append(extra);
      hub.replaceChildren(vazio("Publicado ✓"));
      status.textContent = "Publicado";
    });
    pub.disabled = true; des.hidden = false; des.focus();
    msg.textContent = "No site real, o evento aparece em até 15 minutos e some sozinho depois que passa.";
  });

  des.addEventListener("click", () => {
    vt(() => {
      ev.querySelector(".count")?.remove();
      hub.replaceChildren(ev);
      site.replaceChildren(vazio("Próximo evento aparece aqui"));
      status.textContent = "Rascunho pronto para publicar";
    });
    pub.disabled = false; des.hidden = true; msg.textContent = "";
    pub.focus();
  });
})();
