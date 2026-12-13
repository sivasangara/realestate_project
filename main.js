/**
 * NESTORA - Main Application Module
 * Handles shared UI components, navigation, modals, search, filters,
 * pagination, favorites, and reusable card rendering.
 */

(function (global) {
  "use strict";

  const { PROPERTIES, PROPERTY_TYPES, LOCATIONS, AGENTS, IMAGE_POOL, FALLBACK_IMAGES } =
    global.NestoraData;

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  const state = {
    properties: [...PROPERTIES],
    filters: {
      status: "All", // All | For Sale | For Rent
      location: "",
      type: "All Properties",
      minPrice: "",
      maxPrice: "",
      bedrooms: "",
      bathrooms: "",
      minArea: ""
    },
    sort: "newest", // newest | price-low | price-high
    page: 1,
    perPage: 20,
    favorites: new Set(),
    demoUser: null
  };

  // ---------------------------------------------------------------------------
  // localStorage helpers with safe error handling
  // ---------------------------------------------------------------------------
  const STORAGE_KEY = "nestora_favorites";
  const ENQUIRIES_KEY = "nestora_enquiries";
  const USER_KEY = "nestora_demo_user";

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          state.favorites = new Set(parsed);
        }
      }
    } catch (error) {
      console.warn("Nestora: failed to read favorites from localStorage", error);
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.favorites]));
    } catch (error) {
      console.warn("Nestora: failed to write favorites to localStorage", error);
    }
  }

  function loadDemoUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.name) {
          state.demoUser = parsed;
        }
      }
    } catch (error) {
      console.warn("Nestora: failed to read demo user from localStorage", error);
    }
  }

  function saveDemoUser(user) {
    try {
      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_KEY);
      }
      state.demoUser = user;
    } catch (error) {
      console.warn("Nestora: failed to save demo user to localStorage", error);
    }
  }

  function getStoredEnquiries() {
    try {
      const raw = localStorage.getItem(ENQUIRIES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      console.warn("Nestora: failed to read enquiries from localStorage", error);
      return [];
    }
  }

  function storeEnquiry(enquiry) {
    try {
      const enquiries = getStoredEnquiries();
      enquiries.push(enquiry);
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(enquiries));
    } catch (error) {
      console.warn("Nestora: failed to store enquiry in localStorage", error);
    }
  }

  function saveAllEnquiries(enquiries) {
    try {
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(enquiries));
    } catch (error) {
      console.warn("Nestora: failed to save enquiries to localStorage", error);
    }
  }

  // ---------------------------------------------------------------------------
  // Formatting & Image Fallback Helpers
  // ---------------------------------------------------------------------------
  function escapeHtml(text) {
    if (text === null || text === undefined) return "";
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
  }

  function formatPrice(value, status) {
    if (status === "For Rent" || (value > 0 && value < 500000)) {
      return "₹" + Number(value).toLocaleString("en-IN") + "/mo";
    }
    const cr = value / 10000000;
    const lakh = value / 100000;
    if (cr >= 1) {
      return "₹" + cr.toFixed(cr % 1 === 0 ? 0 : 2).replace(/\.?0+$/, "") + " Cr";
    }
    return "₹" + lakh.toFixed(lakh % 1 === 0 ? 0 : 2).replace(/\.?0+$/, "") + " Lakh";
  }

  function parsePriceInput(text) {
    if (text === null || text === undefined) return null;
    const str = String(text).trim().toLowerCase();
    if (!str) return null;

    const numericMatch = str.match(/[\d]+(?:\.[\d]+)?/);
    if (!numericMatch) return null;
    const num = parseFloat(numericMatch[0]);
    if (Number.isNaN(num)) return null;

    if (str.includes("cr")) return Math.round(num * 10000000);
    if (str.includes("lakh") || str.includes("lac") || /\dl$/.test(str)) {
      return Math.round(num * 100000);
    }
    if (str.includes("k")) return Math.round(num * 1000);
    return Math.round(num);
  }

  function attachImageFallback(img, fallbackSrc) {
    if (!img) return;
    const targetFallback = fallbackSrc || FALLBACK_IMAGES.property;
    img.addEventListener("error", function handleErr() {
      if (img.dataset.fallbackApplied === "true") return;
      img.dataset.fallbackApplied = "true";
      img.src = targetFallback;
    });
  }

  // ---------------------------------------------------------------------------
  // Favorites operations
  // ---------------------------------------------------------------------------
  function isFavorite(id) {
    return state.favorites.has(id);
  }

  function toggleFavorite(id) {
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
    } else {
      state.favorites.add(id);
    }
    saveFavorites();
    updateSavedCount();
    return isFavorite(id);
  }

  function getFavoriteCount() {
    return state.favorites.size;
  }

  function updateSavedCount() {
    const count = getFavoriteCount();
    document.querySelectorAll(".saved-count").forEach((el) => {
      el.textContent = count;
    });
    const savedLink = document.querySelector(".saved-link");
    if (savedLink) {
      savedLink.setAttribute("aria-label", `Saved properties (${count})`);
    }
  }

  // ---------------------------------------------------------------------------
  // Filtering & Sorting
  // ---------------------------------------------------------------------------
  function filterProperties() {
    let result = [...state.properties];

    // Listing mode (All | For Sale | For Rent)
    if (state.filters.status && state.filters.status !== "All") {
      result = result.filter((p) => p.status === state.filters.status);
    }

    // Location filter (case-insensitive contains)
    if (state.filters.location) {
      const loc = state.filters.location.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.location.toLowerCase().includes(loc) ||
          p.title.toLowerCase().includes(loc)
      );
    }

    // Property type filter
    if (state.filters.type && state.filters.type !== "All Properties") {
      result = result.filter((p) => p.type === state.filters.type);
    }

    // Min price
    if (state.filters.minPrice) {
      const min = parsePriceInput(state.filters.minPrice);
      if (min !== null) {
        result = result.filter((p) => p.priceValue >= min);
      }
    }

    // Max price
    if (state.filters.maxPrice) {
      const max = parsePriceInput(state.filters.maxPrice);
      if (max !== null) {
        result = result.filter((p) => p.priceValue <= max);
      }
    }

    // Bedrooms
    if (state.filters.bedrooms) {
      const beds = Number(state.filters.bedrooms);
      if (!Number.isNaN(beds)) {
        result = result.filter((p) => p.bedrooms >= beds);
      }
    }

    // Bathrooms
    if (state.filters.bathrooms) {
      const baths = Number(state.filters.bathrooms);
      if (!Number.isNaN(baths)) {
        result = result.filter((p) => p.bathrooms >= baths);
      }
    }

    // Minimum built-up area
    if (state.filters.minArea) {
      const area = Number(state.filters.minArea);
      if (!Number.isNaN(area)) {
        result = result.filter((p) => p.area >= area);
      }
    }

    // Sorting
    if (state.sort === "price-low") {
      result.sort((a, b) => a.priceValue - b.priceValue);
    } else if (state.sort === "price-high") {
      result.sort((a, b) => b.priceValue - a.priceValue);
    } else {
      // Newest first: new/featured first, then descending ID
      result.sort((a, b) => {
        if (a.isNew && !b.isNew) return -1;
        if (!a.isNew && b.isNew) return 1;
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return b.id.localeCompare(a.id);
      });
    }

    return result;
  }

  function getPagedProperties(filtered) {
    const start = (state.page - 1) * state.perPage;
    return filtered.slice(start, start + state.perPage);
  }

  function totalPages(filtered) {
    return Math.ceil(filtered.length / state.perPage);
  }

  // ---------------------------------------------------------------------------
  // Reusable UI Rendering Helpers
  // ---------------------------------------------------------------------------
  function renderPropertyCard(container, property, showViewDetails = true) {
    const card = document.createElement("article");
    card.className = "property-card";
    card.setAttribute("data-id", property.id);

    const fav = isFavorite(property.id);
    const badges = [];
    if (property.featured) badges.push('<span class="badge badge--featured">Featured</span>');
    if (property.isNew) badges.push('<span class="badge badge--new">New</span>');

    const bedsText = property.type === "Plot/Land" ? "Plot" : `${property.bedrooms} Bed`;
    const bathsText = property.type === "Plot/Land" ? "Open" : `${property.bathrooms} Bath`;

    card.innerHTML = `
      <div class="property-card__image">
        <img
          src="${escapeHtml(property.image)}"
          alt="${escapeHtml(property.title)} in ${escapeHtml(property.location)}"
          loading="lazy"
        />
        <div class="property-card__badges">${badges.join("")}</div>
        <button
          type="button"
          class="property-card__favorite ${fav ? "is-active" : ""}"
          aria-label="${fav ? `Remove ${property.title} from saved` : `Save ${property.title}`}"
          aria-pressed="${fav}"
          data-id="${escapeHtml(property.id)}"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="${fav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      </div>
      <div class="property-card__content">
        <div class="property-card__meta">
          <span class="property-card__type">${escapeHtml(property.type)}</span>
          <span class="property-card__status ${property.status === "For Rent" ? "property-card__status--rent" : ""}">${escapeHtml(property.status)}</span>
        </div>
        <h3 class="property-card__title">${escapeHtml(property.title)}</h3>
        <div class="property-card__location">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <span>${escapeHtml(property.location)}, Chennai</span>
        </div>
        <div class="property-card__price">${formatPrice(property.priceValue, property.status)}</div>
        <div class="property-card__specs">
          <span><strong>${bedsText}</strong></span>
          <span><strong>${bathsText}</strong></span>
          <span><strong>${property.area.toLocaleString("en-IN")}</strong> sq.ft.</span>
        </div>
        <div class="property-card__actions">
          ${
            showViewDetails
              ? `<a href="property.html?id=${encodeURIComponent(property.id)}" class="btn btn--primary btn--small">View Details</a>`
              : ""
          }
          <button
            type="button"
            class="btn btn--outline btn--small property-card__favorite-btn ${fav ? "is-active" : ""}"
            data-id="${escapeHtml(property.id)}"
            aria-label="${fav ? `Unsave ${property.title}` : `Save ${property.title}`}"
            aria-pressed="${fav}"
          >
            ${fav ? "Saved" : "Save"}
          </button>
        </div>
      </div>
    `;

    const img = card.querySelector("img");
    attachImageFallback(img, FALLBACK_IMAGES.property);

    if (container) {
      container.appendChild(card);
    }
    return card;
  }

  function renderResultsCount(filtered) {
    const countEl = document.getElementById("results-count");
    if (!countEl) return;

    if (filtered.length === 0) {
      countEl.textContent = "Showing 0 matching properties";
      return;
    }

    const start = (state.page - 1) * state.perPage + 1;
    const end = Math.min(start + state.perPage - 1, filtered.length);
    const modeLabel =
      state.filters.status === "All"
        ? "properties"
        : state.filters.status === "For Rent"
          ? "rental properties"
          : "properties for sale";
    countEl.textContent = `Showing ${start}–${end} of ${filtered.length} ${modeLabel}`;
  }

  function renderPropertyGrid(containerId, filtered, showViewDetails = true) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = "";
    renderResultsCount(filtered);

    if (filtered.length === 0) {
      renderEmptyState(container);
      return;
    }

    const pageItems = getPagedProperties(filtered);
    pageItems.forEach((property) => {
      renderPropertyCard(container, property, showViewDetails);
    });

    return pageItems;
  }

  function renderEmptyState(container) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
        <h3 class="empty-state__title">No properties found.</h3>
        <p class="empty-state__text">Try changing your filters to discover more homes.</p>
        <button type="button" class="btn btn--primary empty-state__btn" id="clear-filters-btn">Clear Filters</button>
      </div>
    `;

    const clearBtn = container.querySelector("#clear-filters-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", clearAllFilters);
    }
  }

  function renderSaved() {
    const container = document.getElementById("saved-grid");
    if (!container) return;

    const saved = state.properties.filter((p) => isFavorite(p.id));
    container.innerHTML = "";

    if (saved.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon" aria-hidden="true">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </div>
          <h3 class="empty-state__title">No saved properties yet.</h3>
          <p class="empty-state__text">Tap the heart icon on any listing to shortlist your favourite homes.</p>
          <a href="#listings" class="btn btn--outline">Browse Properties</a>
        </div>
      `;
      return;
    }

    saved.forEach((p) => renderPropertyCard(container, p, true));
  }

  function renderPagination(containerId, filtered) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const total = totalPages(filtered);
    if (total <= 1) {
      container.innerHTML = "";
      return;
    }

    container.innerHTML = "";
    const nav = document.createElement("nav");
    nav.className = "pagination";
    nav.setAttribute("aria-label", "Property listings pagination");

    const scrollToListings = () => {
      const section = document.getElementById("listings");
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const prev = document.createElement("button");
    prev.type = "button";
    prev.className = "btn btn--outline btn--small pagination__btn" + (state.page === 1 ? " disabled" : "");
    prev.textContent = "Previous";
    prev.disabled = state.page === 1;
    prev.setAttribute("aria-label", "Previous page");
    prev.addEventListener("click", () => {
      if (state.page > 1) {
        state.page -= 1;
        dispatchRender();
        scrollToListings();
      }
    });
    nav.appendChild(prev);

    for (let i = 1; i <= total; i += 1) {
      const pageBtn = document.createElement("button");
      pageBtn.type = "button";
      pageBtn.className =
        "btn btn--small pagination__page " +
        (i === state.page ? "btn--primary" : "btn--outline");
      pageBtn.textContent = String(i);
      pageBtn.setAttribute("aria-label", `Page ${i}`);
      if (i === state.page) pageBtn.setAttribute("aria-current", "page");
      pageBtn.addEventListener("click", () => {
        if (state.page !== i) {
          state.page = i;
          dispatchRender();
          scrollToListings();
        }
      });
      nav.appendChild(pageBtn);
    }

    const next = document.createElement("button");
    next.type = "button";
    next.className = "btn btn--outline btn--small pagination__btn" + (state.page === total ? " disabled" : "");
    next.textContent = "Next";
    next.disabled = state.page === total;
    next.setAttribute("aria-label", "Next page");
    next.addEventListener("click", () => {
      if (state.page < total) {
        state.page += 1;
        dispatchRender();
        scrollToListings();
      }
    });
    nav.appendChild(next);

    container.appendChild(nav);
  }

  // ---------------------------------------------------------------------------
  // Search & Filter Sync + Bindings
  // ---------------------------------------------------------------------------
  function syncFilterInputs() {
    const map = [
      ["filter-location", state.filters.location],
      ["hero-location", state.filters.location],
      ["filter-type", state.filters.type],
      ["hero-type", state.filters.type],
      ["filter-min-price", state.filters.minPrice],
      ["hero-min-price", state.filters.minPrice],
      ["filter-max-price", state.filters.maxPrice],
      ["hero-max-price", state.filters.maxPrice],
      ["filter-bedrooms", state.filters.bedrooms],
      ["hero-bedrooms", state.filters.bedrooms],
      ["filter-bathrooms", state.filters.bathrooms],
      ["filter-min-area", state.filters.minArea],
      ["filter-sort", state.sort]
    ];

    map.forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el && el.value !== val) {
        el.value = val;
      }
    });

    // Update listing mode tabs
    document.querySelectorAll("[data-status-tab]").forEach((tab) => {
      const isMatch = tab.getAttribute("data-status-tab") === state.filters.status;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-pressed", String(isMatch));
    });
  }

  function setListingStatus(statusValue) {
    state.filters.status = statusValue;
    // Clear sale-tier price filters when switching to Rent so rentals aren't hidden
    if (statusValue === "For Rent") {
      state.filters.minPrice = "";
      state.filters.maxPrice = "";
    }
    state.page = 1;
    syncFilterInputs();
    dispatchRender();
  }

  function clearAllFilters() {
    state.filters = {
      status: "All",
      location: "",
      type: "All Properties",
      minPrice: "",
      maxPrice: "",
      bedrooms: "",
      bathrooms: "",
      minArea: ""
    };
    state.sort = "newest";
    state.page = 1;
    syncFilterInputs();
    dispatchRender();
  }

  function bindSearchControls() {
    const form = document.getElementById("search-form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      state.page = 1;
      dispatchRender();
    });

    const bindings = [
      { id: "filter-location", key: "location", event: "input" },
      { id: "filter-type", key: "type", event: "change" },
      { id: "filter-min-price", key: "minPrice", event: "change" },
      { id: "filter-max-price", key: "maxPrice", event: "change" },
      { id: "filter-bedrooms", key: "bedrooms", event: "change" },
      { id: "filter-bathrooms", key: "bathrooms", event: "change" },
      { id: "filter-min-area", key: "minArea", event: "input" }
    ];

    bindings.forEach(({ id, key, event }) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(event, (e) => {
        state.filters[key] = e.target.value;
        state.page = 1;
        syncFilterInputs();
        dispatchRender();
      });
    });

    const sortSelect = document.getElementById("filter-sort");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        state.sort = e.target.value;
        state.page = 1;
        dispatchRender();
      });
    }

    const perPageSelect = document.getElementById("filter-per-page");
    if (perPageSelect) {
      perPageSelect.value = String(state.perPage);
      perPageSelect.addEventListener("change", (e) => {
        state.perPage = Number(e.target.value) || 20;
        state.page = 1;
        dispatchRender();
      });
    }

    document.querySelectorAll("[data-status-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        setListingStatus(tab.getAttribute("data-status-tab"));
      });
    });

    const searchBtn = document.getElementById("btn-search");
    if (searchBtn) {
      searchBtn.addEventListener("click", (e) => {
        e.preventDefault();
        state.page = 1;
        dispatchRender();
      });
    }

    const clearBtn = document.getElementById("btn-clear-filters");
    if (clearBtn) {
      clearBtn.addEventListener("click", (e) => {
        e.preventDefault();
        clearAllFilters();
      });
    }

    const resetFilters = document.getElementById("btn-reset-filters");
    if (resetFilters) {
      resetFilters.addEventListener("click", (e) => {
        e.preventDefault();
        clearAllFilters();
      });
    }

    // Mobile/tablet collapsible filters toggle
    const toggleFiltersBtn = document.getElementById("btn-toggle-filters");
    const filtersPanel = document.getElementById("filters-panel");
    if (toggleFiltersBtn && filtersPanel) {
      toggleFiltersBtn.addEventListener("click", () => {
        const isExpanded = toggleFiltersBtn.getAttribute("aria-expanded") === "true";
        toggleFiltersBtn.setAttribute("aria-expanded", String(!isExpanded));
        filtersPanel.classList.toggle("filters-panel--open", !isExpanded);
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Favorites UI binding
  // ---------------------------------------------------------------------------
  function bindFavorites() {
    document.body.addEventListener("click", (e) => {
      const btn = e.target.closest(
        "[data-id].property-card__favorite, [data-id].property-card__favorite-btn"
      );
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const id = btn.getAttribute("data-id");
      const nowFav = toggleFavorite(id);
      renderFavoriteHearts(id, nowFav);
      updateSavedCount();
      renderSaved();
    });
  }

  function renderFavoriteHearts(id, isActive) {
    document
      .querySelectorAll(
        `[data-id="${id}"].property-card__favorite, [data-id="${id}"].property-card__favorite-btn`
      )
      .forEach((el) => {
        el.classList.toggle("is-active", isActive);
        el.setAttribute("aria-pressed", String(isActive));
        if (el.classList.contains("property-card__favorite-btn")) {
          el.textContent = isActive ? "Saved" : "Save";
          el.setAttribute("aria-label", isActive ? `Unsave property ${id}` : `Save property ${id}`);
        } else {
          const svg = el.querySelector("svg");
          if (svg) svg.setAttribute("fill", isActive ? "currentColor" : "none");
          el.setAttribute("aria-label", isActive ? `Remove ${id} from saved` : `Save ${id}`);
        }
      });
  }

  // ---------------------------------------------------------------------------
  // Demo Modals (Sign In & Informational Links)
  // ---------------------------------------------------------------------------
  function openModal({ title, bodyHtml, onMount }) {
    const existing = document.getElementById("nestora-modal");
    if (existing) existing.remove();

    const modal = document.createElement("div");
    modal.id = "nestora-modal";
    modal.className = "modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "nestora-modal-title");

    modal.innerHTML = `
      <div class="modal__backdrop"></div>
      <div class="modal__dialog">
        <div class="modal__header">
          <h2 class="modal__title" id="nestora-modal-title">${escapeHtml(title)}</h2>
          <button type="button" class="modal__close" aria-label="Close modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="modal__body">${bodyHtml}</div>
      </div>
    `;

    document.body.appendChild(modal);
    document.body.style.overflow = "hidden";

    const closeModal = () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleEsc);
      modal.remove();
    };

    const handleEsc = (e) => {
      if (e.key === "Escape") closeModal();
    };

    modal.querySelector(".modal__backdrop").addEventListener("click", closeModal);
    const closeBtn = modal.querySelector(".modal__close");
    closeBtn.addEventListener("click", closeModal);
    document.addEventListener("keydown", handleEsc);
    closeBtn.focus();

    if (typeof onMount === "function") {
      onMount(modal, closeModal);
    }
  }

  function openSignInModal() {
    if (state.demoUser) {
      const roleLabel = state.demoUser.role === "admin" ? "Admin" : "User";
      const targetDash = `dashboard.html?role=${state.demoUser.role === "admin" ? "admin" : "user"}`;
      openModal({
        title: "Account Session (Demo)",
        bodyHtml: `
          <p class="modal__text">Signed in as <strong>${escapeHtml(state.demoUser.name)}</strong> (${escapeHtml(state.demoUser.email)}) — Role: <strong>${roleLabel}</strong>.</p>
          <p class="modal__note">This is a frontend demonstration session stored locally in your browser.</p>
          <div class="modal__actions">
            <button type="button" class="btn btn--outline" id="demo-signout-btn">Sign Out</button>
            <a href="${targetDash}" class="btn btn--primary" id="demo-dashboard-btn">Open Dashboard</a>
          </div>
        `,
        onMount(modal, closeModal) {
          modal.querySelector("#demo-signout-btn").addEventListener("click", () => {
            saveDemoUser(null);
            updateSignInUI();
            closeModal();
          });
        }
      });
      return;
    }

    openModal({
      title: "Sign In to Nestora",
      bodyHtml: `
        <p class="modal__text">Sign in with a demonstration profile to access the User or Admin Dashboard.</p>
        <form id="demo-signin-form" class="modal__form" novalidate>
          <div class="form__field">
            <label class="form__label" for="demo-user-name">Your Name</label>
            <input type="text" id="demo-user-name" placeholder="e.g. Priya Rao" required />
            <p class="form__error hidden" id="demo-user-name-error" role="alert"></p>
          </div>
          <div class="form__field">
            <label class="form__label" for="demo-user-email">Email Address</label>
            <input type="email" id="demo-user-email" placeholder="priya@example.com" required />
            <p class="form__error hidden" id="demo-user-email-error" role="alert"></p>
          </div>
          <div class="form__field">
            <label class="form__label" for="demo-user-role">Dashboard Role</label>
            <select id="demo-user-role">
              <option value="user">User (Home Seeker)</option>
              <option value="admin">Admin (Listing Manager)</option>
            </select>
          </div>
          <button type="submit" class="btn btn--primary" style="width:100%;">Continue (Demo Sign In)</button>
          <p class="modal__note">Frontend prototype only — no password or real authentication server is used.</p>
        </form>
      `,
      onMount(modal, closeModal) {
        const form = modal.querySelector("#demo-signin-form");
        const nameInput = modal.querySelector("#demo-user-name");
        const emailInput = modal.querySelector("#demo-user-email");
        const roleInput = modal.querySelector("#demo-user-role");
        const nameErr = modal.querySelector("#demo-user-name-error");
        const emailErr = modal.querySelector("#demo-user-email-error");

        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const nameVal = nameInput.value.trim();
          const emailVal = emailInput.value.trim();
          const roleVal = roleInput ? roleInput.value : "user";
          let valid = true;

          if (!nameVal) {
            nameErr.textContent = "Please enter your name.";
            nameErr.classList.remove("hidden");
            nameInput.classList.add("input--error");
            valid = false;
          } else {
            nameErr.classList.add("hidden");
            nameInput.classList.remove("input--error");
          }

          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
            emailErr.textContent = "Please enter a valid email address.";
            emailErr.classList.remove("hidden");
            emailInput.classList.add("input--error");
            valid = false;
          } else {
            emailErr.classList.add("hidden");
            emailInput.classList.remove("input--error");
          }

          if (!valid) return;
          saveDemoUser({ name: nameVal, email: emailVal, role: roleVal });
          updateSignInUI();
          closeModal();
        });
      }
    });
  }

  function updateSignInUI() {
    const label = state.demoUser ? state.demoUser.name.split(" ")[0] : "Sign In";
    const mobileBtn = document.getElementById("nav-signin");
    const desktopBtn = document.getElementById("nav-signin-btn");
    if (mobileBtn) mobileBtn.textContent = state.demoUser ? `Account (${label})` : "Sign In";
    if (desktopBtn) desktopBtn.textContent = state.demoUser ? `Hi, ${label}` : "Sign In";
  }

  function getInfoModalContent(topic) {
    const entries = {
      help: {
        title: "Help Centre (Prototype)",
        body: "Use the search panel or sidebar filters to narrow properties by location, type, price, bedrooms, bathrooms, and built-up area. Click any property card to inspect its gallery and send a demonstration enquiry."
      },
      terms: {
        title: "Terms of Use (Prototype)",
        body: "Nestora is an individual UI/UX Development internship assessment prototype. All property listings, prices, agent contacts, and availability statuses are fictional demonstration data."
      },
      privacy: {
        title: "Privacy Notice (Prototype)",
        body: "Favourite properties, demonstration enquiries, and demo sign-in state are stored locally in your browser's localStorage and are never transmitted to an external server."
      },
      careers: {
        title: "Careers at Nestora",
        body: "Nestora is a fictional real estate brand created for portfolio and internship evaluation. No active recruitment or real company operations exist."
      },
      press: {
        title: "Press & Media",
        body: "Press materials are not published for this frontend demonstration prototype. Explore the Low-Fidelity Wireframes via wireframe.html."
      },
      partners: {
        title: "Partner Network",
        body: "All developer and agent profiles shown in this prototype are fictional demonstration placeholders."
      },
      social: {
        title: "Social Channels (Demo)",
        body: "Social links are demonstration placeholders. No external company social accounts are linked to this prototype."
      }
    };
    return entries[topic] || entries.help;
  }

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------
  function buildNavigation() {
    const navPlaceholder = document.getElementById("nav-root");
    if (!navPlaceholder) return;

    const savedCount = getFavoriteCount();

    const html = `
      <header class="site-header">
        <nav class="navbar" id="main-navbar" aria-label="Main navigation">
          <div class="navbar__container">
            <a href="index.html" class="navbar__logo" aria-label="Nestora home">
              <img src="assets/icons/nestora-logo.png" alt="Nestora logo" class="logo__mark logo__mark--img" />
              <span class="logo__text">NESTORA</span>
            </a>

            <ul class="navbar__menu" id="navbar-menu">
              <li><a href="index.html" class="nav__link" data-nav="home">Home</a></li>
              <li><a href="index.html#listings" class="nav__link" data-nav="buy">Buy</a></li>
              <li><a href="index.html#listings" class="nav__link" data-nav="rent">Rent</a></li>
              <li><a href="index.html#about" class="nav__link" data-nav="about">About</a></li>
              <li><a href="index.html#contact" class="nav__link" data-nav="contact">Contact</a></li>
              <li><a href="dashboard.html" class="nav__link" data-nav="dashboard">Dashboard</a></li>
              <li><a href="index.html#saved" class="nav__link" data-nav="saved">Saved Properties <span class="saved-count" aria-label="saved properties count">${savedCount}</span></a></li>
              <li class="navbar__mobile-signin"><button type="button" class="nav__link nav__link--signin" id="nav-signin">Sign In</button></li>
            </ul>

            <div class="navbar__actions">
              <a href="index.html#saved" class="btn btn--outline btn--small saved-link" aria-label="Saved properties (${savedCount})">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span class="saved-count">${savedCount}</span>
              </a>
              <button type="button" class="btn btn--primary btn--small" id="nav-signin-btn">Sign In</button>
              <button type="button" class="btn btn--icon hamburger" id="hamburger" aria-label="Open menu" aria-expanded="false" aria-controls="navbar-menu">
                <span class="hamburger__line"></span>
                <span class="hamburger__line"></span>
                <span class="hamburger__line"></span>
              </button>
            </div>
          </div>
        </nav>
      </header>
    `;

    navPlaceholder.innerHTML = html;

    const hamburger = document.getElementById("hamburger");
    const menu = document.getElementById("navbar-menu");
    const closeMobileMenu = () => {
      if (!menu || !hamburger) return;
      menu.classList.remove("navbar__menu--open");
      hamburger.classList.remove("is-open");
      hamburger.setAttribute("aria-expanded", "false");
      hamburger.setAttribute("aria-label", "Open menu");
    };

    if (hamburger && menu) {
      hamburger.addEventListener("click", () => {
        const expanded = hamburger.getAttribute("aria-expanded") === "true";
        const nextState = !expanded;
        hamburger.setAttribute("aria-expanded", String(nextState));
        hamburger.setAttribute("aria-label", nextState ? "Close menu" : "Open menu");
        hamburger.classList.toggle("is-open", nextState);
        menu.classList.toggle("navbar__menu--open", nextState);
      });

      menu.querySelectorAll("a, button").forEach((item) => {
        item.addEventListener("click", closeMobileMenu);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && menu.classList.contains("navbar__menu--open")) {
          closeMobileMenu();
          hamburger.focus();
        }
      });
    }

    // Buy / Rent nav handling on index.html
    const isHomePage =
      window.location.pathname.endsWith("index.html") ||
      window.location.pathname.endsWith("/") ||
      !window.location.pathname.includes(".html");

    const buyLink = navPlaceholder.querySelector('[data-nav="buy"]');
    const rentLink = navPlaceholder.querySelector('[data-nav="rent"]');

    if (buyLink && isHomePage) {
      buyLink.addEventListener("click", () => {
        setListingStatus("For Sale");
        highlightActiveNav("buy");
      });
    }
    if (rentLink && isHomePage) {
      rentLink.addEventListener("click", () => {
        setListingStatus("For Rent");
        highlightActiveNav("rent");
      });
    }

    // Sign In modal bindings
    const signinMobile = document.getElementById("nav-signin");
    const signinDesktop = document.getElementById("nav-signin-btn");
    if (signinMobile) signinMobile.addEventListener("click", openSignInModal);
    if (signinDesktop) signinDesktop.addEventListener("click", openSignInModal);

    updateSignInUI();
    highlightActiveNav();
    attachImageFallback(
      navPlaceholder.querySelector(".logo__mark--img"),
      "assets/icons/nestora-logo.svg"
    );
  }

  function highlightActiveNav(forcedKey) {
    const links = document.querySelectorAll(".nav__link[data-nav]");
    const currentPath = window.location.pathname.split("/").pop() || "index.html";
    const hash = window.location.hash;

    let activeKey = forcedKey || "";
    if (!activeKey) {
      if (currentPath === "dashboard.html") {
        activeKey = "dashboard";
      } else if (currentPath === "property.html" || currentPath === "enquiry.html") {
        activeKey = "buy";
      } else if (hash === "#saved") {
        activeKey = "saved";
      } else if (hash === "#about") {
        activeKey = "about";
      } else if (hash === "#contact") {
        activeKey = "contact";
      } else if (hash === "#listings") {
        activeKey = state.filters.status === "For Rent" ? "rent" : "buy";
      } else {
        activeKey = "home";
      }
    }

    links.forEach((link) => {
      link.classList.toggle("nav__link--active", link.getAttribute("data-nav") === activeKey);
    });
  }

  // ---------------------------------------------------------------------------
  // Footer
  // ---------------------------------------------------------------------------
  function buildFooter() {
    const footerPlaceholder = document.getElementById("footer-root");
    if (!footerPlaceholder) return;

    const html = `
      <footer class="footer" id="main-footer">
        <div class="footer__container">
          <div class="footer__brand">
            <div class="footer__logo">
              <span class="footer__logo-badge">
                <img src="assets/icons/nestora-logo.png" alt="Nestora logo" class="logo__mark logo__mark--img" />
              </span>
              <span class="logo__text" style="color:#FFFFFF;">NESTORA</span>
            </div>
            <p class="footer__tagline">Find a Place. Build a Life.</p>
            <p class="footer__disclaimer">Fictional frontend prototype. All property listings and agent details are demonstration data only.</p>
          </div>

          <div class="footer__link-group">
            <h3 class="footer__heading">Explore</h3>
            <ul class="footer__links-list">
              <li><a href="index.html">Home</a></li>
              <li><a href="index.html#listings" data-footer-filter="For Sale">Buy Properties</a></li>
              <li><a href="index.html#listings" data-footer-filter="For Rent">Rent Properties</a></li>
              <li><a href="index.html#about">About Nestora</a></li>
              <li><a href="index.html#saved">Saved Properties</a></li>
              <li><a href="dashboard.html?role=user">User Dashboard</a></li>
              <li><a href="dashboard.html?role=admin">Admin Dashboard</a></li>
              <li><a href="wireframe.html">Low-Fidelity Wireframes</a></li>
            </ul>
          </div>

          <div class="footer__link-group">
            <h3 class="footer__heading">Support</h3>
            <ul class="footer__links-list">
              <li><a href="enquiry.html?id=P-1001">Send an Enquiry</a></li>
              <li><button type="button" class="footer__link-btn" data-info-topic="help">Help Centre</button></li>
              <li><button type="button" class="footer__link-btn" data-info-topic="terms">Terms of Use</button></li>
              <li><button type="button" class="footer__link-btn" data-info-topic="privacy">Privacy Policy</button></li>
              <li><button type="button" class="footer__link-btn" data-info-topic="careers">Careers</button></li>
            </ul>
          </div>

          <div class="footer__contact">
            <h3 class="footer__heading">Contact</h3>
            <p><a href="mailto:support@nestora.in">support@nestora.in</a></p>
            <p><a href="tel:+919000000000">+91 90000 00000</a></p>
            <p>Chennai, Tamil Nadu, India</p>
            <div class="footer__social">
              <button type="button" class="footer__social-btn" data-info-topic="social" aria-label="Instagram (Demo)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="12.5" x2="17.51" y2="12.5"></line>
                </svg>
              </button>
              <button type="button" class="footer__social-btn" data-info-topic="social" aria-label="Facebook (Demo)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                </svg>
              </button>
              <button type="button" class="footer__social-btn" data-info-topic="social" aria-label="LinkedIn (Demo)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                  <rect width="4" height="12" x="2" y="9"></rect>
                  <circle cx="4" cy="4" r="2"></circle>
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div class="footer__bottom">
          <p>&copy; 2026 Nestora Real Estate Platform. Fictional demonstration prototype for UI/UX internship assessment.</p>
        </div>
      </footer>
    `;

    footerPlaceholder.innerHTML = html;

    attachImageFallback(
      footerPlaceholder.querySelector(".logo__mark--img"),
      "assets/icons/nestora-logo.svg"
    );

    footerPlaceholder.querySelectorAll("[data-info-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const info = getInfoModalContent(btn.getAttribute("data-info-topic"));
        openModal({
          title: info.title,
          bodyHtml: `
            <p class="modal__text">${escapeHtml(info.body)}</p>
            <div class="modal__actions">
              <button type="button" class="btn btn--primary" id="info-modal-ok">Close</button>
            </div>
          `,
          onMount(modal, closeModal) {
            modal.querySelector("#info-modal-ok").addEventListener("click", closeModal);
          }
        });
      });
    });

    footerPlaceholder.querySelectorAll("[data-footer-filter]").forEach((link) => {
      link.addEventListener("click", () => {
        const statusVal = link.getAttribute("data-footer-filter");
        if (document.getElementById("property-grid")) {
          setListingStatus(statusVal);
        }
      });
    });
  }

  // ---------------------------------------------------------------------------
  // Hero Search Panel
  // ---------------------------------------------------------------------------
  function buildHeroSearch() {
    const placeholder = document.getElementById("hero-search-root");
    if (!placeholder) return;

    const locationOptions = LOCATIONS.map((loc) => `<option value="${escapeHtml(loc)}"></option>`).join("");

    const html = `
      <section class="hero" id="hero">
        <div class="container hero__container">
          <div class="hero__content">
            <div class="hero__badge">Residential Properties in Chennai</div>
            <h1 class="hero__title">Find a Place.<br/><span class="hero__title--accent">Build a Life.</span></h1>
            <p class="hero__subtitle">Discover beautiful properties and find the perfect place to call home.</p>

            <form class="hero__search" id="hero-search-form" aria-label="Quick property search">
              <div class="hero__search-grid">
                <div class="hero__field">
                  <label class="hero__label" for="hero-location">Location</label>
                  <input type="text" id="hero-location" list="location-options" placeholder="Adyar, OMR, ECR..." aria-label="Location" />
                </div>
                <div class="hero__field">
                  <label class="hero__label" for="hero-type">Property Type</label>
                  <select id="hero-type" aria-label="Property type">
                    <option value="All Properties">All Properties</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Independent House">Independent House</option>
                    <option value="Villa">Villa</option>
                    <option value="Studio Apartment">Studio Apartment</option>
                    <option value="Plot/Land">Plot/Land</option>
                  </select>
                </div>
                <div class="hero__field">
                  <label class="hero__label" for="hero-min-price">Min Price</label>
                  <select id="hero-min-price" aria-label="Minimum price">
                    <option value="">No Min</option>
                    <option value="3000000">₹30 Lakh</option>
                    <option value="5000000">₹50 Lakh</option>
                    <option value="7500000">₹75 Lakh</option>
                    <option value="10000000">₹1 Cr</option>
                    <option value="15000000">₹1.5 Cr</option>
                    <option value="20000000">₹2 Cr</option>
                  </select>
                </div>
                <div class="hero__field">
                  <label class="hero__label" for="hero-max-price">Max Price</label>
                  <select id="hero-max-price" aria-label="Maximum price">
                    <option value="">No Max</option>
                    <option value="5000000">₹50 Lakh</option>
                    <option value="7500000">₹75 Lakh</option>
                    <option value="10000000">₹1 Cr</option>
                    <option value="15000000">₹1.5 Cr</option>
                    <option value="20000000">₹2 Cr</option>
                    <option value="30000000">₹3 Cr</option>
                  </select>
                </div>
                <div class="hero__field">
                  <label class="hero__label" for="hero-bedrooms">Bedrooms</label>
                  <select id="hero-bedrooms" aria-label="Bedrooms">
                    <option value="">Any</option>
                    <option value="1">1+ Bed</option>
                    <option value="2">2+ Beds</option>
                    <option value="3">3+ Beds</option>
                    <option value="4">4+ Beds</option>
                    <option value="5">5+ Beds</option>
                  </select>
                </div>
                <div class="hero__field hero__field--actions">
                  <button type="submit" class="btn btn--primary" id="hero-search-btn">Search</button>
                  <button type="button" class="btn btn--outline" id="hero-clear-btn">Clear</button>
                </div>
              </div>
            </form>

            <datalist id="location-options">${locationOptions}</datalist>
            <p class="hero__hint">Popular areas: Adyar, Velachery, Anna Nagar, OMR, ECR, Sholinganallur</p>
          </div>

          <div class="hero__image">
            <img
              src="${escapeHtml(IMAGE_POOL.villa[0])}"
              alt="Modern luxury residential villa with landscaped garden"
              class="hero__photo"
            />
          </div>
        </div>
      </section>
    `;

    placeholder.innerHTML = html;

    const heroPhoto = placeholder.querySelector(".hero__photo");
    attachImageFallback(heroPhoto, FALLBACK_IMAGES.hero);

    const form = document.getElementById("hero-search-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        state.filters.location = document.getElementById("hero-location").value;
        state.filters.type = document.getElementById("hero-type").value;
        state.filters.minPrice = document.getElementById("hero-min-price").value;
        state.filters.maxPrice = document.getElementById("hero-max-price").value;
        state.filters.bedrooms = document.getElementById("hero-bedrooms").value;
        state.page = 1;
        syncFilterInputs();
        dispatchRender();

        const listingsSection = document.getElementById("listings");
        if (listingsSection) {
          listingsSection.scrollIntoView({ behavior: "smooth" });
        }
      });
    }

    const heroClearBtn = document.getElementById("hero-clear-btn");
    if (heroClearBtn) {
      heroClearBtn.addEventListener("click", clearAllFilters);
    }
  }

  // ---------------------------------------------------------------------------
  // Categories Section Interactivity & Images
  // ---------------------------------------------------------------------------
  function initCategories() {
    const cards = document.querySelectorAll(".category-card[data-category-type]");
    if (!cards.length) return;

    const categoryImages = {
      Apartment: IMAGE_POOL.apartment[0],
      Villa: IMAGE_POOL.villa[0],
      "Independent House": IMAGE_POOL.house[0],
      "Studio Apartment": IMAGE_POOL.studio[0],
      "Plot/Land": IMAGE_POOL.plot[0]
    };

    cards.forEach((card) => {
      const catType = card.getAttribute("data-category-type");
      const count = PROPERTIES.filter((p) => p.type === catType).length;
      const countEl = card.querySelector(".category-card__count");
      if (countEl) {
        countEl.textContent = `${count} ${count === 1 ? "listing" : "listings"}`;
      }

      const imgWrap = card.querySelector(".category-card__image");
      if (imgWrap && categoryImages[catType]) {
        const img = document.createElement("img");
        img.src = categoryImages[catType];
        img.alt = `${catType} properties`;
        img.loading = "lazy";
        img.className = "category-card__img";
        attachImageFallback(img, FALLBACK_IMAGES.property);
        imgWrap.appendChild(img);
      }

      const selectCategory = () => {
        state.filters.type = catType;
        state.filters.status = "All";
        state.page = 1;
        syncFilterInputs();
        dispatchRender();
        const listingsSection = document.getElementById("listings");
        if (listingsSection) {
          listingsSection.scrollIntoView({ behavior: "smooth" });
        }
      };

      card.addEventListener("click", selectCategory);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectCategory();
        }
      });
    });
  }

  // ---------------------------------------------------------------------------
  // Featured properties & Main dispatcher
  // ---------------------------------------------------------------------------
  function renderFeatured(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const featured = state.properties.filter((p) => p.featured);
    container.innerHTML = "";
    featured.forEach((p) => renderPropertyCard(container, p, true));
  }

  function dispatchRender() {
    const filtered = filterProperties();
    renderPropertyGrid("property-grid", filtered, true);
    renderPagination("pagination-root", filtered);
    renderSaved();
    updateSavedCount();
  }

  function setLoading(show) {
    const overlay = document.getElementById("loading-overlay");
    if (!overlay) return;
    overlay.classList.toggle("hidden", !show);
  }

  function initShared() {
    global.NestoraData.refreshProperties();
    state.properties = [...PROPERTIES];
    loadFavorites();
    loadDemoUser();
    buildNavigation();
    buildFooter();
    updateSavedCount();
  }

  function applyUrlSearchParams() {
    const params = new URLSearchParams(window.location.search);
    const loc = params.get("location");
    const type = params.get("type");
    const maxPrice = params.get("maxPrice");
    if (loc) state.filters.location = loc;
    if (type) state.filters.type = type;
    if (maxPrice) state.filters.maxPrice = maxPrice;
  }

  function initApp() {
    global.NestoraData.refreshProperties();
    state.properties = [...PROPERTIES];
    loadFavorites();
    loadDemoUser();
    applyUrlSearchParams();
    setLoading(true);
    buildNavigation();
    buildFooter();
    bindFavorites();
    buildHeroSearch();
    bindSearchControls();
    syncFilterInputs();
    initCategories();
    renderFeatured("featured-grid");
    dispatchRender();
    setTimeout(() => setLoading(false), 180);
  }

  global.Nestora = {
    initApp,
    initShared,
    formatPrice,
    parsePriceInput,
    escapeHtml,
    attachImageFallback,
    PROPERTIES,
    PROPERTY_TYPES,
    LOCATIONS,
    AGENTS,
    FALLBACK_IMAGES,
    toggleFavorite,
    isFavorite,
    getFavoriteCount,
    loadFavorites,
    loadDemoUser,
    saveDemoUser,
    updateSignInUI,
    openSignInModal,
    openModal,
    buildNavigation,
    buildFooter,
    updateSavedCount,
    getStoredEnquiries,
    storeEnquiry,
    saveAllEnquiries,
    setLoading,
    state
  };
})(window);
