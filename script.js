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
  });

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
      mobileMenu.classList.toggle('hidden');
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });
  }

  // 4. Interactive Contact Modal
  const modal = document.getElementById('contactModal');
  const openButtons = document.querySelectorAll('.open-modal-btn');
  const closeBtn = document.getElementById('closeModalBtn');
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  function openModal() {
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal() {
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
      setTimeout(() => {
        if (formSuccess && contactForm) {
          formSuccess.classList.add('hidden');
          contactForm.classList.remove('hidden');
        }
      }, 300);
    }
  }

  window.openModal = openModal;
  window.closeModal = closeModal;

  window.openServiceInquiry = function(serviceName) {
    openModal();
    const projInput = document.getElementById('clientProject');
    if (projInput) {
      projInput.value = serviceName;
      projInput.focus();
    }
  };

  openButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
      closeModal();
    }
  });

  // Form submission handling & LocalStorage lead capture
  if (contactForm && formSuccess) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : 'Wyślij zaproszenie do rozmowy →';
      
      const leadData = {
        name: document.getElementById('clientName')?.value || '',
        project: document.getElementById('clientProject')?.value || '',
        contact: document.getElementById('clientContact')?.value || '',
        message: document.getElementById('clientMessage')?.value || '',
        date: new Date().toISOString()
      };

      try {
        const existingLeads = JSON.parse(localStorage.getItem('anicha_leads') || '[]');
        existingLeads.push(leadData);
        localStorage.setItem('anicha_leads', JSON.stringify(existingLeads));
        console.log('Nowe zapytanie zapisane lokalnie:', leadData);
      } catch (err) {
        console.warn('LocalStorage unavailable:', err);
      }

      if (submitBtn) {
        submitBtn.textContent = 'Wysyłanie...';
        submitBtn.disabled = true;
      }

      setTimeout(() => {
        contactForm.classList.add('hidden');
        formSuccess.classList.remove('hidden');
        contactForm.reset();
        if (submitBtn) {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
        }
      }, 500);
    });
  }

  // 5. Section 04 Stories Gallery Switcher
  const stories = [
    {
      title: "Om Shala — studio jogi, które odnalazło swój głos.",
      subhead: "Kompleksowa strona internetowa, tożsamość wizualna i system zapisów na zajęcia jogi dla studia Om Shala prowadzonego przez Kaję.",
      image: "assets/omshala-site.png",
      quote: "„Więcej niż strona www. Om Shala wreszcie oddaje w sieci tę samą ciszę i spokój, które czuć u nas na macie.”",
      author: "— Kaja, Założycielka Om Shala",
      link: "https://omshala.pl",
      linkText: "Zobacz omshala.pl →"
    },
    {
      title: "Nadmorska przystań ciszy i jogi.",
      subhead: "Kompleksowa strona internetowa i storytelling wizualny zapełniający turnusy w 14 dni od publikacji.",
      image: "assets/project-coastal.jpg",
      quote: "„Podejście Anicha to jak głęboki oddech. Nowa strona oddaje ducha naszego miejsca w 100%.”",
      author: "— Marek, Założyciel Coastal Sanctuary",
      link: "#contact",
      linkText: "Zapytaj o podobny projekt →"
    },
    {
      title: "Kameralna pracownia ceramiki i herbaty.",
      subhead: "Budowa tożsamości marki, harmonijne social media oraz wysoka pozycja w wyszukiwarkach AI.",
      image: "assets/project-ceramic.jpg",
      quote: "„Odwiedzają nas dokładnie ci ludzie, z którymi chcemy dzielić tę przestrzeń. Pięknie i skutecznie.”",
      author: "— Anna, Właścicielka Wabi-Sabi Studio",
      link: "#contact",
      linkText: "Zapytaj o podobny projekt →"
    }
  ];

  let currentStory = 0;
  const mainImage = document.getElementById('mainStoryImage');
  const headline = document.getElementById('storyHeadline');
  const subhead = document.getElementById('storySubhead');
  const quote = document.getElementById('storyQuote');
  const author = document.getElementById('storyAuthor');
  const pagination = document.getElementById('storyPagination');
  const thumbBtns = document.querySelectorAll('.story-thumb-btn');
  const nextBtn = document.getElementById('nextStoryBtn');

  function setStory(index) {
    currentStory = index;
    const s = stories[index];

    if (mainImage) {
      mainImage.style.opacity = '0.3';
      setTimeout(() => {
        mainImage.src = s.image;
        mainImage.style.opacity = '1';
      }, 200);
    }

    if (headline) headline.textContent = s.title;
    if (subhead) subhead.textContent = s.subhead;
    if (quote) quote.textContent = s.quote;
    if (author) author.textContent = s.author;
    if (pagination) pagination.textContent = `0${index + 1} / 03`;
    const storyLink = document.getElementById('storyLink');
    if (storyLink && s.link) {
      storyLink.href = s.link;
      storyLink.textContent = s.linkText;
    }

    thumbBtns.forEach((btn, i) => {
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
      contactForm.addEventListener('submit', () => trackEvent('lead_submit'));
    }
  } catch (err) {
    console.warn('Analytics tracking unavailable:', err);
  }

});
