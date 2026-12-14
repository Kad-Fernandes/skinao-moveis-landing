// ===================================================================
// VITRINE DE PRODUTOS
// Lê principal/dados/vitrine.json (editado pelo painel em /admin) e
// monta os filtros e os cards. Todo texto entra via textContent, então
// nada do que for digitado no painel é interpretado como HTML.
// ===================================================================
(() => {
    const vitrine = document.getElementById('vitrine');
    const filtros = document.getElementById('vitrineFiltros');
    if (!vitrine || !filtros) return;

    const WHATSAPP = '556732682280';
    const TODOS = 'todos';

    const el = (tag, classe, texto) => {
        const node = document.createElement(tag);
        if (classe) node.className = classe;
        if (texto) node.textContent = texto;
        return node;
    };

    const linkWhatsApp = (produto, categoria) => {
        const msg = `Olá! Vi no site o produto "${produto.nome}" (${categoria.nome}). Pode me passar mais informações?`;
        return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    };

    const criarCard = (produto, categoria) => {
        const card = el('article', 'produto-card');

        const foto = el('div', 'produto-foto');
        const img = el('img');
        img.src = produto.foto;
        img.alt = produto.nome;
        img.loading = 'lazy';
        img.decoding = 'async';
        foto.appendChild(img);
        if (produto.destaque) foto.appendChild(el('span', 'produto-selo', 'Destaque'));
        card.appendChild(foto);

        const corpo = el('div', 'produto-corpo');
        corpo.appendChild(el('h3', null, produto.nome));
        if (produto.descricao) corpo.appendChild(el('p', null, produto.descricao));

        const botao = el('a', 'button button-yellow produto-botao');
        botao.href = linkWhatsApp(produto, categoria);
        botao.target = '_blank';
        botao.rel = 'noopener noreferrer';
        botao.dataset.produto = produto.nome;
        botao.appendChild(el('span', null, 'Quero esse'));
        botao.setAttribute('aria-label', `Quero esse: ${produto.nome} (abre o WhatsApp)`);
        corpo.appendChild(botao);

        card.appendChild(corpo);
        return card;
    };

    const montar = ({ categorias = [], produtos = [] }) => {
        const ativos = produtos.filter(p => p.ativo !== false && p.nome && p.foto);
        vitrine.textContent = '';

        const grupos = categorias
            .map(categoria => {
                const itens = ativos
                    .filter(p => p.categoria === categoria.id)
                    // Destaques primeiro, mantendo a ordem do painel
                    .sort((a, b) => Number(!!b.destaque) - Number(!!a.destaque));
                return { categoria, itens };
            })
            .filter(g => g.itens.length);

        if (!grupos.length) {
            vitrine.appendChild(el('p', 'vitrine-aviso', 'Em breve novos produtos por aqui. Enquanto isso, fale com a gente pelo WhatsApp!'));
            return;
        }

        grupos.forEach(({ categoria, itens }) => {
            const secao = el('section', 'vitrine-grupo');
            secao.id = `categoria-${categoria.id}`;
            secao.dataset.categoria = categoria.id;

            const topo = el('div', 'vitrine-grupo-topo');
            if (categoria.chamada) topo.appendChild(el('span', 'eyebrow eyebrow-blue', categoria.chamada));
            const titulo = el('h2', null, categoria.nome);
            titulo.id = `titulo-${categoria.id}`;
            topo.appendChild(titulo);
            if (categoria.descricao) topo.appendChild(el('p', null, categoria.descricao));
            secao.setAttribute('aria-labelledby', titulo.id);
            secao.appendChild(topo);

            const grade = el('div', 'produto-grade');
            itens.forEach(p => grade.appendChild(criarCard(p, categoria)));
            secao.appendChild(grade);
            vitrine.appendChild(secao);
        });

        // Filtros: "Todos" + uma opção por categoria com produtos
        const opcoes = [{ id: TODOS, nome: 'Todos' }, ...grupos.map(g => g.categoria)];
        const botoes = opcoes.map(opcao => {
            const b = el('button', 'vitrine-filtro', opcao.nome);
            b.type = 'button';
            b.dataset.filtro = opcao.id;
            filtros.appendChild(b);
            return b;
        });
        filtros.hidden = false;

        const aplicar = (id, atualizarEndereco) => {
            const valido = opcoes.some(o => o.id === id) ? id : TODOS;
            botoes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filtro === valido)));
            vitrine.querySelectorAll('.vitrine-grupo').forEach(g => {
                g.hidden = valido !== TODOS && g.dataset.categoria !== valido;
            });
            if (atualizarEndereco) {
                history.replaceState(null, '', valido === TODOS ? location.pathname : `#${valido}`);
            }
        };

        botoes.forEach(b => b.addEventListener('click', () => aplicar(b.dataset.filtro, true)));
        // Permite link direto para uma categoria: produtos.html#cozinha
        aplicar(decodeURIComponent(location.hash.slice(1)) || TODOS, false);
    };

    fetch('/principal/dados/vitrine.json', { cache: 'no-cache' })
        .then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
        })
        .then(montar)
        .catch(() => {
            vitrine.textContent = '';
            const aviso = el('p', 'vitrine-aviso', 'Não foi possível carregar a vitrine agora. ');
            const link = el('a', null, 'Fale com a gente pelo WhatsApp');
            link.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Olá! Gostaria de conhecer os produtos.')}`;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            aviso.appendChild(link);
            aviso.appendChild(document.createTextNode('.'));
            vitrine.appendChild(aviso);
        });
})();
