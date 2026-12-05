# kaique.

Meu portfólio de desenvolvedor web: sites e sistemas sob medida, do rascunho ao ar.

**[kaiquedev.pages.dev](https://kaiquedev.pages.dev)**

![Prévia do site](assets/img/og.png)

## O que tem aqui

- **Prancheta.** Na abertura, escolha um dos três projetos e amplie os detalhes da captura usando a lupa. A seleção também funciona sem JavaScript.
- **Laboratório.** Na home, você parte do problema (não do nome do serviço), mexe numa demonstração que reage a cada escolha e recebe uma leitura honesta do que precisa, inclusive quando o mais simples basta. As escolhas ficam em memória enquanto você explora. Ao abrir o briefing, as opções reconhecidas seguem pela URL até o formulário Tally.
- **Navegação.** Uma pílula marca a seção atual e escorrega até o link sob o mouse ou o foco, com uma mola em cada borda (estica na viagem, assenta no tamanho do link). O texto nunca é deformado. Código em `assets/js/glass.js`, molas ajustáveis nas constantes do topo.
- **Abertura viva.** O título, o texto e a bancada entram em ondas só com CSS, e o lápis circula "escolhido." por último. A grade da prancheta acende em azul sob o mouse (no celular a luz passeia sozinha). A bancada troca de projeto a cada 6 s com um corte animado e para assim que o visitante escolhe um.
- **Cases para mexer.** Cada projeto tem uma página curta onde dá para arrastar, tocar e ver como ele funciona: [IEJB](https://kaiquedev.pages.dev/projetos/iejb/), [A Barbearia](https://kaiquedev.pages.dev/projetos/barbearia/) e [Zuno](https://kaiquedev.pages.dev/projetos/zuno/).
- **Briefing.** Um formulário que já chega com o tipo de projeto marcado.

## Como foi feito

HTML, CSS e JavaScript puros. Sem framework, sem biblioteca e sem etapa de build: o que está no repositório é o que vai para o ar, no Cloudflare Pages.

- **Movimento com propósito.** View Transitions entre páginas, animações guiadas pela rolagem e vidro no estilo Apple, tudo respeitando quem prefere menos movimento.
- **Sem JavaScript.** Os cards do Laboratório levam ao briefing e o formulário tem link direto. As simulações interativas dependem de JavaScript.
- **Acessibilidade.** O menu compacto usa `details` e `summary`. Há foco visível, links para pular ao conteúdo e tratamento de movimento reduzido.
- **Privado por padrão.** Fontes hospedadas no próprio site, sem analytics e sem cookies. Uma Content-Security-Policy garante que nada de fora carrega, exceto o formulário do briefing.

## Rodar no computador

```
python -m http.server 8000
```

E abrir `http://localhost:8000`.

## Organização e publicação

A home contém o Laboratório e o índice de projetos. Em `assets/css`, os tokens alimentam os estilos compartilhados e as folhas específicas. O comportamento do Laboratório fica em `assets/js/escolha.js`. Cada diretório em `projetos/` contém o case, sua interação e suas imagens. O briefing valida as escolhas antes de repassá-las ao Tally. Para armazená-las nas respostas, o formulário precisa dos campos ocultos correspondentes (`tipo`, `lab` e `sw`).

O Cloudflare Pages serve os arquivos da raiz. O arquivo `_headers` define a CSP e restringe o embed externo à rota do briefing. Ao alterar fontes com cache imutável, use um novo nome de arquivo.

## Reutilização

O repositório não declara uma licença de reutilização. Entre em contato para combinar o uso do código, textos ou imagens.

## Contato profissional

[WhatsApp](https://wa.me/5511937106782) · [E-mail](mailto:kaiquednzz@gmail.com) · [Começar um projeto](https://kaiquedev.pages.dev/briefing/)
