/* ==========================================================================
   CHÂTEAU VALENTINE — Interactive Estate Experience
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  /* ------------------------------------------------------------------------
     1. Sticky Navbar & Active Section Highlighting
     ------------------------------------------------------------------------ */
  const handleScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeId = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
        });
      });
    },
    { rootMargin: '-45% 0px -45% 0px' }
  );

  sections.forEach((section) => sectionObserver.observe(section));

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const closeMenu = () => {
    hamburger.classList.remove('active');
    navMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      closeMenu();
    }
  });

  /* ------------------------------------------------------------------------
     3. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((el) => revealObserver.observe(el));

  /* ------------------------------------------------------------------------
     4. Animated Heritage Counters
     ------------------------------------------------------------------------ */
  const counters = document.querySelectorAll('.counter');
  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const duration = 1600;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = current.toLocaleString();
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString();
      }
    };

    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));

  /* ------------------------------------------------------------------------
     5. Gallery Category Filtering & Lightbox Modal
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.filter;
      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      galleryItems.forEach((item) => {
        const match = category === 'all' || item.dataset.category === category;
        item.classList.toggle('hidden', !match);
      });
    });
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let visibleGallery = [];
  let currentLightboxIndex = 0;

  const renderLightboxSlide = (index) => {
    if (!visibleGallery.length) return;
    currentLightboxIndex = (index + visibleGallery.length) % visibleGallery.length;
    const item = visibleGallery[currentLightboxIndex];
    const img = item.querySelector('img');
    const title = item.querySelector('h4')?.textContent || img.alt;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = title;
  };

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      visibleGallery = galleryItems.filter((el) => !el.classList.contains('hidden'));
      const clickedIndex = visibleGallery.indexOf(item);
      renderLightboxSlide(clickedIndex);
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  };

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => renderLightboxSlide(currentLightboxIndex - 1));
  lightboxNext.addEventListener('click', () => renderLightboxSlide(currentLightboxIndex + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightboxSlide(currentLightboxIndex - 1);
    if (e.key === 'ArrowRight') renderLightboxSlide(currentLightboxIndex + 1);
  });

  /* ------------------------------------------------------------------------
     6. Venue & Package Pre-Selection into Booking Form
     ------------------------------------------------------------------------ */
  const venueSelect = document.getElementById('venueChoice');
  const packageSelect = document.getElementById('packageChoice');
  const bookingSection = document.getElementById('booking');

  document.querySelectorAll('.inquire-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenVenue = btn.dataset.venue;
      if (chosenVenue && venueSelect) {
        venueSelect.value = chosenVenue;
      }
      bookingSection.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('fullName')?.focus({ preventScroll: true });
    });
  });

  document.querySelectorAll('.package-select').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenPkg = btn.dataset.package;
      if (chosenPkg && packageSelect) {
        packageSelect.value = chosenPkg;
      }
      bookingSection.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('fullName')?.focus({ preventScroll: true });
    });
  });

  /* ------------------------------------------------------------------------
     7. Booking Inquiry Form Validation & Submission Feedback
     ------------------------------------------------------------------------ */
  const bookingForm = document.getElementById('booking-form');
  const feedback = document.getElementById('form-feedback');
  const dateInput = document.getElementById('eventDate');

  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    feedback.className = 'form-feedback';

    const name = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const eventDate = document.getElementById('eventDate').value;
    const guestCount = document.getElementById('guestCount').value;

    if (!name || !email || !eventDate || !guestCount) {
      feedback.textContent = 'Please complete your name, email, preferred date, and estimated guest count.';
      feedback.classList.add('error');
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid) {
      feedback.textContent = 'Please enter a valid email address so our concierge can reply.';
      feedback.classList.add('error');
      return;
    }

    const chosenVenue = venueSelect.value;
    feedback.textContent = `Thank you, ${name}. Your private tour request for ${eventDate} (${chosenVenue}) has been received—our Senior Event Director will contact you at ${email} within 24 hours.`;
    feedback.classList.add('success');
    bookingForm.reset();
  });

  /* ------------------------------------------------------------------------
     8. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
