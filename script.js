(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Nav */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    nav?.classList.toggle('scrolled', window.scrollY > 12);
  }, { passive: true });

  navToggle?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  navLinks?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  /* Active nav link highlighting by current filename */
  const currentPage = (location.pathname.split('/').pop() || 'index.html');
  navLinks?.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      a.classList.add('is-active');
    }
  });

  /* Cursor glow */
  const glow = document.getElementById('cursorGlow');
  if (glow && !reduceMotion && window.matchMedia('(min-width: 861px)').matches) {
    window.addEventListener('mousemove', e => {
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
    }, { passive: true });
  } else if (glow) glow.style.display = 'none';

  /* Scroll reveal */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else { revealEls.forEach(el => el.classList.add('in-view')); }

  /* Stat counters */
  const statNums = document.querySelectorAll('.stat-num, .metric-num, .page-hero-num');
  const animateCount = el => {
    const target = parseInt(el.dataset.count, 10);
    if (Number.isNaN(target)) return;
    if (reduceMotion) { el.textContent = target; return; }
    const dur = 1400, start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(e * target);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (statNums.length) {
    const sio = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { animateCount(e.target); sio.unobserve(e.target); } });
    }, { threshold: 0.5 });
    statNums.forEach(el => sio.observe(el));
  }

  /* Tilt cards */
  if (!reduceMotion) {
    document.querySelectorAll('.tilt-card').forEach(card => {
      const inner = card.querySelector('.tilt-card-inner');
      if (!inner) return;
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        inner.style.transform = `rotateX(${(py - 0.5) * -8}deg) rotateY(${(px - 0.5) * 10}deg) translateZ(4px)`;
        inner.style.setProperty('--mx', `${px * 100}%`);
        inner.style.setProperty('--my', `${py * 100}%`);
      }, { passive: true });
      card.addEventListener('mouseleave', () => {
        inner.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0)';
      });
    });
  }

  /* Services carousel */
  const track = document.getElementById('carouselTrack');
  if (track) {
    const cards = Array.from(track.children);
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    const dotsWrap = document.getElementById('carouselDots');
    let active = Math.min(1, cards.length - 1);

    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot';
      dot.setAttribute('aria-label', `Go to service ${i + 1}`);
      dot.addEventListener('click', () => { active = i; render(); });
      dotsWrap.appendChild(dot);
    });
    const dots = Array.from(dotsWrap.children);

    function render() {
      const viewport = track.parentElement;
      cards.forEach((card, i) => {
        card.classList.toggle('is-active', i === active);
        card.classList.toggle('is-adjacent', Math.abs(i - active) === 1);
      });
      dots.forEach((d, i) => d.classList.toggle('is-active', i === active));
      prevBtn.disabled = active === 0;
      nextBtn.disabled = active === cards.length - 1;

      const cardEl = cards[active];
      const cardCenter = cardEl.offsetLeft + cardEl.offsetWidth / 2;
      const translate = viewport.clientWidth / 2 - cardCenter;
      track.style.transform = `translateX(${translate}px)`;
    }

    prevBtn.addEventListener('click', () => { if (active > 0) { active--; render(); } });
    nextBtn.addEventListener('click', () => { if (active < cards.length - 1) { active++; render(); } });
    cards.forEach((card, i) => {
      card.addEventListener('click', () => {
        if (i !== active && !card.querySelector('a')?.matches(':hover')) { active = i; render(); }
      });
    });
    window.addEventListener('resize', render);
    render();
  }

  /* FAQ accordion */
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    q?.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      document.querySelectorAll('.faq-item.is-open').forEach(other => {
        if (other !== item) {
          other.classList.remove('is-open');
          other.querySelector('.faq-a').style.maxHeight = null;
        }
      });
      item.classList.toggle('is-open', !isOpen);
      a.style.maxHeight = !isOpen ? a.scrollHeight + 'px' : null;
    });
  });

  /* Contact form — EmailJS */
  if (window.emailjs) {
    emailjs.init('nBzofd5kE32D4Cpx-');
  }

  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('formSubmit');
  const formView = document.getElementById('formView');
  const formSuccess = document.getElementById('formSuccess');

  contactForm?.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    submitBtn.innerHTML = '<span>Sending…</span>';
    submitBtn.disabled = true;

    emailjs.sendForm('default_service', 'template_kk7cka5', contactForm)
      .then(() => {
        formView.style.display = 'none';
        formSuccess.classList.add('visible');
        alert('Message sent! Thanks for reaching out — ETECHZY. will get back to you within 24 hours.');
      })
      .catch((err) => {
        submitBtn.innerHTML = '<span>Send Message</span><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8l10 0M8 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        submitBtn.disabled = false;
        alert('Something went wrong sending your message — please try again or email us directly.');
        console.error('EmailJS error:', err);
      });
  });
})();
