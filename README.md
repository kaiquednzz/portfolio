# kaique.

Meu portfólio de desenvolvedor web: sites e sistemas sob medida, do rascunho ao ar.

**[kaiquedev.pages.dev](https://kaiquedev.pages.dev)**

![Prévia do site](assets/img/og.png)

## O que tem aqui

- **Laboratório.** Na home, você parte do problema (não do nome do serviço), mexe numa demonstração que reage a cada escolha e recebe uma leitura honesta do que precisa, inclusive quando o mais simples basta. Nada é enviado: as escolhas só viajam pela URL até o briefing, que já chega com o contexto.
- **Navegação de vidro.** Uma lente elástica marca a seção atual e escorrega até o link em foco. A forma é um caminho SVG com mola por ponta; no Chromium ela também dobra o texto de trás (refração). Nos demais navegadores é vidro sem refração. Código em `assets/js/glass.js`, valores ajustáveis no objeto `CFG`.
- **Cases para mexer.** Cada projeto tem uma página curta onde dá para arrastar, tocar e ver como ele funciona: [IEJB](https://kaiquedev.pages.dev/projetos/iejb/), [A Barbearia](https://kaiquedev.pages.dev/projetos/barbearia/) e [Zuno](https://kaiquedev.pages.dev/projetos/zuno/).
- **Briefing.** Um formulário que já chega com o tipo de projeto marcado.

## Como foi feito

HTML, CSS e JavaScript puros. Sem framework, sem biblioteca e sem etapa de build: o que está no repositório é o que vai para o ar, no Cloudflare Pages.

- **Movimento com propósito.** View Transitions entre páginas, animações guiadas pela rolagem e vidro no estilo Apple, tudo respeitando quem prefere menos movimento.
- **Funciona sem JavaScript.** O JS só acrescenta animação. Sem ele, todo link e todo conteúdo continuam lá.
- **Acessível.** Contraste AA, foco visível, navegação por teclado e textos alternativos.
- **Privado por padrão.** Fontes hospedadas no próprio site, sem analytics e sem cookies. Uma Content-Security-Policy garante que nada de fora carrega, exceto o formulário do briefing.

## Rodar no computador

```
python -m http.server 8000
```

E abrir `http://localhost:8000`.

## Contato

[WhatsApp](https://wa.me/5511937106782) · [E-mail](mailto:kaiquednzz@gmail.com) · [Começar um projeto](https://kaiquedev.pages.dev/briefing/)
