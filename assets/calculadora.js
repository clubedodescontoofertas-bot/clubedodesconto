/* Calculadora de BTUs em etapas */
(() => {
  /* ---- regras do cálculo ---- */
  const TAXA = { direto: 800, parcial: 700, nenhum: 600 }; /* BTUs por m², pessoa extra, janela e aparelho */
  const LAMPADA = 100;                                     /* BTUs por lâmpada */
  const POTENCIAS = [9000, 12000, 18000, 24000, 30000, 36000];

  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const numero = (n, casas = 1) => n.toLocaleString('pt-BR', { maximumFractionDigits: casas });
  const icone = id => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* menu das páginas */
  const menuBotao = $('.menu-botao'), menu = $('#menu');
  const abrir = sim => { menuBotao.setAttribute('aria-expanded', sim); menu.hidden = !sim; };
  menuBotao.addEventListener('click', () => abrir(menu.hidden));
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('.topo-acoes')) abrir(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { abrir(false); menuBotao.focus(); } });

  const v = { largura: 3, comprimento: 4, sol: '', pessoas: 1, janelas: 0, tvs: 0, pcs: 0, luzes: 0, outros: 0 };
  const form = $('.calc'), etapas = $$('.etapa'), FIM = etapas.length + 1;
  const seguir = $('.calc-seguir'), voltar = $('.calc-voltar'), ver = $('.calc-ver'), erro = $('.calc-erro');
  const resultado = $('.resultado'), opcoes = $('#opcoes'), comodo = $('.comodo'), palco = $('.palco');
  let atual = 1;

  /* ---- contadores (− valor +) ---- */
  const ler = t => parseFloat(String(t).replace(',', '.'));
  $$('.contador').forEach(c => {
    const { campo, rotulo } = c.dataset, min = +c.dataset.min, max = +c.dataset.max, passo = +(c.dataset.passo || 1);
    const id = 'c-' + campo, medida = passo < 1;
    c.innerHTML = `<label for="${id}">${medida ? '' : icone(campo)}${rotulo}</label>
      <div class="contador-linha"><button type="button" aria-label="Diminuir: ${rotulo}">−</button>
      <input id="${id}" type="text" inputmode="${medida ? 'decimal' : 'numeric'}" autocomplete="off" maxlength="5">
      <button type="button" aria-label="Aumentar: ${rotulo}">+</button></div>`;
    const input = $('input', c), [menos, mais] = $$('button', c);
    const mostrar = () => { input.value = numero(v[campo], 2); menos.disabled = v[campo] <= min; mais.disabled = v[campo] >= max; };
    const guardar = n => {
      if (Number.isNaN(n)) n = v[campo];
      n = Math.min(max, Math.max(min, n));
      v[campo] = medida ? Math.round(n * 100) / 100 : Math.round(n);
      desenhar();
    };
    menos.addEventListener('click', () => { guardar(v[campo] - passo); mostrar(); });
    mais.addEventListener('click', () => { guardar(v[campo] + passo); mostrar(); });
    input.addEventListener('focus', () => input.select());
    /* enquanto digita, só vale o que já é uma medida possível; ao sair, o campo é corrigido */
    input.addEventListener('input', () => { const n = ler(input.value); if (n >= min && n <= max) guardar(n); });
    input.addEventListener('change', () => { guardar(ler(input.value)); mostrar(); });
    mostrar();
  });

  /* ---- desenho do ambiente ---- */
  function desenhar() {
    const area = v.largura * v.comprimento;
    comodo.style.setProperty('--r', v.largura / v.comprimento);
    comodo.style.setProperty('--e', Math.min(1, .6 + area / 75));
    $('.medida-l').textContent = numero(v.largura, 2) + ' m';
    $('.medida-c').textContent = numero(v.comprimento, 2) + ' m';
    $('.area').textContent = numero(area) + ' m²';
    palco.dataset.sol = v.sol;
    $('.janelas').innerHTML = '<i></i>'.repeat(Math.min(v.janelas, 5));
    const fichas = ['pessoas', 'tvs', 'pcs', 'luzes', 'outros'].filter(k => v[k] && (k !== 'pessoas' || atual >= 3));
    const caixa = $('.fichas'), chave = fichas.map(k => k + v[k]).join();
    if (caixa.dataset.chave === chave) return;
    caixa.dataset.chave = chave;
    const antes = $$('span', caixa).map(e => e.dataset.k);
    caixa.innerHTML = fichas.map(k => `<span data-k="${k}"${antes.includes(k) ? '' : ' class="nova"'}>${icone(k)}${v[k] > 1 ? `<b>${v[k]}</b>` : ''}</span>`).join('');
  }
  $$('[name=sol]').forEach(r => r.addEventListener('change', () => { v.sol = r.value; erro.textContent = ''; desenhar(); }));

  /* ---- cálculo ---- */
  function calcular() {
    const taxa = TAXA[v.sol];
    const total = Math.round((v.largura * v.comprimento + v.pessoas - 1 + v.janelas + v.tvs + v.pcs + v.outros) * taxa + v.luzes * LAMPADA);
    return { total, potencia: POTENCIAS.find(p => total <= p) };
  }

  function contar(el, ate) {
    const fim = `${numero(ate)} <small>BTUs</small>`;
    if (parado) { el.innerHTML = fim; return; }
    el.setAttribute('aria-label', `${numero(ate)} BTUs`);
    const t0 = performance.now();
    (function passo(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / 900)), n = Math.round(ate * (1 - (1 - k) ** 3) / 100) * 100;
      el.innerHTML = k < 1 ? `${numero(n)} <small>BTUs</small>` : fim;
      if (k < 1) requestAnimationFrame(passo);
    })(t0);
  }

  function cartao(a) {
    const li = document.createElement('li');
    li.innerHTML = `${a.gasto ? `<p class="ap-gasto">Gasta aproximadamente <b>R$ ${numero(a.gasto)} por mês</b></p>` : ''}
      <div class="ap-foto"><img alt=""></div><h3></h3><a class="botao" target="_blank" rel="sponsored noopener">Ver oferta</a>`;
    /* cada palavra num trecho que não quebra, para "Hi-Efficiency" não se partir no hífen */
    a.nome.split(' ').forEach((p, i) => { const s = document.createElement('span'); s.className = 'junto'; s.textContent = p; $('h3', li).append(i ? ' ' : '', s); });
    $('img', li).src = '../assets/img/ar/' + a.foto;
    const l = $('a', li); l.href = a.link; l.setAttribute('aria-label', `Ver oferta: ${a.nome}`);
    return li;
  }

  function mostrarResultado() {
    const { total, potencia } = calcular();
    $('.resultado-frase').textContent = potencia ? 'O ar-condicionado ideal para o seu ambiente tem' : 'O seu ambiente precisa de cerca de';
    contar($('.resultado-numero'), potencia || total);
    $('.resultado-nota').textContent = !potencia ? 'É mais do que um aparelho residencial costuma entregar. O melhor é dividir em dois ou mais aparelhos.'
      : total === potencia ? '' : `O cálculo deu ${numero(total)} BTUs, e essa é a potência à venda mais próxima que dá conta.`;

    /* do que gasta menos para o que gasta mais */
    const lista = (window.APARELHOS?.[potencia] || []).filter(a => a.link).sort((a, b) => (a.gasto || Infinity) - (b.gasto || Infinity) || 0);
    $('.opcoes-lista').hidden = ver.hidden = !lista.length;
    $('.opcoes-sub').textContent = `Modelos de ${numero(potencia || total)} BTUs para o seu ambiente de ${numero(v.largura * v.comprimento)} m².`;
    $('.opcoes ul').replaceChildren(...lista.map(cartao));
    $('.opcoes-grupo h3').textContent = lista.length ? 'Não achou o que queria?' : potencia ? `Procurando um de ${numero(potencia)} BTUs?` : 'Procurando aparelhos maiores?';
  }

  /* ---- etapas ---- */
  const progresso = $('.progresso');
  progresso.innerHTML = etapas.map((_, i) => `<li><button type="button"><span class="so-leitor">Etapa </span>${i + 1}</button></li>`).join('');
  const passos = $$('button', progresso);
  passos.forEach((b, i) => b.addEventListener('click', () => ir(i + 1)));

  function ir(n, foco = true) {
    const antes = atual;
    atual = n;
    const fim = n === FIM;
    form.dataset.sentido = n < antes ? 'volta' : 'vai';
    form.classList.toggle('pronto', fim);
    etapas.forEach((e, i) => { e.hidden = i + 1 !== n; });
    passos.forEach((b, i) => {
      b.disabled = i + 1 >= n;
      b.parentElement.className = i + 1 < n ? 'feito' : i + 1 === n ? 'agora' : '';
      if (i + 1 === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    resultado.hidden = opcoes.hidden = ver.hidden = $('.calc-nota').hidden = !fim;
    seguir.hidden = fim;
    seguir.textContent = n === etapas.length ? 'Calcular' : 'Próximo';
    voltar.hidden = n === 1;
    voltar.textContent = fim ? 'Refazer' : 'Voltar';
    erro.textContent = '';
    if (fim) mostrarResultado();
    desenhar();
    if (!foco) return;
    $(fim ? '.resultado-numero' : `[data-etapa="${n}"] legend`).focus({ preventScroll: true });
    /* no celular, a etapa nova começa sempre no alto do cartão */
    if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: parado ? 'auto' : 'smooth', block: 'start' });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (atual === 2 && !v.sol) { erro.textContent = 'Escolha uma das três opções para continuar.'; $('[name=sol]').focus(); return; }
    if (atual < FIM) ir(atual + 1);
  });
  voltar.addEventListener('click', () => ir(atual === FIM ? 1 : atual - 1));
  ir(1, false);
})();
