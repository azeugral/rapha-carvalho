(function () {
  var d = document, WA = '5521985079619';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: cada peça abre em close e afasta até inteira ----------
     Ciclo de 5 s, zoom de 1,3 s. Só transform/opacity. */
  var hero = d.getElementById('inicio');
  var PECAS = [
    { n: 'leao', f: [.42, .3], z: 3.0, alt: 'Leão realista com cruz tatuado no antebraço',
      a: ['Leão realista', 'Com cruz e raios de luz'], b: ['Antebraço', 'Realismo preto e cinza'] },
    { n: 'fenix', f: [.4, .22], z: 3.0, alt: 'Fênix tatuada no antebraço, com flores e penas soltas',
      a: ['Fênix', 'A ave que renasce das cinzas'], b: ['Antebraço', 'Projeto sob medida'] },
    { n: 'kratos', f: [.42, .28], z: 2.8, alt: 'Kratos, de God of War, tatuado no braço',
      a: ['Kratos', 'Superação e resiliência'], b: ['Braço', 'Preto e cinza com vermelho'] },
    { n: 'beijaflor', f: [.42, .62], z: 2.8, alt: 'Peônias e beija-flor tatuados no ombro e pescoço',
      a: ['Peônias e beija-flor', 'Floral autoral'], b: ['Ombro e pescoço', 'Feito sob medida'] },
    { n: 'jorge', f: [.5, .32], z: 2.8, alt: 'São Jorge a cavalo tatuado no antebraço',
      a: ['São Jorge, releitura', 'Coragem, proteção e fé'], b: ['Antebraço', 'Blackwork'] },
    { n: 'polvo', f: [.5, .32], z: 2.8, alt: 'Polvo tatuado no ombro em blackwork',
      a: ['Polvo', 'Inteligência e adaptação'], b: ['Ombro', 'Blackwork'] },
    { n: 'caveira', f: [.48, .3], z: 2.8, alt: 'Caveira com véu e raios tatuada na panturrilha',
      a: ['Caveira', 'Muitas horas de sessão'], b: ['Panturrilha', 'Blackwork'] },
    { n: 'leaobw', f: [.4, .4], z: 2.8, alt: 'Leão em blackwork tatuado no ombro e braço',
      a: ['Leão blackwork', 'O prêmio da rifa'], b: ['Ombro e braço', 'Blackwork'] }
  ];
  var CICLO = 5000, ZOOM = 1300, EASE = 'cubic-bezier(.2,.75,.1,1)';
  var jan = d.getElementById('qJanela'), fA = d.getElementById('fichaA'), fB = d.getElementById('fichaB');
  PECAS.forEach(function (o) { var im = new Image(); im.src = 'img/h/' + o.n + '.webp'; o.im = im; });
  function ficha(el, v) {
    el.classList.add('troca');
    setTimeout(function () { el.querySelector('.f-t').textContent = v[0]; el.querySelector('.f-s').textContent = v[1]; el.classList.remove('troca'); }, 300);
  }
  function abrir(i, primeira) {
    var o = PECAS[i], im = jan.querySelector('img:last-child');
    if (!primeira) {
      im = d.createElement('img'); im.src = o.im.src; im.alt = o.alt; im.width = 1200; im.height = 1500;
      jan.appendChild(im);
      var velhas = [].slice.call(jan.querySelectorAll('img')).slice(0, -1);
      setTimeout(function () { velhas.forEach(function (v) { v.remove(); }); }, 450);
      ficha(fA, o.a); ficha(fB, o.b);
    }
    im.style.transformOrigin = (o.f[0] * 100) + '% ' + (o.f[1] * 100) + '%';
    im.animate([{ transform: 'scale(' + o.z + ')', opacity: 0 }, { opacity: 1, offset: .16 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: ZOOM, easing: EASE, fill: 'both' });
    im.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }], { duration: CICLO - ZOOM, delay: ZOOM, easing: 'linear', fill: 'forwards' });
  }
  if (!reduz) {
    var atual = 0, vis = true;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(jan);
    abrir(0, true);
    setInterval(function () { if (!vis || d.hidden) return; atual = (atual + 1) % PECAS.length; abrir(atual); }, CICLO);
  }
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; topo.classList.toggle('aberto', a); burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar (atraso pela distância do centro) ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- formulário (referências usadas abaixo) ---------- */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  function irAoForm(estilo, texto) {
    ideia.value = texto;
    var r = form.querySelector('input[name=estilo][value="' + estilo + '"]'); if (r) r.checked = true;
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  }

  /* ---------- disponíveis ---------- */
  var FLASH = [
    { n: 'copo', t: 'Copo-de-leite', p: 'R$ 600', l: 'Costas, bíceps ou lateral da coxa' },
    { n: 'polvo', t: 'Polvo com caveira', p: 'R$ 600', l: 'Panturrilha ou braço' },
    { n: 'navio', t: 'Navio', p: 'R$ 500', l: 'Local a combinar' },
    { n: 'broto', t: 'Broto de rosa-do-deserto', p: 'R$ 400', l: 'Braço, costas ou lateral da perna' },
    { n: 'orbita', t: 'Órbita', p: 'R$ 400', l: 'Local a combinar' },
    { n: 'rosa', t: 'Rosa, releitura', p: 'R$ 350 a R$ 450', l: 'Preto e branco ou colorida' },
    { n: 'pocoes', t: 'Poções', p: 'R$ 300', l: 'Par de frascos' },
    { n: 'borboleta', t: 'Borboletas de A Noiva Cadáver', p: 'R$ 300', l: 'Par de borboletas' }
  ];
  var fl = d.getElementById('flashes');
  FLASH.forEach(function (o) {
    var a = d.createElement('article'); a.className = 'fl rev';
    a.innerHTML = '<figure class="fl-foto"><img src="img/flash/' + o.n + '.webp" alt="Desenho autoral disponível: ' + o.t + '" width="900" height="1125"></figure>' +
      '<h3>' + o.t + '</h3><p class="fl-preco">' + o.p + '</p><p class="fl-local">' + o.l + '</p>' +
      '<button class="bt bt-linha" type="button">Quero este</button>';
    a.querySelector('button').addEventListener('click', function () {
      irAoForm('Projeto disponível', 'Quero o projeto disponível "' + o.t + '" (' + o.p + '). ');
    });
    fl.appendChild(a);
  });

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Rapha Carvalho" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  d.querySelectorAll('.filtros button').forEach(function (b) {
    b.addEventListener('click', function () {
      d.querySelectorAll('.filtros button').forEach(function (x) { x.classList.toggle('on', x === b); });
      filtro = b.dataset.f; limite = passoN; aplicar();
    });
  });
  aplicar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Rapha Carvalho'; lbCap.textContent = p.t; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var MAPA = { flor: 'Floral', bw: 'Blackwork', fine: 'Fineline', hom: 'Homenagem', real: 'Realismo' };
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    fechar();
    irAoForm(MAPA[p.f], 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. ');
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Rapha! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
