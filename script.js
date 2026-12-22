/**
 * ANICHA MEDIA — Dark Luxury & Scrolling Animations
 */

document.addEventListener('DOMContentLoaded', () => {

  // 1. Scroll Progress Indicator & Parallax
  const scrollProgress = document.getElementById('scrollProgress');
  const archImage = document.querySelector('.arch-image');
  const parallaxImg = document.querySelector('.parallax-img');

  window.addEventListener('scroll', () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (totalHeight > 0 && scrollProgress) {
      const progress = (window.scrollY / totalHeight) * 100;
      scrollProgress.style.width = `${progress}%`;
    }

    // Subtle gentle parallax for Hero arch & People image
    const scrolled = window.scrollY;
    if (archImage && scrolled < window.innerHeight) {
      archImage.style.transform = `scale(1.05) translateY(${scrolled * 0.08}px)`;
    }
  }, { passive: true });

  // 2. Intersection Observer for Scroll Reveal Animations
  const revealElements = document.querySelectorAll('.reveal-fade');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.05,
    rootMargin: '50px 0px 50px 0px'
  });

  revealElements.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 50 && rect.bottom > -50) {
      el.classList.add('is-revealed');
    } else {
      revealObserver.observe(el);
    }
  });

  // Enable hidden animation state only after checking initial visibility
  document.documentElement.classList.add('js-ready');

  // 3. Mobile Menu Toggle
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (mobileMenuToggle && mobileMenu) {
    mobileMenuToggle.addEventListener('click', () => {
      const hidden = mobileMenu.classList.toggle('hidden');
      mobileMenuToggle.setAttribute('aria-expanded', String(!hidden));
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Interactive Contact Modal
  const modal = document.getElementById('contactModal');
  const openButtons = document.querySelectorAll('.open-modal-btn, [data-service]');
  const closeBtn = document.getElementById('closeModalBtn');
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  let opener;
  function openModal(button) {
    opener = button;
    formSuccess.classList.add('hidden');
    contactForm.classList.remove('hidden');
    modal.showModal();
    document.body.style.overflow = 'hidden';
    if (button.dataset.service) {
      const project = document.getElementById('clientProject');
      project.value = button.dataset.service;
      project.focus();
    } else {
      document.getElementById('clientName').focus();
    }
  }

  openButtons.forEach(button => button.addEventListener('click', () => openModal(button)));
  closeBtn.addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close();
  });
  // Escape closes the native dialog and fires the same close event.
  modal.addEventListener('close', () => {
    document.body.style.overflow = '';
    opener?.focus();
  });

  // Web3Forms
  const formError = document.getElementById('formError');
  if (contactForm && formSuccess) {
    const contactField = document.getElementById('clientContact');
    contactField.addEventListener('input', () => contactField.setCustomValidity(''));

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const contactValue = contactField.value.trim();
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue);
      const isPhone = /^[+\d\s().-]+$/.test(contactValue) && contactValue.replace(/\D/g, '').length >= 9;
      if (!isEmail && !isPhone) {
        contactField.setCustomValidity('Podaj poprawny adres e-mail lub numer telefonu.');
        contactField.reportValidity();
        return;
      }

      // Storage can be blocked by the browser; the form must still send
      let variant = 'direct';
      try {
        variant = sessionStorage.getItem('anicha_variant') || 'direct';
      } catch (err) { /* keep default */ }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : 'Wyślij zaproszenie do rozmowy →';
      const accessKey = document.getElementById('web3formsKey')?.value?.trim() || '';

      if (formError) {
        formError.classList.add('hidden');
        formError.textContent = '';
      }

      const leadData = {
        access_key: accessKey,
        subject: 'Nowe zapytanie ze strony Anicha Media',
        from_name: 'Anicha Media — Formularz WWW',
        name: document.getElementById('clientName')?.value || '',
        project: document.getElementById('clientProject')?.value || '',
        contact: contactValue,
        message: document.getElementById('clientMessage')?.value || '',
        variant,
        date: new Date().toISOString()
      };

      if (contactForm.elements.botcheck.checked) {
        leadData.botcheck = contactForm.elements.botcheck.value;
      }

      if (submitBtn) {
        submitBtn.textContent = 'Wysyłanie...';
        submitBtn.disabled = true;
      }

      if (!accessKey || accessKey === 'TUTAJ_WKLEJ_KLUCZ_WEB3FORMS') {
        if (formError) {
          formError.textContent = 'Formularz wymaga jeszcze podpięcia klucza Web3Forms. Napisz bezpośrednio na kontakt@anichamedia.pl lub zadzwoń: +48 664 899 988.';
          formError.classList.remove('hidden');
        }
        if (submitBtn) {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
        }
        return;
      }

      contactForm.inert = true;
      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(leadData)
        });
        const result = await response.json();

        if (response.ok && result.success) {
          contactForm.classList.add('hidden');
          formSuccess.classList.remove('hidden');
          contactForm.reset();
          if (modal.open) formSuccess.focus();
          contactForm.dispatchEvent(new Event('lead-success'));
        } else {
          throw new Error(result.message || 'Nie udało się wysłać wiadomości.');
        }
      } catch (err) {
        if (formError) {
          formError.textContent = 'Nie udało się wysłać formularza. Napisz proszę na kontakt@anichamedia.pl lub zadzwoń: +48 664 899 988.';
          formError.classList.remove('hidden');
        }
      } finally {
        contactForm.inert = false;
        if (submitBtn) {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
        }
      }
    });
  }

  // 5. Section 04 Stories Gallery Switcher
  const stories = document.querySelectorAll('#stories .story');
  let currentStory = 0;
  const pagination = document.getElementById('storyPagination');
  const thumbBtns = document.querySelectorAll('.story-thumb-btn');
  const nextBtn = document.getElementById('nextStoryBtn');

  function setStory(index) {
    currentStory = index;
    stories.forEach((story, i) => { story.hidden = i !== index; });
    const format = number => String(number).padStart(2, '0');
    pagination.textContent = `${format(index + 1)} / ${format(stories.length)}`;

    thumbBtns.forEach((btn, i) => {
      btn.setAttribute('aria-pressed', String(i === index));
      if (i === index) {
        btn.classList.add('active');
        btn.style.borderColor = '#111311';
        btn.style.opacity = '1';
      } else {
        btn.classList.remove('active');
        btn.style.borderColor = 'rgba(17, 19, 17, 0.25)';
        btn.style.opacity = '0.7';
      }
    });
  }

  setStory(0);
  document.getElementById('storyControls').classList.replace('hidden', 'flex');
  thumbBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-index'), 10);
      setStory(idx);
    });
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const nextIdx = (currentStory + 1) % stories.length;
      setStory(nextIdx);
    });
  }

  // 6. Campaign Variant (?v=a/b/c) & Conversion Click Tracking (Vercel Analytics + LocalStorage)
  try {
    const params = new URLSearchParams(window.location.search);
    const variant = params.get('v') || params.get('utm_campaign');
    if (variant) {
      sessionStorage.setItem('anicha_variant', variant);
    }

    const trackEvent = (name, extra = {}) => {
      const activeVariant = sessionStorage.getItem('anicha_variant') || 'direct';
      if (typeof window.va === 'function') {
        window.va('event', { name, variant: activeVariant, ...extra });
      }
      const events = JSON.parse(localStorage.getItem('anicha_events') || '[]');
      events.push({ name, variant: activeVariant, ...extra, date: new Date().toISOString() });
      localStorage.setItem('anicha_events', JSON.stringify(events));
    };

    document.querySelectorAll('a[href^="tel:"]').forEach(el => {
      el.addEventListener('click', () => trackEvent('phone_click'));
    });
    document.querySelectorAll('a[href*="wa.me"]').forEach(el => {
      el.addEventListener('click', () => trackEvent('whatsapp_click'));
    });
    document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
      el.addEventListener('click', () => trackEvent('email_click'));
    });
    if (contactForm) {
      contactForm.addEventListener('lead-success', () => trackEvent('lead_submit'));
    }
  } catch (err) {
    console.warn('Analytics tracking unavailable:', err);
  }

});
