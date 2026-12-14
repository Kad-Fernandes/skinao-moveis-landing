// ===================================================================
// Login do painel /admin (Decap CMS) com o GitHub, sem servidor próprio.
//
// Fluxo (o mesmo protocolo que o Decap usa com o Netlify):
//   1. /admin abre uma janelinha em /oauth/auth
//   2. /oauth/auth manda para o GitHub pedir permissão
//   3. O GitHub volta em /oauth/callback com um código
//   4. O Worker troca o código por um token (usando o segredo, que só
//      existe aqui no servidor) e entrega o token à página /admin
//
// Variáveis: GITHUB_CLIENT_ID (wrangler.jsonc) e o secret
// GITHUB_CLIENT_SECRET (cadastrado no painel da Cloudflare).
// Todo o resto do site é servido como arquivo estático.
// ===================================================================

const COOKIE_ESTADO = 'skinao_oauth_estado';

const cabecalhosSeguranca = {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow',
    'Cache-Control': 'no-store',
};

const estadoAleatorio = () => {
    const bytes = new Uint8Array(24);
    crypto.getRandomValues(bytes);
    return [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
};

const lerCookie = (request, nome) => {
    const cookies = request.headers.get('Cookie') || '';
    const par = cookies.split(';').map(c => c.trim()).find(c => c.startsWith(`${nome}=`));
    return par ? par.slice(nome.length + 1) : null;
};

// Página que entrega o resultado à janela do /admin e fecha.
// Só responde para a própria origem do site (nunca para outro domínio).
const paginaResultado = (origem, status, conteudo) => {
    const nonce = estadoAleatorio();
    const mensagem = `authorization:github:${status}:${JSON.stringify(conteudo)}`;
    const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8"><title>Entrando…</title></head>
<body><p>${status === 'success' ? 'Login concluído. Pode fechar esta janela.' : 'Não foi possível entrar. Feche esta janela e tente de novo.'}</p>
<script nonce="${nonce}">
(function () {
    var origem = ${JSON.stringify(origem)};
    var mensagem = ${JSON.stringify(mensagem)};
    if (!window.opener) return;
    window.addEventListener('message', function (e) {
        if (e.origin !== origem) return;
        window.opener.postMessage(mensagem, origem);
        setTimeout(function () { window.close(); }, 300);
    }, false);
    window.opener.postMessage('authorizing:github', origem);
})();
</script></body></html>`;
    return new Response(html, {
        status: status === 'success' ? 200 : 400,
        headers: {
            ...cabecalhosSeguranca,
            'Content-Type': 'text/html; charset=utf-8',
            'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`,
            // Apaga o cookie de estado (uso único)
            'Set-Cookie': `${COOKIE_ESTADO}=; Path=/oauth; Max-Age=0; HttpOnly; Secure; SameSite=Lax`,
        },
    });
};

async function iniciarLogin(request, env) {
    const url = new URL(request.url);
    if (!env.GITHUB_CLIENT_ID || env.GITHUB_CLIENT_ID === 'PREENCHER_DEPOIS') {
        return paginaResultado(url.origin, 'error', { message: 'Login do painel ainda não configurado.' });
    }
    const estado = estadoAleatorio();
    const github = new URL('https://github.com/login/oauth/authorize');
    github.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
    github.searchParams.set('redirect_uri', `${url.origin}/oauth/callback`);
    // "repo" é o mínimo que o Decap precisa para salvar no repositório
    github.searchParams.set('scope', 'repo');
    github.searchParams.set('state', estado);
    return new Response(null, {
        status: 302,
        headers: {
            ...cabecalhosSeguranca,
            Location: github.toString(),
            'Set-Cookie': `${COOKIE_ESTADO}=${estado}; Path=/oauth; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
        },
    });
}

async function concluirLogin(request, env) {
    const url = new URL(request.url);
    const codigo = url.searchParams.get('code');
    const estado = url.searchParams.get('state');
    const estadoSalvo = lerCookie(request, COOKIE_ESTADO);

    // Protege contra outra página tentando completar o login no lugar do usuário
    if (!codigo || !estado || !estadoSalvo || estado !== estadoSalvo) {
        return paginaResultado(url.origin, 'error', { message: 'Sessão de login inválida ou expirada.' });
    }

    try {
        const resposta = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'User-Agent': 'skinao-moveis-painel',
            },
            body: JSON.stringify({
                client_id: env.GITHUB_CLIENT_ID,
                client_secret: env.GITHUB_CLIENT_SECRET,
                code: codigo,
                redirect_uri: `${url.origin}/oauth/callback`,
            }),
        });
        const dados = await resposta.json();
        if (!dados.access_token) {
            return paginaResultado(url.origin, 'error', { message: 'O GitHub recusou o login.' });
        }
        return paginaResultado(url.origin, 'success', { token: dados.access_token, provider: 'github' });
    } catch {
        return paginaResultado(url.origin, 'error', { message: 'Falha ao falar com o GitHub.' });
    }
}

export default {
    async fetch(request, env) {
        const { pathname } = new URL(request.url);
        if (pathname === '/oauth/auth') return iniciarLogin(request, env);
        if (pathname === '/oauth/callback') return concluirLogin(request, env);
        // Qualquer outro caminho em /oauth/* não existe
        if (pathname.startsWith('/oauth/')) {
            return new Response('Não encontrado', { status: 404, headers: cabecalhosSeguranca });
        }
        return env.ASSETS.fetch(request);
    },
};
