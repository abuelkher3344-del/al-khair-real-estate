/* ==========================================================================
   شركة آل الخير للتسويق العقاري والتشطيبات
   التفاعلات: تبديل الوضع الليلي/النهاري، القائمة المتجاوبة، الظهور السلس عند
   التمرير، تبديل الخريطة، نسخ العنوان ورابط اللوكيشن، نموذج واتساب السريع،
   ومعاينة الصورة بالحجم الكامل (Lightbox)
   ========================================================================== */

(function () {
  'use strict';

  const root = document.documentElement;
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const themeToggle = document.getElementById('themeToggle');
  const themeToggleIcon = document.getElementById('themeToggleIcon');
  const themeToggleLabel = document.getElementById('themeToggleLabel');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 3000);
  }

  // 1. Dark / Light Mode Toggle with localStorage persistence
  const SUN_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  const MOON_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', t);
    const isDark = t === 'dark';
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي');
      themeToggle.setAttribute('title', isDark ? 'الوضع النهاري' : 'الوضع الليلي');
      themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    }
    if (themeToggleIcon) {
      themeToggleIcon.innerHTML = isDark ? SUN_SVG : MOON_SVG;
    }
    if (themeToggleLabel) {
      themeToggleLabel.textContent = isDark ? 'الوضع النهاري' : 'الوضع الليلي';
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#081523' : '#0F2942');
    }
  }

  applyTheme(root.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem('alkhair_theme', next);
      } catch (err) {}
      showToast(next === 'dark' ? 'تم تفعيل الوضع الليلي' : 'تم تفعيل الوضع النهاري');
    });
  }

  // 2. Sticky Header shadow on scroll
  function handleScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 3. Mobile Navigation Menu
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', function (e) {
      if (navLinks.classList.contains('open') && !e.target.closest('#siteHeader')) {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 4. Active Section Highlight in Navbar
  const sectionIds = ['hero', 'about', 'services', 'listings', 'area-guide', 'location'];
  const navItems = Array.from(document.querySelectorAll('.nav-link'));

  if ('IntersectionObserver' in window && navItems.length) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navItems.forEach(function (a) {
              a.classList.toggle('active', a.getAttribute('href') === '#' + id);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
    );

    sectionIds.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  // 5. Scroll Reveal Animations (with graceful fallback)
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReduced && 'IntersectionObserver' in window && revealEls.length) {
    document.documentElement.classList.add('reveal-ready');
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = Number(el.getAttribute('data-reveal-delay') || 0);
            if (delay > 0) {
              el.style.transitionDelay = delay + 'ms';
            }
            el.classList.add('is-visible');
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // 6. Google Maps View Switcher (Road Map / Satellite)
  const mapIframe = document.getElementById('googleMapIframe');
  const mapBtns = Array.from(document.querySelectorAll('.map-switch-btn[data-map-type]'));
  if (mapIframe && mapBtns.length) {
    mapBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const type = btn.getAttribute('data-map-type') === 'k' ? 'k' : 'm';
        mapBtns.forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        mapIframe.src = 'https://www.google.com/maps?q=30.1610032,31.4480861&hl=ar&z=16&t=' + type + '&output=embed';
      });
    });
  }

  // 7. Copy Address & Direct Google Maps Location Link
  const copyAddressBtn = document.getElementById('copyAddressBtn');
  const fullAddress = [
    'شركة آل الخير للتسويق العقاري والتشطيبات',
    'مصر، مدينة جسر السويس الجديدة، جمعية 6 أكتوبر، شارع العشرين 2، منتجع أمنحتب والنخيل 2، خلف عطارة المغربي',
    'رابط الخريطة: https://maps.app.goo.gl/vxhB9qY8YEnrbUM86?g_st=ac'
  ].join('\n');

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {}
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', function () {
      copyText(fullAddress).then(function (ok) {
        showToast(ok ? 'تم نسخ العنوان الكامل ورابط الخريطة بنجاح' : 'يرجى نسخ العنوان يدوياً');
      });
    });
  }

  // 8. Quick WhatsApp Inquiry Form (with popup-blocker fallback)
  const quickWaForm = document.getElementById('quickWaForm');
  if (quickWaForm) {
    quickWaForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = (document.getElementById('waName')?.value || '').trim();
      const service = (document.getElementById('waService')?.value || '').trim();
      const target = (document.getElementById('waTarget')?.value || '201142266059').replace(/\D/g, '');
      const notes = (document.getElementById('waNotes')?.value || '').trim();

      if (!name) {
        showToast('يرجى كتابة الاسم أولاً');
        return;
      }

      const lines = [
        'السلام عليكم،',
        'الاسم: ' + name,
        'نوع الطلب: ' + service,
        'الشركة: شركة آل الخير للتسويق العقاري والتشطيبات'
      ];
      if (notes) {
        lines.push('التفاصيل: ' + notes);
      }

      const waUrl = 'https://wa.me/' + target + '?text=' + encodeURIComponent(lines.join('\n'));
      const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
      if (!win) {
        window.location.href = waUrl;
      }
      showToast('جارٍ فتح محادثة واتساب...');
    });
  }

  // 9. Image Lightbox Modal
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || '';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox-src]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      openLightbox(
        trigger.getAttribute('data-lightbox-src'),
        trigger.getAttribute('data-lightbox-caption')
      );
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
