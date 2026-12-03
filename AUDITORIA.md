# Auditoria e evolução do portfólio

Revisão de 3 de dezembro de 2026. Base local `16d4ddd` em `main`. Antes da primeira alteração, apenas `.claude/` aparecia como não rastreado. Laboratório e Projetos são seções da home. O site tem sete páginas HTML contando a 404.

| Fase | Diagnóstico inicial | Decisão e entrega local |
| --- | --- | --- |
| 0 · Base | Fontes locais, capturas WebP, tokens, links reais nos cards, demos por projeto e navegação entre cases já atendiam à proposta. | Preservar a Prancheta, a lente SVG, a arquitetura estática e os quatro caminhos do Laboratório. |
| 1 · Confiança | A home prometia proposta em um dia útil. O IEJB apresentava dois rankings e custo zero. A Barbearia podia sugerir reserva confirmada. | Explicar os entregáveis e a aprovação, retirar promessas sem evidência e mostrar quem confirma o horário. A FAQ cobre titularidade, arquivos e custos recorrentes. |
| 2 · Jornadas | A regra de 760 px escondia links do cabeçalho. O briefing exibia as escolhas localmente e encaminhava apenas o tipo ao Tally. | Menu nativo com teclado, link ao perfil na apresentação, acesso direto ao briefing e WhatsApp. O formulário e seu link alternativo recebem apenas escolhas reconhecidas. |
| 3 · Cases | O maior destaque do IEJB era uma posição de busca. A demonstração de eventos já oferecia evidência mais forte. | Destacar escala, agenda e caixa. Em “Como foi feito”, relacionar interface, autenticação e banco. Manter a autoria coletiva da Barbearia e a identificação dos produtos fictícios da Zuno. |
| 4 · Interface | A abertura atrasava a leitura do título e das ações. Uma captura da Zuno excedia a largura disponível a 320 px. | Exibir a abertura imediatamente, ajustar a largura da imagem e preservar as interações progressivas. A lente permanece na navegação desktop. |
| 5 · Técnica | Os três cases usavam a mesma prévia social. O README generalizava o funcionamento sem JS e a conformidade AA. | Três JPEGs de 1200 × 630 com capturas reais, cores e títulos próprios. Microdados na home, política atualizada, documentação de fallbacks, publicação e reutilização. |
| 6 · Validação | Não há suíte de testes ou build no repositório. | Testes externos ao projeto, com Edge visível, Playwright, axe-core e Lighthouse. |

## Verificações

- Produção anterior às alterações locais: seis rotas com HTTP 200 e endereço inexistente com 404. No briefing, a resposta HTTP inclui a CSP específica do Tally, HSTS, nosniff, Permissions-Policy e Referrer-Policy.
- Sete páginas nas larguras 320, 360, 375, 390, 768, 1024, 1366 e 2560 px. O primeiro percurso identificou overflow na Zuno. Após a correção, nenhum documento excedeu a largura do viewport.
- Menu abriu por teclado, fechou por Escape com retorno de foco e navegou para a seção escolhida. O Laboratório devolveu o foco ao card. Os quatro caminhos abriram e fecharam sem View Transitions. Sem JS, o menu abriu e o card levou ao briefing com link direto ao Tally.
- Com o widget bloqueado, o iframe recebeu o endereço de fallback com `tipo=sistema&lab=rotina&sw=junta` e a escolha apareceu no resumo. Nenhuma resposta enviada.
- Exercitados publicação e desfazer na demonstração IEJB, edição do nome na prévia da Barbearia e ativação das três peças da Zuno. Nenhum erro de execução capturado. Os caminhos locais encontrados em links, imagens, folhas de estilo e scripts existiam.
- axe-core a 390 px apontou contraste no wireframe da Zuno e no desenho da 404. Após os ajustes, zero violações nos estados e regras WCAG executados. O iframe remoto ficou fora da medição.
- Lighthouse Performance na home local, uma execução final com simulação móvel: 100/100, LCP 1,51 s, CLS 0,0013 e TBT 0 ms. INP de campo exige dados de visitas reais. Esses resultados não estimam conversão nem garantem desempenho em produção.

## Dependências para a próxima revisão

- **Kaique** — Confirmar a contribuição individual no IEJB e na Barbearia.
- **Prova social** — Para inserir um depoimento no case, registrar a fala original, nome e função autorizados, contexto e consentimento para publicação. Até lá, usar capturas e demonstrações.
- **Operação comercial** — Validar condições de suporte, retenção real de arquivos e respostas do briefing. Para recuperar rankings ou custos, reunir consulta, data, contexto e evidência, ou plano, período e limites.
- **Tally** — Conferir no editor se os campos ocultos `tipo`, `lab` e `sw` estão configurados para armazenar os parâmetros. A verificação local cobre o transporte até a URL.
- **Validação humana** — Testar com leitor de tela, Safari/iOS e clientes em tarefas de descoberta. Aprovar localização pública, textos e condições de contratação antes de publicar.

## Segunda rodada de interface

A abertura permite alternar três capturas e acessar o case escolhido. A lupa amplia os detalhes com ponteiro, toque ou setas. O Laboratório recupera as escolhas ao revisitar um problema na mesma página e permite reiniciar cada experiência. O perfil inclui a trajetória na Ibratec e um PDF público de uma página preparado a partir do DOCX, com idade e cidade pessoal omitidas. O prazo confirmado de até um dia útil se refere ao primeiro retorno após o briefing.

Os três seletores foram verificados nas oito larguras, com verificação adicional sem JavaScript. Retorno e reinício do Laboratório passaram no teste de estado. A home a 390 px passou nas regras executadas do axe-core. Na rodada final do Lighthouse móvel local, a home obteve 97/100, LCP de 2,50 s e CLS de 0,0015. A prévia de 720 px ocupa 34.800 bytes.