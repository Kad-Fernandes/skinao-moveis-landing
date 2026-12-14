# Skinão Móveis — Site Institucional

> Site institucional desenvolvido para uma empresa real de móveis e eletrodomésticos com foco em presença digital, SEO local e geração de contatos via WhatsApp.

🔗 **Acesse o projeto ao vivo:** [skinaomoveis.com.br](https://skinaomoveis.com.br)

---

## Project

![Preview do projeto](assets/preview.png)

---

## Sobre o Projeto

Este projeto foi idealizado e desenvolvido do zero para conectar a **Skinão Móveis** aos seus clientes digitais em Bodoquena e região. A aplicação prioriza alta performance, navegação intuitiva, interface responsiva para dispositivos móveis e integração total com as ferramentas de ecossistema do Google.

---

## O Desafio

A empresa não possuía uma presença digital otimizada para mecanismos de busca. O objetivo foi desenvolver um site moderno, responsiva e preparada para o SEO local, facilitando o contato dos clientes e aumentando a visibilidade da loja na região.

---

## Tecnologias e Ferramentas Utilizadas

### **Front-End & Interface**

🌐 **HTML5:** Estruturação semântica e acessível (WCAG 2.2 AA verificado com axe-core).
🎨 **CSS3:** Estilização responsiva, sem frameworks; fontes Manrope e Space Grotesk hospedadas no próprio site.
⚙️ **JavaScript (vanilla):** Menu, hero, vitrine, formulário de orçamento, consentimento de cookies e eventos de conversão, sem dependências externas.

### **Infraestrutura & Deploy**

🚀 **Cloudflare Workers:** Hospedagem dos arquivos estáticos e deploy contínuo a partir da branch `main`; um Worker pequeno faz o login do painel.
🛡️ **Headers de segurança (`_headers`):** Content-Security-Policy, proteção contra clickjacking, HSTS e cache.
📡 **DNS & Domínio Próprio:** Configuração de apontamentos de domínio personalizado (`.com.br`).
🐙 **Git & GitHub:** Versionamento de código e controle de alterações.

### **SEO Técnico, Analytics & Privacidade**

📍 **Schema.org (JSON-LD):** Dados estruturados de _FurnitureStore_ (endereço, horário, coordenadas, pagamento).
🔗 **Open Graph:** Imagem de prévia 1200×630 para compartilhamento no WhatsApp e redes sociais.
🔎 **Google Search Console:** Indexação, `sitemap.xml` e `robots.txt`.
📊 **Google Analytics 4:** Carregado **somente após consentimento** (LGPD), com eventos de conversão.

---

## Funcionalidades

✅ Hero com slideshow responsivo (imagens em vários tamanhos)
✅ Galeria de ambientes em "leque"
✅ Carrossel de parceiros com botão de pausa
✅ FAQ
✅ Formulário de orçamento que monta a mensagem e abre o WhatsApp (nenhum dado é guardado no site)
✅ Banner de cookies com Aceitar/Recusar e Política de Privacidade
✅ Mapa do Google carregado sob demanda
✅ Eventos de conversão no GA4 (`clique_whatsapp`, `clique_telefone`, `clique_rota`, `generate_lead`)
✅ Página 404 personalizada
✅ Respeito à opção "reduzir movimento" do sistema

---

## Qualidade medida

Lighthouse (perfil celular, servidor local), antes e depois da auditoria de dezembro/2026:

| Métrica | Antes | Depois |
|---|---|---|
| Performance | 81 | 88–93 |
| Acessibilidade | 94 | 100 |
| Boas práticas | 93 | 96 |
| SEO | 100 | 100 |
| CLS | 0,045 | 0,012 |
| Peso total | 1.552 KB | 1.275 KB |

---

## Estrutura do projeto

```
/                     Site institucional (URLs limpas: /sobre, /contato...)
├── index.html        Início
├── sobre.html, produtos.html, depoimentos.html, faq.html
├── contato.html      Contato, mapa e formulário de orçamento (WhatsApp)
├── privacidade.html  Política de Privacidade (LGPD)
├── 404.html          Página de erro (caminhos absolutos)
├── _headers          Headers HTTP (segurança e cache), aplicados pela Cloudflare
├── _redirects        Redirecionamentos 301 (antigo /principal/*)
├── wrangler.jsonc    Configuração do Cloudflare Workers
├── .assetsignore     Arquivos do repositório que não são publicados
├── src/worker.js     Login do painel (OAuth do GitHub) em /oauth/*
├── css/institucional.css   Estilos do site
├── js/institucional.js     Menu, hero, cookies (LGPD), formulário e eventos do GA4
├── js/vitrine.js           Monta a vitrine a partir de dados/vitrine.json
├── dados/vitrine.json      Produtos e categorias (editados pelo painel)
├── fonts/            Manrope e Space Grotesk (woff2) + licenças OFL
├── imagens/          Fotos, ícones, logos e og-image.jpg
├── robots.txt / sitemap.xml
└── admin/            Painel da vitrine (Decap CMS hospedado em admin/vendor/)
```

> A antiga landing page (uma página só) está preservada no histórico do Git,
> no commit `87f1842`.

```
```

## Como rodar localmente

Não há build nem dependências. Na pasta do projeto:

```bash
python3 -m http.server 8000
```

e abra `http://localhost:8000`.

> Os headers de `_headers` só são aplicados pela Cloudflare. Para simular o ambiente
> completo (headers, URLs sem `.html`, 404 e o Worker), use `npx wrangler dev`.

## Painel da vitrine

Os produtos da página `/produtos` vêm de `dados/vitrine.json`.
Esse arquivo é editado pelo painel em **`/admin/`** ([Decap CMS](https://decapcms.org), MIT):

- Entra quem tem permissão de escrita neste repositório no GitHub.
- Cada **Publicar** vira um commit na `main` e a Cloudflare publica em cerca de 1 minuto.
- Fotos enviadas vão para `imagens/produtos/` e são reduzidas no próprio navegador
  (1280 px, WebP, sem metadados de GPS/câmera) antes de subir.
- A vitrine escreve todo texto via `textContent`: nada digitado no painel vira HTML.

Configuração: `admin/config.yml`. O login usa um OAuth App do GitHub: o `src/worker.js`
recebe o retorno do GitHub em `/oauth/callback` e entrega o token ao painel. O Client ID
fica em `wrangler.jsonc`; o Client Secret é cadastrado na Cloudflare como secret
`GITHUB_CLIENT_SECRET` e nunca vai para o repositório.

Para testar o painel localmente sem login, adicione `local_backend: true` ao
`admin/config.yml` (não publique essa linha) e rode `npx decap-server` na pasta do projeto.

## Deploy

Todo push na branch `main` é publicado automaticamente pela Cloudflare (Workers Builds). Para desfazer uma publicação, use **Deployments → (versão anterior) → Rollback** no painel da Cloudflare.

As mudanças são agrupadas antes de ir para a `main`, para publicar menos vezes.

---

## O que aprendi

Durante esse projeto aprendi na prática:

- Estruturação semântica em HTML, CSS e JS
- SEO Local
- Schema.org
- Deploy com Netlify e migração para Cloudflare Workers
- Versionamento com Git
- Configuração do Google Analytics
- Google Search Console
- Organização de projetos Front-End
- Integração de Front-end com Back-End como Serviço (Supabase)
- Manipulação de banco de dados PostgreSQL e APIs RESTful
- Configuração de políticas de segurança no banco de dados (RLS - Row Level Security)

---

## Autor

Desenvolvido por **Kadmiel Fernandes**  
_Estudante de Desenvolvimento Full Stack
Apaixonado por criar soluções web, aprender novas tecnologias e transformar ideias em projetos reais._

- 💼 **LinkedIn:** [https://www.linkedin.com/in/kadmiel-fernandes-a5704a251](https://www.linkedin.com/in/kadmiel-fernandes-a5704a251)
- 🌐 **Website:** [skinaomoveis.com.br](https://skinaomoveis.com.br)

---

## Próximos passos

- [x] Formulário de orçamento integrado ao WhatsApp
- [x] Otimizar imagens e pontuação no Google Lighthouse
- [x] Adequação à LGPD (consentimento de cookies e Política de Privacidade)
- [x] Site institucional completo no lugar da landing
- [x] Vitrine de produtos por ambiente com painel de edição (`/admin`)
- [ ] Evoluir futuramente para um e-commerce

---

## Créditos de imagem

- Foto de sala de estar do hero (`carrocel3`): Clay Banks, via [Unsplash](https://unsplash.com/pt-br/fotografias/uma-sala-de-estar-cheia-de-moveis-e-um-espelho-c0JoR_-2x3E) (Licença Unsplash).

---

## Licença

Este projeto é proprietário. Todos os direitos reservados.
