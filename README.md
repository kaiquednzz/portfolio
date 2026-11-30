# Portfólio · Kaique

Site pessoal para apresentar o meu trabalho e receber pedidos de projeto pelo briefing.
HTML, CSS e JavaScript puros: sem framework, sem biblioteca e sem etapa de build.
O que está na pasta é exatamente o que vai para o ar.

## Antes de publicar

- [x] WhatsApp e e-mail preenchidos (`index.html`, `projetos/*/index.html`, `privacidade/index.html`).
- [ ] Se o endereço do Cloudflare não for `kaiquedev.pages.dev`, trocar em todos os arquivos (busca e substitui): `canonical`, `og:url`, `og:image`, `robots.txt` e `sitemap.xml`.
- [x] Prazos da política de privacidade confirmados: 12 meses para apagar dados e 15 dias para responder pedidos.

## Estrutura

```
index.html               home: abertura, escolha, projetos, processo, sobre, dúvidas, convite
projetos/<nome>/         uma pasta por case, com index.html, CSS, JS e imagens próprios
briefing/                o formulário do Tally (única página que carrega algo de fora)
privacidade/             aviso de privacidade (LGPD)
404.html                 página de erro (usa caminhos absolutos, porque aparece em qualquer URL)
assets/css/
  tokens.css             cores, fontes, espaços e durações. Mudou aqui, mudou o site todo
  base.css               reset, tipografia, foco
  components.css         cabeçalho, botões, título de seção, rodapé
  home.css / case.css / pages.css   estilos de cada tipo de página
  motion.css             todas as animações e o modo de menos movimento
assets/js/
  main.js                vale para todas as páginas (cabeçalho, revelar ao rolar, passos)
  escolha.js             a escolha imersiva da home
  case.js                o que todo case tem (números, arrastar, tela que troca)
assets/fonts/            Syne, Manrope e JetBrains Mono em woff2, hospedadas aqui
_headers                 cabeçalhos de segurança e cache do Cloudflare Pages
```

## Decisões que valem lembrar

- **Funciona sem JavaScript.** Os cards da escolha são links para o briefing; o JS só troca o clique pela animação. Tudo que começa invisível depende da classe `.js` no `<html>`.
- **Caminhos relativos** (`assets/...`, `../../assets/...`) em todas as páginas, exceto a 404. Assim o site abre igual no Cloudflare, numa prévia e direto do computador.
- **Sem nada de terceiros fora do briefing.** Fontes no próprio site, sem Google Fonts, sem analytics e sem cookies. A `Content-Security-Policy` em `_headers` garante isso: só `/briefing/` libera o `tally.so`.
- **Cabeçalho e rodapé repetidos em cada página.** É o preço de não ter build. Mudou o menu? Mude nos 6 arquivos (`index.html`, os 3 cases, `briefing/` e `privacidade/`).
- **Cor dos clientes fica no case, não nos tokens.** O vermelho da IEJB e o dourado da Barbearia e da Zuno são deles. O site em si só usa a paleta da Prancheta.
- **Só tema claro, de propósito.** A identidade é a Prancheta, uma folha de papel. O site não troca para escuro quando o celular está no modo escuro.
- **Movimento sem sequestrar a rolagem.** Rolagem suave nas âncoras, transição entre páginas com View Transitions (o título do projeto voa do card para o case), vidro líquido no cabeçalho e peças flutuando na abertura. Tudo anima só transform e opacity, pausa fora da tela e desliga com "reduzir movimento".
- **Contraste AA conferido.** Lápis azul sobre o papel 5,5:1, texto secundário 7,1:1. O dourado dos clientes foi escurecido para servir como texto.

## Rodar no computador

Qualquer servidor estático serve. Com Python:

```
python -m http.server 8000
```

e abrir `http://localhost:8000`. O arquivo `_headers` só tem efeito no Cloudflare.

## Publicar no Cloudflare Pages

1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → escolher este repositório.
2. Framework preset: **None**. Build command: **vazio**. Build output directory: **/** (a raiz).
3. Nome do projeto: `kaiquedev` (vira `kaiquedev.pages.dev`; se o nome estiver ocupado, ajuste os links do checklist acima).
4. Cada push na `main` publica sozinho. Cada outra branch ganha uma URL de prévia.
