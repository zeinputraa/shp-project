/**
 * Science for Humanity Press (SHP) — Main JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initCatalogueCarousel();
  initNewsletterValidation();
  initEthicsSidebar();
  initFilterModal();
});

/**
 * 1. Mobile Navigation Toggle
 */
function initMobileNav() {
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (!navToggle || !navMenu) return;

  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.contains('open');
    if (isOpen) {
      navMenu.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    } else {
      navMenu.classList.add('open');
      navToggle.classList.add('open');
      navToggle.setAttribute('aria-expanded', 'true');
    }
  });

  // Close nav when clicking on a link
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/**
 * 2. Catalogue Carousel Slider
 */
function initCatalogueCarousel() {
  const track = document.querySelector('.carousel-track');
  const cards = document.querySelectorAll('.catalogue-card');
  const prevBtn = document.querySelector('.carousel-nav-btn.prev');
  const nextBtn = document.querySelector('.carousel-nav-btn.next');
  const dotsContainer = document.querySelector('.carousel-dots');

  if (!track || cards.length === 0) return;

  let currentIndex = 0;

  function getCardsPerPage() {
    const width = window.innerWidth;
    if (width <= 1024) return 1;
    return 2;
  }

  function getMaxIndex() {
    const cardsPerPage = getCardsPerPage();
    return Math.max(0, cards.length - cardsPerPage);
  }

  function createDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    const maxIndex = getMaxIndex();
    
    // Create dots equal to max positions + 1
    for (let i = 0; i <= maxIndex; i++) {
      const dot = document.createElement('button');
      dot.classList.add('dot');
      if (i === currentIndex) dot.classList.add('active');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }
  }

  function updateCarousel() {
    const card = cards[0];
    const gap = 24; // var(--space-4)
    const cardWidth = card.getBoundingClientRect().width;
    const moveAmount = (cardWidth + gap) * currentIndex;

    track.style.transform = `translateX(-${moveAmount}px)`;

    // Update buttons state
    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= getMaxIndex();

    // Update active dot
    if (dotsContainer) {
      const dots = dotsContainer.querySelectorAll('.dot');
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentIndex);
      });
    }
  }

  function goToSlide(index) {
    const maxIndex = getMaxIndex();
    currentIndex = Math.max(0, Math.min(index, maxIndex));
    updateCarousel();
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentIndex > 0) goToSlide(currentIndex - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentIndex < getMaxIndex()) goToSlide(currentIndex + 1);
    });
  }

  // Handle Window Resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (currentIndex > getMaxIndex()) {
        currentIndex = getMaxIndex();
      }
      createDots();
      updateCarousel();
    }, 150);
  });

  // Touch / Swipe support for Mobile
  let startX = 0;
  let currentTranslate = 0;
  let isDragging = false;

  track.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    isDragging = true;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const endX = e.changedTouches[0].clientX;
    const diffX = startX - endX;

    if (Math.abs(diffX) > 40) {
      if (diffX > 0) {
        // Swipe left -> next
        if (currentIndex < getMaxIndex()) goToSlide(currentIndex + 1);
      } else {
        // Swipe right -> prev
        if (currentIndex > 0) goToSlide(currentIndex - 1);
      }
    }
  }, { passive: true });

  // Initial setup
  createDots();
  updateCarousel();
}

/**
 * 3. Newsletter Email Validation
 */
function initNewsletterValidation() {
  const form = document.querySelector('.newsletter-form');
  const input = document.querySelector('.newsletter-input');
  const feedback = document.querySelector('.newsletter-feedback');

  if (!form || !input || !feedback) return;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value.trim();

    if (!val) {
      showFeedback('Email tidak boleh kosong.', 'error');
      return;
    }

    if (!emailRegex.test(val)) {
      showFeedback('Format email tidak valid. Masukkan email yang benar.', 'error');
      return;
    }

    // Success
    showFeedback('Terima kasih! Email Anda telah terdaftar.', 'success');
    input.value = '';
  });

  input.addEventListener('input', () => {
    input.classList.remove('error');
    feedback.style.display = 'none';
    feedback.className = 'newsletter-feedback';
  });

  function showFeedback(msg, type) {
    feedback.textContent = msg;
    feedback.className = `newsletter-feedback ${type}`;
    feedback.style.display = 'block';

    if (type === 'error') {
      input.classList.add('error');
    } else {
      input.classList.remove('error');
    }
  }
}

/**
 * 4. Publishing Ethics Sidebar Interactivity
 */
function initEthicsSidebar() {
  const tocLinks = document.querySelectorAll('.toc-link');
  const articles = document.querySelectorAll('.ethics-content-area .article-card');

  if (tocLinks.length === 0 || articles.length === 0) return;

  tocLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();

      // Remove active from all links
      tocLinks.forEach(l => l.classList.remove('active'));
      // Add active to current link
      link.classList.add('active');

      const targetId = link.getAttribute('href').replace('#', '');
      
      // Toggle visibility of the articles
      articles.forEach(article => {
        if (article.id === targetId) {
          article.style.display = 'block';
          article.classList.add('active-section');
          article.classList.remove('hidden-section');
        } else {
          article.style.display = 'none';
          article.classList.remove('active-section');
          article.classList.add('hidden-section');
        }
      });

      // Smooth scroll back to top of the content area if on mobile/tablet view
      if (window.innerWidth <= 1023) {
        const layout = document.querySelector('.ethics-layout');
        if (layout) {
          layout.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });
}

/**
 * 5. Filter Modal Interactivity (Iterasi 4)
 */
function initFilterModal() {
  const filterBtn   = document.getElementById('filterBtn');
  const filterModal = document.getElementById('filterModal');
  const modalClose  = document.getElementById('modalClose');
  const showResults = document.getElementById('showResults');

  if (!filterBtn || !filterModal || !modalClose || !showResults) return;

  function openModal() {
    filterModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeModal() {
    filterModal.classList.remove('is-open');
    document.body.style.overflow = '';
    filterBtn.focus();
  }

  filterBtn.addEventListener('click', openModal);
  modalClose.addEventListener('click', closeModal);
  showResults.addEventListener('click', closeModal);

  filterModal.addEventListener('click', (e) => {
    if (e.target === filterModal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && filterModal.classList.contains('is-open')) {
      closeModal();
    }
  });

  // Toggle checklist article type
  const checklistItems = filterModal.querySelectorAll('.checklist-item');
  checklistItems.forEach(item => {
    item.addEventListener('click', () => {
      item.classList.toggle('checked');
    });
  });

  // Toggle tag pills subject
  const tagPills = filterModal.querySelectorAll('.tag-pill');
  tagPills.forEach(pill => {
    pill.addEventListener('click', () => {
      pill.classList.toggle('active');
    });
  });
}

