# kaique.

Meu portfólio de desenvolvedor web: sites e sistemas sob medida, do rascunho ao ar.

**[kaiquedev.pages.dev](https://kaiquedev.pages.dev)**

![Prévia do site](assets/img/og.png)

## O que tem aqui

- **Lente.** Na abertura, um site de café aparece em rascunho. Uma lente de vidro segue o mouse (no celular passeia sozinha e pode ser arrastada) e revela, por baixo, o mesmo site pronto. A lente estica na direção em que corre e volta com uma mola. "Ver pronto" abre tudo. Sem JavaScript, o site pronto aparece inteiro.
- **Cenas.** Três situações em sequência ("Imagine...", "Ou já pensou...?", "E se...?"), uma por tipo de projeto. A tela fica presa e a rolagem conduz: a frase acende palavra por palavra, o marca-texto passa, a resposta chega e o site de exemplo se monta bloco a bloco. Rolar para cima desfaz. Cada cena leva ao briefing já com o tipo marcado. Com movimento reduzido ou tela baixa, as cenas ficam empilhadas e prontas.
- **Navegação.** Uma pílula marca a seção atual e escorrega até o link sob o mouse ou o foco, com uma mola em cada borda (estica na viagem, assenta no tamanho do link). O texto nunca é deformado. Código em `assets/js/glass.js`, molas ajustáveis nas constantes do topo.
- **Abertura viva.** O título, o texto e a folha entram em ondas só com CSS, e o lápis circula "escolhido." por último. A grade da prancheta acende em azul sob o mouse (no celular a luz passeia sozinha).
- **Cases para mexer.** Cada projeto tem uma página curta onde dá para arrastar, tocar e ver como ele funciona: [IEJB](https://kaiquedev.pages.dev/projetos/iejb/), [A Barbearia](https://kaiquedev.pages.dev/projetos/barbearia/) e [Zuno](https://kaiquedev.pages.dev/projetos/zuno/).
- **Briefing.** Um formulário que já chega com o tipo de projeto marcado.

## Como foi feito

HTML, CSS e JavaScript puros. Sem framework, sem biblioteca e sem etapa de build: o que está no repositório é o que vai para o ar, no Cloudflare Pages.

- **Movimento com propósito.** View Transitions entre páginas, animações guiadas pela rolagem e vidro no estilo Apple, tudo respeitando quem prefere menos movimento.
- **Sem JavaScript.** A lente e a montagem das cenas dependem de JavaScript; sem ele, os sites de exemplo aparecem prontos e o formulário tem link direto.
- **Acessibilidade.** O menu compacto usa `details` e `summary`. Há foco visível, links para pular ao conteúdo e tratamento de movimento reduzido.
- **Privado por padrão.** Fontes hospedadas no próprio site, sem analytics e sem cookies. Uma Content-Security-Policy garante que nada de fora carrega, exceto o formulário do briefing.

## Rodar no computador

```
python -m http.server 8000
```

E abrir `http://localhost:8000`.

## Organização e publicação

A home contém a lente, as cenas e o índice de projetos. Em `assets/css`, os tokens alimentam os estilos compartilhados e as folhas específicas. A lente e as cenas ficam em `assets/js/home.js` (molas ajustáveis nas constantes do topo). Cada diretório em `projetos/` contém o case, sua interação e suas imagens. O briefing valida as escolhas antes de repassá-las ao Tally. Para armazená-las nas respostas, o formulário precisa dos campos ocultos correspondentes (`tipo`, `lab` e `sw`).

O Cloudflare Pages serve os arquivos da raiz. O arquivo `_headers` define a CSP e restringe o embed externo à rota do briefing. Ao alterar fontes com cache imutável, use um novo nome de arquivo.

## Reutilização

O repositório não declara uma licença de reutilização. Entre em contato para combinar o uso do código, textos ou imagens.

## Contato profissional

[WhatsApp](https://wa.me/5511937106782) · [E-mail](mailto:kaiquednzz@gmail.com) · [Começar um projeto](https://kaiquedev.pages.dev/briefing/)
