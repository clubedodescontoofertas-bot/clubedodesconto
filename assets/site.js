(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const LINK = $('[data-cta]').href;

  /* Menu das páginas: abre e fecha pelo botão, fecha com Esc ou clicando fora */
  const menuBotao = $('.menu-botao'), menu = $('#menu');
  if (menuBotao && menu) {
    const abrir = sim => {
      menuBotao.setAttribute('aria-expanded', sim);
      menu.hidden = !sim;
    };
    menuBotao.addEventListener('click', () => abrir(menu.hidden));
    document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('.topo-acoes')) abrir(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !menu.hidden) { abrir(false); menuBotao.focus(); }
    });
  }

  /* Chama "ao" toda vez que o elemento entra ou sai da tela */
  const observar = (els, ao, opcoes) => {
    const o = new IntersectionObserver(l => l.forEach(e => ao(e, o)), opcoes);
    els.forEach(e => o.observe(e));
  };

  /* Entradas ao rolar */
  observar($$('[data-surge]'), (e, o) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('vista');
    o.unobserve(e.target);
  }, { threshold: .15 });

  /* Preço caindo de 40,29 para 24,90 */
  const preco = $('[data-preco]');
  const real = v => v.toFixed(2).replace('.', ',');
  if (!parado && preco) {
    preco.textContent = '40,29';
    observar([preco], (e, o) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      const inicio = performance.now() + 500, dura = 1700;
      const quadro = t => {
        const p = Math.min(1, Math.max(0, (t - inicio) / dura));
        preco.textContent = real(40.29 - 15.39 * (1 - (1 - p) ** 4));
        if (p < 1) requestAnimationFrame(quadro);
      };
      requestAnimationFrame(quadro);
    }, { threshold: .6 });
  }

  /* Vídeo da prateleira: só baixa e toca quando aparece */
  const video = $('video'), pausa = $('.pausa');
  if (video && pausa) {
    let pausadoPelaPessoa = parado;
    const estado = () => {
      pausa.classList.toggle('parado', video.paused);
      pausa.setAttribute('aria-label', video.paused ? 'Tocar vídeo' : 'Pausar vídeo');
    };
    video.addEventListener('play', estado);
    video.addEventListener('pause', estado);
    pausa.addEventListener('click', () => {
      pausadoPelaPessoa = !video.paused;
      video.paused ? video.play().catch(estado) : video.pause();
    });
    estado();
    observar([video], e => {
      if (e.isIntersecting && !pausadoPelaPessoa) video.play().catch(estado);
      else video.pause();
    }, { threshold: .25 });
  }

  /* Mensagem nova empurra a conversa para cima, como no WhatsApp */
  const empurrar = (lista, mostrar) => {
    const antes = lista.offsetHeight;
    const nova = mostrar();
    if (parado) return;
    const d = lista.offsetHeight - antes;
    const curva = { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' };
    if (d) lista.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], curva);
    nova.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1.3,.4,1)' });
  };

  /* Conversa do celular na abertura */
  const lista = $('.zap-lista'), passos = $$('[data-passo]', lista);
  const digitando = passos.find(p => p.dataset.passo);
  if (parado) digitando.hidden = true;
  else (async () => {
    const [pedido, , resposta] = passos;
    let visivel = true;
    observar([lista], e => { visivel = e.isIntersecting; });
    const naTela = async () => { while (!visivel || document.hidden) await espera(400); };
    for (;;) {
      passos.forEach(p => { p.hidden = true; });
      await espera(2600); await naTela();
      empurrar(lista, () => { pedido.hidden = false; return pedido; });
      await espera(1500);
      empurrar(lista, () => { digitando.hidden = false; return digitando; });
      await espera(1700);
      digitando.hidden = true;
      empurrar(lista, () => { resposta.hidden = false; return resposta; });
      await espera(6500); await naTela();
      await lista.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished;
      passos.forEach(p => { p.hidden = true; });
      lista.getAnimations().forEach(a => a.cancel());
      lista.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    }
  })();

  /* Celular acompanha o mouse */
  if (!parado && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cel = $('.celular');
    $('.conversa').addEventListener('pointermove', e => {
      cel.style.setProperty('--ry', `${(e.clientX / innerWidth - .5) * 22 - 4}deg`);
      cel.style.setProperty('--rx', `${(.5 - e.clientY / innerHeight) * 14}deg`);
    });
  }

  /* Pedido: copia a mensagem da pessoa e leva para o grupo. Nada sai do navegador. */
  const form = $('.pedidor-form'), campo = $('#pedido'), conversa = $('.pedidor-conversa');
  const exemplos = form.dataset.exemplos ? JSON.parse(form.dataset.exemplos) : ['Air fryer até R$ 300', 'Tênis de corrida número 41', 'TV Samsung 55 até R$ 2.000', 'Fralda tamanho G', 'Notebook para estudar'];
  if (!parado) (async () => {
    let visivel = false;
    observar([form], e => { visivel = e.isIntersecting; });
    for (let n = 0; ; n = (n + 1) % exemplos.length) {
      const t = exemplos[n];
      for (let i = 1; i <= t.length; i++) { campo.placeholder = t.slice(0, i); await espera(55); }
      await espera(1900);
      while (!visivel) await espera(500);
      for (let i = t.length - 1; i > 0; i--) { campo.placeholder = t.slice(0, i); await espera(22); }
    }
  })();

  const copiar = async texto => {
    try { await navigator.clipboard.writeText(texto); return true; } catch { return false; }
  };
  const balao = (classe, texto) => {
    const m = document.createElement('div'), p = document.createElement('p');
    m.className = `msg ${classe}`;
    p.textContent = texto;
    m.append(p);
    return m;
  };
  const por = m => empurrar(conversa, () => { conversa.append(m); return m; });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const pedido = campo.value.trim();
    if (!pedido) { campo.focus(); return; }
    campo.value = '';
    const copiou = await copiar(pedido);
    conversa.replaceChildren(conversa.firstElementChild);
    por(balao('pedido', pedido));
    await espera(parado ? 0 : 800);
    const r = balao('resposta', copiou
      ? 'Boa! Seu pedido já está copiado. Agora é só entrar no grupo e colar a mensagem.'
      : 'Boa! Agora é só entrar no grupo e mandar essa mesma mensagem por lá.');
    const a = document.createElement('a');
    a.className = 'botao';
    a.href = LINK;
    a.innerHTML = '<svg aria-hidden="true"><use href="#zap"/></svg><span>Entrar e pedir grátis</span>';
    r.append(a);
    por(r);
  });

  /* Nota em estrelas: copia o texto para a pessoa colar no grupo. O site não guarda nem exibe notas. */
  const nota = $('.nota'), estrelas = $('.estrelas');
  if (nota) {
    nota.addEventListener('change', async e => {
      const n = +e.target.value;
      estrelas.classList.add('votou');
      $$('label', estrelas).forEach((l, i) => {
        l.classList.toggle('cheia', i < n);
        if (i < n && !parado) l.animate([{ transform: 'scale(.6) rotate(-30deg)' }, { transform: 'none' }], { duration: 500, delay: i * 70, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'backwards' });
      });
      const copiou = await copiar(`Minha nota para o Clube do Desconto: ${'⭐'.repeat(n)}\nO que eu comprei: `);
      $('.nota-texto').textContent = copiou
        ? 'Obrigado! Sua nota foi copiada. Cole no grupo e conte o que você comprou.'
        : 'Obrigado! Mande sua nota no grupo e conte o que você comprou.';
      $('.botao', nota).hidden = false;
    });
  }

  /* Linha dos passos se desenha com a rolagem */
  const trilha = $('.passos-trilha'), traco = $('.linha path');
  if (!parado) {
    let marcado = false;
    const desenhar = () => {
      marcado = false;
      const r = trilha.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .82 - r.top) / (r.height * 1.02)));
      traco.style.strokeDashoffset = 1 - p;
      trilha.style.setProperty('--andou', p);
    };
    addEventListener('scroll', () => { if (!marcado) { marcado = true; requestAnimationFrame(desenhar); } }, { passive: true });
    addEventListener('resize', desenhar);
    desenhar();
  }

  /* Botão fixo aparece quando nenhum botão principal está na tela */
  const fixo = $('.fixo'), naTela = new Set();
  observar([...$$('[data-cta]'), $('.pedidor')], e => {
    e.isIntersecting ? naTela.add(e.target) : naTela.delete(e.target);
    fixo.classList.toggle('aparece', !naTela.size);
  });
})();
