# Skinão Móveis | Site Institucional

> Site de uma loja real de móveis e eletrodomésticos em Bodoquena (MS), feito do zero para colocar a empresa no Google, mostrar os produtos e transformar visitas em conversas no WhatsApp.

🔗 **No ar:** [skinaomoveis.com.br](https://skinaomoveis.com.br)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)
![Decap CMS](https://img.shields.io/badge/Decap-CMS-ff0082)
![Lighthouse](https://img.shields.io/badge/Lighthouse-98%2B-0cce6b?logo=lighthouse&logoColor=white)

![Prévia do site no computador e no celular](assets/preview.jpg)

---

## Sumário

- [O desafio](#o-desafio)
- [O que o site entrega](#o-que-o-site-entrega)
- [Painel da vitrine](#painel-da-vitrine)
- [Arquitetura](#arquitetura)
- [Qualidade medida](#qualidade-medida)
- [Tecnologias](#tecnologias)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como rodar localmente](#como-rodar-localmente)
- [Deploy](#deploy)
- [Linha do tempo](#linha-do-tempo)
- [O que aprendi](#o-que-aprendi)
- [Autor](#autor)

---

## O desafio

A Skinão Móveis atende Bodoquena e região há anos, mas não tinha presença digital: quem procurava a loja no Google não encontrava um site, e não havia um jeito simples de ver os produtos antes de ir até lá.

O objetivo foi criar um site **rápido, acessível e bem posicionado nas buscas locais**. Ele precisava levar o cliente direto para o WhatsApp da loja e deixar a própria equipe atualizar os produtos **sem depender de programador**.

---

## O que o site entrega

### Páginas

| Página | Destaques |
|---|---|
| **Início** | Hero com slideshow responsivo, diferenciais, destaques por ambiente, marcas parceiras e depoimento real |
| **Sobre Nós** | História, missão, valores e a voz da equipe |
| **Produtos** | Vitrine com filtro por ambiente, alimentada pelo painel; cada card abre o WhatsApp já citando o produto |
| **Depoimentos** | Avaliações reais de clientes no Google |
| **FAQ** | Perguntas frequentes em acordeão acessível |
| **Contato** | Endereço, horários, mapa sob demanda e **formulário de orçamento** |
| **Privacidade** | Política de Privacidade (LGPD) |
| **404** | Página de erro com caminhos de volta |

### Recursos

- 💬 **Formulário de orçamento:** monta a mensagem e abre o WhatsApp da loja. Nenhum dado fica guardado no site.
- 🛋️ **Vitrine com 6 ambientes:** Sala de Estar, Cozinhas, Quartos, Eletrodomésticos, Eletrônicos, e Bicicletas & E-Bikes.
- 🍪 **Consentimento de cookies (LGPD):** o Google Analytics só carrega depois de o visitante aceitar.
- 🗺️ **Mapa do Google sob demanda:** carrega só quando o visitante pede, o que é mais rápido e mais privado.
- 📊 **Eventos de conversão no GA4:**
  - `clique_whatsapp` (com o produto de origem)
  - `generate_lead`
  - `clique_telefone`
  - `clique_rota`
- ♿ **Acessibilidade:** menu por teclado, foco visível, textos alternativos, contraste AA e respeito ao "reduzir movimento" do sistema.
- 🔀 **Endereços limpos** (`/sobre`, `/contato`), com redirecionamento 301 dos endereços antigos.

---

## Painel da vitrine

Os produtos ficam em `dados/vitrine.json`, que é editado por um painel em **[`/admin`](https://skinaomoveis.com.br/admin/)** feito com [Decap CMS](https://decapcms.org) (MIT). O painel é hospedado no próprio site, sem serviços pagos.

- 🔐 **Acesso:** só entra quem tem permissão de escrita neste repositório no GitHub. O login usa OAuth do GitHub, e o retorno é tratado por um Worker próprio (`src/worker.js`).
- 🚀 **Publicação:** cada **Publicar** no painel vira um commit na `main`, e a Cloudflare põe no ar em cerca de 1 minuto.
- 🖼️ **Fotos:** são reduzidas **no próprio navegador** antes de subir (1280 px, WebP, sem dados de GPS/câmera).
- 🛡️ **Texto seguro:** a vitrine escreve tudo via `textContent`, então nada digitado no painel vira HTML.

O Client ID do OAuth fica em `wrangler.jsonc`. O **Client Secret** é um secret da Cloudflare (`GITHUB_CLIENT_SECRET`) e nunca entra no repositório.

---

## Arquitetura

```mermaid
flowchart LR
    V["👤 Visitante"] -->|HTTPS| CF["☁️ Cloudflare<br/>arquivos estáticos + headers"]
    CF --> S["📄 Site<br/>HTML · CSS · JS"]
    S -->|"Quero esse / Orçamento"| W["💬 WhatsApp da loja"]
    S -.->|"só com consentimento"| GA["📊 Google Analytics 4"]

    E["🧑‍💼 Equipe da loja"] -->|"/admin"| P["🛠️ Painel Decap CMS"]
    P -->|"login OAuth (Worker)"| GH["🐙 GitHub"]
    P -->|"commit do vitrine.json"| GH
    GH -->|"push na main"| B["⚙️ Workers Builds"]
    B -->|"deploy (~1 min)"| CF
```

Não há banco de dados nem servidor para manter: o GitHub guarda o conteúdo e a Cloudflare serve o site, tudo no plano gratuito.

---

## Qualidade medida

[Lighthouse](https://developer.chrome.com/docs/lighthouse) no perfil **celular**, medido no site publicado em dezembro de 2026:

| Métrica | Landing (início do projeto) | Site institucional |
|---|---|---|
| Performance | 81 | **98–100** |
| Acessibilidade | 94 | **100** |
| Boas práticas | 93 | 93* |
| SEO | 100 | **100** |
| LCP (maior elemento visível) | — | **1,7–2,3 s** |
| CLS (estabilidade do layout) | 0,045 | **0** |
| Peso da página inicial | 1.552 KB | **545 KB** |

\* O único ponto descontado é um script de estatísticas que a própria Cloudflare injeta (Web Analytics). A CSP do site o bloqueia de propósito. Desligando esse recurso no painel da Cloudflare, a nota vai a 100.

Além do Lighthouse, todas as páginas passam no **axe-core** sem violações, no computador e no celular.

---

## Tecnologias

### Front-end
- **HTML5** semântico e acessível (WCAG 2.2 AA, verificado com axe-core)
- **CSS3** responsivo, sem frameworks; fontes **Manrope** e **Space Grotesk** hospedadas no próprio site
- **JavaScript vanilla**, sem dependências: menu, slideshow, vitrine, formulário, cookies e eventos
- Imagens em **WebP responsivo** (`srcset`), com pré-carregamento da imagem principal

### Infraestrutura e segurança
- **Cloudflare Workers** (arquivos estáticos e deploy contínuo pela `main`)
- **Worker de OAuth** com proteção por `state`, cookie `HttpOnly` e CSP com *nonce*
- **Headers (`_headers`)**: Content-Security-Policy restritiva, HSTS, `X-Frame-Options`, `Permissions-Policy` e cache
- **Domínio próprio** `.com.br` com DNS na Cloudflare e HTTPS obrigatório

### SEO, analytics e privacidade
- **Schema.org (JSON-LD)** de *FurnitureStore*: endereço, coordenadas, horários, formas de pagamento e redes sociais
- **Open Graph** com imagem 1200×630 para prévia no WhatsApp e nas redes sociais
- **Google Search Console** com `sitemap.xml`, `robots.txt` e `canonical` em todas as páginas
- **Google Analytics 4** com consentimento (LGPD) e eventos de conversão

---

## Estrutura do projeto

```
/
├── index.html              Início
├── sobre.html              Sobre Nós
├── produtos.html           Vitrine
├── depoimentos.html        Avaliações de clientes
├── faq.html                Perguntas frequentes
├── contato.html            Contato, mapa e formulário de orçamento
├── privacidade.html        Política de Privacidade (LGPD)
├── 404.html                Página de erro
│
├── css/institucional.css   Estilos do site
├── js/institucional.js     Menu, slideshow, cookies, formulário e eventos do GA4
├── js/vitrine.js           Monta a vitrine a partir do JSON
├── dados/vitrine.json      Produtos e categorias (editados pelo painel)
├── imagens/                Fotos, ícones, logos e og-image.jpg
├── fonts/                  Manrope e Space Grotesk (woff2) + licenças OFL
│
├── admin/                  Painel da vitrine (Decap CMS em admin/vendor/)
├── src/worker.js           Login do painel (OAuth do GitHub) em /oauth/*
│
├── _headers                Headers HTTP de segurança e cache
├── _redirects              Redirecionamentos 301 (endereços antigos)
├── wrangler.jsonc          Configuração do Cloudflare Workers
├── .assetsignore           Arquivos do repositório que não são publicados
├── robots.txt · sitemap.xml
└── assets/                 Imagens deste README (não publicadas)
```

---

## Como rodar localmente

Não há build nem dependências. Na pasta do projeto, rode:

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

Para simular o ambiente completo (headers, URLs sem `.html`, 404, redirecionamentos e o Worker), use:

```bash
npx wrangler dev
```

Para testar o painel sem login:
1. Adicione `local_backend: true` ao `admin/config.yml` (não publique essa linha).
2. Rode na pasta do projeto:

```bash
npx decap-server
```

---

## Deploy

Todo push na `main` é publicado automaticamente pela Cloudflare (Workers Builds) em cerca de 1 minuto. Para voltar a uma versão anterior, use **Deployments → (versão anterior) → Rollback** no painel da Cloudflare.

As mudanças de código são agrupadas numa branch e vão para a `main` juntas, para publicar menos vezes.

---

## Linha do tempo

1. **Landing page:** uma página só, com foco em SEO local e WhatsApp. Ela segue preservada no histórico do Git, no commit `87f1842`.
2. **Auditoria 360°:** performance, acessibilidade, segurança (CSP, headers) e adequação à LGPD.
3. **Site institucional:** 7 páginas com nova identidade visual, construídas em paralelo e lançadas no lugar da landing.
4. **Vitrine + painel:** catálogo por ambiente que a equipe da loja edita sozinha.
5. **Migração para a Cloudflare:** hospedagem, DNS e login do painel saem do Netlify, sem custo.

---

## O que aprendi

- Estruturação semântica e acessível em HTML, CSS e JavaScript
- SEO local, Schema.org e Google Search Console
- Google Analytics 4 com consentimento e eventos de conversão
- LGPD na prática: banner de cookies, Política de Privacidade e coleta mínima de dados
- Segurança web: Content-Security-Policy, headers HTTP e fluxo OAuth
- CMS baseado em Git (Decap CMS) para conteúdo sem banco de dados
- Deploy com Netlify e migração para Cloudflare Workers, incluindo DNS e domínio próprio
- Versionamento com Git e organização de projetos front-end
- Integração de front-end com Back-End como Serviço (Supabase)
- Manipulação de banco de dados PostgreSQL e APIs RESTful
- Políticas de segurança no banco de dados (RLS, Row Level Security)

---

## Próximos passos

- [x] Formulário de orçamento integrado ao WhatsApp
- [x] Otimização de imagens e nota alta no Lighthouse
- [x] Adequação à LGPD
- [x] Site institucional completo no lugar da landing
- [x] Vitrine por ambiente com painel de edição
- [x] Migração para a Cloudflare
- [ ] Evoluir futuramente para um e-commerce

---

## Autor

Desenvolvido por **Kadmiel Fernandes**
_Estudante de Desenvolvimento Full Stack, apaixonado por criar soluções web, aprender novas tecnologias e transformar ideias em projetos reais._

- 💼 **LinkedIn:** [linkedin.com/in/kadmiel-fernandes-a5704a251](https://www.linkedin.com/in/kadmiel-fernandes-a5704a251)
- 🌐 **Projeto no ar:** [skinaomoveis.com.br](https://skinaomoveis.com.br)

---

## Créditos de imagem

- Foto de sala de estar do slideshow (`carrocel3`): Clay Banks, via [Unsplash](https://unsplash.com/pt-br/fotografias/uma-sala-de-estar-cheia-de-moveis-e-um-espelho-c0JoR_-2x3E) (Licença Unsplash).

## Licença

Este projeto é proprietário. Todos os direitos reservados.
