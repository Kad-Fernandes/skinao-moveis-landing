/* ==========================================================================
   0. CONECTIVIDADE (SUPABASE)
   A chave abaixo é a chave PÚBLICA (anon), feita para ficar no navegador.
   A proteção dos dados depende das políticas RLS da tabela no Supabase.
   ========================================================================== */
const SUPABASE_URL = 'https://shvivhfpfhcrurtfeowd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNodml2aGZwZmhjcnVydGZlb3dkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzNTQxMTcsImV4cCI6MjEwMDkzMDExN30.vAB1FDSrFHb-hDNBpGp1RNmslOR23QAt-ToAU0p-SAQ';

// Grava o lead direto na API REST do Supabase (sem SDK externo).
// Se o Supabase estiver fora do ar, o cliente segue para o WhatsApp
// normalmente: o atendimento nunca depende do banco.
async function salvarLead(dados) {
    const controle = new AbortController();
    const limite = setTimeout(() => controle.abort(), 8000);

    try {
        const resposta = await fetch(`${SUPABASE_URL}/rest/v1/solicitacoes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                apikey: SUPABASE_ANON_KEY,
                Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
                Prefer: 'return=minimal'
            },
            body: JSON.stringify(dados),
            keepalive: true, // conclui o envio mesmo se a aba perder o foco
            signal: controle.signal
        });
        return resposta.ok;
    } catch {
        return false;
    } finally {
        clearTimeout(limite);
    }
}

/* ==========================================================================
   1. SLIDESHOW AUTOMÁTICO (Hero)
   ========================================================================== */
// Troca a foto sozinha a cada 8s em qualquer ".slider-container" da página.
// Só o HERO usa essa classe — os ambientes usam o efeito leque (bloco 3).
function iniciarTodosOsSliders() {
    const sliders = document.querySelectorAll('.slider-container');

    sliders.forEach(container => {
        const slides = container.querySelectorAll('.slide');
        if (slides.length <= 1) return; // Só 1 foto, não precisa girar

        let slideAtual = 0;

        setInterval(() => {
            slides[slideAtual].classList.remove('active');
            slideAtual = (slideAtual + 1) % slides.length;
            slides[slideAtual].classList.add('active');
        }, 8000);
    });
}


/* ==========================================================================
   2. FORMULÁRIO DE ORÇAMENTO
   ========================================================================== */
const WHATSAPP_VENDAS = '556732682280';

// 2.1 Máscara: (XX) XXXX-XXXX para fixo (10 dígitos) e (XX) XXXXX-XXXX para celular (11)
function formatarTelefone(valor) {
    const d = valor.replace(/\D/g, '').substring(0, 11);
    if (d.length === 0) return '';
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.substring(0, 2)}) ${d.substring(2)}`;
    const meio = d.length === 11 ? 7 : 6;
    return `(${d.substring(0, 2)}) ${d.substring(2, meio)}-${d.substring(meio)}`;
}

function configurarFormularioOrcamento() {
    const form = document.getElementById('formOrcamento');
    const inputTelefone = document.getElementById('telefone');
    if (!form || !inputTelefone) return;

    const botao = form.querySelector('.btn-enviar');
    let enviando = false;

    inputTelefone.addEventListener('input', () => {
        inputTelefone.value = formatarTelefone(inputTelefone.value);
        const digitos = inputTelefone.value.replace(/\D/g, '').length;
        inputTelefone.setCustomValidity(
            digitos === 0 || digitos >= 10 ? '' : 'Informe o telefone com DDD (10 ou 11 números).'
        );
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (enviando) return;          // evita duplo clique
        if (!form.reportValidity()) return;

        const select = document.getElementById('interesse');
        const dados = {
            nome: document.getElementById('nome').value.trim(),
            telefone: inputTelefone.value.trim(),
            interesse: select.value,
            mensagem: document.getElementById('mensagem').value.trim()
        };
        const interesseTexto = select.options[select.selectedIndex].text;

        const textoWhatsapp = `Olá! Meu nome é *${dados.nome}*.\n` +
                              `Interesse: *${interesseTexto}*` +
                              (dados.mensagem ? `\nMensagem: ${dados.mensagem}` : '');
        const url = `https://wa.me/${WHATSAPP_VENDAS}?text=${encodeURIComponent(textoWhatsapp)}`;

        enviando = true;
        botao.disabled = true;
        botao.textContent = 'Abrindo o WhatsApp…';

        // Abre o WhatsApp no mesmo instante do clique: navegadores (principalmente
        // o Safari do iPhone) bloqueiam janelas abertas depois de uma espera.
        const janela = window.open(url, '_blank');
        if (janela) janela.opener = null;

        // Campo-isca invisível: humanos não preenchem; robôs sim.
        const isca = form.querySelector('input[name="empresa"]');
        if (!isca || isca.value === '') salvarLead(dados);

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

        // 3.2 Inicia a rotação automática
        iniciarTimer();

        // 3.3 Clique manual no leque
        slides.forEach((slide) => {
            slide.addEventListener('click', function (e) {
                e.stopPropagation();

                const isMobile = window.innerWidth <= 768;
                if (!isMobile && !slide.classList.contains('next')) return;

                // Avança o slide e reinicia o tempo de 6s para não trocar logo em seguida
                proximoSlide();
                iniciarTimer();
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
            banner.querySelector('[data-consentimento]').focus();
        });
    }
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
    configurarConsentimentoCookies();
    configurarMapaSobDemanda();
});
