# UniMedical: site institucional

> **É o cliente? Comece pelo [GUIA-DO-CLIENTE.md](GUIA-DO-CLIENTE.md)**: como publicar com Netlify, domínio da GoDaddy ou `github.io` gratuito, e como aparecer no Google, sem programar.

Site de página única para clínica médica com atendimento 24 horas no Distrito Federal. Projeto **demonstrativo**: os contatos vieram de uma ficha de teste e não foram verificados.

- **Publicado em:** https://fabricio0dev.github.io/site-unimedical/
- **Stack:** Vite 8 + TypeScript 5.9 + Three.js (palco 3D) + GSAP/ScrollTrigger/SplitText + Lenis (rolagem suave).
- **Conceito:** "Um dia inteiro, sempre aberto": um anel 3D de 24 segmentos atravessa o dia com a rolagem (o céu muda do amanhecer à madrugada), vira scanner no Diagnóstico e acende os passos do atendimento.
- **Peso:** ≈ 70 KB gzip na primeira carga; o 3D (≈ 150 KB gzip) carrega em seguida, sem bloquear o texto. Com movimento reduzido, o site mostra um mostrador SVG e todas as seções em leitura normal.
- **Celulares lentos:** todos recebem o palco e as animações. O site mede a placa antes de mostrar a cena e ajusta só a nitidez, ao vivo (`src/nitidez.ts`). Sem placa 3D, ou se ela não der conta, a mesma coreografia é desenhada em Canvas 2D (`src/reserva.ts`). Se o celular tirar a placa do site, o 3D volta sozinho.
- **Testes na URL:** `?diagnostico` mostra um painel com quadros por segundo e nitidez; `?fallback` força a reserva em Canvas 2D; `?placa=fraca` aceita desenho por software.

## Rodar localmente

```powershell
npm install
```

```powershell
npm run dev
```

```powershell
npm run build
```

`npm run build` faz o typecheck, gera o build do Vite e roda `scripts/gerar-seo.mjs`.

## Onde trocar o conteúdo

| O quê | Onde |
|---|---|
| Nome, contatos, endereço, horário, responsável técnico | `src/content.ts` (fonte única; preenche os `{{campos}}` do HTML) |
| Ativar os links reais de WhatsApp, telefone e e-mail | `src/content.ts` → `demonstracao: false` |
| Textos das seções | `index.html` |
| Cores, fontes e espaçamentos | `src/styles.css` (variáveis em `:root`) |
| Coreografia da rolagem (posição do anel e cores do céu por cena) | `src/main.ts`, funções `montarQuadros` e `montarCeu` |
| Objeto 3D (anel, lente, luzes) | `src/palco.ts` |
| Envio real do formulário | `src/main.ts`, no comentário `PRODUÇÃO:` dentro do `submit` (por exemplo Formspree, Netlify Forms ou API própria) |
| Liberar o Google e verificação do Search Console | `site.config.json` (`indexar`, `googleVerification`) |
| Imagem de compartilhamento (`og:image`) | adicionar `public/og-image.jpg` (1200×630) e a tag no `index.html` |

## Contrato de publicação (não altere sem necessidade)

- `vite.config.ts` lê `BASE_PATH`: subpasta no `github.io`, `/` em domínio próprio ou na Netlify.
- `scripts/gerar-seo.mjs` lê `site.config.json` e a URL (`SITE_URL` ou `URL` da Netlify). Ele aplica `noindex`, verificação do Google e canonical, e gera `robots.txt` e `sitemap.xml`.
- `.github/workflows/deploy.yml` usa `actions/configure-pages` para descobrir sozinho a base e a URL. Em repositório privado, a publicação é ignorada.
- `netlify.toml` define o build da Netlify.

## Documentos do projeto

- [`GUIA-DO-CLIENTE.md`](GUIA-DO-CLIENTE.md): as 3 opções de publicação + Google.
- [`ENTREGA.md`](ENTREGA.md): checklist do desenvolvedor para entrega e venda.
- [`docs/design/`](docs/design/): DNA do design, fingerprint SIVU, relatório e inventário de mídia.
