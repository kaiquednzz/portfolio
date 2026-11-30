/* =====================================================================
   briefing.js: carrega o formulário do Tally só nesta página.
   Se o visitante veio da home com ?tipo=landing (ou institucional,
   sistema, ajuda), o valor é repassado ao campo oculto "tipo" do Tally.
   ===================================================================== */
(() => {
  const frame = document.getElementById("tally");
  if (!frame) return;

  // Só aceita os quatro valores conhecidos. Qualquer outra coisa é ignorada.
  const TIPOS = ["landing", "institucional", "sistema", "ajuda"];
  const tipo = new URLSearchParams(location.search).get("tipo");
  if (TIPOS.includes(tipo)) {
    frame.dataset.tallySrc += "&tipo=" + tipo;
    // Os links "abrir em outra página" levam a escolha junto.
    document.querySelectorAll('a[href^="https://tally.so/r/"]').forEach((a) => { a.href += "?tipo=" + tipo; });
  }

  // O script do Tally preenche o src do iframe e ajusta a altura sozinho.
  const s = document.createElement("script");
  s.src = "https://tally.so/widgets/embed.js";
  s.async = true;
  s.onload = () => window.Tally && window.Tally.loadEmbeds();
  // Se o script for bloqueado (extensão, rede), o iframe carrega direto.
  s.onerror = () => { frame.src = frame.dataset.tallySrc; };
  document.head.append(s);
})();
