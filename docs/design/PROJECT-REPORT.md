# PROJECT-REPORT — 001-unimedical · UniMedical (cliente de teste)

> A partir de `templates/PROJECT-REPORT-TEMPLATE.md`. Declara apenas o que foi realmente verificado.

- **Data de encerramento:** 2026-12-20
- **Pasta do projeto:** `Arquivo Business - Site/Cliente Teste 01/site-unimedical/`. É uma subpasta porque a pasta do cliente já continha uma cópia de outro projeto, que foi preservada intacta.
- **Repositório:** público, https://github.com/Fabricio0dev/site-unimedical
- **Publicação:** prévia no GitHub Pages, https://fabricio0dev.github.io/site-unimedical/ (`indexar: false`)

## 1. Resumo do que foi entregue
Site de página única para clínica médica 24h no DF:
- **Hero:** mostrador 24h ao vivo, no horário de Brasília, com contato imediato.
- **Capítulos:** "24h", "Diagnóstico", "Como funciona" e "1984".
- **Contato:** formulário validado em modo demonstração e aviso de emergência (SAMU 192).
- **Rodapé:** responsável técnico pendente e nota de privacidade (LGPD).
- **Contrato de publicação completo** (M13.1) e `GUIA-DO-CLIENTE.md` com as 3 opções.

## 2. Stack
| Escolhida | Motivo |
|---|---|
| Vite 8 + TypeScript 5.9 + HTML/CSS puro | Site leve (≈ 11 KB gzip sem fontes), conteúdo estático no HTML (bom para SEO) |
| Plugin Vite `conteudo-da-clinica` | Fonte única de dados (`src/content.ts`) preenchendo o HTML no build |
| `<dialog>` nativo | Trap de foco, Escape e camada modal sem biblioteca |

| Considerada e descartada | Motivo |
|---|---|
| React / Astro | Desnecessários para uma página sem estado complexo |
| GSAP / Lenis / Three.js | Sem justificativa: confiança e clareza acima de efeitos (M5, M6) |

## 3. Funcionalidades
| Item | Implementado | Pendente | Apenas planejado |
|---|---|---|---|
| Mostrador 24h ao vivo | ✔ | | |
| Contatos WhatsApp/telefone/e-mail | ✔ em modo demonstração | Confirmação dos dados e `demonstracao: false` | |
| Formulário com validação, máscara e LGPD | ✔ | Envio real (endpoint) | |
| Especialidades e exames | | Dados da clínica | Páginas por especialidade (SEO) |
| Fotos reais e `og:image` | | Material do cliente | |
| Responsável técnico (CRM) | Espaço sinalizado | Nome e CRM | |

## 4. Testes
| Verificação | Executado? | Resultado |
|---|---|---|
| Typecheck | Sim | Sem erros |
| Lint | Não há lint configurado | — |
| Build de produção | Sim | OK |
| 1920×1080 | Sim | OK, sem overflow |
| 1440×900 | Sim | Todas as seções, formulário e rodapé OK |
| 768×1024 | Sim | Empilhado, menu móvel |
| 390×844 (e 375×812) | Sim | Dock fixo, alvos de 44–48 px, sem overflow |
| Movimento completo (`?motion=full`) | Sim | Revelações, ponteiro e varredura |
| Movimento reduzido (emulado) | Sim | Classe `movimento-reduzido`, revelações instantâneas |
| Fallback sem WebGL | Não se aplica (sem 3D) | — |
| Teclado: menu, Escape, restauração de foco, trava de rolagem | Sim | OK |
| Formulário: erros, foco no 1º inválido, máscara, sucesso em demonstração | Sim | OK; máscara `(61) 91234-5678` |
| Modal de contato demonstrativo | Sim | Mostra `https://wa.me/5521999999999` |
| Console sem erros | Sim (local e publicado) | 0 erros |
| `scrollWidth <= innerWidth` | Sim | Em todas as resoluções |
| 3 cenários de build (subpasta, domínio, Netlify) | Sim | Assets, canonical, robots e sitemap corretos |
| Site publicado | Sim | HTTP 200, assets 200, `noindex` ativo, `robots.txt` e `sitemap.xml` corretos |

**Não testado:**
- Celulares reais e FPS.
- Leitor de tela real: só a árvore de acessibilidade foi conferida.
- Opções 1 e 2 de ponta a ponta (Netlify real e domínio real); só os builds equivalentes foram simulados.
- Renomeação real para `usuario.github.io` (opção 3).

## 5. Problemas encontrados e corrigidos
| Problema | Causa | Correção |
|---|---|---|
| Borda de erro ausente nos inputs | Especificidade: `.campo input:not([type=checkbox])` vencia `[aria-invalid]` | Seletor `.campo :is(input, select, textarea)[aria-invalid='true']` |
| CSS antigo após rebuild | Página carregada antes do novo hash | Recarregar (falso alarme de ambiente) |
| `preview_start` não achou a configuração | O app procura `.claude/launch.json` na raiz da sessão | Configuração movida para a raiz da pasta do cliente |
| Primeira execução do Actions (push) cancelada | O push ocorreu antes de o Pages ser ativado | Execução manual com sucesso; ver lição 3 |

## 6. Pendências
- **Conteúdo:** especialidades, exames, endereço completo e cidade, fotos, CTA desejado pela clínica.
- **Licenças:** fontes OFL (ok); fotos futuras precisam de autorização de imagem.
- **Integrações:** envio do formulário; links reais de contato após confirmação (DDD 21 × DF).
- **`indexar`** em `site.config.json`: `false`.

## 7. Publicação e entrega
- **Repositório público de entrega:** https://github.com/Fabricio0dev/site-unimedical
- **Site publicado no GitHub Pages:** https://fabricio0dev.github.io/site-unimedical/, verificado em 2026-12-20.
- **Cenários de build testados:** subpasta, domínio na raiz e Netlify (sem variáveis).
- **`GUIA-DO-CLIENTE.md` com as 3 opções:** sim.
- **Opção escolhida pelo cliente:** indefinida.
- **Transferência ao cliente:** pendente.
- **`ENTREGA.md` gerado:** sim.

## 8. Lições técnicas novas (sugeridas para `PROMPTS/CHANGELOG.md`)
1. **Biblioteca fora da ordem de busca:** pastas de cliente como `Documentos/Arquivo Business - Site/Cliente X/` não alcançam `Documentos/SITE-DESIGN-SYSTEM/` pelos caminhos relativos do prompt. Acrescentar `../../SITE-DESIGN-SYSTEM/SITE-DESIGN-ARCHIVE/` e um caminho absoluto padrão, ou exigir o caminho na invocação.
2. **Pasta do cliente pré-ocupada:** auditar antes e construir em uma subpasta isolada, sem sobrescrever.
3. **Ordem da publicação:** criar o repositório **sem push**, ativar o Pages e só então fazer o push. Assim a primeira execução já publica.
4. **Ficha marcada como teste:** usar uma chave `demonstracao` para que contatos não verificados não disparem WhatsApp ou ligações reais.
5. **`gerar-seo.mjs`:** aceitar a tag do Google inteira ou só o código, o que reduz erros do cliente.
6. **Clínicas (CFM):** prever no rodapé o responsável técnico (nome + CRM) como campo obrigatório pendente.
