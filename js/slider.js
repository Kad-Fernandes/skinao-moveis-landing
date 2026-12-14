// Respeita a configuração do sistema "reduzir movimento" (acessibilidade)
const REDUZIR_MOVIMENTO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. SLIDESHOW AUTOMÁTICO (Hero)
   ========================================================================== */
// Troca a foto sozinha a cada 8s em qualquer ".slider-container" da página.
// Só o HERO usa essa classe — os ambientes usam o efeito leque (bloco 3).
function iniciarTodosOsSliders() {
    const sliders = document.querySelectorAll('.slider-container');

    sliders.forEach(container => {
        const slides = container.querySelectorAll('.slide');
        if (slides.length <= 1 || REDUZIR_MOVIMENTO) return; // não gira

        let slideAtual = 0;

        setInterval(() => {
            slides[slideAtual].classList.remove('active');
            slideAtual = (slideAtual + 1) % slides.length;
            slides[slideAtual].classList.add('active');
        }, 8000);
    });
}


/* ==========================================================================
   2. FORMULÁRIO DE ORÇAMENTO (vai direto para o WhatsApp)
   ========================================================================== */
// Nenhum dado é guardado no site: o formulário só monta a mensagem e abre o
// WhatsApp da loja. O telefone do cliente chega pelo próprio WhatsApp.
const WHATSAPP_VENDAS = '556732682280';

// 2.1 Monta a mensagem e abre o WhatsApp
function configurarFormularioOrcamento() {
    const form = document.getElementById('formOrcamento');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;

        const nome = document.getElementById('nome').value.trim();
        const select = document.getElementById('interesse');
        const interesse = select.options[select.selectedIndex].text;
        const mensagem = document.getElementById('mensagem').value.trim();

        const texto = `Olá! Meu nome é *${nome}*.\n` +
                      `Interesse: *${interesse}*` +
                      (mensagem ? `\nMensagem: ${mensagem}` : '');
        const url = `https://wa.me/${WHATSAPP_VENDAS}?text=${encodeURIComponent(texto)}`;

        // Abre o WhatsApp no mesmo instante do clique: navegadores (principalmente
        // o Safari do iPhone) bloqueiam janelas abertas depois de uma espera.
        const janela = window.open(url, '_blank');
        if (janela) janela.opener = null;

        registrarEvento('generate_lead', { origem: 'formulario', interesse: select.value });

        mostrarConfirmacao(url, Boolean(janela));
    });
}

// 2.2 Substitui o formulário pela mensagem de confirmação
function mostrarConfirmacao(url, whatsappAbriu) {
    const container = document.querySelector('.orcamento-container');

    const caixa = document.createElement('div');
    caixa.className = 'orcamento-confirmacao';
    caixa.setAttribute('role', 'status');

    const titulo = document.createElement('h3');
    titulo.textContent = whatsappAbriu ? 'Quase lá! Finalize no WhatsApp' : 'Falta só um passo!';

    const texto = document.createElement('p');
    texto.textContent = whatsappAbriu
        ? 'Abrimos o WhatsApp com a sua mensagem pronta. É só tocar em enviar. Se ele não abriu, use o botão abaixo.'
        : 'Toque no botão abaixo para enviar sua mensagem pelo WhatsApp.';

    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'btn-enviar';
    link.textContent = 'Abrir o WhatsApp';

    caixa.append(titulo, texto, link);
    container.replaceChildren(caixa);
    titulo.setAttribute('tabindex', '-1');
    titulo.focus();
}


/* ==========================================================================
   3. EFEITO LEQUE NOS AMBIENTES (COM ROTAÇÃO AUTOMÁTICA)
   ========================================================================== */
function configurarPeekingAmbientes() {
    const cards = document.querySelectorAll('.ambiente-premium');

    cards.forEach(card => {
        const slides = card.querySelectorAll('.premium-imagem .slide');
        if (slides.length < 2) return;

        let indiceAtual = 0;
        let timerCard = null;

        aplicarPapeis(slides, indiceAtual);

        // 3.1 Função para avançar o slide e reiniciar o temporizador
        function proximoSlide() {
            indiceAtual = (indiceAtual + 1) % slides.length;
            aplicarPapeis(slides, indiceAtual);
        }

        function iniciarTimer() {
            // Limpa qualquer timer ativo para evitar múltiplos loops rodando ao mesmo tempo
            if (timerCard) clearInterval(timerCard);
            // Troca a foto do card a cada 6 segundos (6000ms)
            timerCard = setInterval(proximoSlide, 6000);
        }

        // 3.2 Inicia a rotação automática (pausa enquanto o mouse está no card)
        if (!REDUZIR_MOVIMENTO) {
            iniciarTimer();
            card.addEventListener('mouseenter', () => clearInterval(timerCard));
            card.addEventListener('mouseleave', iniciarTimer);
        }

        // 3.3 Clique manual no leque
        slides.forEach((slide) => {
            slide.addEventListener('click', function (e) {
                e.stopPropagation();

                const isMobile = window.innerWidth <= 768;
                if (!isMobile && !slide.classList.contains('next')) return;

                // Avança o slide e reinicia o tempo de 6s para não trocar logo em seguida
                proximoSlide();
                if (!REDUZIR_MOVIMENTO) iniciarTimer();
            });
        });
    });
}

// 3.4 Marca qual foto é ".active" (a vez) e qual é ".next" (a seguinte)
function aplicarPapeis(slides, indiceAtual) {
    const indiceProximo = (indiceAtual + 1) % slides.length;

    slides.forEach((slide, indice) => {
        slide.classList.remove('active', 'next');
        if (indice === indiceAtual) {
            slide.classList.add('active');
        } else if (indice === indiceProximo) {
            slide.classList.add('next');
        }
    });
}

// 3.5 Botão para pausar/retomar o carrossel de logos dos parceiros
function configurarPausaMarcas() {
    const botao = document.getElementById('pausarMarcas');
    const trilho = document.querySelector('.marcas-track');
    if (!botao || !trilho) return;

    botao.addEventListener('click', () => {
        const pausado = trilho.classList.toggle('pausado');
        botao.setAttribute('aria-pressed', String(pausado));
        botao.textContent = pausado ? 'Retomar animação' : 'Pausar animação';
    });
}

/* ==========================================================================
   4. CONSENTIMENTO DE COOKIES (LGPD) + GOOGLE ANALYTICS
   ========================================================================== */
// O Google Analytics NÃO é carregado até o visitante clicar em "Aceitar".
// A escolha fica salva no navegador e pode ser mudada pelo link do rodapé.
const GA_ID = 'G-GJH52SMKMX';
const CHAVE_CONSENTIMENTO = 'skinao_consentimento_cookies';

function carregarGoogleAnalytics() {
    if (window.gaCarregado) return;
    window.gaCarregado = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { anonymize_ip: true });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(script);
}

function configurarConsentimentoCookies() {
    const banner = document.getElementById('cookieBanner');
    const linkPreferencias = document.getElementById('abrirPreferenciasCookies');
    if (!banner) return;

    let escolha = null;
    try { escolha = localStorage.getItem(CHAVE_CONSENTIMENTO); } catch { /* navegação privada */ }

    if (escolha === 'granted') carregarGoogleAnalytics();
    if (escolha !== 'granted' && escolha !== 'denied') banner.hidden = false;

    banner.querySelectorAll('[data-consentimento]').forEach(botao => {
        botao.addEventListener('click', () => {
            const valor = botao.dataset.consentimento;
            try { localStorage.setItem(CHAVE_CONSENTIMENTO, valor); } catch { /* ignora */ }
            banner.hidden = true;

            if (valor === 'granted') {
                carregarGoogleAnalytics();
            } else if (window.gaCarregado) {
                // Revogou depois de ter aceitado: recarrega para descarregar o Analytics
                window.location.reload();
            }
        });
    });

    if (linkPreferencias) {
        linkPreferencias.addEventListener('click', () => {
            banner.hidden = false;

            // Bloqueadores (Brave, uBlock, AdBlock…) escondem avisos de cookies.
            // Nesse caso, explica ao visitante em vez de parecer que o link quebrou.
            if (banner.offsetHeight === 0) {
                avisarBannerBloqueado(linkPreferencias);
                return;
            }
            banner.querySelector('[data-consentimento]').focus();
        });
    }
}

function avisarBannerBloqueado(linkPreferencias) {
    let aviso = document.getElementById('avisoCookiesBloqueado');
    if (!aviso) {
        aviso = document.createElement('span');
        aviso.id = 'avisoCookiesBloqueado';
        aviso.className = 'aviso-bloqueado';
        aviso.setAttribute('role', 'status');
        linkPreferencias.closest('p').after(aviso);
    }
    aviso.textContent = 'Seu navegador está bloqueando o aviso de cookies. ' +
        'Enquanto isso, o Google Analytics continua desativado para você.';
}

// 4.1 Eventos de conversão (só existem para quem aceitou os cookies)
// No Google Analytics: Relatórios > Engajamento > Eventos.
function registrarEvento(nome, parametros) {
    if (window.gaCarregado && typeof window.gtag === 'function') {
        window.gtag('event', nome, parametros);
    }
}

// De onde veio o clique: seção da página, botão flutuante ou rodapé
function origemDoClique(elemento) {
    if (elemento.closest('.whatsapp-flutuante')) return 'botao_flutuante';
    if (elemento.closest('footer')) return 'rodape';
    const secao = elemento.closest('section[id]');
    return secao ? secao.id : 'outro';
}

function configurarEventosDeConversao() {
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href]');
        if (!link) return;
        const href = link.getAttribute('href');
        const origem = origemDoClique(link);

        if (href.includes('wa.me/')) registrarEvento('clique_whatsapp', { origem });
        else if (href.startsWith('tel:')) registrarEvento('clique_telefone', { origem });
        else if (href.includes('maps.app.goo.gl') || href.includes('google.com/maps')) registrarEvento('clique_rota', { origem });
    });
}

/* ==========================================================================
   5. MAPA SOB DEMANDA
   ========================================================================== */
// Troca o bloco de endereço pelo mapa do Google só quando o visitante pede.
function configurarMapaSobDemanda() {
    document.querySelectorAll('.mapa-fachada').forEach(fachada => {
        const botao = fachada.querySelector('.btn-carregar-mapa');
        if (!botao) return;

        botao.addEventListener('click', () => {
            const iframe = document.createElement('iframe');
            iframe.src = fachada.dataset.src;
            iframe.width = '100%';
            iframe.height = '320';
            iframe.loading = 'lazy';
            iframe.referrerPolicy = 'no-referrer-when-downgrade';
            iframe.allowFullscreen = true;
            iframe.title = 'Mapa de localização da loja Skinão Móveis em Bodoquena';
            iframe.className = 'mapa-iframe';
            fachada.replaceWith(iframe);
        });
    });
}

/* ==========================================================================
   6. AJUSTES NO FOOTER (HTML)
   ========================================================================== */
// Atualiza o ano do footer automaticamente para o ano em vigor.
const spanAno = document.getElementById('ano');
if (spanAno) {
    spanAno.textContent = new Date().getFullYear();
}

/* ==========================================================================
   7. INICIALIZAÇÃO GERAL
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    iniciarTodosOsSliders();
    configurarFormularioOrcamento();
    configurarPeekingAmbientes();
    configurarPausaMarcas();
    configurarConsentimentoCookies();
    configurarMapaSobDemanda();
    configurarEventosDeConversao();
});
