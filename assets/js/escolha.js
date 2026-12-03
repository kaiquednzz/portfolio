/* =====================================================================
   escolha.js: o Laboratório da home ("O que está te atrapalhando?").

   O visitante parte do PROBLEMA (não do nome do serviço), mexe numa
   demonstração que reage a cada escolha, e no fim recebe uma leitura
   honesta do que precisa. Nada é enviado: as escolhas só viajam pela URL
   até o briefing, para ele não precisar explicar tudo de novo.

   Sem JavaScript, cada card é um link comum para o briefing.
   Com JavaScript, o card "vira" um palco (View Transitions) com 2 modos:
     exp  uma demonstração com opções que ligam e desligam (3 problemas)
     cmp  "não sei": os três tipos lado a lado, montando-se na tela
   Teclado: Tab chega nos cards, Enter escolhe, Esc volta.
   ===================================================================== */
(() => {
  const cards = document.getElementById("cards");
  const palco = document.getElementById("palco");
  if (!cards || !palco) return;

  const WA = "https://wa.me/5511937106782";

  // Os sites dentro da janela são exemplos de negócios imaginários,
  // por isso a barra da janela diz "exemplo".
  // ---- Modo "comparar": o rascunho tracejado vira site pronto ----
  const COMP = {
    landing: {
      nome: "Landing page", lab: "clientes", url: "estudioambar.com.br", classe: "s-landing",
      serve: "Serve quando você quer uma ação: vender, divulgar ou captar contatos.",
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
      nome: "Site institucional", lab: "imagem", url: "ribeirocontabil.com.br", classe: "s-inst",
      serve: "Serve quando você precisa explicar o negócio todo e ser achado no Google.",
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
      nome: "Sistema sob medida", lab: "rotina", url: "app.agendaja.com.br", classe: "s-sys",
      serve: "Serve quando a rotina do negócio vive em planilhas, caderno e grupos.",
      tela: `
        <div class="b side" data-label="menu" style="--i:0"><strong>AgendaJá</strong><span class="t-s">Início</span><span class="t-s">Agenda</span><span class="t-s">Clientes</span><span class="t-s">Caixa</span></div>
        <div class="b topb" data-label="topo" style="--i:1"><strong>Bom dia, Marina</strong><span class="t-s">Seg, 30 nov</span></div>
        <div class="b kpi" data-label="indicador" style="--i:2"><span class="t-s">Hoje</span><span class="t-l">14 horários</span></div>
        <div class="b kpi" data-label="indicador" style="--i:3"><span class="t-s">Semana</span><span class="t-l">R$ 3.240</span></div>
        <div class="b kpi" data-label="indicador" style="--i:4"><span class="t-s">Faltas</span><span class="t-l">2</span></div>
        <div class="b chart" data-label="gráfico" style="--i:5"><div class="bars"><i style="height:45%"></i><i style="height:62%"></i><i style="height:38%"></i><i style="height:74%"></i><i style="height:92%"></i><i style="height:58%"></i></div></div>
        <div class="b table" data-label="tabela" style="--i:6"><div class="trow"><span>Ana</span><span>09:00</span><span class="tag">ok</span></div><div class="trow"><span>Bruno</span><span>10:30</span><span class="tag">ok</span></div><div class="trow"><span>Carla</span><span>11:00</span><span class="t-s">…</span></div></div>`
    }
  };

  // ---- Modo "experimentar": cada problema tem uma demonstração viva ----
  const LAB = {
    clientes: {
      eyebrow: "Poucos clientes me encontram",
      titulo: "Uma página que leva à ação.",
      desc: "Veja o que muda quando a página deixa de apresentar e passa a convidar.",
      pergunta: "Ligue as opções e veja a página mudar.",
      url: "estudioambar.com.br", classe: "x-clientes", tipo: "landing",
      caso: "Poucos clientes me encontram e me chamam",
      opcoes: [
        { id: "foco", t: "Um objetivo só", d: "Tira o menu e deixa um botão." },
        { id: "zap", t: "WhatsApp à mão", d: "Um botão que acompanha a tela." },
        { id: "prova", t: "Prova à vista", d: "Alguém dizendo que gostou." }
      ],
      tela: `
        <div class="x-in lx">
          <div class="lx-nav"><b class="t-l">Âmbar</b><span class="lx-links"><span>Início</span><span>Quem somos</span><span>Aulas</span><span>Blog</span><span>Contato</span></span></div>
          <div class="lx-hero">
            <span class="t-xl sw2"><span class="a">Bem-vindo ao Estúdio Âmbar</span><span class="d">Pilates que cabe na sua rotina.</span></span>
            <span class="t-s sw2"><span class="a">Há anos cuidando do seu bem-estar, com carinho e dedicação. Conheça nossa história.</span><span class="d">Turmas de 4 pessoas, a 5 min do centro.</span></span>
            <span class="pill sw2"><span class="a">Saiba mais</span><span class="d">Marcar aula grátis</span></span>
          </div>
          <div class="lx-more"><i></i><i></i><i></i><i></i></div>
          <div class="lx-proofw"><div class="lx-proof"><b>★★★★★</b><span>“Saí da primeira aula com outra postura.”</span><small>Aluna · exemplo</small></div></div>
          <div class="lx-wa"><span>WhatsApp</span></div>
        </div>`,
      leitura(on) {
        const n = 4 - (on.has("foco") ? 2 : 0) - (on.has("zap") ? 1 : 0);
        return [String(n), (n === 1 ? "toque" : "toques") + " na simulação até te chamar" + (on.has("prova") ? ", já com prova de quem gostou" : "")];
      },
      pronto: (on) => on.size > 0,
      rec(on) {
        const f = { foco: "um objetivo só", zap: "WhatsApp à mão", prova: "prova à vista" };
        const usou = [...on].map((k) => f[k]).join(", ");
        return {
          tipo: "landing", titulo: "Uma landing page resolve.",
          porque: `Pelo que você testou (${usou}), o que falta é uma página que leve à ação.`,
          honesto: "Você não precisa de site completo nem de sistema. Se já tem um Instagram forte, a landing é só o link certo para ele."
        };
      }
    },

    imagem: {
      eyebrow: "Meu negócio merece uma vitrine melhor",
      titulo: "Responda antes de ele perguntar.",
      desc: "Quem busca o seu negócio quer saber três coisas. Hoje, só mandando mensagem.",
      pergunta: "Toque no que o seu cliente quer saber.",
      url: "ribeirocontabil.com.br", classe: "x-imagem", tipo: "institucional",
      caso: "Meu negócio precisa passar mais confiança",
      opcoes: [
        { id: "onde", t: "Onde fica?", d: "Endereço, mapa e horário." },
        { id: "faz", t: "O que vocês fazem?", d: "Os serviços, claros e à vista." },
        { id: "confia", t: "Dá para confiar?", d: "Tempo de casa e quem está por trás." }
      ],
      tela: `
        <div class="x-in ix">
          <div class="ix-top"><i class="logo">RC</i><span><b class="t-l">Ribeiro Contábil</b><span class="t-s">@ribeirocontabil · perfil</span></span><span class="pill">Mensagem</span></div>
          <div class="ix-slot" data-k="onde"><span class="ph">Onde fica? <em>Só perguntando…</em></span>
            <div class="real"><span class="map"></span><span><strong>Rua das Flores, 120</strong><span class="t-s">Seg a sex, 8h às 18h</span></span></div></div>
          <div class="ix-slot" data-k="faz"><span class="ph">O que vocês fazem? <em>Só perguntando…</em></span>
            <div class="real"><span class="tiles"><b>Abertura de empresa</b><b>Folha de pagamento</b><b>Imposto de renda</b></span></div></div>
          <div class="ix-slot" data-k="confia"><span class="ph">Dá para confiar? <em>Só perguntando…</em></span>
            <div class="real"><strong class="t-l">18 anos</strong><span class="t-s">atendendo a região, com equipe que tem nome e rosto.</span></div></div>
        </div>`,
      leitura: (on) => [`${on.size} de 3`, "dúvidas respondidas sem te chamar"],
      pronto: (on) => on.size > 0,
      rec(on) {
        if (on.size < 2) return {
          tipo: "landing", titulo: "Uma página só pode bastar.",
          porque: "Se é uma coisa só que o cliente precisa saber, uma landing page enxuta já resolve.",
          honesto: "Quando surgirem mais dúvidas (serviços, equipe, fotos), aí um site institucional passa a valer a pena."
        };
        return {
          tipo: "institucional", titulo: "Um site institucional.",
          porque: "Com várias respostas para dar, cada uma no seu lugar e achável no Google, o seu negócio se apresenta sozinho.",
          honesto: "Isso é vitrine, não rotina: você não precisa de um sistema para isso."
        };
      }
    },

    rotina: {
      eyebrow: "Faço tudo na mão e se perde",
      titulo: "Da bagunça para a agenda.",
      desc: "Recados no WhatsApp, caderno e planilha. Veja o que muda com um lugar só.",
      pergunta: "Ligue as opções e veja a bagunça virar agenda.",
      url: "app.agendaja.com.br", classe: "x-rotina", tipo: "sistema",
      caso: "Faço tudo na mão e as coisas se perdem",
      opcoes: [
        { id: "junta", t: "Juntar tudo num lugar", d: "Caderno, WhatsApp e planilha viram uma agenda." },
        { id: "lembrete", t: "Lembrar o cliente sozinho", d: "O aviso sai antes do horário." },
        { id: "equipe", t: "Mais de uma pessoa usa", d: "Cada um entra com o seu acesso." }
      ],
      tela: `
        <div class="x-in rx">
          <div class="rx-note" data-s="ca" style="--k:0;--x1:8;--y1:44;--r1:-5;--x2:4;--y2:6"><span class="raw"><em>Caderno</em>Ana, 9h</span><span class="row"><b>09:00</b>Ana<i class="who">M</i><i class="chk">✓ avisada</i></span></div>
          <div class="rx-note" data-s="wa" style="--k:1;--x1:44;--y1:8;--r1:4;--x2:4;--y2:18.4"><span class="raw"><em>WhatsApp</em>Posso às 10h30? Bruno</span><span class="row"><b>10:30</b>Bruno<i class="who">D</i><i class="chk">✓ avisado</i></span></div>
          <div class="rx-note dup" data-s="pl" style="--k:2;--x1:38;--y1:26;--r1:-3;--x2:4;--y2:30.8"><span class="raw"><em>Planilha</em>Bruno, 10:30</span><span class="row"><b>10:30</b>Bruno <u>repetido</u><i class="chk"></i><i class="who">M</i></span></div>
          <div class="rx-note" data-s="ca" style="--k:3;--x1:10;--y1:20;--r1:3;--x2:4;--y2:43.2"><span class="raw"><em>Papelzinho</em>Carla 11h</span><span class="row"><b>11:00</b>Carla<i class="who">D</i><i class="chk">✓ avisada</i></span></div>
          <div class="rx-note" data-s="wa" style="--k:4;--x1:48;--y1:50;--r1:-6;--x2:4;--y2:55.6"><span class="raw"><em>WhatsApp</em>Dani, 14h?</span><span class="row"><b>14:00</b>Dani<i class="who">M</i><i class="chk">✓ avisada</i></span></div>
          <div class="rx-sum"><strong>AgendaJá</strong><span class="t-s">Hoje</span><span class="t-l">4 clientes</span><span class="warn">1 horário repetido</span></div>
        </div>`,
      leitura: (on) => on.has("junta")
        ? ["1", "lugar só, e o horário repetido já aparece marcado"]
        : ["3", "lugares para olhar: caderno, WhatsApp e planilha"],
      pronto: (on) => on.has("junta"),
      rec(on) {
        if (on.has("equipe")) return {
          tipo: "sistema", titulo: "Um sistema sob medida.",
          porque: "Com mais de uma pessoa mexendo, cada uma precisa do seu acesso, e tudo fica registrado num lugar só.",
          honesto: "Antes de construir, eu vejo se uma ferramenta pronta resolve. Só crio do zero quando ela não acompanha o seu jeito de trabalhar."
        };
        return {
          tipo: "sistema", titulo: "Comece pequeno.",
          porque: "Só você usa: um sistema enxuto, só para a agenda, já tira o caderno e a planilha da jogada.",
          honesto: "Se uma agenda pronta der conta, eu te digo. Não vendo o que você não precisa."
        };
      }
    },

    duvida: {
      modo: "cmp", eyebrow: "Não sei o que preciso",
      titulo: "Compare lado a lado.",
      desc: "O mesmo tipo de negócio em três formatos. Veja qual parece mais com o seu caso.",
      pergunta: "Toque em cada um e compare.",
      tipo: "ajuda", caso: "Ainda não sei o que preciso"
    }
  };

  const $ = (id) => document.getElementById(id);
  const screen = $("screen"), aviso = $("aviso"), fase = $("phase-text");
  const sws = $("switches"), readNum = $("read-num"), readCap = $("read-cap"), readSr = $("read-sr"), recW = $("rec-wrap"), rec = $("rec");
  const reduz = matchMedia("(prefers-reduced-motion: reduce)");
  let cardAtual = null, labAtual = null, def = null, on = new Set(), pick = null, timers = [];
  const vistos = new Set();

  // Usa View Transitions onde existe; nos outros navegadores, troca direto.
  const transicao = (fn) => {
    if (document.startViewTransition && !reduz.matches) return document.startViewTransition(fn).finished;
    fn();
    return Promise.resolve();
  };
  const limpaTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };

  // ---- Modo comparar: o rascunho vira site pronto ----
  function monta() {
    limpaTimers();
    if (reduz.matches) { palco.dataset.phase = "cor"; fase.textContent = "pronto"; return; }
    palco.dataset.phase = "idle";
    fase.textContent = "rascunhando…";
    // Dois quadros de espera garantem que o navegador "veja" o estado idle antes de mudar.
    requestAnimationFrame(() => requestAnimationFrame(() => { palco.dataset.phase = "wire"; }));
    const n = screen.querySelectorAll(".b").length;
    timers.push(setTimeout(() => { palco.dataset.phase = "cor"; fase.textContent = "pronto"; }, 900 + n * 110 + 500));
  }

  function mostraComp(tipo) {
    const c = COMP[tipo];
    $("palco-url").textContent = c.url;
    screen.className = "screen " + c.classe;
    screen.innerHTML = c.tela; // conteúdo fixo, escrito aqui mesmo, nunca vindo do visitante
    monta();
  }

  // ---- Estado -> tela ----
  function href(tipo) {
    let h = "briefing/?tipo=" + tipo;
    if (labAtual !== "duvida") h += "&lab=" + labAtual + "&sw=" + [...on].join(".");
    return h;
  }

  function zap(r) {
    const cont = def.opcoes && [...on].map((k) => def.opcoes.find((o) => o.id === k).t).join(", ");
    return `${WA}?text=` + encodeURIComponent(
      `Oi, Kaique! Testei o laboratório do seu site. ${def.caso}.` + (cont ? ` Mexi em: ${cont}.` : "") + ` Sua leitura: ${r.titulo} Quero conversar.`);
  }

  // A leitura entra e sai com altura e opacidade animadas. "inert" tira os botões
  // do teclado e do leitor de tela enquanto ela está recolhida.
  function mostraRec(sim) { recW.classList.toggle("on", sim); recW.inert = !sim; }

  // O número rola até o novo valor (ex.: 4 → 2) em vez de trocar seco. O leitor de tela
  // não ouve a rolagem: ele recebe só o valor final, em #read-sr.
  let rolagem = 0;
  function pulso() { readNum.classList.remove("troca"); void readNum.offsetWidth; readNum.classList.add("troca"); }
  function mostraNum(n) {
    clearTimeout(rolagem);
    const de = readNum.textContent, ambos = /^\d+$/.test(de) && /^\d+$/.test(n);
    if (de === n) return;
    pulso();
    if (!ambos || reduz.matches) { readNum.textContent = n; return; }
    const ini = performance.now(), a = Number(de), b = Number(n), dur = 420;
    const quadro = (t) => {
      const x = Math.min(1, (t - ini) / dur);
      readNum.textContent = Math.round(a + (b - a) * (1 - Math.pow(1 - x, 3)));
      if (x < 1 && readNum.dataset.alvo === n) requestAnimationFrame(quadro);
    };
    readNum.dataset.alvo = n;
    requestAnimationFrame(quadro);
    rolagem = setTimeout(() => { readNum.textContent = n; }, dur + 80); // garante o valor final mesmo com a aba em segundo plano
  }

  function atualizaRec(r) {
    if (!r) { mostraRec(false); return; }
    const novo = $("rec-title").textContent !== r.titulo;
    $("rec-title").textContent = r.titulo;
    $("rec-why").textContent = r.porque;
    $("rec-honest").textContent = r.honesto;
    $("palco-cta").href = href(r.tipo);
    $("palco-cta-text").textContent = r.cta || "Conversar sobre isso";
    $("rec-wa").hidden = !!r.sem_zap;
    if (!r.sem_zap) $("rec-wa").href = zap(r);
    const go = $("rec-go");
    go.hidden = !r.vai;
    go.dataset.lab = r.vai || "";
    const estava = !recW.classList.contains("on");
    mostraRec(true);
    if (estava || novo) aviso.textContent = `Minha leitura: ${r.titulo} ${r.porque}`;
  }

  function render() {
    if (def.modo === "cmp") {
      sws.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tipo === pick)));
      readNum.textContent = "";
      readCap.textContent = pick ? COMP[pick].serve : "";
      readSr.textContent = readCap.textContent;
      if (!pick) return atualizaRec(null);
      return atualizaRec({
        tipo: "ajuda", titulo: `${COMP[pick].nome}: parece com o seu caso?`,
        porque: "Se sim, experimente esse caminho e veja o que ele muda no seu dia a dia. Se não, compare outro.",
        honesto: "Na dúvida, o briefing existe para isso: você conta, eu indico o caminho mais simples.",
        cta: "Prefiro conversar", vai: COMP[pick].lab, sem_zap: false
      });
    }
    def.opcoes.forEach((o) => screen.classList.toggle("on-" + o.id, on.has(o.id)));
    screen.querySelectorAll("[data-k]").forEach((e) => e.classList.toggle("on", on.has(e.dataset.k)));
    sws.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(on.has(b.dataset.id))));
    const [n, c] = def.leitura(on);
    mostraNum(n); readCap.textContent = c;
    readSr.textContent = `${n} ${c}`;
    atualizaRec(def.pronto(on) ? def.rec(on) : null);
  }

  // Guarda a exploração apenas enquanto esta página está aberta.
  const tentativas = new Map();
  function mostra(lab) {
    const anterior = tentativas.get(lab);
    labAtual = lab; def = LAB[lab];
    on = new Set(anterior?.opcoes); pick = anterior?.tipo || null;
    palco.dataset.modo = def.modo === "cmp" ? "cmp" : "exp";
    $("palco-eyebrow").textContent = def.eyebrow;
    $("palco-title").textContent = def.titulo;
    $("palco-desc").textContent = def.desc;
    $("lab-ask").textContent = def.pergunta;
    clearTimeout(rolagem); readNum.dataset.alvo = ""; // cancela uma rolagem de número ainda em curso
    mostraRec(false); $("rec-title").textContent = ""; readNum.textContent = "";
    palco.classList.toggle("mexeu", Boolean(anterior));
    sws.replaceChildren();
    if (def.modo === "cmp") {
      ["landing", "institucional", "sistema"].forEach((t) => {
        const b = el("button", "sw sw-radio"); b.type = "button"; b.dataset.tipo = t; b.setAttribute("aria-pressed", "false");
        b.append(el("span", "knob"), Object.assign(el("span", "sw-t"), {}));
        b.lastChild.append(el("b", "", COMP[t].nome));
        sws.append(b);
      });
      mostraComp(pick || "landing");
    } else {
      def.opcoes.forEach((o) => {
        const b = el("button", "sw"); b.type = "button"; b.dataset.id = o.id; b.setAttribute("aria-pressed", "false");
        const t = el("span", "sw-t"); t.append(el("b", "", o.t), el("small", "", o.d));
        b.append(el("span", "knob"), t);
        sws.append(b);
      });
      $("palco-url").textContent = def.url;
      screen.className = "screen " + def.classe;
      screen.innerHTML = def.tela; // conteúdo fixo, escrito aqui mesmo
      palco.dataset.phase = "cor";
      fase.textContent = "";
    }
    render();
  }

  function posAbre(texto) {
    $("palco-title").focus({ preventScroll: true });
    const topo = palco.getBoundingClientRect().top;
    if (topo < 60 || topo > innerHeight * 0.4) palco.scrollIntoView({ behavior: reduz.matches ? "auto" : "smooth", block: "start" });
    aviso.textContent = texto;
  }

  function abre(card) {
    const lab = card.dataset.lab;
    if (!LAB[lab]) return;
    cardAtual = card;
    card.style.viewTransitionName = "palco";
    transicao(() => {
      card.style.viewTransitionName = "";
      mostra(lab);
      palco.style.viewTransitionName = "palco";
      cards.hidden = true;
      palco.hidden = false;
    }).then(() => {
      palco.style.viewTransitionName = "";
      posAbre(`${def.eyebrow}. ${def.desc}`);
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

  // Marca o card como "testado" na primeira vez que o visitante mexe de verdade.
  function marcaVisto() {
    if (!cardAtual || vistos.has(labAtual)) return;
    vistos.add(labAtual);
    const visitado = cards.querySelector('[data-lab="' + labAtual + '"]');
    visitado.classList.add("visto");
    visitado.querySelector("h3").append(el("span", "sr-only", " (já testado)"));
  }

  sws.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    palco.classList.add("mexeu");
    marcaVisto();
    if (def.modo === "cmp") {
      pick = b.dataset.tipo;
      mostraComp(pick);
    } else {
      const id = b.dataset.id;
      on.has(id) ? on.delete(id) : on.add(id);
    }
    tentativas.set(labAtual, { opcoes: [...on], tipo: pick });
    render();
  });

  $("rec-go").addEventListener("click", (e) => {
    const lab = e.currentTarget.dataset.lab;
    if (!LAB[lab]) return;
    transicao(() => mostra(lab)).then(() => posAbre(`${def.eyebrow}. ${def.desc}`));
  });

  cards.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    // Ctrl/Cmd + clique continua abrindo o briefing em outra aba, como um link normal.
    if (!card || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    abre(card);
  });
  $("voltar").addEventListener("click", fecha);
  $("replay").addEventListener("click", () => {
    tentativas.delete(labAtual);
    mostra(labAtual);
    sws.querySelector("button")?.focus();
    aviso.textContent = "Recomeçado.";
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !palco.hidden) fecha(); });
})();
