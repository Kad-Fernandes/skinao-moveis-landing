// Inicia o Decap CMS apontando o login para o próprio site (/oauth/auth,
// atendido pelo Worker em src/worker.js). Usar location.origin faz o painel
// funcionar tanto no endereço de teste da Cloudflare quanto no domínio final.
// O resto da configuração está em config.yml.
window.CMS_MANUAL_INIT = true;

const script = document.createElement('script');
script.src = 'vendor/decap-cms.js';
script.onload = () => {
    window.CMS.init({
        config: {
            backend: {
                base_url: window.location.origin,
                auth_endpoint: 'oauth/auth',
            },
        },
    });
};
document.body.appendChild(script);
