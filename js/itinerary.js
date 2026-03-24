/**
 * TourMap Explorer — Itinerary Module
 * Manages the trip planner: adding/removing destinations,
 * adjusting days, calculating total cost and persisting to localStorage.
 */

const Itinerary = (() => {
  const STORAGE_KEY = 'tourmap_itinerary';

  // items: Array<{ id: number, days: number }>
  let items = [];

  /* ─── Persistence ─────────────────────────────────────────── */

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // localStorage not available (e.g. private browsing with storage blocked)
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      items = raw ? JSON.parse(raw) : [];
    } catch {
      items = [];
    }
  }

  /* ─── Public API ───────────────────────────────────────────── */

  /**
   * Returns true if destination id is already in the itinerary.
   */
  function has(id) {
    return items.some(i => i.id === id);
  }

  /**
   * Add a destination (using its recommended duration as default days).
   */
  function add(id) {
    if (has(id)) return;
    const dest = Destinations.getAll().find(d => d.id === id);
    if (!dest) return;
    items.push({ id, days: dest.duration });
    save();
    render();
    refreshCardButton(id);
    Toast.show(`✈ ${dest.name} agregado al itinerario`);
  }

  /**
   * Remove a destination from the itinerary.
   */
  function remove(id) {
    const dest = Destinations.getAll().find(d => d.id === id);
    items = items.filter(i => i.id !== id);
    save();
    render();
    refreshCardButton(id);
    if (dest) Toast.show(`🗑 ${dest.name} eliminado del itinerario`);
  }

  /**
   * Toggle add/remove.
   */
  function toggle(id) {
    has(id) ? remove(id) : add(id);
  }

  /**
   * Change the number of days for an item (min 1).
   */
  function setDays(id, days) {
    const item = items.find(i => i.id === id);
    if (!item) return;
    item.days = Math.max(1, days);
    save();
    render();
  }

  /**
   * Remove all items.
   */
  function clear() {
    items = [];
    save();
    render();
    // Refresh all card buttons
    Destinations.getAll().forEach(d => refreshCardButton(d.id));
    Toast.show('Itinerario limpiado');
  }

  /* ─── Rendering ────────────────────────────────────────────── */

  function totalCost() {
    return items.reduce((sum, item) => {
      const dest = Destinations.getAll().find(d => d.id === item.id);
      return dest ? sum + dest.budgetPerDay * item.days : sum;
    }, 0);
  }

  function totalDays() {
    return items.reduce((sum, item) => sum + item.days, 0);
  }

  function render() {
    const panel   = document.getElementById('itinerary-panel');
    const list    = document.getElementById('itinerary-list');
    const summary = document.getElementById('itinerary-summary');
    const counter = document.getElementById('itinerary-counter');
    if (!panel || !list) return;

    // Update badge counter
    if (counter) {
      counter.textContent = items.length;
      counter.hidden = items.length === 0;
    }

    if (items.length === 0) {
      list.innerHTML = `
        <div class="itinerary-empty">
          <svg viewBox="0 0 64 64" class="empty-icon" aria-hidden="true">
            <circle cx="32" cy="32" r="30" fill="#F0F4F8" stroke="#CBD5E0" stroke-width="2"/>
            <text x="32" y="42" text-anchor="middle" font-size="28">✈</text>
          </svg>
          <p>Tu itinerario está vacío.</p>
          <p class="hint">Agrega destinos con el botón <strong>"Agregar al Itinerario"</strong></p>
        </div>`;
      if (summary) summary.hidden = true;
      return;
    }

    list.innerHTML = items.map(item => {
      const dest = Destinations.getAll().find(d => d.id === item.id);
      if (!dest) return '';
      const subtotal = dest.budgetPerDay * item.days;
      return `
        <div class="itinerary-item" data-id="${dest.id}">
          <img src="${dest.image}" alt="${dest.name}" class="itin-thumb"/>
          <div class="itin-info">
            <span class="itin-name">${dest.name}</span>
            <span class="itin-country">${dest.country}</span>
            <div class="itin-days-control">
              <button
                class="days-btn"
                onclick="Itinerary.setDays(${dest.id}, ${item.days - 1})"
                aria-label="Reducir días en ${dest.name}"
                ${item.days <= 1 ? 'disabled' : ''}
              >−</button>
              <span class="days-count">${item.days} día${item.days !== 1 ? 's' : ''}</span>
              <button
                class="days-btn"
                onclick="Itinerary.setDays(${dest.id}, ${item.days + 1})"
                aria-label="Aumentar días en ${dest.name}"
              >+</button>
            </div>
          </div>
          <div class="itin-right">
            <span class="itin-cost">$${subtotal}</span>
            <button
              class="itin-remove"
              onclick="Itinerary.remove(${dest.id})"
              aria-label="Eliminar ${dest.name} del itinerario"
              title="Eliminar"
            >✕</button>
          </div>
        </div>`;
    }).join('');

    if (summary) {
      summary.hidden = false;
      document.getElementById('total-days').textContent  = totalDays();
      document.getElementById('total-cost').textContent  = '$' + totalCost().toLocaleString();
      document.getElementById('dest-count').textContent  = items.length;
    }
  }

  /**
   * Update a single card's "Agregar" button in the grid without full re-render.
   */
  function refreshCardButton(id) {
    // Update cards in the grid
    const card = document.querySelector(`.card[data-id="${id}"]`);
    if (card) {
      const btn = card.querySelector('.btn-itinerary');
      if (btn) {
        const inIt = has(id);
        const dest = Destinations.getAll().find(d => d.id === id);
        const label = inIt ? 'En itinerario ✓' : 'Agregar al Itinerario';
        btn.textContent = label;
        btn.classList.toggle('added', inIt);
        btn.setAttribute('aria-pressed', String(inIt));
        if (dest) {
          btn.setAttribute('aria-label', `${label} de ${dest.name}`);
        }
      }
    }
  }

  /* ─── Init ─────────────────────────────────────────────────── */

  function init() {
    load();
    render();
  }

  return { init, has, add, remove, toggle, setDays, clear, render };
})();
