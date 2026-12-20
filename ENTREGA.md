# ENTREGA: checklist do desenvolvedor (UniMedical)

> Documento do operador. Não é aconselhamento jurídico.

## Antes de transferir
- [ ] **Pagamento** recebido ou garantido em contrato.
- [ ] **Contrato de cessão** de direitos do software (Lei 9.609/98), prevendo backup e uso em portfólio.
- [ ] **Backup** fora de pasta temporária: a pasta `Documentos\Arquivo Business - Site\Cliente Teste 01\site-unimedical` + `git clone` guardado.
- [ ] **Usuário GitHub do cliente** informado. Confira se ele **não** tem um repositório chamado `site-unimedical` (colisão impede a transferência).
- [ ] **Dados confirmados com a clínica** e atualizados em `src/content.ts`:
  - [ ] Telefone e WhatsApp: a Ficha trouxe **DDD 21 (RJ)**, mas a clínica fica no DF (DDD 61). Conferir.
  - [ ] E-mail: a Ficha trouxe `medicina@gmail.com`; recomenda-se e-mail do domínio próprio.
  - [ ] Endereço completo e cidade (a Ficha trouxe só "DF, Brasil").
  - [ ] Instagram (`@medicina_demonstrativo` parece de teste).
  - [ ] **Responsável técnico médico: nome + CRM-DF**, obrigatório na publicidade de clínicas (CFM).
  - [ ] Depois de confirmar: `demonstracao: false` em `src/content.ts` e remover a faixa "Projeto demonstrativo" do `index.html`.
- [ ] **Conteúdo pendente:** especialidades, exames, fotos reais (ver `docs/design/assets-README.md`) e `og:image`.
- [ ] **Formulário:** ligar a um serviço de envio (comentário `PRODUÇÃO:` em `src/main.ts`) ou manter só WhatsApp e telefone.
- [ ] **Revisão** do cliente quanto às normas de publicidade médica do CFM, à LGPD (política completa e encarregado de dados) e aos textos.
- [ ] **`indexar`** continua `false` até a aprovação final do cliente.

## Transferir
- [ ] **Settings → General → Danger Zone → Transfer ownership** → usuário do cliente.
- [ ] O cliente aceita pelo e-mail e segue o **Passo 0** do `GUIA-DO-CLIENTE.md`.

## Opção de publicação do cliente
- [ ] Opção escolhida: ☐ 1 (privado + Netlify + GoDaddy) ☐ 2 (público + GoDaddy no Pages) ☐ 3 (`github.io` gratuito).
- [ ] Quem executa: ☐ cliente ☐ desenvolvedor (serviço à parte).
- [ ] Verificar os termos comerciais vigentes do provedor escolhido (Netlify, GitHub Pages) na data.

## Depois de transferir
- [ ] Não criar outro repositório `site-unimedical` na sua conta: isso quebra o redirecionamento.
- [ ] Atualizar o remoto da cópia local: `git remote set-url origin <novo-endereço>` (ou remover).
- [ ] Combinar a **manutenção** (alterações, prazos, valor) e pedir acesso de colaborador, se for manter.
