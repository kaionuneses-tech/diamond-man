// Menu mobile
const toggle = document.querySelector('.nav-toggle');
toggle?.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', open);
  document.body.classList.toggle('nav-open', open);
});
const fechar = () => { toggle?.setAttribute('aria-expanded', 'false'); document.body.classList.remove('nav-open'); };
document.querySelectorAll('.site-nav a').forEach(a => a.addEventListener('click', fechar));
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { fechar(); toggle.focus(); } });

// Formulário: em vez de e-mail, abre o WhatsApp com a mensagem pronta
document.querySelectorAll('form[data-wa]').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(form);
  const msg = d.get('mensagem').trim();
  const text = `Olá! Meu nome é ${d.get('nome').trim()}.\nTenho interesse em: ${d.get('servico')}.` + (msg ? `\n\n${msg}` : '');
  window.open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}));

// Mapa: o iframe do Google só entra quando a pessoa pede (antes disso, nenhum cookie de terceiros)
document.querySelectorAll('.mapa').forEach(m => m.querySelector('button').addEventListener('click', () => {
  const f = Object.assign(document.createElement('iframe'),
    { src: m.dataset.src, title: 'Mapa: Rua Porto Alegre, 317, Vila Velha/ES', referrerPolicy: 'no-referrer-when-downgrade' });
  m.replaceWith(f); f.focus(); // quem usa teclado continua no mesmo lugar
}));

// ---------- Efeitos divertidos (desligados para quem pede menos movimento) ----------
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(pointer: fine)').matches;

if (!semMovimento) {
  // Canvas de brilhos por cima da página, sem bloquear cliques
  const cv = Object.assign(document.createElement('canvas'), { className: 'brilhos' });
  cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  const ctx = cv.getContext('2d');
  const cores = ['#F7DC8A', '#E2B33C', '#FFFFFF', '#4AB3E8'];
  let ps = [], rodando = false;
  const ajustar = () => {
    const dpr = devicePixelRatio || 1;
    cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; // tamanho real na tela, sem a barra de rolagem
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  ajustar(); addEventListener('resize', ajustar);

  const animar = () => { if (!rodando) { rodando = true; requestAnimationFrame(passo); } };
  const soltar = (x, y, n, forca = 1) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = (Math.random() * 2 + .5) * forca;
      ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - forca * .6, g: .05, vida: 1,
        s: Math.random() * 3 + 2, c: cores[Math.random() * 4 | 0], r: Math.random() * 3 });
    }
    if (ps.length > 500) ps.splice(0, ps.length - 500); // teto para não pesar
    animar();
  };
  const chuvaDeOuro = () => {
    for (let i = 0; i < 160; i++) ps.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * 300,
      vx: Math.random() - .5, vy: 2 + Math.random() * 3, g: .12, vida: 1.8,
      s: Math.random() * 4 + 3, c: cores[Math.random() * 2 | 0], r: Math.random() * 3 });
    animar();
  };
  function estrela(p) { // estrela de 4 pontas, como um brilho de diamante
    const s = p.s * 2;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
    ctx.globalAlpha = Math.min(1, p.vida); ctx.fillStyle = p.c;
    ctx.beginPath(); ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s);
    ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s);
    ctx.fill(); ctx.restore();
  }
  function passo() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ps = ps.filter(p => (p.vida -= .018) > 0);
    for (const p of ps) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.r += .05; estrela(p); }
    if (ps.length) requestAnimationFrame(passo); else rodando = false;
  }

  // Diamante do topo: gira e explode em brilhos no clique; a cada 5 cliques, chuva de ouro
  const dia = document.querySelector('.hero-diamante');
  let cliques = 0;
  dia?.addEventListener('click', e => {
    dia.classList.remove('girando'); void dia.offsetWidth; dia.classList.add('girando');
    soltar(e.clientX, e.clientY, 40, 3);
    if (++cliques % 5 === 0) chuvaDeOuro();
  });
  document.querySelectorAll('.btn--primary').forEach(b =>
    b.addEventListener('click', e => soltar(e.clientX, e.clientY, 18, 2)));

  if (mouse) {
    // Rastro de brilhos atrás do cursor, só sobre as áreas escuras
    let ultimo = 0;
    addEventListener('pointermove', e => {
      if (!e.target.closest?.('.hero, .section--escura, .site-header, .site-footer')) return;
      const agora = performance.now();
      if (agora - ultimo > 35) { ultimo = agora; soltar(e.clientX, e.clientY, 1, .5); }
    }, { passive: true });

    // Holofote e inclinação 3D do diamante no topo
    const hero = document.querySelector('.hero');
    hero?.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      hero.style.setProperty('--mx', px * 100 + '%'); hero.style.setProperty('--my', py * 100 + '%');
      dia?.style.setProperty('--ry', (px - .5) * 40 + 'deg'); dia?.style.setProperty('--rx', (.5 - py) * 24 + 'deg');
    });
    hero?.addEventListener('pointerleave', () => { dia?.style.setProperty('--rx', '0deg'); dia?.style.setProperty('--ry', '0deg'); });
    if (dia && !dia.closest('.hero--pagina')) {
      const dica = Object.assign(document.createElement('p'), { className: 'dica', textContent: 'Clique no diamante' });
      dia.after(dica);
    }

    // Reflexo dourado que segue o mouse; painéis também se inclinam
    document.querySelectorAll('.servico, .painel, .diferencial').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px');
        if (el.classList.contains('painel')) {
          el.style.setProperty('--ry', (x / r.width - .5) * 8 + 'deg');
          el.style.setProperty('--rx', (.5 - y / r.height) * 8 + 'deg');
        }
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });

    // Botões dourados e WhatsApp "magnéticos": puxam levemente para o cursor
    document.querySelectorAll('.btn--primary, .wa-float').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }
}

// Abra o site com ?revisao para destacar o conteúdo provisório
if (new URLSearchParams(location.search).has('revisao')) document.documentElement.classList.add('revisao');
