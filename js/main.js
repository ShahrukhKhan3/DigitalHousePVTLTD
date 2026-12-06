/* Digital House PVT LTD — site scripts (vanilla ES6+) */
(() => {
  'use strict';

  const CONTACT = {
    email: 'shahrukh.khan3599@yahoo.com',
    whatsapp: '923315521016',
  };

  const NAV_ITEMS = [
    { href: 'index.html', label: 'Home' },
    { href: 'about.html', label: 'About Us' },
    { href: 'services.html', label: 'Services' },
    { href: 'portfolio.html', label: 'Portfolio' },
    { href: 'contact.html', label: 'Contact Us' },
  ];

  /* ---------- Active navigation state ---------- */
  const setActiveNav = () => {
    const current = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav__link').forEach((link) => {
      const isActive = link.getAttribute('href') === current;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
    });
  };

  /* ---------- Mobile menu ---------- */
  const initMobileNav = () => {
    const toggle = document.querySelector('.nav__toggle');
    const menu = document.querySelector('.nav__menu');
    if (!toggle || !menu) return;

    const close = () => {
      document.body.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 900) close(); });
  };

  /* ---------- Sticky header + back to top ---------- */
  const initScrollState = () => {
    const header = document.querySelector('.header');
    const toTop = document.querySelector('.to-top');
    const onScroll = () => {
      const y = window.scrollY;
      header?.classList.toggle('is-scrolled', y > 10);
      toTop?.classList.toggle('is-visible', y > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };

  /* ---------- Reveal on scroll ---------- */
  const initReveal = () => {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => io.observe(el));
  };

  /* ---------- Portfolio filter ---------- */
  const initPortfolioFilter = () => {
    const filters = document.querySelectorAll('.filter');
    const projects = document.querySelectorAll('.project');
    if (!filters.length) return;
    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.filter;
        filters.forEach((f) => {
          f.classList.toggle('is-active', f === btn);
          f.setAttribute('aria-pressed', String(f === btn));
        });
        projects.forEach((p) => {
          p.classList.toggle('is-hidden', cat !== 'all' && p.dataset.category !== cat);
        });
      });
    });
  };

  /* ---------- Contact form ---------- */
  const initContactForm = () => {
    const form = document.querySelector('#inquiry-form');
    if (!form) return;

    const status = form.querySelector('.form__status');
    const rules = {
      name: (v) => v.trim().length >= 2 || 'Please enter your full name.',
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
      phone: (v) => !v.trim() || /^[+\d][\d\s()-]{6,}$/.test(v.trim()) || 'Please enter a valid phone number.',
      service: (v) => !!v || 'Please select a service.',
      message: (v) => v.trim().length >= 10 || 'Please tell us a little more (at least 10 characters).',
    };

    const validateField = (input) => {
      const rule = rules[input.name];
      if (!rule) return true;
      const result = rule(input.value);
      const field = input.closest('.field');
      const error = field.querySelector('.field__error');
      const ok = result === true;
      field.classList.toggle('has-error', !ok);
      input.setAttribute('aria-invalid', String(!ok));
      if (error) error.textContent = ok ? '' : result;
      return ok;
    };

    form.querySelectorAll('input, select, textarea').forEach((el) => {
      el.addEventListener('blur', () => validateField(el));
      el.addEventListener('input', () => {
        if (el.closest('.field')?.classList.contains('has-error')) validateField(el);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form.querySelector('[name="website"]').value) return; // honeypot

      const fields = [...form.querySelectorAll('input, select, textarea')].filter((el) => rules[el.name]);
      const valid = fields.map(validateField).every(Boolean);
      if (!valid) {
        form.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }

      const data = Object.fromEntries(new FormData(form));
      const body = [
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        data.phone ? `Phone: ${data.phone}` : null,
        data.company ? `Company: ${data.company}` : null,
        `Service: ${data.service}`,
        data.budget ? `Budget: ${data.budget}` : null,
        '',
        data.message,
      ].filter((line) => line !== null).join('\n');

      const channel = e.submitter?.dataset.channel || 'email';
      if (channel === 'whatsapp') {
        const text = `Hello Digital House, I'd like to discuss a project.\n\n${body}`;
        window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      } else {
        const subject = `Project Inquiry — ${data.service} — ${data.name}`;
        window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      }

      status.textContent = channel === 'whatsapp'
        ? 'Thank you! WhatsApp has opened with your inquiry — just press send.'
        : 'Thank you! Your email app has opened with your inquiry pre-filled — just press send.';
      status.classList.add('is-success');
    });
  };

  /* ---------- Footer year ---------- */
  const setYear = () => {
    document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  };

  document.addEventListener('DOMContentLoaded', () => {
    setActiveNav();
    initMobileNav();
    initScrollState();
    initReveal();
    initPortfolioFilter();
    initContactForm();
    setYear();
  });

  window.DigitalHouse = { CONTACT, NAV_ITEMS };
})();
