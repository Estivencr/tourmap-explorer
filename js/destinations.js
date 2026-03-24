/**
 * TourMap Explorer — Destinations Module
 * Handles loading, filtering and rendering destination cards.
 */

const Destinations = (() => {
  let allDestinations = [];
  let filteredDestinations = [];
  let activeCategory = 'all';
  let searchQuery = '';
  let lastFocusedElement = null;

  const categoryColors = {
    'Aventura':     { bg: '#FF6B35', light: '#FFF0EA' },
    'Cultura':      { bg: '#004E89', light: '#E6EFF7' },
    'Playa':        { bg: '#00B4D8', light: '#E0F7FB' },
    'Gastronomía':  { bg: '#E63946', light: '#FCE8E9' },
    'Naturaleza':   { bg: '#1A936F', light: '#E3F5EF' },
  };

  /**
   * Fetch destinations from JSON file.
   */
  async function load() {
    const response = await fetch('data/destinations.json');
    if (!response.ok) throw new Error('No se pudo cargar destinations.json');
    const data = await response.json();
    // Featured destinations always appear first
    allDestinations = [...data].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    filteredDestinations = [...allDestinations];
    return allDestinations;
  }

  /**
   * Apply active category filter and search query.
   */
  function applyFilters() {
    filteredDestinations = allDestinations.filter(dest => {
      const matchesCategory =
        activeCategory === 'all' || dest.category.includes(activeCategory);
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        dest.name.toLowerCase().includes(q) ||
        dest.country.toLowerCase().includes(q) ||
        dest.city.toLowerCase().includes(q) ||
        dest.shortDescription.toLowerCase().includes(q) ||
        dest.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }

  /**
   * Set active category and re-render.
   */
  function setCategory(category) {
    activeCategory = category;
    applyFilters();
    renderGrid();
    updateFilterButtons();
  }

  /**
   * Set search query and re-render.
   */
  function setSearch(query) {
    searchQuery = query;
    applyFilters();
    renderGrid();
  }

  /**
   * Build star rating HTML.
   */
  function starsHTML(rating) {
    const full  = Math.floor(rating);
    const half  = rating % 1 >= 0.5;
    const empty = 5 - full - (half ? 1 : 0);
    return (
      '<span class="stars" aria-label="' + rating + ' de 5 estrellas">' +
      '<span class="star full">★</span>'.repeat(full) +
      (half ? '<span class="star half">★</span>' : '') +
      '<span class="star empty">★</span>'.repeat(empty) +
      '<span class="rating-value">' + rating.toFixed(1) + '</span>' +
      '</span>'
    );
  }

  /**
   * Build category badge HTML for a single category string.
   */
  function badgeHTML(cat) {
    const colors = categoryColors[cat] || { bg: '#999', light: '#eee' };
    return `<span class="badge" style="background:${colors.light};color:${colors.bg};border:1px solid ${colors.bg}22">${cat}</span>`;
  }

  /**
   * Build a single destination card HTML.
   */
  function cardHTML(dest) {
    const badges = dest.category.map(badgeHTML).join('');
    const inItinerary = Itinerary.has(dest.id);
    const btnLabel    = inItinerary ? 'En itinerario ✓' : 'Agregar al Itinerario';
    const btnClass    = inItinerary ? 'btn-itinerary added' : 'btn-itinerary';

    const featuredRibbon = dest.featured
      ? `<div class="card-featured-ribbon" aria-label="Destino destacado">⭐ Destacado</div>`
      : '';

    return `
      <article class="card${dest.featured ? ' card--featured' : ''}" data-id="${dest.id}" role="article" aria-label="Destino: ${dest.name}, ${dest.country}">
        <div class="card-img-wrap">
          <img
            src="${dest.image}"
            alt="Vista de ${dest.name}, ${dest.country}"
            class="card-img"
            loading="lazy"
          />
          <div class="card-country-badge">${dest.country}</div>
          ${featuredRibbon}
        </div>
        <div class="card-body">
          <div class="card-categories">${badges}</div>
          <h3 class="card-title">${dest.name}</h3>
          <p class="card-city"><svg class="icon-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>${dest.city}, ${dest.country}</p>
          <p class="card-desc">${dest.shortDescription}</p>
          <div class="card-meta">
            <span class="card-meta-item" title="Mejor época">
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/></svg>
              ${dest.bestTime}
            </span>
            <span class="card-meta-item" title="Presupuesto estimado por día">
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/></svg>
              $${dest.budgetPerDay}/día
            </span>
          </div>
          ${starsHTML(dest.rating)}
          <div class="card-actions">
            <button
              class="btn btn-outline"
              onclick="Destinations.openModal(${dest.id})"
              aria-label="Ver más detalles de ${dest.name}"
            >Ver más</button>
            <button
              class="${btnClass}"
              onclick="Itinerary.toggle(${dest.id})"
              aria-label="${btnLabel} de ${dest.name}"
              aria-pressed="${inItinerary}"
            >${btnLabel}</button>
          </div>
        </div>
      </article>`;
  }

  /**
   * Render (or re-render) the destinations grid.
   */
  function renderGrid() {
    const grid    = document.getElementById('destinations-grid');
    const noResult = document.getElementById('no-results');
    if (!grid) return;

    if (filteredDestinations.length === 0) {
      grid.innerHTML = '';
      noResult.hidden = false;
      return;
    }
    noResult.hidden = true;
    grid.innerHTML = filteredDestinations.map(cardHTML).join('');
  }

  /**
   * Update visual state of filter tab buttons.
   */
  function updateFilterButtons() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      const isActive = btn.dataset.category === activeCategory;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  /**
   * Build and open the detail modal for a given destination id.
   */
  function openModal(id) {
    const dest = allDestinations.find(d => d.id === id);
    if (!dest) return;

    const highlightList = dest.highlights
      .map(h => `<li>${h}</li>`)
      .join('');

    const badges = dest.category.map(badgeHTML).join('');
    const inItinerary = Itinerary.has(dest.id);
    const btnLabel = inItinerary ? 'En itinerario ✓' : 'Agregar al Itinerario';
    const btnClass = inItinerary ? 'btn-itinerary added' : 'btn-itinerary';

    // Save currently focused element to restore on close
    lastFocusedElement = document.activeElement;

    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
      <div class="modal-img-wrap">
        <img src="${dest.image.replace('400/300','800/450')}" alt="Vista de ${dest.name}, ${dest.country}" class="modal-img"/>
        <div class="modal-overlay-info">
          <div class="modal-categories">${badges}</div>
          <h2 id="modal-destination-title" class="modal-title">${dest.name}</h2>
          <p class="modal-location">
            <svg class="icon-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
            ${dest.city}, ${dest.country}
          </p>
        </div>
      </div>
      <div class="modal-content-body">
        <div class="modal-stats">
          <div class="modal-stat">
            <span class="stat-label">Presupuesto / día</span>
            <span class="stat-value">$${dest.budgetPerDay} USD</span>
          </div>
          <div class="modal-stat">
            <span class="stat-label">Duración recomendada</span>
            <span class="stat-value">${dest.duration} días</span>
          </div>
          <div class="modal-stat">
            <span class="stat-label">Mejor época</span>
            <span class="stat-value">${dest.bestTime}</span>
          </div>
          <div class="modal-stat">
            <span class="stat-label">Valoración</span>
            <span class="stat-value">${starsHTML(dest.rating)}</span>
          </div>
        </div>
        <h3 class="modal-section-title">Descripción</h3>
        <p class="modal-description">${dest.description}</p>
        <h3 class="modal-section-title">Highlights</h3>
        <ul class="modal-highlights">${highlightList}</ul>
        <div class="modal-cta">
          <button
            class="${btnClass} modal-itinerary-btn"
            onclick="Itinerary.toggle(${dest.id}); Destinations.refreshModal(${dest.id})"
            aria-label="${btnLabel}"
            aria-pressed="${inItinerary}"
          >${btnLabel}</button>
        </div>
      </div>`;

    const modal = document.getElementById('destination-modal');
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    // Focus first focusable element
    setTimeout(() => {
      const closeBtn = document.getElementById('modal-close');
      if (closeBtn) closeBtn.focus();
    }, 50);
  }

  /**
   * Refresh modal CTA button state (called after toggle from within modal).
   */
  function refreshModal(id) {
    const inItinerary = Itinerary.has(id);
    const btn = document.querySelector('.modal-itinerary-btn');
    if (!btn) return;
    const label = inItinerary ? 'En itinerario ✓' : 'Agregar al Itinerario';
    btn.textContent = label;
    btn.className = (inItinerary ? 'btn-itinerary added' : 'btn-itinerary') + ' modal-itinerary-btn';
    btn.setAttribute('aria-pressed', String(inItinerary));
    btn.setAttribute('aria-label', label);
  }

  /**
   * Close the detail modal.
   */
  function closeModal() {
    const modal = document.getElementById('destination-modal');
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    // Restore focus to the element that triggered the modal
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
    lastFocusedElement = null;
  }

  /**
   * Get all loaded destinations.
   */
  function getAll() {
    return allDestinations;
  }

  return { load, setCategory, setSearch, renderGrid, openModal, closeModal, refreshModal, getAll, starsHTML };
})();
