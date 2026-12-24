/* ==========================================================================
   شركة آل الخير للتسويق العقاري والتشطيبات
   التفاعلات: القائمة المتجاوبة، الظهور السلس عند التمرير، تبديل الخريطة،
   نسخ العنوان، نموذج واتساب السريع، ومعاينة الصورة بالحجم الكامل (Lightbox)
   ========================================================================== */

(function () {
  'use strict';

  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2800);
  }

  // 1. Sticky Header shadow on scroll
  function handleScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile Navigation Menu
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

  // 3. Active Section Highlight in Navbar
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

  // 4. Scroll Reveal Animations (with graceful fallback)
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

  // 5. Google Maps View Switcher (Road Map / Satellite)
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

  // 6. Copy Address Button
  const copyAddressBtn = document.getElementById('copyAddressBtn');
  const fullAddress = 'شركة آل الخير للتسويق العقاري والتشطيبات — منتجع النخيل 2، خلف عطارة المغربي، شارع العشرين 2، جمعية 6 أكتوبر، مدينة جسر السويس الجديدة (منطقة النهضة) — 30.1610032, 31.4480861';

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
      ta.style.opacity = '0';
      document.body.appendChild(ta);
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
        showToast(ok ? 'تم نسخ العنوان والإحداثيات بنجاح' : 'يرجى نسخ العنوان يدوياً');
      });
    });
  }

  // 7. Quick WhatsApp Inquiry Form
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
        'الموقع: شركة آل الخير للتسويق العقاري والتشطيبات'
      ];
      if (notes) {
        lines.push('التفاصيل: ' + notes);
      }

      const waUrl = 'https://wa.me/' + target + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast('جارٍ فتح محادثة واتساب...');
    });
  }

  // 8. Image Lightbox Modal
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
