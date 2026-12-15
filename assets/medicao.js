/* Medição do anúncio (Pixel da Meta): visitas e cliques nos botões do WhatsApp.
   Sem o número do Pixel, nada é carregado nem enviado. */
(() => {
  /* cada página tem o seu Pixel: perfumes e site principal */
  const perfumes = location.pathname.startsWith('/perfumes');
  const PIXEL = perfumes ? '1143790378473658' : '2985705585096043';
  if (!PIXEL || !/(^|\.)clubedodesconto\.pro$/.test(location.hostname)) return;

  const f = window.fbq = window._fbq = function () {
    f.callMethod ? f.callMethod(...arguments) : f.queue.push(arguments);
  };
  f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.append(s);

  fbq('set', 'autoConfig', false, PIXEL); /* não coleta sozinho textos e outros botões da página */
  fbq('init', PIXEL);
  fbq('track', 'PageView');
  const pagina = perfumes ? 'perfumes' : location.pathname.startsWith('/pets') ? 'pets' : 'principal';

  /* "Lead" conta uma vez por visita; "CliqueWhatsApp" conta todo clique e diz qual botão foi */
  let contou = false;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="chat.whatsapp.com"]');
    if (!a) return;
    const lugar = a.closest('.topo') ? 'topo' : a.closest('.abertura') ? 'inicio' : a.matches('.fixo') ? 'fixo'
      : a.closest('.final') ? 'final' : a.closest('.pedidor') ? 'pedido' : a.closest('.nota') ? 'nota' : 'meio';
    if (!contou) { contou = true; fbq('track', 'Lead', { content_name: lugar, content_category: pagina }); }
    fbq('trackCustom', 'CliqueWhatsApp', { botao: lugar, pagina });
  }, true);
})();
