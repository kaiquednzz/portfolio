/* =====================================================================
   escolha.js: a escolha imersiva da home ("O que você tem em mente?").

   Sem JavaScript, cada card é um link comum para o briefing.
   Com JavaScript, o clique é interceptado: o card "vira" um palco
   (View Transitions) e um site de exemplo se monta em três fases:
     idle -> wire (o rascunho tracejado aparece) -> cor (fica pronto)
   Teclado: Tab chega nos cards, Enter escolhe, Esc volta.
   ===================================================================== */
(() => {
  const cards = document.getElementById("cards");
  const palco = document.getElementById("palco");
  if (!cards || !palco) return;

  // Conteúdo de cada serviço. Os sites dentro da janela são exemplos de
  // negócios imaginários, por isso a barra da janela diz "exemplo".
  const SERVICOS = {
    landing: {
      eyebrow: "Landing page",
      titulo: "Uma página, um objetivo.",
      desc: "Para quem quer vender um produto, divulgar um serviço ou captar contatos sem rodeio.",
      itens: ["Texto pensado para levar à ação", "Formulário ou botão de WhatsApp", "Rápida no celular", "Pronta para anúncios e para o Google"],
      url: "estudioambar.com.br",
      cta: "Quero uma landing page",
      classe: "s-landing",
      tela: `
        <div class="b nav" data-label="menu" style="--i:0"><span class="t-l">Âmbar</span><span class="pill">Agendar aula</span></div>
        <div class="b hero-b" data-label="título + chamada" style="--i:1"><span class="t-xl">Pilates que cabe na sua rotina.</span><span class="t-s">Turmas de 4 pessoas, a 5 min do centro.</span><span class="pill">Primeira aula grátis</span></div>
        <div class="b img" data-label="imagem" style="--i:2"></div>
        <div class="b f1" data-label="benefício" style="--i:3"><strong>Turmas pequenas</strong><span class="t-s">Atenção de verdade.</span></div>
        <div class="b f2" data-label="benefício" style="--i:4"><strong>Horários flexíveis</strong><span class="t-s">Das 6h às 21h.</span></div>
        <div class="b f3" data-label="benefício" style="--i:5"><strong>Fisioterapeutas</strong><span class="t-s">Equipe formada.</span></div>
        <div class="b form" data-label="formulário" style="--i:6"><span>Seu WhatsApp</span><span class="pill">Quero minha aula</span></div>`
    },
    institucional: {
      eyebrow: "Site institucional",
      titulo: "O seu negócio, bem apresentado.",
      desc: "Para empresas e profissionais que precisam ser encontrados no Google e passar confiança antes do primeiro contato.",
      itens: ["Algumas páginas: serviços, sobre e contato", "Localização e horários sempre à vista", "Feito para aparecer nas buscas da sua cidade", "Fácil de atualizar depois"],
      url: "ribeirocontabil.com.br",
      cta: "Quero um site institucional",
      classe: "s-inst",
      tela: `
        <div class="b nav" data-label="menu" style="--i:0"><span class="t-l">Ribeiro Contábil</span><span class="links"><span>Serviços</span><span>Sobre</span><span>Contato</span></span></div>
        <div class="b hero-b" data-label="título" style="--i:1"><span class="t-xl">Contabilidade clara e sem complicação.</span><span class="pill">Falar com um contador</span></div>
        <div class="b img" data-label="foto" style="--i:2"></div>
        <div class="b sv1" data-label="serviço" style="--i:3"><strong>Abertura de empresa</strong><span class="t-s">MEI, ME e LTDA.</span></div>
        <div class="b sv2" data-label="serviço" style="--i:4"><strong>Folha de pagamento</strong><span class="t-s">Todo mês, no prazo.</span></div>
        <div class="b sv3" data-label="serviço" style="--i:5"><strong>Imposto de renda</strong><span class="t-s">Pessoa física e jurídica.</span></div>
        <div class="b about" data-label="sobre" style="--i:6"><span><strong>18 anos</strong> atendendo a região</span><span class="pill">Conheça a equipe</span></div>
        <div class="b foot" data-label="rodapé" style="--i:7"><span class="t-s">Rua das Flores, 120</span><span class="t-s">Seg a sex, 8h às 18h</span></div>`
    },
    sistema: {
      eyebrow: "Sistema sob medida",
      titulo: "Do jeito que você trabalha.",
      desc: "Para quem ainda organiza o negócio em planilhas, cadernos ou grupos de WhatsApp e quer tudo em um só lugar.",
      itens: ["Login com níveis de acesso", "Banco de dados seguro", "Telas feitas para o seu processo", "Funciona no celular e no computador"],
      url: "app.agendaja.com.br",
      cta: "Quero um sistema",
      classe: "s-sys",
      tela: `
        <div class="b side" data-label="menu" style="--i:0"><strong>AgendaJá</strong><span class="t-s">Início</span><span class="t-s">Agenda</span><span class="t-s">Clientes</span><span class="t-s">Caixa</span></div>
        <div class="b topb" data-label="topo" style="--i:1"><strong>Bom dia, Marina</strong><span class="t-s">Seg, 30 nov</span></div>
        <div class="b kpi" data-label="indicador" style="--i:2"><span class="t-s">Hoje</span><span class="t-l">14 horários</span></div>
        <div class="b kpi" data-label="indicador" style="--i:3"><span class="t-s">Semana</span><span class="t-l">R$ 3.240</span></div>
        <div class="b kpi" data-label="indicador" style="--i:4"><span class="t-s">Faltas</span><span class="t-l">2</span></div>
        <div class="b chart" data-label="gráfico" style="--i:5"><div class="bars"><i style="height:45%"></i><i style="height:62%"></i><i style="height:38%"></i><i style="height:74%"></i><i style="height:92%"></i><i style="height:58%"></i></div></div>
        <div class="b table" data-label="tabela" style="--i:6"><div class="trow"><span>Ana</span><span>09:00</span><span class="tag">ok</span></div><div class="trow"><span>Bruno</span><span>10:30</span><span class="tag">ok</span></div><div class="trow"><span>Carla</span><span>11:00</span><span class="t-s">…</span></div></div>`
    },
    ajuda: {
      eyebrow: "Ainda não sei",
      titulo: "Descobrimos juntos.",
      desc: "O briefing faz as perguntas certas, uma de cada vez. Com as respostas, eu indico o que faz mais sentido para você e quanto custa.",
      itens: ["Leva cerca de 10 minutos", "Sem termos técnicos", "Resposta em até 1 dia útil", "Sem compromisso"],
      url: "conversa no briefing",
      cta: "Responder o briefing",
      classe: "s-help",
      tela: `
        <div class="b q" data-label="pergunta" style="--i:0"><span>O que o seu negócio faz?</span></div>
        <div class="b a" data-label="resposta" style="--i:1"><span>Tenho uma loja de roupas no centro.</span></div>
        <div class="b q" data-label="pergunta" style="--i:2"><span>O que você quer que o site resolva?</span></div>
        <div class="b a" data-label="resposta" style="--i:3"><span>Quero vender pelo Instagram e pelo site.</span></div>
        <div class="b end" data-label="próximo passo" style="--i:4"><span><strong>Kaique:</strong> pelo que você contou, uma landing page com catálogo atende bem. Mando a proposta amanhã.</span></div>`
    }
  };

  const $ = (id) => document.getElementById(id);
  const screen = $("screen"), aviso = $("aviso"), fase = $("phase-text");
  const reduz = matchMedia("(prefers-reduced-motion: reduce)");
  let cardAtual = null, timers = [];

  // Usa View Transitions onde existe; nos outros navegadores, troca direto.
  const transicao = (fn) => {
    if (document.startViewTransition && !reduz.matches) return document.startViewTransition(fn).finished;
    fn();
    return Promise.resolve();
  };
  const limpaTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function monta() {
    limpaTimers();
    if (reduz.matches) { palco.dataset.phase = "cor"; fase.textContent = "pronto"; return; }
    palco.dataset.phase = "idle";
    fase.textContent = "rascunhando…";
    // Dois quadros de espera garantem que o navegador "veja" o estado idle
    // antes de mudar, senão a transição não acontece.
    requestAnimationFrame(() => requestAnimationFrame(() => { palco.dataset.phase = "wire"; }));
    const n = screen.querySelectorAll(".b").length;
    timers.push(setTimeout(() => { palco.dataset.phase = "cor"; fase.textContent = "pronto"; }, 900 + n * 110 + 500));
  }

  function abre(card) {
    const tipo = card.dataset.tipo, s = SERVICOS[tipo];
    if (!s) return;
    cardAtual = card;
    card.style.viewTransitionName = "palco";
    transicao(() => {
      card.style.viewTransitionName = "";
      $("palco-eyebrow").textContent = s.eyebrow;
      $("palco-title").textContent = s.titulo;
      $("palco-desc").textContent = s.desc;
      $("palco-list").replaceChildren(...s.itens.map((t) => Object.assign(document.createElement("li"), { textContent: t })));
      $("palco-url").textContent = s.url;
      $("palco-cta-text").textContent = s.cta;
      $("palco-cta").href = card.getAttribute("href"); // briefing/?tipo=... já com a escolha marcada
      screen.className = "screen " + s.classe;
      screen.innerHTML = s.tela; // conteúdo fixo, escrito aqui mesmo, nunca vindo do visitante
      palco.dataset.phase = "idle";
      palco.style.viewTransitionName = "palco";
      cards.hidden = true;
      palco.hidden = false;
    }).then(() => {
      palco.style.viewTransitionName = "";
      $("palco-title").focus({ preventScroll: true });
      const topo = palco.getBoundingClientRect().top;
      if (topo < 60 || topo > innerHeight * 0.4) palco.scrollIntoView({ behavior: reduz.matches ? "auto" : "smooth", block: "start" });
      aviso.textContent = `${s.eyebrow} escolhido. ${s.desc}`;
      monta();
    });
  }

  function fecha() {
    limpaTimers();
    const card = cardAtual;
    palco.style.viewTransitionName = "palco";
    transicao(() => {
      palco.style.viewTransitionName = "";
      palco.hidden = true;
      cards.hidden = false;
      if (card) card.style.viewTransitionName = "palco";
    }).then(() => {
      if (card) { card.style.viewTransitionName = ""; card.focus(); }
      aviso.textContent = "De volta às opções.";
    });
  }

  cards.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    // Ctrl/Cmd + clique continua abrindo o briefing em outra aba, como um link normal.
    if (!card || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    abre(card);
  });
  $("voltar").addEventListener("click", fecha);
  $("replay").addEventListener("click", monta);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !palco.hidden) fecha(); });
})();
