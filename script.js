/* ============================================
   AIVORAX — Cinematic interactions
   ============================================ */
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- NAVBAR shrink on scroll ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 50) nav.classList.add('shrunk');
    else nav.classList.remove('shrunk');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile drawer ---------- */
  const burger = document.getElementById('burger');
  const drawer = document.getElementById('drawer');
  burger.addEventListener('click', () => {
    const open = drawer.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    drawer.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }));

  /* ---------- Custom cursor ---------- */
  if (!prefersReduced && window.matchMedia('(min-width: 961px)').matches) {
    const cursor = document.getElementById('cursor');
    const trail = document.getElementById('cursorTrail');
    let mx = 0, my = 0, tx = 0, ty = 0;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursor.style.left = mx + 'px';
      cursor.style.top = my + 'px';
    });

    const tick = () => {
      tx += (mx - tx) * 0.18;
      ty += (my - ty) * 0.18;
      trail.style.left = tx + 'px';
      trail.style.top = ty + 'px';
      requestAnimationFrame(tick);
    };
    tick();

    document.querySelectorAll('a, button, .feature, .plan, .testimonial, .chip, .tab-btn, .faq-item summary').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hover');
        trail.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hover');
        trail.classList.remove('hover');
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal, [data-split]');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        if (entry.target.hasAttribute('data-counter-parent')) {
          // handled separately
        }
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => io.observe(el));

  /* ---------- Split text on hero title ---------- */
  const splitEls = document.querySelectorAll('[data-split]');
  splitEls.forEach(el => {
    const html = el.innerHTML;
    // We wrap words keeping <br> and <em> intact
    const walker = document.createElement('div');
    walker.innerHTML = html;
    const wrapNode = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        node.nodeValue.split(/(\s+)/).forEach(part => {
          if (part.trim() === '') {
            frag.appendChild(document.createTextNode(part));
          } else {
            const w = document.createElement('span');
            w.className = 'word';
            const inner = document.createElement('span');
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          }
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
        Array.from(node.childNodes).forEach(wrapNode);
      }
    };
    Array.from(walker.childNodes).forEach(wrapNode);
    el.innerHTML = walker.innerHTML;

    // stagger the word reveals
    const words = el.querySelectorAll('.word > span');
    words.forEach((w, i) => {
      w.style.transitionDelay = (0.06 + i * 0.08) + 's';
    });
    // If the element is already in viewport at load (hero), force reveal on next frame
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      requestAnimationFrame(() => el.classList.add('in'));
    }
  });

  /* ---------- Counter animation ---------- */
  const counters = document.querySelectorAll('[data-counter]');
  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-counter'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 2000;
    const start = performance.now();
    const format = (n) => {
      if (suffix === '‰') return (n / 10).toFixed(1);
      if (target >= 1000000) return (n / 1000000).toFixed(1) + 'M';
      if (target >= 10000) return Math.round(n).toLocaleString('pt-BR');
      return Math.round(n).toString();
    };
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      // easeOutExpo
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = format(target * eased) + (suffix === '‰' ? '%' : suffix);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = format(target) + (suffix === '‰' ? '%' : suffix);
    };
    requestAnimationFrame(tick);
  };

  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => counterIO.observe(c));

  /* ---------- Tabs ---------- */
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach(b => b.classList.toggle('active', b === btn));
      tabPanels.forEach(p => p.classList.toggle('active', p.dataset.tab === target));
    });
  });

  /* ---------- FAQ: single-open behavior ---------- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        faqItems.forEach(other => {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  /* ---------- Feature hover glow tracking ---------- */
  document.querySelectorAll('.feature').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
  });

  /* ---------- Timeline progress fill ---------- */
  const timeline = document.querySelector('.timeline');
  const timelineFill = document.querySelector('.timeline-line-fill');
  if (timeline && timelineFill && !prefersReduced) {
    const updateTimeline = () => {
      const rect = timeline.getBoundingClientRect();
      const windowH = window.innerHeight;
      const startOffset = windowH * 0.55;
      const total = rect.height + windowH * 0.2;
      const progress = Math.max(0, Math.min(1, (startOffset - rect.top) / total));
      timelineFill.style.height = (progress * 100) + '%';
    };
    window.addEventListener('scroll', updateTimeline, { passive: true });
    updateTimeline();
  }

  /* ---------- Parallax on orbs ---------- */
  if (!prefersReduced) {
    const orbs = document.querySelectorAll('.orb');
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      orbs.forEach((orb, i) => {
        const speed = (i + 1) * 0.06;
        orb.style.transform = `translateY(${y * speed}px)`;
      });
    }, { passive: true });
  }

  /* ---------- FAB visibility ---------- */
  const fab = document.querySelector('.fab');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 700) fab.classList.add('visible');
    else fab.classList.remove('visible');
  }, { passive: true });

  /* ---------- Apply data-pct as CSS custom property ---------- */
  document.querySelectorAll('[data-pct]').forEach(el => {
    el.style.setProperty('--pct', el.dataset.pct + '%');
  });

  /* ---------- Smooth anchor with offset ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (href === '#' || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Live activity feed ---------- */
  const liveFeed = document.getElementById('liveFeed');
  if (liveFeed) {
    const events = [
      { msg: 'Ticket #4821 resolvido', sub: '2.3s' },
      { msg: 'Lead qualificado → CRM', sub: 'Novara' },
      { msg: 'Fatura #7733 conciliada', sub: 'Heliopay' },
      { msg: 'Carrinho recuperado · R$ 1.249', sub: '12s' },
      { msg: 'Pré-autorização aprovada', sub: 'Saúde · 4s' },
      { msg: 'Pedido #8429 processado', sub: 'Varejo' },
      { msg: 'Roteiro otimizado · -18% custo', sub: 'Logística' },
      { msg: 'Anomalia de fraude bloqueada', sub: 'Financeiro' },
      { msg: 'Contrato analisado · 92 cláusulas', sub: 'Jurídico' },
      { msg: 'Resposta enviada no WhatsApp', sub: '0.8s' },
      { msg: 'Estoque rebalanceado · 3 SKUs', sub: 'Meridia' },
      { msg: 'Relatório gerado e enviado', sub: 'Kronos' },
    ];

    const checkSVG = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

    const buildItem = (ev) => {
      const li = document.createElement('li');
      li.className = 'live-item';
      li.innerHTML = `
        <span class="live-check">${checkSVG}</span>
        <span class="live-msg">${ev.msg}</span>
        <span class="live-time">${ev.sub}</span>
      `;
      return li;
    };

    // initial seed
    const seed = [...events].sort(() => Math.random() - 0.5).slice(0, 5);
    seed.forEach(ev => liveFeed.appendChild(buildItem(ev)));

    if (!prefersReduced) {
      let idx = 0;
      setInterval(() => {
        const ev = events[Math.floor(Math.random() * events.length)];
        const item = buildItem(ev);
        liveFeed.insertBefore(item, liveFeed.firstChild);
        // remove old ones
        while (liveFeed.children.length > 6) {
          const last = liveFeed.lastElementChild;
          last.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
          last.style.opacity = '0';
          last.style.transform = 'translateY(8px)';
          setTimeout(() => last.remove(), 420);
          break;
        }
        idx++;
      }, 2600);
    }
  }

  /* ---------- Booking Modal ---------- */
  const modal = document.getElementById('bookingModal');
  const form = document.getElementById('bookingForm');
  const success = document.getElementById('bookingSuccess');

  if (modal) {
    let lastFocus = null;

    const openModal = () => {
      lastFocus = document.activeElement;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      // Reset state if reopening after success
      if (form && success) {
        form.hidden = false;
        form.style.display = '';
        success.hidden = true;
      }
      setTimeout(() => {
        const firstInput = modal.querySelector('input, select, textarea');
        if (firstInput) firstInput.focus();
      }, 300);
    };

    const closeModal = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    };

    document.querySelectorAll('[data-open-booking]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
      });
    });

    modal.querySelectorAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        const submitBtn = document.getElementById('bookingSubmit');
        if (submitBtn) submitBtn.classList.add('loading');

        // TODO: substituir por chamada real ao backend / Formspree / webhook
        const data = Object.fromEntries(new FormData(form).entries());
        console.log('Booking submitted:', data);

        setTimeout(() => {
          if (submitBtn) submitBtn.classList.remove('loading');
          form.style.display = 'none';
          success.hidden = false;
          form.reset();
          // Auto-close after 5s
          setTimeout(() => { if (modal.classList.contains('open')) closeModal(); }, 5000);
        }, 750);
      });
    }
  }

  /* ============================================
     CINEMATIC v2 — fluidez, magnetismo, profundidade
     ============================================ */

  /* ---------- Scroll progress bar ---------- */
  const scrollBar = document.getElementById('scrollProgressBar');
  if (scrollBar) {
    const updateBar = () => {
      const h = document.documentElement;
      const max = (h.scrollHeight - h.clientHeight) || 1;
      const p = Math.max(0, Math.min(1, h.scrollTop / max));
      scrollBar.style.width = (p * 100).toFixed(2) + '%';
    };
    window.addEventListener('scroll', updateBar, { passive: true });
    window.addEventListener('resize', updateBar);
    updateBar();
  }

  /* ---------- Section dot-nav active state + visibility ---------- */
  const sectionNav = document.getElementById('sectionNav');
  if (sectionNav) {
    const links = Array.from(sectionNav.querySelectorAll('a[href^="#"]'));
    const sectionMap = links.map(a => {
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      return { a, el };
    }).filter(x => x.el);

    const updateActive = () => {
      const y = window.scrollY + window.innerHeight * 0.4;
      let current = sectionMap[0];
      for (const s of sectionMap) {
        if (s.el.offsetTop <= y) current = s;
      }
      sectionMap.forEach(s => s.a.classList.toggle('active', s === current));
      // visibility after hero
      if (window.scrollY > window.innerHeight * 0.6) sectionNav.classList.add('visible');
      else sectionNav.classList.remove('visible');
    };
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive);
    updateActive();
  }

  /* ---------- Native smooth scroll (CSS-based, no hijacking) ---------- */
  if (!prefersReduced) {
    document.documentElement.style.scrollBehavior = 'smooth';
  }

  /* ---------- Magnetic buttons ---------- */
  if (!prefersReduced && window.matchMedia('(min-width: 961px)').matches) {
    const magnets = document.querySelectorAll('.magnetic');
    magnets.forEach(btn => {
      const radius = 80;
      const strength = 0.25;
      let raf = null;
      const onMove = (e) => {
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < radius + Math.max(rect.width, rect.height) / 2) {
          const mx = dx * strength;
          const my = dy * strength;
          const tx = Math.max(-8, Math.min(8, mx));
          const ty = Math.max(-8, Math.min(8, my));
          if (raf) cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => {
            btn.style.transform = `translate(${tx}px, ${ty}px)`;
          });
          // for primary glow follow
          if (btn.classList.contains('btn-primary')) {
            const lx = ((e.clientX - rect.left) / rect.width) * 100;
            const ly = ((e.clientY - rect.top) / rect.height) * 100;
            btn.style.setProperty('--mx', lx + '%');
            btn.style.setProperty('--my', ly + '%');
          }
        }
      };
      const onLeave = () => {
        if (raf) cancelAnimationFrame(raf);
        btn.style.transform = '';
        btn.style.removeProperty('--mx');
        btn.style.removeProperty('--my');
      };
      window.addEventListener('mousemove', onMove, { passive: true });
      btn.addEventListener('mouseleave', onLeave);
    });
  }

  /* ---------- Tilt on cards ---------- */
  if (!prefersReduced && window.matchMedia('(min-width: 961px)').matches) {
    const tilts = document.querySelectorAll('[data-tilt]');
    tilts.forEach(card => {
      const max = 6;
      let raf = null;
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * max * 2;
        const ry = (px - 0.5) * max * 2;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
        });
      });
      card.addEventListener('mouseleave', () => {
        if (raf) cancelAnimationFrame(raf);
        card.style.transform = '';
      });
    });
  }

  /* ---------- Parallax on elements ---------- */
  if (!prefersReduced) {
    const parallaxEls = document.querySelectorAll('[data-parallax]');
    let ticking = false;
    const apply = () => {
      const y = window.scrollY;
      parallaxEls.forEach(el => {
        const speed = parseFloat(el.dataset.parallax) || 0;
        const offset = y * speed;
        // preserve existing orb drift animation: combine via CSS variable
        if (el.classList.contains('orb')) {
          el.style.transform = `translateY(${offset}px)`;
        } else {
          el.style.transform = `translate3d(0, ${offset}px, 0)`;
        }
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(apply);
        ticking = true;
      }
    }, { passive: true });
    apply();
  }

  /* ---------- Cursor magnetic on interactive hover ---------- */
  if (!prefersReduced && window.matchMedia('(min-width: 961px)').matches) {
    const cursor = document.getElementById('cursor');
    const trail = document.getElementById('cursorTrail');
    if (cursor && trail) {
      document.querySelectorAll('.magnetic, .feature, .founder-card, .proposal-card, .tab-btn, .faq-item summary').forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursor.classList.add('magnetic-hover');
          trail.classList.add('magnetic-hover');
        });
        el.addEventListener('mouseleave', () => {
          cursor.classList.remove('magnetic-hover');
          trail.classList.remove('magnetic-hover');
        });
      });
    }
  }

  /* ---------- Tooltip system ---------- */
  const tooltipEl = document.getElementById('tooltipEl');
  if (tooltipEl) {
    const tooltipTargets = document.querySelectorAll('[data-tooltip]');
    const show = (e) => {
      const el = e.currentTarget;
      const text = el.getAttribute('data-tooltip');
      if (!text) return;
      tooltipEl.textContent = text;
      const r = el.getBoundingClientRect();
      tooltipEl.style.left = (r.left + r.width / 2) + 'px';
      tooltipEl.style.top = r.top + 'px';
      tooltipEl.classList.add('visible');
      tooltipEl.setAttribute('aria-hidden', 'false');
    };
    const hide = () => {
      tooltipEl.classList.remove('visible');
      tooltipEl.setAttribute('aria-hidden', 'true');
    };
    tooltipTargets.forEach(el => {
      el.addEventListener('mouseenter', show);
      el.addEventListener('mouseleave', hide);
      el.addEventListener('focus', show);
      el.addEventListener('blur', hide);
    });
  }

  /* ---------- Floating label has-value tracking ---------- */
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    const fields = bookingForm.querySelectorAll('.form-field');
    const update = (input) => {
      const field = input.closest('.form-field');
      if (!field) return;
      if (input.value && input.value.trim() !== '') field.classList.add('has-value');
      else field.classList.remove('has-value');
      if (input.tagName === 'SELECT' && input.value) field.classList.add('has-select');
      else if (input.tagName === 'SELECT') field.classList.remove('has-select');
    };
    fields.forEach(f => {
      const input = f.querySelector('input, textarea, select');
      if (!input) return;
      input.addEventListener('input', () => update(input));
      input.addEventListener('change', () => update(input));
      input.addEventListener('blur', () => update(input));
    });
  }

  /* ---------- Gradient border angle fallback (JS drives --angle for cross-browser) ---------- */
  if (!prefersReduced) {
    // Check if @property --angle is supported by testing animation
    const testSupport = CSS && CSS.registerProperty;
    if (!testSupport) {
      // Manually animate --angle via JS
      let angle = 0;
      const angleEls = document.querySelectorAll('.has-gradient-border, .modal-panel');
      if (angleEls.length > 0) {
        const tickAngle = () => {
          angle = (angle + 0.6) % 360;
          const val = angle + 'deg';
          angleEls.forEach(el => el.style.setProperty('--angle', val));
          requestAnimationFrame(tickAngle);
        };
        tickAngle();
      }
    }
  }

  /* ---------- Cmd+K → open booking modal ---------- */
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      const trigger = document.querySelector('[data-open-booking]');
      if (trigger) trigger.click();
    }
  });
})();
