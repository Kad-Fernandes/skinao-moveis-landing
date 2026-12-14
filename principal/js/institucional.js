(() => {
    const header     = document.querySelector('.site-header');
    const menuToggle = document.querySelector('.menu-toggle');
    const nav        = document.querySelector('.main-nav');
    const year       = document.querySelector('#ano');

    // ── Ano no footer ────────────────────────────────────────────
    if (year) year.textContent = new Date().getFullYear();

    // ── Header scroll ────────────────────────────────────────────
    const updateHeader = () => {
        if (header) header.classList.toggle('scrolled', window.scrollY > 30);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    // ── Menu Mobile ───────────────────────────────────────────────
    const closeMenu = () => {
        if (!nav) return;
        nav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menu');
        document.body.style.overflow = '';
    };

    if (menuToggle && nav) {
        // Abrir / fechar pelo botão
        menuToggle.addEventListener('click', () => {
            const open = nav.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', String(open));
            menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
            document.body.style.overflow = open ? 'hidden' : '';
        });

        // Fechar ao clicar em qualquer link do menu
        nav.querySelectorAll('a').forEach(link =>
            link.addEventListener('click', closeMenu)
        );

        // Fechar ao clicar fora do menu (no overlay)
        document.addEventListener('click', e => {
            if (
                nav.classList.contains('open') &&
                !nav.contains(e.target) &&
                !menuToggle.contains(e.target)
            ) {
                closeMenu();
            }
        });

        // Fechar com tecla Escape
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && nav.classList.contains('open')) {
                closeMenu();
                menuToggle.focus(); // devolve foco para acessibilidade
            }
        });
    }

    // ── Animação Reveal com IntersectionObserver ──────────────────
    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        revealItems.forEach(item => observer.observe(item));
    } else {
        revealItems.forEach(item => item.classList.add('visible'));
    }

    // ── Hero Slideshow (carrossel automático) ─────────────────────
    const slides = document.querySelectorAll('.hero-slide');
    if (slides.length > 1) {
        let current = 0;
        const INTERVAL_MS = 5000; // troca a cada 5 segundos

        const goToSlide = (index) => {
            slides[current].classList.remove('active');
            current = (index + slides.length) % slides.length;
            slides[current].classList.add('active');
        };

        let timer = setInterval(() => goToSlide(current + 1), INTERVAL_MS);

        // Pausa o carrossel quando a aba não está visível (economia de CPU)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearInterval(timer);
            } else {
                timer = setInterval(() => goToSlide(current + 1), INTERVAL_MS);
            }
        });
    }

    // ── Botão Voltar ao Topo ────────────────────────────────────────
    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        }, { passive: true });
        backToTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

        // ── Lightbox (clique na foto pra ampliar) ────────────────────────
    // Funciona pra qualquer <img class="zoomable">, em qualquer página —
    // não precisa repetir essa lógica, só somar a classe na imagem.
    const lightbox      = document.getElementById('lightbox');
    const lightboxImg   = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    const zoomables     = document.querySelectorAll('.zoomable');
 
    if (lightbox && lightboxImg && zoomables.length) {
        const openLightbox = (src, alt) => {
            lightboxImg.src = src;
            lightboxImg.alt = alt || '';
            lightbox.classList.add('open');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.classList.add('lightbox-open');
        };
 
        const closeLightbox = () => {
            lightbox.classList.remove('open');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('lightbox-open');
        };
 
        zoomables.forEach(img => {
            img.addEventListener('click', () => openLightbox(img.src, img.alt));
        });
 
        // Fecha no botão X
        if (lightboxClose) {
            lightboxClose.addEventListener('click', closeLightbox);
        }
 
        // Fecha clicando fora da foto (no fundo escuro)
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
 
        // Fecha com Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('open')) {
                closeLightbox();
            }
        });
    }
 

    // ── Consentimento de cookies (LGPD) + Google Analytics ─────────
    // O GA NÃO carrega até o visitante clicar em "Aceitar". A escolha é a
    // mesma chave usada na landing: quem já respondeu lá não é perguntado aqui.
    const GA_ID = 'G-GJH52SMKMX';
    const CHAVE_CONSENTIMENTO = 'skinao_consentimento_cookies';

    const carregarGoogleAnalytics = () => {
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
    };

    const cookieBanner = document.getElementById('cookieBanner');
    const linkPreferencias = document.getElementById('abrirPreferenciasCookies');

    if (cookieBanner) {
        let escolha = null;
        try { escolha = localStorage.getItem(CHAVE_CONSENTIMENTO); } catch { /* navegação privada */ }

        if (escolha === 'granted') carregarGoogleAnalytics();
        if (escolha !== 'granted' && escolha !== 'denied') cookieBanner.hidden = false;

        cookieBanner.querySelectorAll('[data-consentimento]').forEach(botao => {
            botao.addEventListener('click', () => {
                const valor = botao.dataset.consentimento;
                try { localStorage.setItem(CHAVE_CONSENTIMENTO, valor); } catch { /* ignora */ }
                cookieBanner.hidden = true;
                if (valor === 'granted') carregarGoogleAnalytics();
                else if (window.gaCarregado) window.location.reload(); // revogou: descarrega o GA
            });
        });

        if (linkPreferencias) {
            linkPreferencias.addEventListener('click', () => {
                cookieBanner.hidden = false;
                // Bloqueadores (Brave, uBlock…) escondem avisos de cookies: explica em vez de "não fazer nada"
                if (cookieBanner.offsetHeight === 0) {
                    let aviso = document.getElementById('avisoCookiesBloqueado');
                    if (!aviso) {
                        aviso = document.createElement('span');
                        aviso.id = 'avisoCookiesBloqueado';
                        aviso.className = 'aviso-bloqueado';
                        aviso.setAttribute('role', 'status');
                        linkPreferencias.closest('p').after(aviso);
                    }
                    aviso.textContent = 'Seu navegador está bloqueando o aviso de cookies. Enquanto isso, o Google Analytics continua desativado para você.';
                    return;
                }
                cookieBanner.querySelector('[data-consentimento]').focus();
            });
        }
    }

    // ── Eventos de conversão (só para quem aceitou os cookies) ─────
    const registrarEvento = (nome, parametros) => {
        if (window.gaCarregado && typeof window.gtag === 'function') window.gtag('event', nome, parametros);
    };
    const origemDoClique = (el) => {
        if (el.closest('.whatsapp-flutuante')) return 'botao_flutuante';
        if (el.closest('footer')) return 'rodape';
        if (el.closest('header')) return 'menu';
        const secao = el.closest('section');
        return secao ? (secao.id || secao.classList[0] || 'secao') : 'outro';
    };
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href]');
        if (!link) return;
        const href = link.getAttribute('href');
        const origem = `${location.pathname.split('/').pop() || 'index'}:${origemDoClique(link)}`;
        if (href.includes('wa.me/')) registrarEvento('clique_whatsapp', { origem });
        else if (href.startsWith('tel:')) registrarEvento('clique_telefone', { origem });
        else if (href.includes('google.com/maps') || href.includes('maps.app.goo.gl')) registrarEvento('clique_rota', { origem });
    });

    // ── Mapa sob demanda (página de contato) ──────────────────────
    document.querySelectorAll('.mapa-fachada').forEach(fachada => {
        const botao = fachada.querySelector('.btn-carregar-mapa');
        if (!botao) return;
        botao.addEventListener('click', () => {
            const iframe = document.createElement('iframe');
            iframe.src = fachada.dataset.src;
            iframe.width = '100%';
            iframe.height = '280';
            iframe.loading = 'lazy';
            iframe.referrerPolicy = 'no-referrer-when-downgrade';
            iframe.allowFullscreen = true;
            iframe.title = 'Mapa de localização da loja Skinão Móveis em Bodoquena';
            fachada.replaceWith(iframe);
        });
    });

    // ── Indicador "Aberto agora / Fechado" (página de contato) ──────
    // Horário: Seg–Sex 08h–18h · Sáb 08h–12h · Dom fechado.
    const storeStatus = document.getElementById('storeStatus');
    if (storeStatus) {
        const dot  = storeStatus.querySelector('.status-dot');
        const text = storeStatus.querySelector('.status-text');

        const pad2 = n => String(n).padStart(2, '0');

        const setStatus = (open, message) => {
            storeStatus.classList.toggle('is-open', open);
            storeStatus.classList.toggle('is-closed', !open);
            if (text) text.textContent = message;
        };

        const updateStoreStatus = () => {
            const now = new Date();
            const day = now.getDay(); // 0 = domingo … 6 = sábado
            const minutesNow = now.getHours() * 60 + now.getMinutes();

            const OPEN = 8 * 60;
            const CLOSE_WEEKDAY = 18 * 60;
            const CLOSE_SATURDAY = 12 * 60;

            if (day >= 1 && day <= 5) {
                // Segunda a Sexta
                if (minutesNow < OPEN) {
                    setStatus(false, `Fechado - Abrimos hoje às ${pad2(8)}h`);
                } else if (minutesNow < CLOSE_WEEKDAY) {
                    setStatus(true, 'Aberto agora - Fecha às 18h');
                } else if (day === 5) {
                    setStatus(false, 'Fechado - Abrimos sábado às 08h');
                } else {
                    setStatus(false, 'Fechado - Abrimos amanhã às 08h');
                }
            } else if (day === 6) {
                // Sábado
                if (minutesNow < OPEN) {
                    setStatus(false, 'Fechado - Abrimos hoje às 08h');
                } else if (minutesNow < CLOSE_SATURDAY) {
                    setStatus(true, 'Aberto agora - Fecha ao meio-dia');
                } else {
                    setStatus(false, 'Fechado - Abrimos segunda às 08h');
                }
            } else {
                // Domingo
                setStatus(false, 'Fechado - Abrimos amanhã às 08h');
            }

            // Marca visualmente o dia atual na lista de horários, se existir
            let todaySelector = null;
            if (day >= 1 && day <= 5) todaySelector = '[data-day="semana"]';
            else if (day === 6) todaySelector = '[data-day="sabado"]';

            document.querySelectorAll('.contact-hours .today-tag').forEach(tag => tag.remove());
            const todayRow = todaySelector ? document.querySelector(todaySelector) : null;
            if (todayRow) {
                const tag = document.createElement('span');
                tag.className = 'today-tag';
                tag.textContent = 'Hoje';
                todayRow.querySelector('span').appendChild(tag);
            }
        };

        updateStoreStatus();
        // Reavalia a cada minuto
        setInterval(updateStoreStatus, 60000);
    }
})();