# Guia do cliente: como publicar o site da UniMedical e aparecer no Google

Este guia é para quem **não é programador**. Você não precisa mexer em código: no máximo, edita uma linha de um arquivo pelo próprio site do GitHub.

**Três conceitos que vale entender antes:**
- **Repositório** é onde fica o código do site, no GitHub. **Hospedagem** é o serviço que coloca o site no ar.
- **Subdomínio do GitHub** (`algo.github.io`) é um endereço gratuito. **Domínio próprio** (`suaclinica.com.br`) é um endereço comprado, por exemplo na GoDaddy.
- **`noindex`** não é um arquivo: é uma linha que pede ao Google para não mostrar o site. Aqui ela é ligada e desligada pelo arquivo `site.config.json`.

**Endereço atual do site:** https://fabricio0dev.github.io/site-unimedical/
**Repositório atual:** https://github.com/Fabricio0dev/site-unimedical

> Os nomes de botões aparecem como estão nos sites, em inglês, com a tradução entre parênteses. Os painéis mudam com o tempo: se um nome estiver diferente, procure o mais parecido e confira o valor exibido no painel.

---

## Passo 0: receber o site na sua conta (≈ 10 min)

1. Abra o e-mail do GitHub com o convite de transferência e clique em **Accept transfer** (aceitar transferência).
2. No repositório, que agora está na sua conta, clique em **Settings** (configurações), depois em **Pages** no menu da esquerda.
3. Em **Build and deployment → Source** (origem da publicação), confira se está **GitHub Actions**. Se não estiver, escolha essa opção.
4. Clique na aba **Actions** (ações), depois em **Publicar no GitHub Pages** e em **Run workflow** (executar) → **Run workflow**.
5. Espere o círculo ficar **verde** (≈ 2 min).
6. O endereço passa a ser `https://SEU-USUARIO.github.io/site-unimedical/`.

---

## Liberar o site para o Google (vale para as 3 opções)

Faça isto **somente** quando todo o conteúdo do site estiver conferido e aprovado.

1. No repositório, clique no arquivo **`site.config.json`**.
2. Clique no **lápis** (✏️ **Edit this file**, editar).
3. Troque `"indexar": false` por `"indexar": true`.
4. Clique em **Commit changes…** (salvar alterações) → **Commit changes**.
5. O site se atualiza sozinho em ≈ 2 minutos.

Escolha agora **uma** das 3 opções abaixo.

---

## Opção 1: repositório privado + Netlify + domínio da GoDaddy + Google

O código fica privado. O site é hospedado na Netlify com o seu domínio.

### 1.1 Publicar na Netlify (≈ 10 min)
1. Acesse https://app.netlify.com e clique em **Sign up** (criar conta) → **GitHub**, para entrar com a sua conta do GitHub.
2. Clique em **Add new project** (adicionar projeto) → **Import an existing project** (importar projeto existente) → **GitHub**.
3. Se o repositório não aparecer, clique em **Configure the Netlify app on GitHub** (configurar o app da Netlify no GitHub) e libere o acesso ao repositório **site-unimedical**.
4. Escolha **site-unimedical**. As configurações já vêm prontas: não altere nada.
5. Clique em **Deploy** (publicar) e espere. A Netlify mostra um endereço como `nome-aleatorio.netlify.app`. Abra-o e confira o site.

### 1.2 Tornar o repositório privado (≈ 2 min). **Faça só depois do passo 1.1.**
1. No GitHub: **Settings** → role até **Danger Zone** (zona de risco) → **Change visibility** (mudar visibilidade) → **Change to private** (tornar privado) → confirme.
2. A publicação pelo GitHub Pages é desligada sozinha. Se o endereço `github.io` continuar no ar, vá em **Settings → Pages** e clique em **Unpublish site** (despublicar).
3. Confirme que a Netlify continua funcionando: edite qualquer coisa pequena (por exemplo, o `site.config.json`) e veja se a Netlify publica de novo.

### 1.3 Ligar o domínio da GoDaddy (até 24–48 h para propagar)
1. Na Netlify: **Domain management** (gerenciar domínios) → **Add a domain** (adicionar domínio). Digite `suaclinica.com.br` e confirme.
2. Na GoDaddy: **Meus produtos** → no seu domínio, clique em **DNS**.
3. Apague o registro **A** com o valor "Parked" (estacionado), se houver.
4. Crie os registros:

| Tipo | Nome | Valor | TTL |
|---|---|---|---|
| A | @ | `75.2.60.5` (IP da Netlify; confira o valor exibido no painel da Netlify) | 1 hora |
| CNAME | www | `SEU-PROJETO.netlify.app` (o endereço do passo 1.1) | 1 hora |

5. Na Netlify, aguarde o domínio aparecer como verificado. O **HTTPS** (cadeado) é ativado sozinho, em minutos a algumas horas.

### 1.4 Aparecer no Google
1. Faça antes a seção **Liberar o site para o Google**.
2. Acesse https://search.google.com/search-console e clique em **Adicionar propriedade** → escolha **Domínio** → digite `suaclinica.com.br`.
3. Copie o registro **TXT** que o Google mostrar.
4. Na GoDaddy, em **DNS**, adicione:

| Tipo | Nome | Valor |
|---|---|---|
| TXT | @ | (cole o valor do Google) |

5. Volte ao Search Console e clique em **Verificar**. Se falhar, espere 1 hora e tente de novo.
6. No menu **Sitemaps**, envie `https://suaclinica.com.br/sitemap.xml`.

> Aviso: confira nos termos da Netlify se o plano gratuito atende ao uso comercial na data em que for publicar.

---

## Opção 2: repositório público + domínio da GoDaddy no GitHub Pages + Google

O código continua público. O site fica no GitHub com o seu domínio, sem custo de hospedagem.

### 2.1 Informar o domínio ao GitHub
1. No repositório: **Settings** → **Pages** → **Custom domain** (domínio personalizado).
2. Digite `www.suaclinica.com.br` e clique em **Save** (salvar).

### 2.2 Configurar a GoDaddy (até 24–48 h para propagar)
1. **Meus produtos** → no seu domínio, clique em **DNS**.
2. Apague o registro **A** com o valor "Parked", se houver.
3. Crie os registros:

| Tipo | Nome | Valor | TTL |
|---|---|---|---|
| A | @ | `185.199.108.153` | 1 hora |
| A | @ | `185.199.109.153` | 1 hora |
| A | @ | `185.199.110.153` | 1 hora |
| A | @ | `185.199.111.153` | 1 hora |
| CNAME | www | `SEU-USUARIO.github.io` | 1 hora |

### 2.3 Ativar o cadeado e atualizar o site
1. Em **Settings → Pages**, espere a mensagem **DNS check successful** (verificação de DNS concluída), que pode levar até 24 h.
2. Marque **Enforce HTTPS** (forçar HTTPS). A opção pode demorar até 24 h para ficar disponível.
3. Vá em **Actions** → **Publicar no GitHub Pages** → **Run workflow**. Isso ajusta o site para o novo endereço.

### 2.4 Proteger o domínio (recomendado, ≈ 5 min)
Clique na sua **foto de perfil** → **Settings** (da conta, não do repositório) → **Pages** → **Add a domain** (adicionar domínio). Siga as instruções, que criam outro registro TXT na GoDaddy. Isso impede que outra pessoa use o seu domínio no GitHub.

### 2.5 Aparecer no Google
Faça a seção **Liberar o site para o Google** e depois os passos 2 a 6 da **seção 1.4**: propriedade **Domínio**, registro TXT na GoDaddy e envio do sitemap.

> Aviso: os termos do GitHub Pages restringem o uso como hospedagem de negócios ou lojas. Um site institucional fica numa zona cinzenta. Se preferir segurança contratual, use a opção 1.

---

## Opção 3: 100% gratuito, repositório público + endereço `github.io` limpo + Google

Não precisa comprar domínio. O site fica em `https://SEU-USUARIO.github.io/`.

### 3.1 Deixar o endereço limpo (≈ 5 min)
1. No repositório: **Settings** → **General** (geral) → **Repository name** (nome do repositório).
2. Troque `site-unimedical` por `SEU-USUARIO.github.io`: exatamente o seu nome de usuário do GitHub, em **minúsculas**. Clique em **Rename** (renomear).
3. Vá em **Actions** → **Publicar no GitHub Pages** → **Run workflow** e espere ficar verde.
4. Pronto: o site abre em `https://SEU-USUARIO.github.io/`, sem a parte `/site-unimedical/`.

> Cada conta do GitHub pode ter **um único** repositório com esse nome especial. Se preferir não renomear, o site continua funcionando em `https://SEU-USUARIO.github.io/site-unimedical/`.

### 3.2 Aparecer no Google (≈ 10 min)
1. Faça a seção **Liberar o site para o Google**.
2. No Search Console: **Adicionar propriedade** → escolha **Prefixo do URL** → digite `https://SEU-USUARIO.github.io/` (ou o endereço com `/site-unimedical/`, se não renomeou).
3. Escolha o método **Tag HTML** e copie o código.
4. No GitHub, abra `site.config.json` → lápis (**Edit**). Cole o código entre as aspas de `"googleVerification"`. Pode colar a tag inteira ou só o código: o site entende os dois. Exemplo:
   ```json
   {
     "indexar": true,
     "googleVerification": "ABC123exemplo"
   }
   ```
5. **Commit changes** → espere **Actions** ficar verde (≈ 2 min) → volte ao Search Console e clique em **Verificar**.
6. Em **Sitemaps**, envie `https://SEU-USUARIO.github.io/sitemap.xml`.

> Você pode comprar um domínio no futuro e seguir a opção 2, sem refazer o site.

---

## Perfil da Empresa no Google (muito recomendado)
Acesse https://business.google.com, crie ou atualize o perfil da clínica e coloque o endereço do site. Para uma clínica local, o perfil (mapa, horário, telefone) é o que mais traz pacientes pelo Google.

## Trocar de opção depois
- **Da 3 para a 2:** siga a opção 2 normalmente.
- **Da 2 ou da 3 para a 1:** siga a opção 1. Na GoDaddy, troque os registros do GitHub pelos da Netlify.
- Depois de mudar o endereço, **envie o sitemap novo** no Search Console.

## Problemas comuns
| Problema | Solução |
|---|---|
| Site sem cores ou sem layout depois de mudar o endereço | **Actions → Publicar no GitHub Pages → Run workflow** |
| Cadeado (HTTPS) indisponível | Aguarde até 24 h depois que o DNS estiver certo |
| Domínio não abre | O DNS leva até 48 h; confira os registros da tabela |
| Google não verifica | Confira se o **Actions** terminou em verde e se o código foi colado sem aspas extras |
| Publicação do Actions aparece como ignorada (cinza) em repositório privado | Normal na opção 1: quem publica é a Netlify |
