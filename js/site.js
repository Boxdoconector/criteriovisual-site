// Critério Visual · site

// Número do WhatsApp: só dígitos, com DDI e DDD. Ex.: '5548999999999'.
// Enquanto estiver vazio, os botões mostram o aviso de "em breve".
const WHATSAPP = '5548935011700';

const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- aviso ----------
let avisoT;
function aviso(txt) {
  let el = $('.aviso');
  if (!el) { el = document.createElement('div'); el.className = 'aviso'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = txt;
  requestAnimationFrame(() => el.classList.add('ver'));
  clearTimeout(avisoT);
  avisoT = setTimeout(() => el.classList.remove('ver'), 3200);
}

// ---------- WhatsApp ----------
const linkWA = msg => 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
if (WHATSAPP) $$('[data-wa]').forEach(a => { a.href = linkWA(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-wa]');
  if (!a) return;
  if (!WHATSAPP) { e.preventDefault(); aviso('O WhatsApp da Critério Visual entra no ar em breve.'); return; }
  a.href = linkWA(a.dataset.wa);
});

// ---------- aberto direto do arquivo (sem servidor): "sites/" vira "sites/index.html" ----------
if (location.protocol === 'file:') $$('a[href]').forEach(a => {
  const [cam, ancora] = a.getAttribute('href').split('#');
  if (!cam || /^[a-z]+:/i.test(cam) || !cam.endsWith('/')) return;
  a.setAttribute('href', (cam || './') + 'index.html' + (ancora !== undefined ? '#' + ancora : ''));
});

// ---------- topo ----------
const topo = $('.topo');
const aoRolar = () => topo.classList.toggle('solido', scrollY > 30);
addEventListener('scroll', aoRolar, { passive: true });
aoRolar();
const abrir = $('.abrir');
if (abrir) abrir.addEventListener('click', () => {
  const aberto = $('.menu').classList.toggle('aberto');
  abrir.setAttribute('aria-expanded', aberto);
  document.body.style.overflow = aberto ? 'hidden' : '';
});

// ---------- hero: a mira percorre a grade e trava no quadrado mais próximo ----------
const hero = $('[data-grade]');
if (hero) {
  const grade = $('.grade', hero), mira = $('.mira', hero), coord = $('[data-coord]');
  const CEL = 56, PASSO = 68;
  let cols, rows, ox, oy, atual = [-1, -1], manual = false, auto;
  const pos = (c, r) => [ox + c * PASSO + CEL / 2, oy + r * PASSO + CEL / 2];

  function montar() {
    const w = hero.clientWidth, h = hero.clientHeight;
    cols = Math.ceil(w / PASSO) + 1; rows = Math.ceil(h / PASSO) + 1;
    ox = Math.round((w - (cols * PASSO - (PASSO - CEL))) / 2); oy = Math.round((h - (rows * PASSO - (PASSO - CEL))) / 2);
    const f = document.createDocumentFragment();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = document.createElement('i');
      i.style.left = (ox + c * PASSO) + 'px'; i.style.top = (oy + r * PASSO) + 'px';
      f.appendChild(i);
    }
    grade.replaceChildren(f);
  }
  function ir(c, r) {
    c = Math.max(0, Math.min(cols - 1, c)); r = Math.max(0, Math.min(rows - 1, r));
    if (c === atual[0] && r === atual[1]) return;
    atual = [c, r];
    const [x, y] = pos(c, r);
    mira.style.setProperty('--x', x + 'px'); mira.style.setProperty('--y', y + 'px');
    if (coord) coord.textContent = `col ${String(c + 1).padStart(2, '0')} · lin ${String(r + 1).padStart(2, '0')}`;
  }
  // quadrado inicial: à direita, fora do texto
  const inicio = () => ir(Math.floor(cols * (innerWidth < 700 ? 0.7 : 0.74)), Math.floor(rows * (innerWidth < 700 ? 0.78 : 0.42)));
  function sortear() {
    if (manual) return;
    // sorteia fora da área do texto: metade direita no computador, faixa de baixo no celular
    const celular = innerWidth < 700;
    const c0 = Math.floor(cols * (celular ? 0.1 : 0.68)), c1 = cols - 2;
    const r0 = Math.floor(rows * (celular ? 0.8 : 0.15)), r1 = Math.floor(rows * (celular ? 0.9 : 0.7));
    ir(c0 + Math.floor(Math.random() * (c1 - c0 + 1)), r0 + Math.floor(Math.random() * (r1 - r0 + 1)));
  }
  montar(); inicio();
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    manual = true;
    const b = hero.getBoundingClientRect();
    ir(Math.round((e.clientX - b.left - ox - CEL / 2) / PASSO), Math.round((e.clientY - b.top - oy - CEL / 2) / PASSO));
  });
  hero.addEventListener('pointerleave', () => { manual = false; });
  if (!reduz) auto = setInterval(sortear, 2600);
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const a = atual; atual = [-1, -1]; montar(); ir(a[0], a[1]); }, 150); });
}

// ---------- painel 4x4: a mira trava um quadrado por serviço ----------
const PASSO_P = 103, CEL_P = 84;
function painel(el) {
  const g = $('.painel-g', el) || el;
  const alvos = (g.dataset.alvos || '2,1').split(' ').map(s => s.split(',').map(Number));
  const rotulos = (g.dataset.rotulos || '').split(' ');
  const cel = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const i = document.createElement('i');
    i.style.left = c * PASSO_P + 'px'; i.style.top = r * PASSO_P + 'px';
    const k = alvos.findIndex(([ac, ar]) => ac === c && ar === r);
    if (k >= 0 && rotulos[k]) i.textContent = rotulos[k];
    g.appendChild(i); cel.push(i);
  }
  const m = document.createElement('div');
  m.className = 'm'; m.innerHTML = '<span class="h"></span><span class="v"></span><span class="c"></span>';
  g.appendChild(m);
  return k => {
    const [c, r] = alvos[k];
    m.style.setProperty('--x', (c * PASSO_P + CEL_P / 2) + 'px'); m.style.setProperty('--y', (r * PASSO_P + CEL_P / 2) + 'px');
    cel.forEach((i, j) => i.classList.toggle('on', j === r * 4 + c));
  };
}
$$('[data-painel]').forEach(el => {
  const travar = painel(el);
  travar(0);
  const blocos = el.dataset.painel ? $$(el.dataset.painel) : [];
  const nome = $('[data-painel-nome]');
  if (!blocos.length) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const k = blocos.indexOf(e.target);
    travar(k);
    if (nome) nome.textContent = e.target.dataset.nome;
  }), { rootMargin: '-45% 0px -45% 0px' });
  blocos.forEach(b => io.observe(b));
});

// ---------- diagnóstico ----------
const diag = $('[data-diag]');
if (diag) {
  const perguntas = $$('.pergunta', diag), passos = $$('.passos i', diag), res = $('.resultado', diag);
  const temas = ['Aparece no Google', 'Instagram claro', 'Já anuncia'];
  let resp = [];
  const mostrar = k => {
    perguntas.forEach((p, j) => { p.hidden = j !== k; });
    passos.forEach((p, j) => { p.classList.toggle('on', j < k); p.classList.toggle('atual', j === k); });
  };
  function fim() {
    perguntas.forEach(p => { p.hidden = true; });
    passos.forEach(p => { p.classList.add('on'); p.classList.remove('atual'); });
    const recs = [];
    if (resp[0] !== 'Sim') recs.push(['Sites e SEO', 'sites/', 'Ser encontrado por quem já pesquisa o que você vende.']);
    if (resp[1] !== 'Sim') recs.push(['Diagnóstico de Instagram', 'instagram/', 'Ajustar o que o perfil comunica antes de publicar mais.']);
    else recs.push(['Conteúdo', 'conteudo/', 'Com o perfil claro, constância e qualidade no que você publica.']);
    if (resp[2] === 'Sim') recs.push(['Anúncios', 'anuncios/', 'Revisar a configuração pra saber o que o investimento está trazendo.']);
    else recs.push(['Anúncios', 'anuncios/', 'Com a base pronta, campanhas configuradas levam mais gente até ela.']);
    const base = diag.dataset.base || '';
    $('.recs', diag).innerHTML = recs.map(([n, u, t]) =>
      `<li><i class="q"></i><div><b>${n}</b><span>${t}</span></div><a class="link" href="${base}${u}">Ver</a></li>`).join('');
    const msg = 'Olá! Fiz o diagnóstico no site da Critério Visual.\n' +
      temas.map((t, j) => `${t}: ${resp[j]}`).join('\n') +
      '\nQuero conversar sobre: ' + recs.map(r => r[0]).join(', ') + '.';
    $('[data-wa-diag]', diag).dataset.wa = msg;
    res.hidden = false;
  }
  diag.addEventListener('click', e => {
    const b = e.target.closest('.ops button');
    if (b) { resp.push(b.dataset.v); resp.length < perguntas.length ? mostrar(resp.length) : fim(); return; }
    if (e.target.closest('.refazer')) { resp = []; res.hidden = true; mostrar(0); }
  });
  mostrar(0);
}

// ---------- entrada suave ----------
if (!reduz && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rev').forEach(el => io.observe(el));
} else $$('.rev').forEach(el => el.classList.add('vis'));
