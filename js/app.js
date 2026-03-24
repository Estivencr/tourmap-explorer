/**
 * TourMap Explorer — Main Application Module
 * Bootstraps the app, wires up event listeners and global utilities.
 */

/* ─── Toast Notification ──────────────────────────────────────── */
const Toast = (() => {
  let timer = null;

  function show(message, duration = 3000) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('visible'), duration);
  }

  return { show };
})();

/* ─── App Bootstrap ───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {

  /* 1. Load destinations data */
  try {
    await Destinations.load();
  } catch (err) {
    console.error('Error loading destinations:', err);
    const grid = document.getElementById('destinations-grid');
    if (grid) grid.innerHTML = '<p class="error-msg">Error al cargar los destinos. Por favor, recarga la página.</p>';
    return;
  }

  /* 2. Init itinerary (loads from localStorage) */
  Itinerary.init();

  /* 3. Render initial grid */
  Destinations.renderGrid();

  /* ─── Filter Buttons ───────────────────────────────────────── */
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      Destinations.setCategory(btn.dataset.category);
    });
  });

  /* ─── Search Bar ───────────────────────────────────────────── */
  const searchInput  = document.getElementById('search-input');
  const searchClear  = document.getElementById('search-clear');

  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const q = searchInput.value.trim();
        Destinations.setSearch(q);
        if (searchClear) searchClear.hidden = q.length === 0;
      }, 200);
    });
  }

  if (searchClear) {
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchClear.hidden = true;
      Destinations.setSearch('');
      searchInput.focus();
    });
  }

  // Header search (hero version) — with debounce to avoid excessive re-renders
  const heroSearch = document.getElementById('hero-search');
  if (heroSearch) {
    let heroDebounceTimer;
    heroSearch.addEventListener('input', () => {
      clearTimeout(heroDebounceTimer);
      heroDebounceTimer = setTimeout(() => {
        const q = heroSearch.value.trim();
        if (searchInput) {
          searchInput.value = q;
          if (searchClear) searchClear.hidden = q.length === 0;
        }
        Destinations.setSearch(q);
      }, 200);
    });
  }

  /* ─── Modal Close ──────────────────────────────────────────── */
  const modal     = document.getElementById('destination-modal');
  const closeBtn  = document.getElementById('modal-close');
  const overlay   = document.getElementById('modal-overlay');

  if (closeBtn)  closeBtn.addEventListener('click',  Destinations.closeModal);
  if (overlay)   overlay.addEventListener('click',   Destinations.closeModal);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      Destinations.closeModal();
    }
  });

  /* ─── Itinerary Panel Toggle (mobile) ─────────────────────── */
  const itinToggle   = document.getElementById('itinerary-toggle');
  const itinPanel    = document.getElementById('itinerary-panel');
  const itinClose    = document.getElementById('itinerary-close');
  const itinBackdrop = document.getElementById('itinerary-backdrop');

  function openItineraryPanel() {
    itinPanel.classList.add('open');
    itinToggle.setAttribute('aria-expanded', 'true');
    if (itinBackdrop) {
      itinBackdrop.hidden = false;
      itinBackdrop.classList.add('visible');
    }
  }

  function closeItineraryPanel() {
    itinPanel.classList.remove('open');
    if (itinToggle) itinToggle.setAttribute('aria-expanded', 'false');
    if (itinBackdrop) {
      itinBackdrop.classList.remove('visible');
      itinBackdrop.hidden = true;
    }
  }

  if (itinToggle && itinPanel) {
    itinToggle.addEventListener('click', () => {
      if (itinPanel.classList.contains('open')) {
        closeItineraryPanel();
      } else {
        openItineraryPanel();
      }
    });
  }
  if (itinClose && itinPanel) {
    itinClose.addEventListener('click', closeItineraryPanel);
  }
  if (itinBackdrop) {
    itinBackdrop.addEventListener('click', closeItineraryPanel);
  }

  /* ─── Smooth Scroll Navigation ─────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ─── Header Scroll Effect ──────────────────────────────────── */
  const header = document.getElementById('site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ─── CTA Button (Hero) ─────────────────────────────────────── */
  const ctaBtn = document.getElementById('cta-explore');
  if (ctaBtn) {
    ctaBtn.addEventListener('click', () => {
      document.getElementById('destinations')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ─── Mobile Nav Toggle ─────────────────────────────────────── */
  const navToggle  = document.getElementById('nav-toggle');
  const navMenu    = document.getElementById('nav-menu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    });
    // Close nav when a link is clicked
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ─── Clear Itinerary Button ────────────────────────────────── */
  const clearBtn = document.getElementById('itinerary-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('¿Limpiar todo el itinerario?')) {
        Itinerary.clear();
      }
    });
  }
});
