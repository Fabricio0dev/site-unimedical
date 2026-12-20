# DESIGN-DNA — 001-unimedical · UniMedical (cliente de teste/demonstração)

> Criado a partir de `SITE-DESIGN-ARCHIVE/templates/DESIGN-DNA-TEMPLATE.md` **antes** da implementação.

- **ID:** `001-unimedical` (provisório; o registro na biblioteca depende do operador, porque a Ficha está marcada "Teste|Demonstração")
- **Data:** 2026-12-20
- **Segmento:** Clínica médica
- **Revisão do registro:** 1
- **Acesso à biblioteca:** `baseline-first-project`. A biblioteca está em `Documentos\SITE-DESIGN-SYSTEM\SITE-DESIGN-ARCHIVE`, com `projects: []`. Ela **não** foi encontrada pela ordem de busca do prompt (o operador não informou o caminho); foi localizada porque foi criada nesta mesma sessão. Ver seção 14.

## 1. Conceito criativo
- **Metáfora central:** *"Portas abertas a qualquer hora."* O site é guiado por um **mostrador de 24 horas** que mostra a hora real de Brasília e o estado "aberto agora". O único diferencial verificável na Ficha (horário 24h) vira a prova visual da primeira dobra.
- **Por que nasce deste negócio:**
  - saúde exige **confiança primeiro**;
  - um serviço 24h exige **ação imediata**.
  O hero une os dois: tempo real (prova) e contato em um toque (ação). Sem materiais de marca, a identidade é tipográfica e gráfica, sem fotos inventadas.

## 2. Personalidade da marca
- Atributos: serena, precisa, disponível, humana, sóbria.
- Tom de voz: frases curtas, informativas, sem superlativos e sem promessas (publicidade médica, CFM).

## 3. Justificativa de design
- **Decisão principal:** primeira dobra com mostrador 24h ao vivo e dois atalhos de contato. Resolve a pergunta nº 1 de quem procura uma clínica 24h: "está aberto agora e como falo com eles?".
- **Assinatura (repertório nº 7, Macro de engenharia e silêncio visual):** um único atributo por dobra ("24h", "1984", "Diagnóstico") em escala monumental, com muito espaço negativo.
- **Apoio (repertório nº 6, Arquitetura híbrida):** a utilidade real vem antes do conteúdo institucional.

## 4. Paleta e tipografia
| Token | Valor | Uso | Contraste verificado |
|---|---|---|---|
| fundo (papel) | `#F5F3EE` | Fundo principal claro e quente | — |
| superfície | `#ECE8DF` | Faixas e cartões | — |
| texto primário (tinta) | `#15211D` | Títulos e corpo | ≈ 15:1 sobre o fundo |
| texto secundário | `#4A5550` | Apoio | ≈ 7:1 sobre o fundo |
| acento (sinal) | `#0B6E55` | Links, foco, CTA | ≈ 5.8:1 sobre o fundo |
| pulso (aberto) | `#B23A0A` | Indicador "aberto agora" | ≈ 5.6:1 sobre o fundo |
| faixa escura | `#15211D` / texto `#F5F3EE` | Capítulo Diagnóstico | ≈ 15:1 |

- **Display:** Fraunces 300/400, serifa óptica suave: humana e não hospitalar.
- **Corpo:** Public Sans 400/500/600, de clareza institucional.
- **Mono:** JetBrains Mono 500, para hora, índices e micro-rótulos.

## 5. Hero
- **Composição:** split assimétrico, com texto à esquerda (h1, subtítulo, 2 CTAs, 3 fatos) e o mostrador 24h à direita. No mobile, o mostrador fica acima do texto, em versão compacta.
- **Mensagem:** "Atendimento médico 24 horas no Distrito Federal." CTA principal "Falar pelo WhatsApp"; secundário "Ligar agora".

## 6. Imagens, vídeos e 3D
- **Fotografia:** nenhuma foto fornecida. Não há banco de imagens; dois slots sinalizados como pendentes (fachada e equipe), listados em `assets-README.md`.
- **Vídeo:** nenhum.
- **3D:** não usado. Pergunta de corte: o 3D não explica, não vende e não emociona melhor que o mostrador e a tipografia neste caso.

## 7. Gramática de movimento
- **Curvas, durações e peso:** "precisa e serena", com `cubic-bezier(0.2, 0.7, 0.2, 1)`, 500–700 ms, deslocamentos ≤ 16 px. O ponteiro do mostrador gira continuamente em velocidade real e não decorativa.
- **O que se move:** revelações por `IntersectionObserver`; ponteiro de horas em tempo real; linha de varredura no capítulo Diagnóstico.
- **Movimento reduzido:** revelações instantâneas; a varredura fica estática; o ponteiro só salta a cada minuto.

## 8. Navegação
- **Modelo:** SPA de página única, porque a Ficha não lista serviços nem cidades que justifiquem rotas próprias. Ao receber a lista de especialidades, recomenda-se migrar para páginas por especialidade (SEO).
- **Desktop:** barra superior mínima, com marca à esquerda, 4 âncoras e CTA.
- **Mobile:** marca + botão "Menu" que abre um `<dialog>` em tela cheia.

## 9. Sequência de seções
1. Aviso demonstrativo (faixa fina)
2. Hero com mostrador 24h + contato imediato
3. Capítulo "24h": portas abertas a qualquer hora
4. Capítulo "Diagnóstico" (faixa escura): rapidez, precisão e tecnologia, sem equipamentos inventados
5. Como funciona o atendimento: 3 passos genéricos e verdadeiros (contato → atendimento → orientação)
6. Capítulo "1984": história
7. Contato: canais + formulário em modo demonstração + aviso de emergência (SAMU 192)
8. Rodapé: responsável técnico (pendente), privacidade (LGPD), aviso demonstrativo

## 10. Interações exclusivas
- Mostrador 24h ao vivo, no fuso `America/Sao_Paulo` (horário de Brasília).
- Modais de contato demonstrativo, que mostram o link real que seria usado.
- Formulário com máscara de telefone, validação no blur e no submit, foco no primeiro campo inválido e painel honesto de demonstração.

## 11. Experiência mobile
- O mostrador compacto encabeça a primeira tela, com status e hora legíveis sem rolar.
- Barra fixa inferior com "WhatsApp" e "Ligar", com alvos ≥ 48 px.
- Capítulos monumentais com `clamp()`, sem corte de numerais.

## 12. Comparação SIVU (18 dimensões)

Situação `baseline-first-project`: não há projetos ativos, logo **não há pontuação**. A tabela descreve este projeto para servir de base às comparações futuras.

| # | Dimensão | Este projeto |
|---|---|---|
| 1 | `conceito_criativo` | "Portas abertas a qualquer hora": mostrador 24h ao vivo como prova |
| 2 | `direcao_de_arte` | Clara, quente, editorial-clínica, sem fotografia |
| 3 | `arquitetura_visual` | Fluxo vertical natural com capítulos monumentais alternados |
| 4 | `composicao_do_hero` | Split assimétrico: texto + instrumento (mostrador) |
| 5 | `layout` | Colunas 7/5 no desktop; empilhamento no mobile |
| 6 | `grid` | 12 colunas, margens largas, alinhamento à esquerda |
| 7 | `tipografia` | Serifa óptica display + sans institucional + mono para dados |
| 8 | `paleta` | Papel quente, tinta verde-escura, sinal verde, pulso laranja |
| 9 | `fotografia` | Ausente (slots pendentes sinalizados) |
| 10 | `videos` | Ausentes |
| 11 | `elementos_3d` | Ausentes |
| 12 | `estrategia_de_animacoes` | CSS + IntersectionObserver, serena, sem biblioteca |
| 13 | `comportamento_de_rolagem` | Rolagem nativa, sem pin nem scrub |
| 14 | `navegacao` | Barra mínima + menu em diálogo + barra de ação fixa no mobile |
| 15 | `microinteracoes` | Ponteiro em tempo real, máscara, estados de foco, modais demonstrativos |
| 16 | `sequencia_das_secoes` | Hero-ferramenta → 24h → Diagnóstico → Passos → 1984 → Contato |
| 17 | `experiencia_mobile` | Mostrador compacto + barra de ação fixa |
| 18 | `ritmo_visual_e_narrativa` | Alternância silêncio (numerais) / informação curta |

### Vetos estruturais
- [x] `veto-1-troca-cosmetica`: não aplicável (sem projetos ativos).
- [x] `veto-2-clonagem-de-conceito`: não aplicável (sem projetos ativos).
- [x] `veto-3-empilhamento-estrutural`: não aplicável (sem projetos ativos).

**Decisão:** aprovado como base (`baseline-first-project`).

> A pontuação é heurística de revisão criativa, não prova matemática de originalidade.

## 13. Propositalmente evitado
- Clichês médicos: estetoscópio, cruz, linha de ECG, médicos sorrindo em banco de imagens, gradiente azul-turquesa hospitalar.
- Superlativos e promessas ("as melhores tecnologias", "cura", "resultado garantido"), por respeito à publicidade médica (CFM).
- Especialidades, exames, equipamentos, nomes de médicos, CRM, depoimentos e números que não constam na Ficha.
- 3D, vídeo e palcos pinned: sem justificativa para este negócio.

## 14. Limitações e acesso à biblioteca
- **Caminho usado:** biblioteca local do operador, relativo `../../../SITE-DESIGN-SYSTEM/SITE-DESIGN-ARCHIVE`. **Fora** da ordem de busca do prompt, que procura até `../SITE-DESIGN-SYSTEM/`. Sugestão para a v1.1.1: incluir a busca do caminho absoluto padrão ou exigir o caminho na invocação.
- **Ficha de teste:**
  - telefone e WhatsApp com DDD 21 (Rio de Janeiro), embora a clínica esteja no DF (DDD 61);
  - e-mail genérico `@gmail.com`;
  - endereço sem cidade;
  - sem serviços, sem CTAs e sem materiais de marca.
  Por isso, os links reais de contato ficam em **modo demonstrativo**.
- **Responsável técnico médico (nome e CRM):** é obrigatório na publicidade de clínicas e está ausente. Há um espaço sinalizado no rodapé.

---

## Revisão 2 (2026-12-20): versão cinematográfica

A primeira versão (página estática com mostrador SVG) foi **reprovada pelo operador** por falta de movimento e de diferenciação. Nova direção:

- **Conceito:** "Um dia inteiro, sempre aberto". Um anel 3D (Three.js) de 24 segmentos, um por hora, é o protagonista.
- **Cenas (rolagem com GSAP ScrollTrigger + Lenis):**
  1. Hero: o anel acende as 24 horas na abertura; a hora atual de Brasília pulsa em laranja.
  2. Atendimento (cena fixada): a rolagem atravessa um dia; o contador vai de 00h a 24h, os segmentos acendem e o céu passa por amanhecer, meio-dia, fim de tarde e madrugada.
  3. Diagnóstico (fixada, noite): o anel vira de lado e se torna um scanner; uma lente de vidro o atravessa e abre camadas internas (Agilidade, Precisão, Tecnologia); painel de varredura 0–100%.
  4. Como funciona (fixada): o anel se divide em três arcos de 8 horas, um por passo.
  5. História: o anel se deita e recua; o ano conta de 1984 até o ano atual.
  6. Contato: o anel se afasta para o canto; formulário em vidro fosco.
- **Microinterações:** títulos com máscara por linha (SplitText), letreiro que acelera e inclina com a velocidade da rolagem, botões magnéticos, paralaxe do ponteiro, ponteiro do logotipo que gira com o progresso da página.
- **Diferença em relação ao VÉRTICE:** paleta que muda com a hora (claro → escuro → claro), objeto circular e "relógio" em vez de monólito, e coreografia de céu em vez de vista explodida.
- **Fallbacks:** sem WebGL ou com `prefers-reduced-motion`, não há cenas fixadas; aparece o mostrador SVG e todo o conteúdo fica em leitura normal.
