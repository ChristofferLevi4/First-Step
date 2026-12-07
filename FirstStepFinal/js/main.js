/* FIRST STEP | Todo o JavaScript do site em um único arquivo.
   Índice: 1 Utilitários | 2 Navegação | 3 Abas e filtros | 4 Formulário | 5 Animações GSAP | 6 Inicialização */
(() => {
  'use strict';

  /* ---------------------------------------------------------------------
     1. Utilitários
     --------------------------------------------------------------------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => matchMedia('(max-width: 720px)').matches;

  /* ---------------------------------------------------------------------
     2. Navegação: header, menu mobile, rolagem suave e seção ativa
     --------------------------------------------------------------------- */
  const navigation = (() => {

    const header = () => {
      const el = $('#header');
      const update = () => el.classList.toggle('is-solid', scrollY > 24);
      addEventListener('scroll', update, { passive: true });
      update();
    };

    const mobileMenu = () => {
      const btn = $('.burger'), menu = $('#menu'), label = $('.sr', btn);
      const set = open => {
        btn.setAttribute('aria-expanded', open);
        label.textContent = open ? 'Fechar menu' : 'Abrir menu';
        btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
        if (!window.gsap || reduce() || !mobile()) return menu.classList.toggle('is-open', open);
        if (open) {
          menu.classList.add('is-open');
          gsap.fromTo(menu, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .35, ease: 'power2.out', clearProps: 'transform' });
          gsap.from('#menu a', { x: -20, opacity: 0, stagger: .06, duration: .4, delay: .08, clearProps: 'all' });
        } else {
          gsap.to(menu, { y: -16, opacity: 0, duration: .25, onComplete: () => { menu.classList.remove('is-open'); gsap.set(menu, { clearProps: 'all' }); } });
        }
      };
      const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
      btn.addEventListener('click', () => set(!isOpen()));
      menu.addEventListener('click', e => e.target.closest('a') && isOpen() && set(false));
      matchMedia('(max-width: 720px)').addEventListener('change', e => { if (!e.matches && isOpen()) { menu.classList.remove('is-open'); btn.setAttribute('aria-expanded', false); label.textContent = 'Abrir menu'; btn.setAttribute('aria-label', 'Abrir menu'); window.gsap && gsap.set(menu, { clearProps: 'all' }); } });
      addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); } });
    };

    // Rolagem suave (ScrollToPlugin) descontando o header fixo
    const smoothScroll = () => {
      document.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#"]');
        const id = a && a.getAttribute('href');
        const target = id && id.length > 1 && $(id);
        if (!target) return;
        e.preventDefault();
        const offset = $('#header').offsetHeight;
        if (window.gsap && gsap.plugins.scrollTo && !reduce()) gsap.to(window, { duration: 1, scrollTo: { y: target, offsetY: offset }, ease: 'power3.inOut' });
        else target.scrollIntoView({ behavior: 'auto' });
        history.replaceState(null, '', id);
        target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true });
      });
    };

    const activeLink = () => {
      const links = $$('#menu a[href^="#"]:not(.btn)');
      const map = new Map(links.map(l => [l.getAttribute('href').slice(1), l]));
      const io = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        links.forEach(l => { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
        const l = map.get(target.id);
        if (l) { l.classList.add('is-active'); l.setAttribute('aria-current', 'true'); }
      }), { rootMargin: '-45% 0px -50% 0px' });
      map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
    };

    const init = () => { header(); mobileMenu(); smoothScroll(); activeLink(); };
    return { init };
  })();

  /* ---------------------------------------------------------------------
     3. Abas de preparação e filtro de cursos
     --------------------------------------------------------------------- */
  const content = (() => {
    const fade = els => { if (window.gsap && !reduce() && els.length) gsap.fromTo(els, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .05, ease: 'power2.out', clearProps: 'transform,opacity' }); };

    // Abas acessíveis (setas, Home e End)
    const tabs = () => {
      const list = $('.tabs'); if (!list) return;
      const btns = $$('[role=tab]', list);
      const open = (btn, focus) => {
        btns.forEach(b => { const on = b === btn; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on; });
        fade($$('#' + btn.getAttribute('aria-controls') + ' > *'));
        if (focus) btn.focus();
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      };
      list.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) open(b); });
      list.addEventListener('keydown', e => {
        const i = btns.indexOf(document.activeElement); if (i < 0) return;
        const next = { ArrowRight: (i + 1) % btns.length, ArrowLeft: (i - 1 + btns.length) % btns.length, Home: 0, End: btns.length - 1 }[e.key];
        if (next !== undefined) { e.preventDefault(); open(btns[next], true); }
      });
      // Links externos à seção que abrem uma aba específica
      document.addEventListener('click', e => {
        const a = e.target.closest('a[data-tab]'); if (!a) return;
        const b = $(`#t-${a.dataset.tab}`); b && open(b);
      });
    };

    // Filtro de cursos por categoria
    const filters = () => {
      const bar = $('.filters'); if (!bar) return;
      const cards = $$('.course'), out = $('#count');
      bar.addEventListener('click', e => {
        const chip = e.target.closest('.chip'); if (!chip) return;
        $$('.chip', bar).forEach(c => c.setAttribute('aria-pressed', c === chip));
        const f = chip.dataset.f;
        const shown = cards.filter(c => { const ok = f === 'all' || c.dataset.cat.split(' ').includes(f); c.hidden = !ok; return ok; });
        out.textContent = `${shown.length} ${shown.length === 1 ? 'curso encontrado' : 'cursos encontrados'}`;
        fade(shown);
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      });
    };

    const init = () => { tabs(); filters(); };
    return { init };
  })();

  /* ---------------------------------------------------------------------
     4. Formulário (demonstração, sem envio)
     --------------------------------------------------------------------- */
  const form = (() => {
    const rules = {
      nome: v => v.trim().length >= 2 || 'Informe seu nome com pelo menos 2 letras.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Informe um e-mail válido, como nome@email.com.',
      idade: v => !!v || 'Selecione sua faixa etária.',
      interesse: v => !!v || 'Selecione seu principal interesse.'
    };

    const check = field => {
      const res = rules[field.name](field.value);
      field.setAttribute('aria-invalid', res !== true);
      document.getElementById(`e-${field.name}`).textContent = res === true ? '' : res;
      return res === true;
    };

    const init = () => {
      const el = document.getElementById('form'), ok = document.getElementById('ok');
      if (!el) return;
      el.addEventListener('focusout', e => { if (e.target.name in rules && e.target.hasAttribute('aria-invalid')) check(e.target); });
      el.addEventListener('submit', e => {
        e.preventDefault();
        const fields = [...el.elements].filter(f => f.name in rules);
        const bad = fields[fields.map(check).indexOf(false)];
        if (bad) { ok.textContent = ''; bad.focus(); return; }
        const { nome } = Object.fromEntries(new FormData(el));
        ok.textContent = `Tudo certo, ${nome.trim().split(' ')[0]}! Esta é uma demonstração: nenhum dado foi enviado.`;
        el.reset();
        fields.forEach(f => f.removeAttribute('aria-invalid'));
        if (window.gsap) gsap.fromTo(ok, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .5 });
      });
    };
    return { init };
  })();

  /* ---------------------------------------------------------------------
     5. Animações GSAP
     --------------------------------------------------------------------- */
  const animations = (() => {
    const once = (trigger, start = 'top 85%') => ({ trigger, start, once: true });

    // Divide em palavras e preserva o texto original para leitores de tela
    const splitWords = el => {
      const text = el.dataset.text || (el.dataset.text = el.textContent.trim());
      el.setAttribute('aria-label', text);
      el.innerHTML = text.split(/\s+/).map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
      return $$('.w > span', el);
    };

    // Entrada do hero + movimentos contínuos (pausados fora da tela)
    const hero = () => {
      const loops = gsap.timeline({ paused: true });
      loops.to('.float', { y: i => (i % 2 ? 10 : -10), duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: .5 }, 0);
      gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => loops.play() })
        .from('.header', { y: -24, opacity: 0, duration: .6 })
        .from('.hero .eyebrow', { y: 16, opacity: 0, duration: .5 }, '<.1')
        .from('.hero h1', { y: 40, opacity: 0, duration: .9 }, '<.1')
        .from('.hero .lead, .hero .actions, .hero .small', { y: 20, opacity: 0, stagger: .1, duration: .6 }, '<.35')
        .from('.step', { y: 90, opacity: 0, stagger: .1, duration: .9, ease: 'back.out(1.1)' }, 'h1+=.1')
        .from('.float', { scale: .85, opacity: 0, stagger: .12, duration: .6 }, '-=.4');
      ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: s => (s.isActive ? loops.play() : loops.pause()) });
      // Parallax por rolagem em três profundidades
      [['.stairs', -8], ['.f1', -25], ['.f3', -40]].forEach(([t, y]) =>
        gsap.to(t, { yPercent: y, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .5 } }));
    };

    const reveals = desktop => {
      $$('.split').forEach(h => gsap.from(splitWords(h), { yPercent: 110, duration: .8, stagger: .05, ease: 'power3.out', scrollTrigger: once(h) }));
      ['.grid3', '.bento', '.grid2', '.courses', '.platforms'].forEach(sel => $$(sel).forEach(g =>
        gsap.from(g.children, { y: 40, opacity: 0, duration: .7, stagger: .1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: once(g, 'top 82%') })));
      gsap.fromTo('.line__fill', desktop ? { scaleX: 0 } : { scaleY: 0 }, { scaleX: 1, scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 70%', end: 'bottom 60%', scrub: .5 } });
      gsap.from('.st', { y: 32, opacity: 0, stagger: .2, duration: .7, scrollTrigger: once('.steps', 'top 78%') });
      gsap.from('.final__in > *', { y: 32, opacity: 0, stagger: .12, duration: .7, scrollTrigger: once('.final', 'top 72%') });
    };

    // Interações de mouse (somente desktop com hover); retorna a função de limpeza
    const pointer = () => {
      const depth = [['.glow--a', 24], ['.glow--b', -18], ['.stairs', -10]].map(([t, d]) => ({ set: gsap.quickTo(t, 'x', { duration: .9 }), d }));
      const move = e => depth.forEach(({ set, d }) => set((e.clientX / innerWidth - .5) * d));
      addEventListener('pointermove', move, { passive: true });
      const tilts = $$('.tilt').map(c => {
        const rx = gsap.quickTo(c, 'rotationX', { duration: .4 }), ry = gsap.quickTo(c, 'rotationY', { duration: .4 });
        gsap.set(c, { transformPerspective: 900 });
        const over = e => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 5); rx(-((e.clientY - r.top) / r.height - .5) * 5); };
        const leave = () => { rx(0); ry(0); };
        c.addEventListener('pointermove', over); c.addEventListener('pointerleave', leave);
        return () => { c.removeEventListener('pointermove', over); c.removeEventListener('pointerleave', leave); };
      });
      return () => { removeEventListener('pointermove', move); tilts.forEach(fn => fn()); };
    };

    const init = () => {
      if (!window.gsap || !window.ScrollTrigger) return;
      gsap.registerPlugin(ScrollTrigger);
      if (window.ScrollToPlugin) gsap.registerPlugin(ScrollToPlugin);
      gsap.matchMedia().add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 721px)', hover: '(hover: hover)' }, ctx => {
        const { motion, desktop, hover } = ctx.conditions;
        if (!motion) return;
        hero(); reveals(desktop);
        if (desktop && hover) return pointer();
      });
      addEventListener('load', () => ScrollTrigger.refresh());
    };
    return { init };
  })();

  /* ---------------------------------------------------------------------
     6. Inicialização
     --------------------------------------------------------------------- */
  const run = fn => { try { fn(); } catch (err) { console.error('[FIRST STEP]', err); } };
  document.addEventListener('DOMContentLoaded', () => {
    run(navigation.init);
    run(content.init);
    run(form.init);
    run(animations.init);
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.card'); if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
    const y = document.getElementById('ano'); if (y) y.textContent = new Date().getFullYear();
  });
})();
