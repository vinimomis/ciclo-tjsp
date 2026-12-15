/* Envia um push vazio ao celular; o service worker monta o texto com o estado salvo no app. */
const webpush = require('web-push');
let cfg;
try { cfg = JSON.parse(process.env.PUSH_CONFIG || ''); } catch (e) { console.error('Segredo PUSH_CONFIG ausente ou inválido. Gere o código no app (aba Ciclo) e salve no GitHub.'); process.exit(1); }
webpush.setVapidDetails('mailto:ciclo-tjsp@users.noreply.github.com', cfg.pub, cfg.priv);
webpush.sendNotification(cfg.sub, null, { TTL: 6 * 3600, urgency: 'high' })
  .then(r => console.log('Push enviado, status', r.statusCode))
  .catch(err => {
    console.error('Falha ao enviar:', err.statusCode || '', err.body || err.message);
    if (err.statusCode === 404 || err.statusCode === 410) console.error('A assinatura expirou. Gere um código novo no app e atualize o segredo PUSH_CONFIG.');
    process.exit(1);
  });
