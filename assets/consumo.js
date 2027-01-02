/* Calculadora de consumo do ar-condicionado */
(() => {
  /* o consumo anual da etiqueta do Inmetro considera 2.080 horas de uso por ano */
  const HORAS_INMETRO = 2080;

  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const numero = (n, casas = 0) => n.toLocaleString('pt-BR', { maximumFractionDigits: casas });
  const reais = (n, casas = 2) => 'R$\u00a0' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: casas });

  /* menu das páginas */
  const menuBotao = $('.menu-botao'), menu = $('#menu');
  const abrir = sim => { menuBotao.setAttribute('aria-expanded', sim); menu.hidden = !sim; };
  menuBotao.addEventListener('click', () => abrir(menu.hidden));
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('.topo-acoes')) abrir(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { abrir(false); menuBotao.focus(); } });

  const v = { consumo: NaN, tarifa: 1, horas: 8, dias: 30, modo: 'mes' };
  let modelo = null;

  /* ---- ilustração: o mesmo desenho em pé (computador) e deitado (celular) ---- */
  const peca = {
    ar: `<path class="tr" fill="#fff" d="M34 4H290a14 14 0 0 1 14 14V76a30 30 0 0 1-30 30H34A30 30 0 0 1 4 76V34A30 30 0 0 1 34 4Z"/>
      <path class="tr fino" d="M34 78H274"/><path class="az" d="M52 92H256"/><circle cx="270" cy="34" r="7" fill="#00c853"/>`,
    vento: '<path pathLength="1" d="M70 0c-18 34 18 62 0 116"/><path pathLength="1" d="M154 0c-18 34 18 62 0 116"/><path pathLength="1" d="M238 0c-18 34 18 62 0 116"/>',
    relogio: `<circle class="tr" r="74" fill="#fff"/><path class="fatia"/><path class="tr fino" d="M0-60v10M0 60v-10M-60 0h10M60 0h-10"/>
      <path class="tr ponteiro" d="M0 0V-44"/><circle r="8" fill="#1f201f"/>`,
    medidor: `<path class="tr" fill="#fff" d="M-44 58h88v34a10 10 0 0 1-10 10h-68a10 10 0 0 1-10-10z"/><circle class="tr" r="74" fill="#fff"/>
      <rect x="-52" y="-34" width="104" height="36" rx="8" fill="#1f201f"/><text class="digitos" y="-7"></text>
      <ellipse class="tr fino" cy="28" rx="44" ry="9" fill="#d5ecfb"/><rect class="marca" x="-7" y="30" width="14" height="6" rx="2" fill="#05a3ff"/>
      <path d="M4 66-10 84H-1L-4 97 10 79H1Z" fill="#ffc400"/>`,
  };
  const grupo = (x, y, k, corpo, classe = '') => `<g transform="translate(${x} ${y}) scale(${k})"${classe && ` class="${classe}"`}>${corpo}</g>`;
  const fio = d => `<path class="tr fio" d="${d}"/><path class="corrente" pathLength="1" d="${d}"/>`;
  const cena = $('.cena');
  cena.innerHTML = `<svg class="em-pe" viewBox="0 0 400 540">
      ${fio('M352 92C400 96 392 190 372 236 356 272 292 262 290 322')}${grupo(46, 196, 1, peca.vento, 'sopro')}${grupo(46, 46, 1, peca.ar)}
      ${grupo(104, 394, 1, peca.relogio)}${grupo(290, 394, 1, peca.medidor)}
      <text class="rotulo rotulo-hora" x="104" y="528"></text><text class="rotulo" x="290" y="528">kWh por ano</text></svg>
    <svg class="deitado" viewBox="0 0 392 176">
      ${fio('M262 42C284 44 262 92 292 94')}${grupo(125, 84, .46, peca.vento, 'sopro')}${grupo(125, 20, .46, peca.ar)}
      ${grupo(60, 74, .66, peca.relogio)}${grupo(332, 70, .66, peca.medidor)}
      <text class="rotulo rotulo-hora" x="60" y="162"></text><text class="rotulo" x="332" y="162">kWh por ano</text></svg>`;
  function desenhar() {
    const h = v.modo === 'hora' ? 1 : v.horas, a = h / 24 * 2 * Math.PI, x = 58 * Math.sin(a), y = -58 * Math.cos(a);
    $$('.fatia', cena).forEach(f => f.setAttribute('d', h === 24 ? 'M0-58A58 58 0 1 1 0 58 58 58 0 1 1 0-58Z' : `M0 0V-58A58 58 0 ${h > 12 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}Z`));
    $$('.ponteiro', cena).forEach(p => { p.style.transform = `rotate(${h * 15}deg)`; });
    $$('.rotulo-hora', cena).forEach(t => { t.textContent = v.modo === 'hora' ? '1 hora de uso' : `${h} ${h > 1 ? 'horas' : 'hora'} por dia`; });
    $$('.digitos', cena).forEach(t => { t.textContent = String(Math.round(v.consumo) || 0).padStart(5, '0'); });
    /* quanto mais o aparelho consome, mais rápido o medidor gira */
    cena.style.setProperty('--giro', Math.max(.9, 5 - (v.consumo || 0) / 400).toFixed(2) + 's');
  }

  /* ---- campos digitados ---- */
  /* aceita "1.200", "1.200,5", "0,95" e "0.95" */
  const ler = t => {
    t = t.trim().replace(/^R\$\s*/, '');
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    return /^\d*\.?\d+$|^\d+\.$/.test(t) ? parseFloat(t) : NaN;
  };
  const LIMITES = {
    consumo: [100, 10000, (n, t) => !t ? 'Digite o consumo ou escolha um modelo na lista abaixo.' : n < 100 ? 'Esse valor parece baixo. Confira se a etiqueta mostra kWh por ano.' : 'Digite o consumo em kWh por ano, como está na etiqueta.'],
    tarifa: [.1, 5, () => 'Digite o preço de 1 kWh, como 0,95.'],
  };
  for (const campo of ['consumo', 'tarifa']) {
    const input = $('#c-' + campo), erro = $('#e-' + campo), [min, max, aviso] = LIMITES[campo];
    const conferir = avisar => {
      const n = ler(input.value), certo = n >= min && n <= max;
      v[campo] = certo ? n : NaN;
      desenhar();
      if (certo || avisar || !input.value.trim()) {
        erro.textContent = certo || !avisar && campo === 'consumo' ? '' : aviso(n, input.value.trim());
        input.setAttribute('aria-invalid', !!erro.textContent);
      }
      return certo;
    };
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => { if (campo === 'consumo') modelo = null; conferir(false); });
    input.addEventListener('change', () => {
      conferir(!!input.value.trim() || campo === 'tarifa');
      if (v[campo]) input.value = campo === 'tarifa' ? v.tarifa.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : numero(v.consumo, 2);
    });
    input.conferir = conferir;
  }

  /* ---- contadores (− valor +) ---- */
  $$('.contador').forEach(c => {
    const { campo, rotulo } = c.dataset, min = +c.dataset.min, max = +c.dataset.max, id = 'c-' + campo;
    c.innerHTML = `<label for="${id}">${rotulo}</label>
      <div class="contador-linha"><button type="button" aria-label="Diminuir: ${rotulo}">−</button>
      <input id="${id}" type="text" inputmode="numeric" autocomplete="off" maxlength="2">
      <button type="button" aria-label="Aumentar: ${rotulo}">+</button></div>`;
    const input = $('input', c), [menos, mais] = $$('button', c);
    const pintar = () => { input.value = v[campo]; menos.disabled = v[campo] <= min; mais.disabled = v[campo] >= max; };
    const guardar = n => { v[campo] = Math.min(max, Math.max(min, Math.round(n || v[campo]))); desenhar(); };
    menos.addEventListener('click', () => { guardar(v[campo] - 1); pintar(); });
    mais.addEventListener('click', () => { guardar(v[campo] + 1); pintar(); });
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => { const n = ler(input.value); if (n >= min && n <= max) guardar(n); });
    input.addEventListener('change', () => { const n = ler(input.value); guardar(Number.isNaN(n) ? v[campo] : n || min); pintar(); });
    pintar();
  });

  /* ---- cálculo ---- */
  function calcular({ consumo, tarifa, horas, dias }) {
    const kwhHora = consumo / HORAS_INMETRO, hora = kwhHora * tarifa, dia = hora * horas;
    return { kwhHora, hora, dia, mes: dia * dias, kwh: kwhHora * horas * dias };
  }

  /* mês ou hora: por hora, as horas e os dias não entram na conta */
  $$('[name=modo]').forEach(r => {
    const trocar = () => { if (!r.checked) return; v.modo = r.value; $$('.so-mes').forEach(e => { e.hidden = v.modo === 'hora'; }); desenhar(); };
    r.addEventListener('change', trocar);
    trocar(); /* o navegador pode lembrar a escolha ao voltar para a página */
  });

  /* ---- resultado no pop-up ---- */
  const resposta = $('.resposta'), passos = $('.conta-passos');
  function responder() {
    const errado = ['consumo', 'tarifa'].map(c => $('#c-' + c)).filter(i => !i.conferir(true));
    if (errado.length) { errado[0].focus(); return; }
    const r = calcular(v), hora = v.modo === 'hora';
    $('.papel-topo').textContent = hora ? 'Gasto por hora de uso' : 'Gasto estimado por mês';
    $('.papel-modelo').hidden = !modelo;
    $('.papel-modelo').textContent = modelo ? `${modelo.nome}, ${numero(modelo.btus)} BTUs` : '';
    $('.papel-valor').textContent = reais(hora ? r.hora : r.mes);
    $('.papel-mes').innerHTML = hora ? 'a cada hora ligado' : `<span class="junto">usando ${v.horas} ${v.horas > 1 ? 'horas' : 'hora'} por dia,</span> <span class="junto">${v.dias} ${v.dias > 1 ? 'dias' : 'dia'} por mês</span>`;
    $('.papel dl').innerHTML = (hora
      ? [['Consumo por hora', numero(r.kwhHora, 3) + ' kWh'], ['Tarifa de energia', reais(v.tarifa, 4)]]
      : [['Por hora', reais(r.hora)], ['Por dia', reais(r.dia)], ['Energia no mês', numero(r.kwh, 1) + ' kWh']]
    ).map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join('');
    resposta.showModal();
    resposta.scrollTop = 0;
  }

  /* ---- explicação, com os números da pessoa ou com um exemplo ---- */
  function explicar() {
    const proprio = calcular(v).mes > 0, d = proprio ? v : { consumo: 520, tarifa: 1, horas: 8, dias: 30 }, r = calcular(d);
    $('.explica-sub').textContent = proprio ? 'Esta é a conta com os dados que você preencheu:' : `Veja um exemplo com um aparelho de ${d.consumo} kWh por ano:`;
    $('.conta-passos ol').innerHTML = [
      ['Consumo em uma hora', 'O consumo anual do Inmetro considera 2.080 horas de uso. Dividindo por 2.080, temos o consumo de uma hora.', `${numero(d.consumo, 2)} ÷ 2.080`, numero(r.kwhHora, 3) + ' kWh'],
      ['Preço de uma hora', 'Multiplicamos pela tarifa de energia.', `${numero(r.kwhHora, 3)} × ${reais(d.tarifa, 4)}`, reais(r.hora, 3)],
      ['Preço de um dia', 'Multiplicamos pelas horas de uso por dia.', `${reais(r.hora, 3)} × ${d.horas} ${d.horas > 1 ? 'horas' : 'hora'}`, reais(r.dia)],
      ['Preço do mês', 'Multiplicamos pelos dias de uso no mês.', `${reais(r.dia)} × ${d.dias} ${d.dias > 1 ? 'dias' : 'dia'}`, reais(r.mes)],
    ].slice(0, v.modo === 'hora' ? 2 : 4).map(([t, x, conta, res]) => `<li><div><h3>${t}</h3><p>${x}</p></div><p class="passo-conta">${conta} = <b>${res}</b></p></li>`).join('');
    passos.showModal();
    passos.scrollTop = 0;
  }
  $$('.como').forEach(b => b.addEventListener('click', explicar));
  [resposta, passos].forEach(d => {
    $$('.explica-x,.fechar', d).forEach(b => b.addEventListener('click', () => d.close()));
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  });

  /* ---- principais modelos ---- */
  const lista = $('.modelos ul'), potencias = $('.potencias');
  function cartao(m) {
    const li = document.createElement('li');
    li.innerHTML = `<div class="mod-foto"><img alt=""></div><h3></h3><p class="mod-consumo"><b>${numero(m.consumo, 2)}</b> kWh por ano</p><button class="botao" type="button">Calcular gasto</button>`;
    m.nome.split(' ').forEach((p, i) => { const s = document.createElement('span'); s.className = 'junto'; s.textContent = p; $('h3', li).append(i ? ' ' : '', s); });
    $('img', li).src = '../assets/img/ar/' + m.foto;
    $('button', li).setAttribute('aria-describedby', 'm-' + m.id);
    $('h3', li).id = 'm-' + m.id;
    $('button', li).addEventListener('click', () => {
      const c = $('#c-consumo');
      c.value = numero(m.consumo, 2);
      modelo = m;
      responder();
    });
    return li;
  }
  Object.entries(window.MODELOS || {}).forEach(([btus, todos]) => {
    const itens = todos.filter(m => m.consumo).sort((a, b) => a.consumo - b.consumo);
    if (!itens.length) return;
    itens.forEach((m, i) => { m.btus = +btus; m.id = btus + '-' + i; });
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `${numero(+btus)} <small>BTUs</small>`;
    b.setAttribute('aria-pressed', false);
    b.addEventListener('click', () => {
      $$('button', potencias).forEach(x => x.setAttribute('aria-pressed', x === b));
      lista.replaceChildren(...itens.map(cartao));
      lista.hidden = false;
    });
    potencias.append(b);
  });

  $('.consumo').addEventListener('submit', e => { e.preventDefault(); responder(); });
})();
