/* =========================================================
   Camada de enfeite. Se este arquivo não carregar,
   a página continua 100% funcional.
   ========================================================= */
(() => {
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Revelar seções ao rolar */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.remove('is-pending');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.05 });
    // Só esconde o que está abaixo da tela neste momento
    reveals.forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('is-pending');
        io.observe(el);
      }
    });
    // Segurança: imprimir ou salvar em PDF mostra tudo
    addEventListener('beforeprint', () => reveals.forEach((el) => el.classList.remove('is-pending')));
  }

  /* 2. Destacar item do menu da seção visível */
  // O filtro de length > 1 evita que um href="#" chegue ao querySelector:
  // '#' sozinho lanca SyntaxError e, como tudo roda num IIFE unico, derrubaria
  // a barra de progresso, o botao de tema e o copiar e-mail junto.
  const links = [...document.querySelectorAll('.nav a[href^="#"]')]
    .filter((a) => a.getAttribute('href').length > 1);
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => {
          const on = a.getAttribute('href') === '#' + e.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* 3. Barra de progresso de leitura */
  const bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);
  let ticking = false;
  const updateBar = () => {
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    ticking = false;
  };
  addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(updateBar); ticking = true; }
  }, { passive: true });
  updateBar();

  /* 4. Botão de tema claro/escuro (sem JS, segue o sistema) */
  const sun = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const moon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>';
  // O restore do localStorage foi para o script inline do <head>, para o tema
  // ja estar aplicado na primeira pintura. Aqui so montamos o botao.
  const sysDark = matchMedia('(prefers-color-scheme: dark)');

  const isDark = () => (root.dataset.theme || (sysDark.matches ? 'dark' : 'light')) === 'dark';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'theme-toggle';
  const paint = () => {
    btn.innerHTML = isDark() ? sun : moon;
    btn.setAttribute('aria-label', isDark() ? 'Ativar tema claro' : 'Ativar tema escuro');
  };
  btn.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (_) {}
    paint();
  });
  paint();
  // Sem isso, trocar o tema do sistema com a pagina aberta mudava as cores
  // mas deixava o icone e o aria-label invertidos.
  sysDark.addEventListener('change', paint);
  document.body.append(btn);

  /* 5. Copiar e-mail com um clique (o mailto continua de reserva) */
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  let timer;
  document.querySelectorAll('[data-copy]').forEach((el) => {
    el.addEventListener('click', async (ev) => {
      if (!navigator.clipboard) return; // deixa o mailto agir
      ev.preventDefault();
      try {
        await navigator.clipboard.writeText(el.dataset.copy);
        toast.textContent = 'E-mail copiado!';
      } catch (_) {
        location.href = el.href;
        return;
      }
      toast.classList.add('is-on');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('is-on'), 1800);
    });
  });

  /* 6. Ao imprimir / salvar em PDF, abre todas as experiências */
  addEventListener('beforeprint', () => {
    document.querySelectorAll('.job:not([open])').forEach((d) => {
      d.open = true;
      d.dataset.wasClosed = '1';
    });
  });
  addEventListener('afterprint', () => {
    document.querySelectorAll('.job[data-was-closed]').forEach((d) => {
      d.open = false;
      delete d.dataset.wasClosed;
    });
  });
})();
