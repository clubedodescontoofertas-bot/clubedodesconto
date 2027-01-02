/* Medição do anúncio (Pixel da Meta): visitas e cliques nos botões do WhatsApp.
   Sem o número do Pixel, nada é carregado nem enviado. */
(() => {
  /* um só Pixel para todas as páginas; cada uma é separada pela URL
     (conversões personalizadas "Lead Pets" e "Lead Perfumes") e pelo campo "pagina" */
  const PIXEL = '2985705585096043';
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
  const p = location.pathname, pagina = p.startsWith('/perfumes') ? 'perfumes' : p.startsWith('/pets') ? 'pets' : p.startsWith('/calculadora') ? 'calculadora' : p.startsWith('/consumo-ar') ? 'consumo-ar' : 'principal';

  /* "Lead" conta uma vez por visita; "CliqueWhatsApp" conta todo clique e diz qual botão foi */
  let contou = false;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="chat.whatsapp.com"], a[href*="buboflow.com.br/to/"]');
    if (!a) return;
    const lugar = a.closest('.topo') ? 'topo' : a.closest('.abertura') ? 'inicio' : a.matches('.fixo') ? 'fixo'
      : a.closest('.final') ? 'final' : a.closest('.pedidor') ? 'pedido' : a.closest('.nota') ? 'nota' : 'meio';
    if (!contou) { contou = true; fbq('track', 'Lead', { content_name: lugar, content_category: pagina }); }
    fbq('trackCustom', 'CliqueWhatsApp', { botao: lugar, pagina });
    /* o link abre na mesma aba: espera um instante para os eventos saírem antes de a página fechar */
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    e.preventDefault();
    setTimeout(() => { location.href = a.href; }, 400);
  }, true);
})();
