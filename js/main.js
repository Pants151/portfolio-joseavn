(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------------------
  // 0. Theme toggle (Dark default / Light option)
  // ---------------------------------------------------------------------------
  const rootEl = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    rootEl.setAttribute('data-theme', theme);
    if (themeIcon) {
      themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
      );
    }
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0b101b' : '#f1f5f9');
    }
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem('portfolio-theme');
    } catch {
      return null;
    }
  })();

  applyTheme(savedTheme === 'light' ? 'light' : 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = rootEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem('portfolio-theme', next);
      } catch {
        // Ignore storage errors in private browsing modes
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 1. Scroll progress bar, sticky header & timeline vertical fill
  // ---------------------------------------------------------------------------
  const header = document.getElementById('site-header');
  const progressBar = document.querySelector('.scroll-progress');
  const timeline = document.getElementById('experience-timeline');
  const timelineFill = document.getElementById('timeline-fill');
  const revealElements = Array.from(document.querySelectorAll('.reveal'));

  function revealVisibleOrPassed() {
    const threshold = window.innerHeight * 0.96;
    for (const el of revealElements) {
      if (el.classList.contains('is-visible')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= threshold) {
        el.classList.add('is-visible');
      }
    }
  }

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (progressBar) {
      progressBar.style.width = `${pct}%`;
    }

    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 16);
    }

    if (timeline && timelineFill) {
      const rect = timeline.getBoundingClientRect();
      const triggerPoint = window.innerHeight * 0.65;
      const elapsed = triggerPoint - rect.top;
      const ratio = rect.height > 0 ? Math.min(1, Math.max(0, elapsed / rect.height)) : 0;
      timelineFill.style.height = `${ratio * 100}%`;
    }

    revealVisibleOrPassed();
  }

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateScrollUI();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  // ---------------------------------------------------------------------------
  // 2. Scroll-reveal observer + language proficiency meter animation
  // ---------------------------------------------------------------------------
  const langFills = Array.from(document.querySelectorAll('.lang-fill'));

  function animateLanguageBars() {
    for (const bar of langFills) {
      const target = bar.getAttribute('data-level') || '0';
      bar.style.width = `${target}%`;
    }
  }

  if (prefersReducedMotion) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    animateLanguageBars();
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target.classList.contains('edu-card--languages')) {
              animateLanguageBars();
            }
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
    window.addEventListener('hashchange', () => {
      setTimeout(revealVisibleOrPassed, 60);
    });
  }

  const formacionSection = document.getElementById('formacion');
  if (formacionSection && !prefersReducedMotion) {
    const langObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          animateLanguageBars();
          langObserver.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    langObserver.observe(formacionSection);
  }

  // ---------------------------------------------------------------------------
  // 3. Active navigation scroll-spy
  // ---------------------------------------------------------------------------
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[data-nav]'));
  const observedSections = navLinks
    .map((link) => document.getElementById(link.getAttribute('data-nav')))
    .filter(Boolean);

  function setActiveNav(id) {
    for (const link of navLinks) {
      link.classList.toggle('is-active', link.getAttribute('data-nav') === id);
    }
  }

  if (observedSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    observedSections.forEach((sec) => sectionObserver.observe(sec));

    window.addEventListener(
      'scroll',
      () => {
        const nearBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
        if (nearBottom) {
          setActiveNav('contacto');
        }
      },
      { passive: true }
    );
  }

  // ---------------------------------------------------------------------------
  // 4. Hero specialty rotator
  // ---------------------------------------------------------------------------
  const rotatorEl = document.getElementById('rotator-word');
  const specialties = [
    'arquitectura AWS & Python',
    'agentes de IA y chatbots',
    'desarrollo Backend & APIs',
    'aplicaciones multiplataforma',
  ];

  if (rotatorEl && !prefersReducedMotion) {
    let index = 0;
    setInterval(() => {
      rotatorEl.classList.add('is-changing');
      setTimeout(() => {
        index = (index + 1) % specialties.length;
        rotatorEl.textContent = specialties[index];
        rotatorEl.classList.remove('is-changing');
      }, 320);
    }, 3000);
  }

  // ---------------------------------------------------------------------------
  // 5. Interactive specialization tabs
  // ---------------------------------------------------------------------------
  const tabButtons = Array.from(document.querySelectorAll('.tab-btn[role="tab"]'));
  const tabIndicator = document.getElementById('tab-indicator');

  function positionTabIndicator(activeBtn) {
    if (!tabIndicator || !activeBtn) return;
    tabIndicator.style.width = `${activeBtn.offsetWidth}px`;
    tabIndicator.style.height = `${activeBtn.offsetHeight}px`;
    tabIndicator.style.transform = `translate(${activeBtn.offsetLeft - 4}px, ${activeBtn.offsetTop - 4}px)`;
  }

  function activateTab(targetBtn) {
    for (const btn of tabButtons) {
      const isSelected = btn === targetBtn;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
      btn.tabIndex = isSelected ? 0 : -1;

      const panelId = btn.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) {
        panel.hidden = !isSelected;
        panel.classList.toggle('is-active', isSelected);
      }
    }
    positionTabIndicator(targetBtn);
  }

  if (tabButtons.length > 0) {
    const initialActive = tabButtons.find((b) => b.classList.contains('is-active')) || tabButtons[0];
    positionTabIndicator(initialActive);

    tabButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => activateTab(btn));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const nextIdx =
            e.key === 'ArrowRight'
              ? (idx + 1) % tabButtons.length
              : (idx - 1 + tabButtons.length) % tabButtons.length;
          tabButtons[nextIdx].focus();
          activateTab(tabButtons[nextIdx]);
        }
      });
    });

    window.addEventListener('resize', () => {
      const current = tabButtons.find((b) => b.classList.contains('is-active'));
      if (current) positionTabIndicator(current);
    });
  }

  // ---------------------------------------------------------------------------
  // 6. Project card spotlight mouse tracking
  // ---------------------------------------------------------------------------
  const spotlightCards = document.querySelectorAll('.spotlight');
  spotlightCards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // ---------------------------------------------------------------------------
  // 7. Copy email button + accessible toast
  // ---------------------------------------------------------------------------
  const copyBtn = document.getElementById('copy-email-btn');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(() => {
      toastEl.classList.add('is-visible');
    });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
      setTimeout(() => {
        toastEl.hidden = true;
      }, 260);
    }, 2600);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email') || 'joseavn2002@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copiado al portapapeles');
      } catch {
        const helper = document.createElement('textarea');
        helper.value = email;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
        showToast('Email copiado al portapapeles');
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 8. Mobile drawer navigation
  // ---------------------------------------------------------------------------
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    mobileDrawer.hidden = !open;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!currentlyOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 920 && !mobileDrawer.hidden) {
        setDrawerOpen(false);
      }
    });
  }

  updateScrollUI();
})();
