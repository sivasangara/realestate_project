/**
 * NESTORA - Property Details Module
 * Renders a single property's details page, image gallery, lightbox,
 * amenities, related properties, and enquiry navigation.
 */

(function (global) {
  "use strict";

  const {
    PROPERTIES,
    AGENTS,
    FALLBACK_IMAGES,
    formatPrice,
    toggleFavorite,
    isFavorite,
    initShared,
    updateSavedCount,
    attachImageFallback,
    escapeHtml
  } = global.Nestora;

  const state = {
    property: null,
    activeImageIndex: 0
  };

  function getPropertyIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id");
  }

  function findProperty(id) {
    if (!id) return null;
    return PROPERTIES.find((p) => p.id === id) || null;
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function updateFavoriteButtonUI(btn, active) {
    if (!btn) return;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
    btn.setAttribute("aria-label", active ? "Remove property from saved" : "Save property");
    const svg = btn.querySelector("svg");
    if (svg) svg.setAttribute("fill", active ? "currentColor" : "none");
    const label = btn.querySelector(".fav-btn__label");
    if (label) label.textContent = active ? "Saved" : "Save";
  }

  function renderNotFound() {
    const container = document.getElementById("property-detail-root");
    if (!container) return;
    document.title = "Property Not Found - Nestora";
    container.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="empty-state">
            <div class="empty-state__icon" aria-hidden="true">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            </div>
            <h1 class="empty-state__title">Property not found.</h1>
            <p class="empty-state__text">The requested property could not be found in our demonstration listings.</p>
            <a href="index.html#listings" class="btn btn--primary">Back to Properties</a>
          </div>
        </div>
      </section>
    `;
  }

  function renderProperty() {
    const id = getPropertyIdFromUrl();
    const property = findProperty(id);
    state.property = property;

    if (!property) {
      renderNotFound();
      return;
    }

    document.title = `${property.title} - Nestora`;
    setText("breadcrumb-title", property.title);
    setText("property-header-title", `${property.title} — ${property.location}`);
    setText("property-title", property.title);
    setText("property-location", `${property.location}, Chennai`);
    setText("property-price", formatPrice(property.priceValue, property.status));
    setText("property-price-label", property.status);
    setText("property-type", property.type);
    setText("property-area", property.area.toLocaleString("en-IN"));
    setText("property-id", property.id);
    setText("property-status", property.status === "For Rent" ? "Available to Rent" : "Available for Sale");
    setText("property-description", property.description);

    const bedsWrap = document.getElementById("spec-bedrooms-wrap");
    const bathsWrap = document.getElementById("spec-bathrooms-wrap");
    if (property.type === "Plot/Land") {
      if (bedsWrap) bedsWrap.innerHTML = "<strong>Residential Plot</strong>";
      if (bathsWrap) bathsWrap.style.display = "none";
    } else {
      setText("property-bedrooms", property.bedrooms);
      setText("property-bathrooms", property.bathrooms);
    }

    // Agent info
    const agent = property.agent || AGENTS[0];
    setText("agent-name", agent.name);
    setText("agent-role", agent.role);
    setText("agent-email", agent.email);
    setText("agent-phone", agent.phone);
    const agentImage = document.getElementById("agent-image");
    if (agentImage) {
      agentImage.src = agent.image;
      agentImage.alt = `${agent.name}, ${agent.role}`;
      attachImageFallback(agentImage, FALLBACK_IMAGES.agent);
    }

    // Enquire now link with property id
    const enquireBtn = document.getElementById("btn-enquire-now");
    if (enquireBtn) {
      enquireBtn.href = `enquiry.html?id=${encodeURIComponent(property.id)}`;
    }

    // Favorite button
    const favBtn = document.getElementById("btn-favorite-property");
    if (favBtn) {
      updateFavoriteButtonUI(favBtn, isFavorite(property.id));
      favBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const nowActive = toggleFavorite(property.id);
        updateFavoriteButtonUI(favBtn, nowActive);
        updateSavedCount();
      });
    }

    renderGallery(property.images);
    renderAmenities(property.amenities);
    renderSpecifications(property.specifications);
    renderNearbyFacilities(property.nearbyFacilities);
    renderLocationInfo(property.locationInfo);
    renderHighlights(property.highlights);
    renderRelated(property);
  }

  // ---------------------------------------------------------------------------
  // Image Gallery & Lightbox
  // ---------------------------------------------------------------------------
  function renderGallery(images) {
    const mainImage = document.getElementById("gallery-main");
    const thumbnailsContainer = document.getElementById("gallery-thumbnails");
    const prevBtn = document.getElementById("gallery-prev");
    const nextBtn = document.getElementById("gallery-next");
    const expandBtn = document.getElementById("gallery-expand");

    if (!mainImage || !thumbnailsContainer || !images || !images.length) return;

    mainImage.src = images[0];
    mainImage.alt = `${state.property.title} - photo 1`;
    attachImageFallback(mainImage, FALLBACK_IMAGES.property);

    thumbnailsContainer.innerHTML = "";
    images.forEach((src, index) => {
      const thumbBtn = document.createElement("button");
      thumbBtn.type = "button";
      thumbBtn.className = "gallery__thumb-btn" + (index === 0 ? " is-active" : "");
      thumbBtn.setAttribute("aria-label", `View photo ${index + 1}`);

      const thumb = document.createElement("img");
      thumb.src = src;
      thumb.alt = `${state.property.title} thumbnail ${index + 1}`;
      thumb.className = "gallery__thumb" + (index === 0 ? " gallery__thumb--active" : "");
      thumb.loading = "lazy";
      attachImageFallback(thumb, FALLBACK_IMAGES.property);

      thumbBtn.appendChild(thumb);
      thumbBtn.addEventListener("click", () => setActiveImage(index));
      thumbnailsContainer.appendChild(thumbBtn);
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", (e) => {
        e.preventDefault();
        setActiveImage((state.activeImageIndex - 1 + images.length) % images.length);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.preventDefault();
        setActiveImage((state.activeImageIndex + 1) % images.length);
      });
    }

    mainImage.style.cursor = "pointer";
    mainImage.addEventListener("click", () => openLightbox(images));
    if (expandBtn) {
      expandBtn.addEventListener("click", () => openLightbox(images));
    }
  }

  function setActiveImage(index) {
    const images = state.property.images;
    state.activeImageIndex = index;

    const mainImage = document.getElementById("gallery-main");
    if (mainImage) {
      mainImage.dataset.fallbackApplied = "false";
      mainImage.style.opacity = "0.4";
      setTimeout(() => {
        mainImage.src = images[index];
        mainImage.alt = `${state.property.title} - photo ${index + 1}`;
        mainImage.style.opacity = "1";
      }, 120);
    }

    document.querySelectorAll(".gallery__thumb").forEach((thumb, i) => {
      thumb.classList.toggle("gallery__thumb--active", i === index);
    });
    document.querySelectorAll(".gallery__thumb-btn").forEach((btn, i) => {
      btn.classList.toggle("is-active", i === index);
    });
  }

  function openLightbox(images) {
    document.body.style.overflow = "hidden";

    const lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Enlarged property image gallery");

    let current = state.activeImageIndex;

    lightbox.innerHTML = `
      <div class="lightbox__backdrop"></div>
      <div class="lightbox__content">
        <button type="button" class="lightbox__close" aria-label="Close gallery">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
        <button type="button" class="lightbox__btn lightbox__prev" aria-label="Previous image">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <img class="lightbox__image" src="${escapeHtml(images[current])}" alt="${escapeHtml(state.property.title)} enlarged image ${current + 1}" />
        <button type="button" class="lightbox__btn lightbox__next" aria-label="Next image">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
        <div class="lightbox__counter" aria-live="polite">${current + 1} / ${images.length}</div>
      </div>
    `;

    document.body.appendChild(lightbox);

    const backdrop = lightbox.querySelector(".lightbox__backdrop");
    const closeBtn = lightbox.querySelector(".lightbox__close");
    const prevBtn = lightbox.querySelector(".lightbox__prev");
    const nextBtn = lightbox.querySelector(".lightbox__next");
    const imgEl = lightbox.querySelector(".lightbox__image");
    const counter = lightbox.querySelector(".lightbox__counter");

    attachImageFallback(imgEl, FALLBACK_IMAGES.property);

    function handleKeyDown(e) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") {
        current = (current - 1 + images.length) % images.length;
        updateImage();
      }
      if (e.key === "ArrowRight") {
        current = (current + 1) % images.length;
        updateImage();
      }
    }

    function closeLightbox() {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
      lightbox.remove();
    }

    function updateImage() {
      imgEl.dataset.fallbackApplied = "false";
      imgEl.src = images[current];
      imgEl.alt = `${state.property.title} enlarged image ${current + 1}`;
      counter.textContent = `${current + 1} / ${images.length}`;
      setActiveImage(current);
    }

    closeBtn.addEventListener("click", closeLightbox);
    backdrop.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      current = (current - 1 + images.length) % images.length;
      updateImage();
    });
    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      current = (current + 1) % images.length;
      updateImage();
    });

    document.addEventListener("keydown", handleKeyDown);
    closeBtn.focus();
  }

  // ---------------------------------------------------------------------------
  // Amenities & Extra Sections
  // ---------------------------------------------------------------------------
  const AMENITY_ICONS = {
    Parking: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"></rect><path d="M9 17V7h4a3 3 0 0 1 0 6H9"></path></svg>`,
    "Swimming pool": `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 16c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"></path><path d="M2 20c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"></path><path d="M6 12V6a2 2 0 0 1 4 0v6"></path><path d="M14 12V6a2 2 0 0 1 4 0v6"></path></svg>`,
    Garden: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22V12"></path><path d="M12 12C12 7 16 4 21 4c0 5-3 9-9 8z"></path><path d="M12 15c0-4-4-7-9-7 0 5 3 8 9 7z"></path></svg>`,
    Security: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>`,
    "Power backup": `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    Gym: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5h11"></path><path d="M6.5 17.5h11"></path><rect x="2" y="8" width="3" height="8" rx="1"></rect><rect x="19" y="8" width="3" height="8" rx="1"></rect><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
    Balcony: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="12" width="18" height="9"></rect><path d="M7 12V6a5 5 0 0 1 10 0v6"></path><line x1="9" y1="12" x2="9" y2="21"></line><line x1="15" y1="12" x2="15" y2="21"></line></svg>`,
    Lift: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"></rect><polyline points="9 10 12 7 15 10"></polyline><polyline points="9 14 12 17 15 14"></polyline></svg>`,
    "Water supply": `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>`
  };

  function renderAmenities(amenities) {
    const container = document.getElementById("amenities-list");
    if (!container) return;
    container.innerHTML = "";

    if (!amenities || amenities.length === 0) {
      container.innerHTML = `<p class="amenities__none">No amenities listed.</p>`;
      return;
    }

    amenities.forEach((amenity) => {
      const item = document.createElement("div");
      item.className = "amenity-item";
      const iconHtml =
        AMENITY_ICONS[amenity] ||
        `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle></svg>`;
      item.innerHTML = `
        <span class="amenity__icon">${iconHtml}</span>
        <span class="amenity__name">${escapeHtml(amenity)}</span>
      `;
      container.appendChild(item);
    });
  }

  function renderSpecifications(specs) {
    const container = document.getElementById("specs-list");
    if (!container) return;
    container.innerHTML = "";
    Object.entries(specs || {}).forEach(([key, value]) => {
      const row = document.createElement("div");
      row.className = "info-row";
      row.innerHTML = `<span class="info-row__label">${escapeHtml(key)}</span><span class="info-row__value">${escapeHtml(value)}</span>`;
      container.appendChild(row);
    });
  }

  function renderNearbyFacilities(facilities) {
    const container = document.getElementById("facilities-list");
    if (!container) return;
    container.innerHTML = "";
    (facilities || []).forEach((f) => {
      const item = document.createElement("li");
      item.className = "facility-item";
      item.innerHTML = `<span class="facility__dot" aria-hidden="true"></span><span>${escapeHtml(f)}</span>`;
      container.appendChild(item);
    });
  }

  function renderLocationInfo(info) {
    const container = document.getElementById("location-info");
    if (container) container.textContent = info || "";
  }

  function renderHighlights(highlights) {
    const container = document.getElementById("highlights-list");
    if (!container) return;
    container.innerHTML = "";
    (highlights || []).forEach((h) => {
      const item = document.createElement("li");
      item.className = "highlight-item";
      item.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#20A779" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg><span>${escapeHtml(h)}</span>`;
      container.appendChild(item);
    });
  }

  // ---------------------------------------------------------------------------
  // Related properties (minimum 3)
  // ---------------------------------------------------------------------------
  function renderRelated(currentProperty) {
    const container = document.getElementById("related-grid");
    if (!container) return;

    const matches = PROPERTIES.filter((p) => {
      if (p.id === currentProperty.id) return false;
      return (
        p.location === currentProperty.location ||
        p.type === currentProperty.type ||
        Math.abs(p.priceValue - currentProperty.priceValue) <= currentProperty.priceValue * 0.45
      );
    });

    const related = [...matches];
    if (related.length < 3) {
      PROPERTIES.forEach((p) => {
        if (p.id !== currentProperty.id && !related.some((r) => r.id === p.id) && related.length < 3) {
          related.push(p);
        }
      });
    }

    const displayList = related.slice(0, 4);
    container.innerHTML = "";

    displayList.forEach((p) => {
      const card = document.createElement("article");
      card.className = "related-card";
      card.innerHTML = `
        <div class="related-card__image">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)} in ${escapeHtml(p.location)}" loading="lazy" />
        </div>
        <div class="related-card__content">
          <h3 class="related-card__title">${escapeHtml(p.title)}</h3>
          <div class="related-card__location">${escapeHtml(p.location)}, Chennai • ${escapeHtml(p.type)}</div>
          <div class="related-card__price">${formatPrice(p.priceValue, p.status)}</div>
          <a href="property.html?id=${encodeURIComponent(p.id)}" class="related-card__link">View details <span aria-hidden="true">→</span></a>
        </div>
      `;
      const img = card.querySelector("img");
      attachImageFallback(img, FALLBACK_IMAGES.property);
      container.appendChild(card);
    });
  }

  initShared();
  renderProperty();
})(window);
