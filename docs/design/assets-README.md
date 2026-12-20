# ASSETS — 001-unimedical · UniMedical

> A partir de `templates/ASSETS-README-TEMPLATE.md`. Apenas metadados; nenhum binário foi copiado para a biblioteca.

Status permitidos: `real-fornecido` · `licenca-verificada` · `procedural` · `placeholder-pendente`.

## Inventário

| Tipo | Caminho no projeto | Origem | Licença | Proporção / resolução | Função narrativa | Status | Observações de otimização |
|---|---|---|---|---|---|---|---|
| Logotipo | (marca tipográfica + ícone SVG inline no `index.html`) | Criado no projeto | Do projeto | Vetor | Identificação | `procedural` | Substituir pelo logo oficial, se existir |
| Favicon | `public/favicon.svg` | Criado no projeto | Do projeto | 64×64 vetor | Aba do navegador | `procedural` | — |
| Mostrador 24h | gerado em `src/main.ts` (SVG) | Código | Do projeto | Vetor | Conceito central | `procedural` | Sem imagem |
| Visual Diagnóstico | CSS (`.diag__grade`, `.diag__varredura`) | Código | Do projeto | — | Atmosfera tecnológica | `procedural` | Sem imagem |
| Fonte | Google Fonts: Fraunces, Public Sans, JetBrains Mono | fonts.google.com | SIL Open Font License 1.1 | — | Sistema tipográfico | `licenca-verificada` | `display=swap` |
| Foto | — | — | — | — | — | — | Nenhuma foto usada |
| Vídeo | — | — | — | — | — | — | Nenhum |
| `og:image` | `public/og-image.jpg` (a criar) | — | — | 1200×630 | Compartilhamento | `placeholder-pendente` | JPG ≤ 200 KB |

## Faltantes a solicitar ao cliente

| Slot | Assunto | Orientação | Resolução mínima | Prazo |
|---|---|---|---|---|
| Hero ou História | Fachada ou recepção da clínica, luz natural | Paisagem 3:2 | 2400×1600 | Antes de liberar o Google |
| Atendimento | Equipe em atendimento real, com autorização de imagem | Paisagem 3:2 ou retrato 4:5 | 2000 px no lado maior | Opcional |
| Logo oficial | Arquivo vetorial | — | SVG ou PDF | Se existir |
| `og:image` | Composição com marca e "24h" | 1200×630 | 1200×630 | Antes de divulgar |

## Regras
- Nenhum hotlink: as fontes vêm do Google Fonts (CDN oficial).
- Fotos de pacientes exigem autorização de imagem; nada de banco de imagens apresentado como foto da clínica.
