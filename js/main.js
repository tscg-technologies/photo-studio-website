/**
 * Photo Studio — Interactive Frontend Scripts (Vanilla ES6+)
 * Handles sticky header, mobile navigation, dropdowns, gallery filtering,
 * accessible lightbox, FAQ accordions, package pre-selection, and form validation.
 */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initDropdowns();
  initMobileNav();
  initGalleryAndLightbox();
  initFaqAccordions();
  initBookingForm();
  initContactForm();
});

/* ==========================================================================
   1. Sticky Header Scroll State
   ========================================================================== */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const updateScrollState = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  updateScrollState();
  window.addEventListener('scroll', updateScrollState, { passive: true });
}

/* ==========================================================================
   2. Desktop Dropdown Accessibility
   ========================================================================== */
function initDropdowns() {
  const dropdownItems = document.querySelectorAll('.nav-item--has-dropdown');
  if (!dropdownItems.length) return;

  dropdownItems.forEach((item) => {
    const trigger = item.querySelector('.nav-link');
    if (!trigger) return;

    trigger.addEventListener('click', (e) => {
      if (trigger.tagName === 'BUTTON') {
        e.preventDefault();
        const isOpen = item.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(isOpen));

        dropdownItems.forEach((other) => {
          if (other !== item) {
            other.classList.remove('is-open');
            const otherBtn = other.querySelector('.nav-link');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          }
        });
      }
    });
  });

  document.addEventListener('click', (e) => {
    dropdownItems.forEach((item) => {
      if (!item.contains(e.target)) {
        item.classList.remove('is-open');
        const btn = item.querySelector('.nav-link');
        if (btn && btn.tagName === 'BUTTON') {
          btn.setAttribute('aria-expanded', 'false');
        }
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      dropdownItems.forEach((item) => {
        item.classList.remove('is-open');
        const btn = item.querySelector('.nav-link');
        if (btn && btn.tagName === 'BUTTON') {
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  });
}

/* ==========================================================================
   3. Mobile Navigation Drawer
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.querySelector('.menu-toggle');
  const drawer = document.querySelector('.mobile-drawer');
  if (!toggleBtn || !drawer) return;

  const closeDrawer = () => {
    drawer.classList.remove('is-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  toggleBtn.addEventListener('click', () => {
    const willOpen = !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', willOpen);
    toggleBtn.setAttribute('aria-expanded', String(willOpen));
    drawer.setAttribute('aria-hidden', String(!willOpen));
    document.body.style.overflow = willOpen ? 'hidden' : '';
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
      toggleBtn.focus();
    }
  });
}

/* ==========================================================================
   4. Portfolio Category Filtering & Lightbox Gallery
   ========================================================================== */
function initGalleryAndLightbox() {
  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

  // Category Filtering
  if (filterBtns.length && galleryItems.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;

        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        galleryItems.forEach((item) => {
          const category = item.dataset.category || '';
          const matches = filter === 'all' || category === filter;
          item.hidden = !matches;
        });
      });
    });
  }

  // Lightbox Modal
  const lightbox = document.getElementById('gallery-lightbox');
  if (!lightbox || !galleryItems.length) return;

  const imgEl = lightbox.querySelector('.lightbox__img');
  const catEl = lightbox.querySelector('.lightbox__cat');
  const titleEl = lightbox.querySelector('.lightbox__title');
  const counterEl = lightbox.querySelector('.lightbox__counter');
  const prevBtn = lightbox.querySelector('.lightbox__nav--prev');
  const nextBtn = lightbox.querySelector('.lightbox__nav--next');
  const closeBtn = lightbox.querySelector('.lightbox__close');

  let activeIndex = 0;
  let lastTrigger = null;

  const getVisibleItems = () => galleryItems.filter((item) => !item.hidden);

  const renderSlide = (index) => {
    const visible = getVisibleItems();
    if (!visible.length) return;

    activeIndex = (index + visible.length) % visible.length;
    const item = visible[activeIndex];
    const thumb = item.querySelector('img');

    imgEl.src = item.dataset.full || (thumb ? thumb.src : '');
    imgEl.alt = thumb ? thumb.alt : 'Portfolio photograph';
    catEl.textContent = item.dataset.categoryLabel || item.dataset.category || '';
    titleEl.textContent = item.dataset.title || '';
    counterEl.textContent = `${activeIndex + 1} / ${visible.length}`;
  };

  const openLightbox = (triggerItem) => {
    const visible = getVisibleItems();
    const idx = visible.indexOf(triggerItem);
    if (idx === -1) return;

    lastTrigger = triggerItem;
    renderSlide(idx);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => renderSlide(activeIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => renderSlide(activeIndex + 1));
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', closeLightbox);
  }

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderSlide(activeIndex - 1);
    if (e.key === 'ArrowRight') renderSlide(activeIndex + 1);
  });
}

/* ==========================================================================
   5. FAQ Accordions
   ========================================================================== */
function initFaqAccordions() {
  const triggers = document.querySelectorAll('.faq-trigger');
  if (!triggers.length) return;

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isExpanded));
      panel.hidden = isExpanded;
    });
  });
}

/* ==========================================================================
   6. Booking Form Validation & Query Pre-Selection
   ========================================================================== */
function initBookingForm() {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const dateInput = form.querySelector('#preferred-date');
  const serviceSelect = form.querySelector('#photography-service');
  const packageSelect = form.querySelector('#photography-package');
  const alertBox = document.getElementById('booking-alert');

  // Set minimum selectable date to today
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  // Pre-fill service or package from URL parameters
  const params = new URLSearchParams(window.location.search);
  const serviceParam = params.get('service');
  const packageParam = params.get('package');

  if (serviceParam && serviceSelect) {
    const match = Array.from(serviceSelect.options).find(
      (opt) => opt.value.toLowerCase() === serviceParam.toLowerCase()
    );
    if (match) serviceSelect.value = match.value;
  }

  if (packageParam && packageSelect) {
    const match = Array.from(packageSelect.options).find(
      (opt) => opt.value.toLowerCase() === packageParam.toLowerCase()
    );
    if (match) packageSelect.value = match.value;
  }

  const setFieldError = (field, message) => {
    const errorEl = document.getElementById(`${field.id}-error`);
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      if (errorEl) errorEl.textContent = message;
    } else {
      field.removeAttribute('aria-invalid');
      if (errorEl) errorEl.textContent = '';
    }
  };

  const validateField = (field) => {
    const val = field.value.trim();

    switch (field.id) {
      case 'customer-name':
        if (val.length < 2) return 'Please enter your full name (at least 2 characters).';
        return '';

      case 'email-address': {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(val)) return 'Please enter a valid email address.';
        return '';
      }

      case 'demo-phone': {
        const digits = val.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) {
          return 'Please enter a valid demo phone number (7–15 digits).';
        }
        return '';
      }

      case 'photography-service':
        if (!val) return 'Please select a photography service.';
        return '';

      case 'preferred-date': {
        if (!val) return 'Please choose a preferred photoshoot date.';
        if (dateInput.min && val < dateInput.min) {
          return 'Preferred date cannot be in the past.';
        }
        return '';
      }

      case 'preferred-time':
        if (!val) return 'Please select a preferred session time.';
        return '';

      case 'participants': {
        const num = Number(val);
        if (!val || Number.isNaN(num) || num < 1 || num > 500) {
          return 'Please enter between 1 and 500 participants.';
        }
        return '';
      }

      default:
        return '';
    }
  };

  // Clear or update error on blur/input
  const validatedIds = [
    'customer-name',
    'email-address',
    'demo-phone',
    'photography-service',
    'preferred-date',
    'preferred-time',
    'participants',
  ];

  validatedIds.forEach((id) => {
    const field = document.getElementById(id);
    if (!field) return;
    field.addEventListener('blur', () => {
      setFieldError(field, validateField(field));
    });
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') {
        setFieldError(field, validateField(field));
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;
    let errorCount = 0;

    validatedIds.forEach((id) => {
      const field = document.getElementById(id);
      if (!field) return;
      const err = validateField(field);
      setFieldError(field, err);
      if (err) {
        errorCount += 1;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (errorCount > 0) {
      if (alertBox) {
        alertBox.hidden = false;
        alertBox.className = 'form-alert form-alert--error';
        alertBox.innerHTML = `<strong>Please review your booking details.</strong> ${errorCount} required field${errorCount > 1 ? 's need' : ' needs'} attention below.`;
      }
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Build demo confirmation summary
    const name = document.getElementById('customer-name').value.trim();
    const email = document.getElementById('email-address').value.trim();
    const service = serviceSelect.value;
    const pkg = packageSelect ? packageSelect.value : 'Standard Consultation';
    const date = dateInput.value;
    const time = document.getElementById('preferred-time').value;
    const count = document.getElementById('participants').value;
    const refCode = `PS-${Math.floor(100000 + Math.random() * 900000)}`;

    if (alertBox) {
      alertBox.hidden = false;
      alertBox.className = 'form-alert form-alert--success';
      alertBox.innerHTML = `
        <strong>Demo Booking Request Confirmed (${refCode})</strong>
        <p style="margin: 0.5rem 0 0;">
          Thank you, <strong>${escapeHtml(name)}</strong>! Your illustrative booking request for
          <strong>${escapeHtml(service)}</strong> (${escapeHtml(pkg)}) on
          <strong>${escapeHtml(date)}</strong> at <strong>${escapeHtml(time)}</strong> for
          <strong>${escapeHtml(count)}</strong> participant(s) has been recorded in this frontend demo.
          A studio producer would reach out to <strong>${escapeHtml(email)}</strong> within 24 hours.
        </p>
      `;
      alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    form.reset();
    if (dateInput && dateInput.min) {
      // keep min attribute intact
    }
  });
}

/* ==========================================================================
   7. Contact Form Validation
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const alertBox = document.getElementById('contact-alert');
  const fields = ['contact-name', 'contact-email', 'contact-subject', 'contact-message'];

  const setError = (el, msg) => {
    const errEl = document.getElementById(`${el.id}-error`);
    if (msg) {
      el.setAttribute('aria-invalid', 'true');
      if (errEl) errEl.textContent = msg;
    } else {
      el.removeAttribute('aria-invalid');
      if (errEl) errEl.textContent = '';
    }
  };

  const check = (el) => {
    const v = el.value.trim();
    if (el.id === 'contact-name' && v.length < 2) return 'Please enter your name.';
    if (el.id === 'contact-email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      return 'Please enter a valid email address.';
    }
    if (el.id === 'contact-subject' && v.length < 3) return 'Please enter a subject.';
    if (el.id === 'contact-message' && v.length < 10) {
      return 'Please enter a message (at least 10 characters).';
    }
    return '';
  };

  fields.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur', () => setError(el, check(el)));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;
    let errors = 0;

    fields.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const err = check(el);
      setError(el, err);
      if (err) {
        errors += 1;
        if (!firstInvalid) firstInvalid = el;
      }
    });

    if (errors > 0) {
      if (alertBox) {
        alertBox.hidden = false;
        alertBox.className = 'form-alert form-alert--error';
        alertBox.innerHTML = '<strong>Unable to send inquiry.</strong> Please fix the highlighted fields below.';
      }
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const sender = document.getElementById('contact-name').value.trim();
    if (alertBox) {
      alertBox.hidden = false;
      alertBox.className = 'form-alert form-alert--success';
      alertBox.innerHTML = `
        <strong>Message Sent (Demo Confirmation)</strong>
        <p style="margin: 0.45rem 0 0;">
          Thank you, ${escapeHtml(sender)}. Your inquiry has been validated in this frontend demo. No external email was transmitted.
        </p>
      `;
    }
    form.reset();
  });
}

/* Helper to safely escape user input before rendering in confirmation UI */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
