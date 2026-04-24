/* ============================================
   PRODCON — Main JavaScript (v2 enhanced)
   Navbar, counters, AOS, animations, UX
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Preloader ---------- */
  const preloader = document.querySelector('.preloader');
  if (preloader) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        preloader.classList.add('hidden');
        setTimeout(function () {
          preloader.remove();
        }, 700);
      }, 350);
    });
    // Safety fallback so preloader never blocks
    setTimeout(function () {
      preloader.classList.add('hidden');
    }, 2500);
  }

  /* ---------- Scroll Progress Bar ---------- */
  const progressBar = document.querySelector('.scroll-progress');
  if (progressBar) {
    function updateProgress() {
      const doc = document.documentElement;
      const scrolled = (doc.scrollTop || document.body.scrollTop);
      const height = (doc.scrollHeight - doc.clientHeight);
      const percent = height > 0 ? (scrolled / height) * 100 : 0;
      progressBar.style.width = percent + '%';
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* ---------- AOS Init ---------- */
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
      disable: function () {
        return window.innerWidth < 576;
      }
    });
  }

  /* ---------- Navbar scroll behavior ---------- */
  const navbar = document.querySelector('.navbar-prodcon');
  if (navbar && !navbar.classList.contains('navbar-solid')) {
    const scrollThreshold = 50;
    function handleNavbarScroll() {
      if (window.scrollY > scrollThreshold) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }
    window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    handleNavbarScroll();
  }

  /* ---------- Active nav link ---------- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-prodcon .nav-link, .navbar-prodcon .dropdown-item').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
      const parent = link.closest('.dropdown');
      if (parent) {
        const toggle = parent.querySelector('.dropdown-toggle');
        if (toggle) toggle.classList.add('active');
      }
    }
  });

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('.stat-number[data-target], .num[data-target]');
  if (counters.length > 0) {
    const counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseFloat(el.getAttribute('data-target'));
          const suffix = el.getAttribute('data-suffix') || '';
          const prefix = el.getAttribute('data-prefix') || '';
          const isFloat = !Number.isInteger(target);
          const duration = 2000;
          const startTime = performance.now();

          function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            const current = isFloat
              ? (ease * target).toFixed(1)
              : Math.floor(ease * target);
            el.textContent = prefix + current + suffix;
            if (progress < 1) {
              requestAnimationFrame(updateCounter);
            } else {
              el.textContent = prefix + target + suffix;
            }
          }
          requestAnimationFrame(updateCounter);
          counterObserver.unobserve(el);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { counterObserver.observe(c); });
  }

  /* ---------- Back to top ---------- */
  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      backToTop.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Form submission success state ---------- */
  function handleFormSubmit(formId, successText) {
    const form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        e.stopPropagation();
        form.classList.add('was-validated');
        return;
      }
      const btn = form.querySelector('button[type="submit"]');
      if (!btn) return;
      const originalText = btn.innerHTML;
      btn.innerHTML = `<i class="bi bi-check-circle me-2"></i>${successText}`;
      btn.disabled = true;
      btn.classList.remove('btn-orange');
      btn.classList.add('btn-success');
      setTimeout(function () {
        form.reset();
        form.classList.remove('was-validated');
        btn.innerHTML = originalText;
        btn.disabled = false;
        btn.classList.remove('btn-success');
        btn.classList.add('btn-orange');
      }, 3000);
    });
  }
  handleFormSubmit('contactForm', 'Message Sent!');
  handleFormSubmit('submitCvForm', 'CV Submitted!');
  handleFormSubmit('newsletterForm', 'Subscribed!');

  /* ---------- Close mobile nav on link click ---------- */
  const navbarCollapse = document.querySelector('.navbar-collapse');
  if (navbarCollapse) {
    document.querySelectorAll('.navbar-nav .nav-link:not(.dropdown-toggle), .navbar-nav .dropdown-item').forEach(function (link) {
      link.addEventListener('click', function () {
        if (navbarCollapse.classList.contains('show')) {
          const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
          if (bsCollapse) bsCollapse.hide();
        }
      });
    });
  }

  /* ---------- Smooth scroll for same-page anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length > 1) {
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          const offset = 80;
          const y = target.getBoundingClientRect().top + window.pageYOffset - offset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }
    });
  });

  /* ---------- Magnetic button / hover glow ---------- */
  document.querySelectorAll('.btn-magnetic').forEach(function (btn) {
    btn.addEventListener('mousemove', function (e) {
      const rect = btn.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      btn.style.setProperty('--mx', x + '%');
      btn.style.setProperty('--my', y + '%');

      // Gentle magnetic pull
      const mx = (e.clientX - rect.left - rect.width / 2) * 0.18;
      const my = (e.clientY - rect.top - rect.height / 2) * 0.18;
      btn.style.transform = `translate(${mx}px, ${my}px)`;
    });
    btn.addEventListener('mouseleave', function () {
      btn.style.transform = '';
    });
  });

  /* ---------- Ripple on buttons ---------- */
  document.querySelectorAll('.btn, .btn-orange, .btn-navy, .btn-light').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      // Ensure button can contain ripple
      const pos = window.getComputedStyle(btn).position;
      if (pos === 'static') btn.style.position = 'relative';
      btn.style.overflow = 'hidden';
      btn.appendChild(ripple);
      setTimeout(function () { ripple.remove(); }, 700);
    });
  });

  /* ---------- Service card hover light follow ---------- */
  document.querySelectorAll('.service-card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  });

  /* ---------- 3D Tilt cards ---------- */
  const supportsHover = window.matchMedia('(hover: hover)').matches;
  if (supportsHover) {
    document.querySelectorAll('.tilt-card').forEach(function (card) {
      card.style.transformStyle = 'preserve-3d';
      card.style.perspective = '900px';
      card.addEventListener('mousemove', function (e) {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 10;
        const ry = (x - 0.5) * 10;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Typewriter / text rotator ---------- */
  const rotator = document.querySelector('.text-rotator');
  if (rotator) {
    const words = (rotator.getAttribute('data-words') || '').split('|').filter(Boolean);
    if (words.length) {
      let wordIdx = 0;
      let charIdx = 0;
      let deleting = false;
      const typeSpeed = 90;
      const eraseSpeed = 45;
      const pauseAfter = 1600;

      function tick() {
        const current = words[wordIdx];
        if (!deleting) {
          charIdx++;
          rotator.textContent = current.slice(0, charIdx);
          if (charIdx === current.length) {
            deleting = true;
            setTimeout(tick, pauseAfter);
            return;
          }
          setTimeout(tick, typeSpeed);
        } else {
          charIdx--;
          rotator.textContent = current.slice(0, charIdx);
          if (charIdx === 0) {
            deleting = false;
            wordIdx = (wordIdx + 1) % words.length;
            setTimeout(tick, 380);
            return;
          }
          setTimeout(tick, eraseSpeed);
        }
      }
      tick();
    }
  }

  /* ---------- FAQ Accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    const q = item.querySelector('.faq-question');
    const a = item.querySelector('.faq-answer');
    if (!q || !a) return;
    q.addEventListener('click', function () {
      const isOpen = item.classList.contains('open');
      // Optional single-open mode within same group
      if (item.parentElement && item.parentElement.classList.contains('faq-single')) {
        item.parentElement.querySelectorAll('.faq-item.open').forEach(function (other) {
          if (other !== item) {
            other.classList.remove('open');
            const oa = other.querySelector('.faq-answer');
            if (oa) oa.style.maxHeight = null;
          }
        });
      }
      if (isOpen) {
        item.classList.remove('open');
        a.style.maxHeight = null;
      } else {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* ---------- Filter chips (generic filtering) ---------- */
  document.querySelectorAll('[data-filter-group]').forEach(function (group) {
    const chips = group.querySelectorAll('.filter-chip');
    const targetSel = group.getAttribute('data-filter-group');
    const items = document.querySelectorAll(targetSel + ' [data-category]');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('active'); });
        chip.classList.add('active');
        const cat = chip.getAttribute('data-filter');
        items.forEach(function (item) {
          const itemCat = item.getAttribute('data-category');
          const show = cat === 'all' || itemCat === cat;
          item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          if (show) {
            item.style.display = '';
            requestAnimationFrame(function () {
              item.style.opacity = '1';
              item.style.transform = 'translateY(0)';
            });
          } else {
            item.style.opacity = '0';
            item.style.transform = 'translateY(8px)';
            setTimeout(function () { item.style.display = 'none'; }, 300);
          }
        });
      });
    });
  });

  /* ---------- Dark mode toggle ---------- */
  const themeToggle = document.querySelector('.theme-toggle');
  const storedTheme = (function () {
    try { return localStorage.getItem('prodcon-theme'); } catch (e) { return null; }
  })();
  if (storedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    updateThemeIcon(true);
  }
  function updateThemeIcon(isDark) {
    if (!themeToggle) return;
    const icon = themeToggle.querySelector('i');
    if (icon) icon.className = isDark ? 'bi bi-sun' : 'bi bi-moon-stars';
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    themeToggle.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  if (themeToggle) {
    updateThemeIcon(document.body.classList.contains('dark-mode'));
    themeToggle.addEventListener('click', function () {
      const isDark = document.body.classList.toggle('dark-mode');
      try { localStorage.setItem('prodcon-theme', isDark ? 'dark' : 'light'); } catch (e) {}
      updateThemeIcon(isDark);
    });
  }

  /* ---------- Cookie banner ---------- */
  const cookieBanner = document.querySelector('.cookie-banner');
  if (cookieBanner) {
    const accepted = (function () {
      try { return localStorage.getItem('prodcon-cookie-ok'); } catch (e) { return '1'; }
    })();
    if (!accepted) {
      setTimeout(function () { cookieBanner.classList.add('visible'); }, 1500);
    }
    cookieBanner.querySelectorAll('[data-cookie-accept]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        cookieBanner.classList.remove('visible');
        try { localStorage.setItem('prodcon-cookie-ok', '1'); } catch (e) {}
      });
    });
  }

  /* ---------- Spotlight search ---------- */
  const spotlight = document.querySelector('.spotlight-backdrop');
  const spotlightTrigger = document.querySelector('.search-trigger');
  if (spotlight && spotlightTrigger) {
    const input = spotlight.querySelector('input');
    const resultsEl = spotlight.querySelector('.spotlight-results');
    const closeBtn = spotlight.querySelector('[data-spotlight-close]');

    const ITEMS = [
      { title: 'Home',                 desc: 'Overview of Prodcon',           href: 'index.html',             icon: 'bi-house' },
      { title: 'About Us',             desc: 'Our story & mission',            href: 'about.html',             icon: 'bi-info-circle' },
      { title: 'Services',             desc: 'Full service catalog',           href: 'services.html',          icon: 'bi-grid' },
      { title: 'Placements',           desc: 'IT & Non-IT staffing',           href: 'placements.html',        icon: 'bi-people' },
      { title: 'Consulting',           desc: 'Strategic advisory',             href: 'consulting.html',        icon: 'bi-lightbulb' },
      { title: 'Infrastructure',       desc: 'Managed IT infrastructure',      href: 'infrastructure.html',    icon: 'bi-hdd-rack' },
      { title: 'Development',          desc: 'Bespoke software',               href: 'development.html',       icon: 'bi-code-slash' },
      { title: 'Industries',           desc: 'Sectors we serve',               href: 'industries.html',        icon: 'bi-building' },
      { title: 'BFSI',                 desc: 'Banking & finance',              href: 'bfsi.html',              icon: 'bi-bank2' },
      { title: 'Aviation',             desc: 'Aerospace & operations',         href: 'aviation.html',          icon: 'bi-airplane' },
      { title: 'Pharmaceuticals',      desc: 'Pharma & life sciences',         href: 'pharmaceuticals.html',   icon: 'bi-capsule' },
      { title: 'Media & Entertainment',desc: 'Creative & broadcast',           href: 'media-entertainment.html', icon: 'bi-film' },
      { title: 'Healthcare',           desc: 'Patient care & hospital IT',     href: 'healthcare.html',        icon: 'bi-heart-pulse' },
      { title: 'R&D',                  desc: 'Research & innovation',          href: 'rd.html',                icon: 'bi-search' },
      { title: 'Case Studies',         desc: 'Success stories',                href: 'case-studies.html',      icon: 'bi-journal-text' },
      { title: 'Insights / Blog',      desc: 'Articles & industry insights',   href: 'blog.html',              icon: 'bi-newspaper' },
      { title: 'FAQ',                  desc: 'Frequently asked questions',     href: 'faq.html',               icon: 'bi-question-circle' },
      { title: 'Leadership',           desc: 'Meet the team',                  href: 'team.html',              icon: 'bi-person-badge' },
      { title: 'Technologies',         desc: 'Our tech expertise',             href: 'technologies.html',      icon: 'bi-cpu' },
      { title: 'Our Process',          desc: 'How we work',                    href: 'process.html',           icon: 'bi-diagram-3' },
      { title: 'Submit CV',            desc: 'Apply for opportunities',        href: 'submit-cv.html',         icon: 'bi-file-earmark-text' },
      { title: 'Contact',              desc: 'Get in touch',                   href: 'contact.html',           icon: 'bi-envelope' },
      { title: 'Privacy Policy',       desc: '',                               href: 'privacy-policy.html',    icon: 'bi-shield-lock' },
      { title: 'Terms of Service',     desc: '',                               href: 'terms-of-service.html',  icon: 'bi-file-text' }
    ];

    let focused = 0;

    function render(q) {
      const query = (q || '').trim().toLowerCase();
      const filtered = !query
        ? ITEMS.slice(0, 10)
        : ITEMS.filter(function (i) {
            return (i.title + ' ' + i.desc).toLowerCase().includes(query);
          });

      if (!filtered.length) {
        resultsEl.innerHTML = '<div class="spotlight-empty">No results for "' + query + '"</div>';
        return;
      }
      focused = 0;
      resultsEl.innerHTML = filtered.map(function (i, idx) {
        return `<a class="spotlight-result${idx === 0 ? ' focused' : ''}" href="${i.href}">
          <i class="bi ${i.icon}"></i>
          <div class="meta">
            <div class="title">${i.title}</div>
            <div class="desc">${i.desc || ''}</div>
          </div>
          <i class="bi bi-arrow-return-left" style="color: var(--gray-400); font-size: 0.9rem;"></i>
        </a>`;
      }).join('');
    }

    function open() {
      spotlight.classList.add('visible');
      render('');
      setTimeout(function () { input.focus(); }, 50);
    }
    function close() {
      spotlight.classList.remove('visible');
      input.value = '';
    }

    spotlightTrigger.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    spotlight.addEventListener('click', function (e) {
      if (e.target === spotlight) close();
    });

    input.addEventListener('input', function () { render(input.value); });

    document.addEventListener('keydown', function (e) {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      if ((isMac ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        spotlight.classList.contains('visible') ? close() : open();
        return;
      }
      if (!spotlight.classList.contains('visible')) return;
      const results = resultsEl.querySelectorAll('.spotlight-result');
      if (e.key === 'Escape') { close(); }
      if (e.key === 'ArrowDown' && results.length) {
        e.preventDefault();
        results[focused] && results[focused].classList.remove('focused');
        focused = (focused + 1) % results.length;
        results[focused].classList.add('focused');
        results[focused].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'ArrowUp' && results.length) {
        e.preventDefault();
        results[focused] && results[focused].classList.remove('focused');
        focused = (focused - 1 + results.length) % results.length;
        results[focused].classList.add('focused');
        results[focused].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter' && results.length) {
        e.preventDefault();
        window.location.href = results[focused].getAttribute('href');
      }
    });
  }

  /* ---------- Parallax-lite for orbs ---------- */
  const orbs = document.querySelectorAll('.orb');
  if (orbs.length && supportsHover) {
    window.addEventListener('mousemove', function (e) {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      orbs.forEach(function (orb, i) {
        const depth = (i + 1) * 0.6;
        orb.style.translate = `${x * depth}px ${y * depth}px`;
      });
    }, { passive: true });
  }

});
