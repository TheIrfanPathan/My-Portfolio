/* Irfan Pathan — Portfolio interactions
   Everything here is transform/opacity based and rAF-throttled to stay smooth. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  /* ---------- Theme ---------- */
  const themeColors = { dark: '#0d0d0c', light: '#f3efe7' };
  const applyTheme = (t) => {
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
    if (metaTheme) metaTheme.setAttribute('content', themeColors[t]);
  };
  applyTheme(root.dataset.theme || 'dark');

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      if (!document.startViewTransition || reduce) { applyTheme(next); return; }

      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

      root.classList.add('theme-switching');
      const vt = document.startViewTransition(() => applyTheme(next));
      vt.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
          { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
      vt.finished.finally(() => root.classList.remove('theme-switching'));
    });
  });

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.querySelector('[data-menu-btn]');
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
  };
  menuBtn?.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  document.querySelectorAll('[data-mobile-menu] a').forEach((a, i) => {
    a.style.setProperty('--i', i);
    a.addEventListener('click', () => setMenu(false));
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------- Desktop nav: sliding indicator ---------- */
  const nav = document.querySelector('[data-nav]');
  const ind = nav?.querySelector('.nav-indicator');
  if (nav && ind) {
    const current = nav.querySelector('[aria-current="page"]');
    const moveTo = (el, instant) => {
      if (!el) { ind.style.setProperty('--o', 0); return; }
      if (instant) ind.style.transition = 'none';
      ind.style.setProperty('--x', `${el.offsetLeft}px`);
      ind.style.setProperty('--w', `${el.offsetWidth}px`);
      ind.style.setProperty('--o', 1);
      if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
    };
    moveTo(current, true);
    nav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('pointerenter', () => moveTo(a));
      a.addEventListener('focus', () => moveTo(a));
    });
    nav.addEventListener('pointerleave', () => moveTo(current));
    nav.addEventListener('focusout', () => moveTo(current));
    document.fonts?.ready.then(() => moveTo(current, true));
    addEventListener('resize', () => moveTo(current, true), { passive: true });
  }

  /* ---------- Back to top ---------- */
  document.querySelectorAll('[data-to-top]').forEach((b) => b.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- Projects (data from assets/js/projects.js) ---------- */
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const cats = window.PROJECT_CATEGORIES || {};
  const cover = (p) => {
    if (p.cover === 'db') {
      const tables = (p.tables || []).slice(0, 3).map((t, i) => `
        <div class="cv-tbl${i === 2 ? ' wide' : ''}"><h5>${esc(t.name)}</h5>${t.cols.map(([c, k]) => `<p><span>${esc(c)}</span><b>${esc(k)}</b></p>`).join('')}</div>`).join('');
      return `<div class="cover-inner"><div class="cv-db">${tables}</div></div>`;
    }
    if (p.cover === 'web') {
      return `<div class="cover-inner"><div class="cv-browser"><div class="cv-bar"><i></i><i></i><i></i></div>
        <div class="cv-page"><span class="h"></span><span class="h acc"></span><div class="row2"><i></i><i></i><i></i></div></div></div></div>`;
    }
    const lines = [
      ['70%', 'var(--code-k)'], ['45%', 'var(--code-t)', '10%'], ['80%', 'var(--code-s)', '10%'],
      ['55%', 'var(--code-n)', '20%'], ['62%', 'var(--code-s)', '20%'], ['35%', 'var(--code-t)', '10%'], ['20%', 'var(--code-k)'],
    ].map(([w, c, ml]) => `<span style="--w:${w};--c:${c};--ml:${ml || 0}"></span>`).join('');
    return `<div class="cover-inner"><div class="cv-win"><div class="cv-bar"><i></i><i></i><i></i></div><div class="cv-code">${lines}</div></div>
      <span class="cover-float cv-chip"><b></b>${esc(p.chip || 'AL extension')}</span></div>`;
  };
  const projectCard = (p) => `
    <article class="card project-card" data-cat="${esc(p.category)}" data-tilt="3">
      <div class="project-cover" aria-hidden="true">${cover(p)}</div>
      <div class="project-body">
        <div class="project-meta"><span class="cat">${esc(cats[p.category] || p.category)}</span><span>${esc(p.year)}</span></div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary)}</p>
        ${p.highlights?.length ? `<ul class="project-points">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
        <div class="tags">${(p.stack || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        ${p.repo || p.live ? `<div class="project-links">
          ${p.repo ? `<a class="link-arrow" href="${esc(p.repo)}" target="_blank" rel="noopener">Code ${ARROW}</a>` : ''}
          ${p.live ? `<a class="link-arrow" href="${esc(p.live)}"${/^https?:/.test(p.live) ? ' target="_blank" rel="noopener"' : ''}>Live ${ARROW}</a>` : ''}
        </div>` : ''}
      </div>
    </article>`;

  const all = window.PROJECTS || [];
  const soonCard = (span) => `
    <article class="card project-soon" style="--span:${span}">
      <span class="soon-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg></span>
      <span class="eyebrow"><span class="dot"></span>In progress</span>
      <h3>More projects are <em>on the way.</em></h3>
      <p>New Business Central extensions and builds will be added here as they ship.</p>
      <a class="link-arrow" href="https://github.com/TheIrfanPathan" target="_blank" rel="noopener">Follow on GitHub ${ARROW}</a>
    </article>`;
  document.querySelectorAll('[data-projects]').forEach((grid) => {
    const featured = grid.dataset.projects === 'featured';
    const list = featured ? all.filter((p) => p.featured).slice(0, 3) : all;
    const cols = featured ? 3 : 2;
    const left = cols - (list.length % cols);
    // fill the empty space on the last row with a "coming soon" card
    const filler = left && left < cols ? soonCard(left) : (list.length ? '' : soonCard(cols));
    grid.innerHTML = list.map(projectCard).join('') + filler;
  });

  const filterBar = document.querySelector('[data-filters]');
  if (filterBar && new Set(all.map((p) => p.category)).size < 2) filterBar.remove();
  else if (filterBar) {
    const grid = document.querySelector('[data-projects="all"]');
    const counts = all.reduce((m, p) => ((m[p.category] = (m[p.category] || 0) + 1), m), {});
    filterBar.innerHTML = [['all', 'All', all.length], ...Object.keys(counts).map((k) => [k, cats[k] || k, counts[k]])]
      .map(([k, label, n], i) => `<button class="filter" type="button" data-filter="${esc(k)}" aria-pressed="${i === 0}">${esc(label)} <small>${n}</small></button>`).join('');
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      filterBar.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const f = btn.dataset.filter;
      grid.querySelectorAll('.project-card').forEach((card) => {
        const show = f === 'all' || card.dataset.cat === f;
        card.hidden = !show;
        card.classList.remove('pop');
        if (show && !reduce) { void card.offsetWidth; card.classList.add('pop'); }
      });
    });
  }

  /* ---------- Live GitHub repositories ---------- */
  const gh = document.querySelector('[data-github]');
  if (gh) {
    const user = gh.dataset.github;
    const profile = `https://github.com/${encodeURIComponent(user)}`;
    const GH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
    const empty = (title, text) => `
      <div class="card gh-empty">
        <div><h3>${title}</h3><p>${text}</p></div>
        <a class="btn" href="${profile}" target="_blank" rel="noopener">Open GitHub profile ${ARROW}</a>
      </div>`;
    const render = (repos) => {
      const list = repos.filter((r) => !r.fork).slice(0, 6);
      if (!list.length) {
        gh.innerHTML = empty('New repositories are on the way.', 'Public repositories will appear here automatically as soon as they are published.');
        return;
      }
      gh.innerHTML = list.map((r) => `
        <a class="card repo-card" href="${esc(r.html_url)}" target="_blank" rel="noopener">
          <h3>${GH_ICON}${esc(r.name)}</h3>
          <p>${esc(r.description || 'No description yet.')}</p>
          <div class="repo-meta">
            ${r.language ? `<span class="lang">${esc(r.language)}</span>` : ''}
            <span>★ ${Number(r.stargazers_count) || 0}</span>
            <span>Updated ${esc(new Date(r.updated_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }))}</span>
          </div>
        </a>`).join('');
    };
    const key = `gh-repos:${user}`;
    let cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(key)); } catch (e) {}
    if (cached) render(cached);
    else {
      fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=updated`)
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((data) => {
          const slim = data.map(({ name, description, html_url, language, stargazers_count, updated_at, fork }) =>
            ({ name, description, html_url, language, stargazers_count, updated_at, fork }));
          try { sessionStorage.setItem(key, JSON.stringify(slim)); } catch (e) {}
          render(slim);
        })
        .catch(() => { gh.innerHTML = empty('GitHub is taking a break.', 'Repositories could not be loaded right now — view them directly on GitHub.'); });
    }
  }

  /* ---------- Header state on scroll ---------- */
  const header = document.querySelector('.site-header');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header?.classList.toggle('scrolled', scrollY > 12);
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    const step = parseInt(group.dataset.stagger, 10) || 80;
    [...group.children].forEach((el, i) => {
      el.classList.add('reveal');
      el.style.setProperty('--d', `${i * step}ms`);
    });
  });
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Card spotlight (pointer-follow glow) ---------- */
  if (fine) {
    document.querySelectorAll('.card').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      }, { passive: true });
    });
  }

  /* ---------- 3D tilt ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      const max = parseFloat(el.dataset.tilt) || 6;
      let raf = 0, rx = 0, ry = 0;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        ry = px * max * 2;
        rx = -py * max * 2;
        if (!raf) raf = requestAnimationFrame(() => {
          el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
          raf = 0;
        });
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        cancelAnimationFrame(raf); raf = 0;
        el.style.transform = '';
      });
    });
  }

  /* ---------- Hero 3D scene follows pointer (eased, stops when settled) ---------- */
  const scene = document.querySelector('[data-scene]');
  if (scene && fine && !reduce) {
    let cx = 0, cy = 0, tx = 0, ty = 0, running = false, visible = true;
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(scene);
    const loop = () => {
      cx += (tx - cx) * 0.07;
      cy += (ty - cy) * 0.07;
      scene.style.setProperty('--px', cx.toFixed(4));
      scene.style.setProperty('--py', cy.toFixed(4));
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) requestAnimationFrame(loop);
      else running = false;
    };
    addEventListener('pointermove', (e) => {
      if (!visible) return;
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
  }

  /* ---------- 3D footer wordmark: letter split, entrance, pointer tilt ---------- */
  const stage = document.querySelector('[data-wordmark]');
  const word = stage?.querySelector('.footer-word');
  if (stage && word) {
    let i = 0;
    const splitNode = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...child.textContent].forEach((c) => {
            if (c === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span');
            s.className = 'ch';
            s.textContent = c;
            s.style.setProperty('--i', i++);
            frag.appendChild(s);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) splitNode(child);
      });
    };
    if (!reduce) {
      splitNode(word);
      word.classList.add('split');
      if ('IntersectionObserver' in window) {
        const wio = new IntersectionObserver(([en]) => {
          if (en.isIntersecting) { word.classList.add('in'); wio.disconnect(); }
        }, { threshold: 0.25 });
        wio.observe(stage);
      } else word.classList.add('in');
    }

    if (fine && !reduce) {
      let cx = 0, cy = 0, tx = 0, ty = 0, running = false, near = false;
      new IntersectionObserver(([en]) => { near = en.isIntersecting; }).observe(stage);
      const tick = () => {
        cx += (tx - cx) * 0.08;
        cy += (ty - cy) * 0.08;
        stage.style.setProperty('--tx', cx.toFixed(4));
        stage.style.setProperty('--ty', cy.toFixed(4));
        if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) requestAnimationFrame(tick);
        else running = false;
      };
      addEventListener('pointermove', (e) => {
        if (!near) return;
        const r = stage.getBoundingClientRect();
        tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
        ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / innerHeight * 2));
        if (!running) { running = true; requestAnimationFrame(tick); }
      }, { passive: true });
    }
  }

  /* ---------- Copy handle buttons ---------- */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const label = btn.querySelector('span');
      const original = label?.textContent;
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        if (label) label.textContent = 'Copied';
      } catch (e) {
        if (label) label.textContent = btn.dataset.copy;
      }
      setTimeout(() => { if (label) label.textContent = original; }, 1600);
    });
  });

  /* ---------- Year ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
