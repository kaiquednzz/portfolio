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
  const contexto = new URLSearchParams();
  if (TIPOS.includes(tipo)) contexto.set("tipo", tipo);

  // Vindo de uma cena da home: mostra o que o visitante já descobriu.
  // Só valores conhecidos entram (lista fixa abaixo) e tudo vai por textContent.
  const LAB = {
    clientes: { caso: "Tenho algo bom, mas pouca gente sabe que existe.", sw: { foco: "Uma página com um objetivo só", zap: "WhatsApp sempre à mão", prova: "Prova de quem já gostou à vista" } },
    imagem: { caso: "Quem me procura encontra só um perfil esquecido.", sw: { onde: "Mostrar onde fica", faz: "Mostrar o que faço", confia: "Mostrar por que confiar" } },
    rotina: { caso: "Agenda, pedidos e caixa espalhados: algo sempre se perde.", sw: { junta: "Juntar tudo num lugar só", lembrete: "Lembrar o cliente sozinho", equipe: "Mais de uma pessoa usa" } }
  };
  const params = new URLSearchParams(location.search), lab = LAB[params.get("lab")], box = document.getElementById("contexto");
  if (Object.hasOwn(LAB, params.get("lab")) && box) {
    document.getElementById("ctx-caso").textContent = lab.caso;
    const escolhas = (params.get("sw") || "").split(".");
    const itens = Object.keys(lab.sw).filter((k) => escolhas.includes(k));
    contexto.set("lab", params.get("lab"));
    if (itens.length) contexto.set("sw", itens.join("."));
    document.getElementById("ctx-lista").replaceChildren(...itens.map((k) => Object.assign(document.createElement("li"), { textContent: lab.sw[k] })));
    document.getElementById("ctx-lista").hidden = !itens.length;
    box.hidden = false;
  }

  if (contexto.size) {
    frame.dataset.tallySrc += "&" + contexto.toString();
    document.querySelectorAll('a[href^="https://tally.so/r/"]').forEach((link) => {
      link.search = contexto.toString();
    });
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
