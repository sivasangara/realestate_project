/**
 * NESTORA - User & Admin Dashboard Module
 * Provides interactive User Dashboard (shortlist, enquiries, preferences)
 * and Admin Dashboard (listing CRUD, enquiry status triage, analytics).
 */

(function (global) {
  "use strict";

  const Data = global.NestoraData;
  const {
    PROPERTIES,
    LOCATIONS,
    AGENTS,
    FALLBACK_IMAGES,
    formatPrice,
    escapeHtml,
    attachImageFallback,
    toggleFavorite,
    isFavorite,
    getFavoriteCount,
    initShared,
    updateSavedCount,
    getStoredEnquiries,
    saveAllEnquiries,
    saveDemoUser,
    updateSignInUI,
    state: appState
  } = global.Nestora;

  const PREFS_KEY = "nestora_user_prefs";

  const dashState = {
    activeRole: "user", // "user" | "admin"
    adminQuery: ""
  };

  // ---------------------------------------------------------------------------
  // Preferences Helpers
  // ---------------------------------------------------------------------------
  function loadUserPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      return raw ? JSON.parse(raw) : { location: "", type: "All Properties" };
    } catch (e) {
      return { location: "", type: "All Properties" };
    }
  }

  function saveUserPrefs(prefs) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (e) {
      console.warn("NestoraDashboard: failed to save prefs", e);
    }
  }

  // ---------------------------------------------------------------------------
  // Role Switching
  // ---------------------------------------------------------------------------
  function detectInitialRole() {
    const params = new URLSearchParams(window.location.search);
    const paramRole = params.get("role");
    if (paramRole === "admin" || paramRole === "user") {
      return paramRole;
    }
    if (appState.demoUser && appState.demoUser.role === "admin") {
      return "admin";
    }
    return "user";
  }

  function switchRole(role) {
    dashState.activeRole = role === "admin" ? "admin" : "user";
    const userPanel = document.getElementById("user-dashboard-view");
    const adminPanel = document.getElementById("admin-dashboard-view");
    const tabUser = document.getElementById("tab-user");
    const tabAdmin = document.getElementById("tab-admin");

    if (userPanel) userPanel.classList.toggle("hidden", dashState.activeRole !== "user");
    if (adminPanel) adminPanel.classList.toggle("hidden", dashState.activeRole !== "admin");

    if (tabUser) {
      const active = dashState.activeRole === "user";
      tabUser.classList.toggle("is-active", active);
      tabUser.setAttribute("aria-selected", String(active));
    }
    if (tabAdmin) {
      const active = dashState.activeRole === "admin";
      tabAdmin.classList.toggle("is-active", active);
      tabAdmin.setAttribute("aria-selected", String(active));
    }

    renderActiveDashboard();
  }

  // ---------------------------------------------------------------------------
  // User Dashboard Rendering
  // ---------------------------------------------------------------------------
  function renderUserKPIs() {
    const grid = document.getElementById("user-kpi-grid");
    if (!grid) return;

    const savedCount = getFavoriteCount();
    const enquiries = getStoredEnquiries();
    const scheduledCount = enquiries.filter((e) => e.status === "Visit Scheduled").length;
    const userName = appState.demoUser ? appState.demoUser.name : "Guest Seeker";

    grid.innerHTML = `
      <div class="kpi-card">
        <span class="kpi-card__label">Saved Shortlist</span>
        <strong class="kpi-card__value">${savedCount}</strong>
        <span class="kpi-card__meta">Properties starred</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">My Enquiries</span>
        <strong class="kpi-card__value">${enquiries.length}</strong>
        <span class="kpi-card__meta">Submitted locally</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">Scheduled Visits</span>
        <strong class="kpi-card__value">${scheduledCount}</strong>
        <span class="kpi-card__meta">Confirmed by advisor</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">Active Profile</span>
        <strong class="kpi-card__value kpi-card__value--sm">${escapeHtml(userName)}</strong>
        <span class="kpi-card__meta">${appState.demoUser ? escapeHtml(appState.demoUser.email) : "Demo session"}</span>
      </div>
    `;
  }

  function renderUserSavedList() {
    const container = document.getElementById("user-saved-list");
    if (!container) return;

    const saved = PROPERTIES.filter((p) => isFavorite(p.id));
    container.innerHTML = "";

    if (saved.length === 0) {
      container.innerHTML = `
        <div class="empty-state empty-state--compact">
          <p class="empty-state__text">You haven't shortlisted any properties yet.</p>
          <a href="index.html#listings" class="btn btn--primary btn--small">Explore 20 Properties</a>
        </div>
      `;
      return;
    }

    saved.forEach((p) => {
      const item = document.createElement("article");
      item.className = "dash-saved-item";
      item.innerHTML = `
        <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" class="dash-saved-item__img" loading="lazy" />
        <div class="dash-saved-item__body">
          <span class="dash-saved-item__meta">${escapeHtml(p.id)} • ${escapeHtml(p.status)}</span>
          <h3 class="dash-saved-item__title">${escapeHtml(p.title)}</h3>
          <p class="dash-saved-item__loc">${escapeHtml(p.location)}, Chennai</p>
          <p class="dash-saved-item__price">${formatPrice(p.priceValue, p.status)}</p>
          <div class="dash-saved-item__actions">
            <a href="property.html?id=${encodeURIComponent(p.id)}" class="btn btn--outline btn--small">View</a>
            <a href="enquiry.html?id=${encodeURIComponent(p.id)}" class="btn btn--primary btn--small">Enquire</a>
            <button type="button" class="btn btn--outline btn--small dash-remove-fav" data-id="${escapeHtml(p.id)}">Remove</button>
          </div>
        </div>
      `;
      attachImageFallback(item.querySelector("img"), FALLBACK_IMAGES.property);
      item.querySelector(".dash-remove-fav").addEventListener("click", () => {
        toggleFavorite(p.id);
        updateSavedCount();
        renderUserDashboard();
      });
      container.appendChild(item);
    });
  }

  function renderUserEnquiries() {
    const container = document.getElementById("user-enquiries-list");
    if (!container) return;

    const enquiries = getStoredEnquiries();
    container.innerHTML = "";

    if (enquiries.length === 0) {
      container.innerHTML = `
        <div class="empty-state empty-state--compact">
          <p class="empty-state__text">No enquiries submitted yet. Pick a home to schedule a viewing.</p>
          <a href="enquiry.html?id=P-1001" class="btn btn--outline btn--small">Send Demo Enquiry</a>
        </div>
      `;
      return;
    }

    const list = document.createElement("div");
    list.className = "dash-lead-list";

    enquiries
      .slice()
      .reverse()
      .forEach((enq) => {
        const statusText = enq.status || "Pending Review";
        const statusSlug = statusText.toLowerCase().replace(/\s+/g, "-");
        const card = document.createElement("div");
        card.className = "dash-lead-item";
        card.innerHTML = `
          <div class="dash-lead-item__top">
            <div>
              <span class="dash-lead-item__ref">${escapeHtml(enq.id)}</span>
              <h3 class="dash-lead-item__title">${escapeHtml(enq.propertyTitle)}</h3>
              <p class="dash-lead-item__meta">${escapeHtml(enq.propertyLocation)} • ${escapeHtml(enq.propertyPrice)}</p>
            </div>
            <span class="status-pill status-pill--${escapeHtml(statusSlug)}">${escapeHtml(statusText)}</span>
          </div>
          <p class="dash-lead-item__details">
            Visit: <strong>${escapeHtml(enq.visitDate)}</strong> • Via: <strong>${escapeHtml(enq.contactMethod)}</strong> • Visitors: <strong>${escapeHtml(enq.visitors)}</strong>
          </p>
          <p class="dash-lead-item__msg">"${escapeHtml(enq.message)}"</p>
          <div class="dash-lead-item__footer">
            <a href="property.html?id=${encodeURIComponent(enq.propertyId || "P-1001")}" class="related-card__link">View Property →</a>
            <button type="button" class="btn btn--outline btn--small dash-cancel-enq" data-ref="${escapeHtml(enq.id)}">Cancel Request</button>
          </div>
        `;
        card.querySelector(".dash-cancel-enq").addEventListener("click", () => {
          const next = getStoredEnquiries().filter((item) => item.id !== enq.id);
          saveAllEnquiries(next);
          renderUserDashboard();
        });
        list.appendChild(card);
      });

    container.appendChild(list);
  }

  function populateUserPrefsForm() {
    const prefs = loadUserPrefs();
    const nameEl = document.getElementById("pref-name");
    const emailEl = document.getElementById("pref-email");
    const locEl = document.getElementById("pref-location");
    const typeEl = document.getElementById("pref-type");

    if (nameEl) nameEl.value = (appState.demoUser && appState.demoUser.name) || "";
    if (emailEl) emailEl.value = (appState.demoUser && appState.demoUser.email) || "";
    if (locEl) locEl.value = prefs.location || "";
    if (typeEl) typeEl.value = prefs.type || "All Properties";
  }

  function renderUserDashboard() {
    renderUserKPIs();
    renderUserSavedList();
    renderUserEnquiries();
    populateUserPrefsForm();
  }

  // ---------------------------------------------------------------------------
  // Admin Dashboard Rendering
  // ---------------------------------------------------------------------------
  function renderAdminKPIs() {
    const grid = document.getElementById("admin-kpi-grid");
    if (!grid) return;

    const total = PROPERTIES.length;
    const forSale = PROPERTIES.filter((p) => p.status === "For Sale").length;
    const forRent = PROPERTIES.filter((p) => p.status === "For Rent").length;
    const featured = PROPERTIES.filter((p) => p.featured).length;
    const enquiries = getStoredEnquiries().length;

    grid.innerHTML = `
      <div class="kpi-card">
        <span class="kpi-card__label">Total Active Listings</span>
        <strong class="kpi-card__value">${total}</strong>
        <span class="kpi-card__meta">${forSale} For Sale • ${forRent} For Rent</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">Featured Properties</span>
        <strong class="kpi-card__value">${featured}</strong>
        <span class="kpi-card__meta">Highlighted on home</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">Client Enquiries</span>
        <strong class="kpi-card__value">${enquiries}</strong>
        <span class="kpi-card__meta">Stored in localStorage</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">Covered Localities</span>
        <strong class="kpi-card__value">${LOCATIONS.length}</strong>
        <span class="kpi-card__meta">Chennai residential zones</span>
      </div>
    `;
  }

  function renderAdminInventory() {
    const tbody = document.getElementById("admin-listings-tbody");
    const countEl = document.getElementById("admin-inventory-count");
    if (!tbody) return;

    const q = dashState.adminQuery.trim().toLowerCase();
    const list = PROPERTIES.filter((p) => {
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q)
      );
    });

    if (countEl) countEl.textContent = String(list.length);
    tbody.innerHTML = "";

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="dash-table__empty">No listings match your filter.</td></tr>`;
      return;
    }

    list.forEach((p) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <div class="dash-prop-cell">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" class="dash-prop-cell__thumb" loading="lazy" />
            <div>
              <div class="dash-prop-cell__title">${escapeHtml(p.title)}</div>
              <div class="dash-prop-cell__id">${escapeHtml(p.id)} • ${p.area.toLocaleString("en-IN")} sq.ft.</div>
            </div>
          </div>
        </td>
        <td>
          <div>${escapeHtml(p.location)}</div>
          <div class="dash-prop-cell__id">${escapeHtml(p.type)}</div>
        </td>
        <td><strong>${formatPrice(p.priceValue, p.status)}</strong></td>
        <td>
          <select class="dash-inline-select admin-status-select" aria-label="Status for ${escapeHtml(p.title)}">
            <option value="For Sale" ${p.status === "For Sale" ? "selected" : ""}>For Sale</option>
            <option value="For Rent" ${p.status === "For Rent" ? "selected" : ""}>For Rent</option>
            <option value="Sold" ${p.status === "Sold" ? "selected" : ""}>Sold</option>
          </select>
        </td>
        <td>
          <div class="dash-badge-toggles">
            <button type="button" class="toggle-chip ${p.featured ? "is-on" : ""} admin-toggle-featured" aria-pressed="${Boolean(p.featured)}">Featured</button>
            <button type="button" class="toggle-chip ${p.isNew ? "is-on" : ""} admin-toggle-new" aria-pressed="${Boolean(p.isNew)}">New</button>
          </div>
        </td>
        <td>
          <div class="dash-row-actions">
            <a href="property.html?id=${encodeURIComponent(p.id)}" class="btn btn--outline btn--small">View</a>
            <button type="button" class="btn btn--outline btn--small dash-btn-danger admin-delete-prop">Remove</button>
          </div>
        </td>
      `;

      attachImageFallback(tr.querySelector("img"), FALLBACK_IMAGES.property);

      tr.querySelector(".admin-status-select").addEventListener("change", (e) => {
        updateListingField(p.id, { status: e.target.value });
      });

      tr.querySelector(".admin-toggle-featured").addEventListener("click", () => {
        updateListingField(p.id, { featured: !p.featured });
      });

      tr.querySelector(".admin-toggle-new").addEventListener("click", () => {
        updateListingField(p.id, { isNew: !p.isNew });
      });

      tr.querySelector(".admin-delete-prop").addEventListener("click", () => {
        deleteListing(p.id);
      });

      tbody.appendChild(tr);
    });
  }

  function updateListingField(id, patch) {
    const custom = Data.getCustomProperties();
    const customIdx = custom.findIndex((p) => p.id === id);
    if (customIdx !== -1) {
      custom[customIdx] = Object.assign({}, custom[customIdx], patch);
      Data.saveCustomProperties(custom);
    } else {
      const overrides = Data.getListingOverrides();
      overrides[id] = Object.assign({}, overrides[id] || {}, patch);
      Data.saveListingOverrides(overrides);
    }
    renderAdminDashboard();
  }

  function deleteListing(id) {
    const custom = Data.getCustomProperties();
    if (custom.some((p) => p.id === id)) {
      Data.saveCustomProperties(custom.filter((p) => p.id !== id));
    } else {
      const overrides = Data.getListingOverrides();
      overrides[id] = Object.assign({}, overrides[id] || {}, { deleted: true });
      Data.saveListingOverrides(overrides);
    }
    renderAdminDashboard();
  }

  function renderAdminEnquiries() {
    const container = document.getElementById("admin-enquiries-list");
    const countEl = document.getElementById("admin-enquiry-count");
    if (!container) return;

    const enquiries = getStoredEnquiries();
    if (countEl) countEl.textContent = String(enquiries.length);
    container.innerHTML = "";

    if (enquiries.length === 0) {
      container.innerHTML = `
        <div class="empty-state empty-state--compact">
          <p class="empty-state__text">No enquiries recorded yet. Submit one on the Enquiry page or click "Load Sample Leads".</p>
        </div>
      `;
      return;
    }

    const list = document.createElement("div");
    list.className = "dash-lead-list";

    enquiries
      .slice()
      .reverse()
      .forEach((enq) => {
        const currentStatus = enq.status || "Pending Review";
        const card = document.createElement("div");
        card.className = "dash-lead-item";
        card.innerHTML = `
          <div class="dash-lead-item__top">
            <div>
              <span class="dash-lead-item__ref">${escapeHtml(enq.id)}</span>
              <h3 class="dash-lead-item__title">${escapeHtml(enq.name)} → ${escapeHtml(enq.propertyTitle)}</h3>
              <p class="dash-lead-item__meta">${escapeHtml(enq.email)} • ${escapeHtml(enq.mobile)}</p>
            </div>
            <select class="dash-inline-select admin-enq-status" aria-label="Enquiry status for ${escapeHtml(enq.name)}">
              <option value="Pending Review" ${currentStatus === "Pending Review" ? "selected" : ""}>Pending Review</option>
              <option value="Visit Scheduled" ${currentStatus === "Visit Scheduled" ? "selected" : ""}>Visit Scheduled</option>
              <option value="Contacted" ${currentStatus === "Contacted" ? "selected" : ""}>Contacted</option>
              <option value="Closed" ${currentStatus === "Closed" ? "selected" : ""}>Closed</option>
            </select>
          </div>
          <p class="dash-lead-item__details">
            Visit Date: <strong>${escapeHtml(enq.visitDate)}</strong> • Preferred: <strong>${escapeHtml(enq.contactMethod)}</strong> • Visitors: <strong>${escapeHtml(enq.visitors)}</strong>
          </p>
          <p class="dash-lead-item__msg">"${escapeHtml(enq.message)}"</p>
        `;

        card.querySelector(".admin-enq-status").addEventListener("change", (e) => {
          const all = getStoredEnquiries();
          const idx = all.findIndex((item) => item.id === enq.id);
          if (idx !== -1) {
            all[idx].status = e.target.value;
            saveAllEnquiries(all);
            renderAdminKPIs();
          }
        });

        list.appendChild(card);
      });

    container.appendChild(list);
  }

  function renderAdminAnalytics() {
    const container = document.getElementById("admin-analytics-charts");
    if (!container) return;

    const byLoc = {};
    LOCATIONS.forEach((loc) => { byLoc[loc] = 0; });
    PROPERTIES.forEach((p) => {
      byLoc[p.location] = (byLoc[p.location] || 0) + 1;
    });
    const maxLoc = Math.max(1, ...Object.values(byLoc));

    const byType = {};
    PROPERTIES.forEach((p) => {
      byType[p.type] = (byType[p.type] || 0) + 1;
    });
    const maxType = Math.max(1, ...Object.values(byType));

    const renderBars = (entries, maxVal, accentClass) =>
      entries
        .map(
          ([label, count]) => `
            <div class="bar-row">
              <span class="bar-row__label">${escapeHtml(label)}</span>
              <div class="bar-row__track">
                <div class="bar-row__fill ${accentClass}" style="width: ${Math.round((count / maxVal) * 100)}%;"></div>
              </div>
              <span class="bar-row__count">${count}</span>
            </div>
          `
        )
        .join("");

    container.innerHTML = `
      <div class="analytics-group">
        <h3 class="analytics-group__title">Listings by Locality</h3>
        ${renderBars(Object.entries(byLoc), maxLoc, "bar-row__fill--navy")}
      </div>
      <div class="analytics-group">
        <h3 class="analytics-group__title">Listings by Property Type</h3>
        ${renderBars(Object.entries(byType), maxType, "bar-row__fill--green")}
      </div>
    `;
  }

  function renderAdminDashboard() {
    Data.refreshProperties();
    renderAdminKPIs();
    renderAdminInventory();
    renderAdminEnquiries();
    renderAdminAnalytics();
  }

  function renderActiveDashboard() {
    if (dashState.activeRole === "admin") {
      renderAdminDashboard();
    } else {
      renderUserDashboard();
    }
  }

  // ---------------------------------------------------------------------------
  // Bind Events
  // ---------------------------------------------------------------------------
  function bindEvents() {
    document.querySelectorAll("[data-role-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchRole(btn.getAttribute("data-role-tab"));
      });
    });

    // User preferences form
    const prefsForm = document.getElementById("user-prefs-form");
    if (prefsForm) {
      prefsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("pref-name").value.trim();
        const email = document.getElementById("pref-email").value.trim();
        const location = document.getElementById("pref-location").value;
        const type = document.getElementById("pref-type").value;

        saveUserPrefs({ location, type });
        if (name && email) {
          saveDemoUser({
            name,
            email,
            role: (appState.demoUser && appState.demoUser.role) || "user"
          });
          updateSignInUI();
        }
        renderUserKPIs();
        const statusEl = document.getElementById("pref-save-status");
        if (statusEl) {
          statusEl.textContent = "Preferences saved!";
          setTimeout(() => { statusEl.textContent = ""; }, 2500);
        }
      });
    }

    const findMatchingBtn = document.getElementById("btn-find-matching");
    if (findMatchingBtn) {
      findMatchingBtn.addEventListener("click", () => {
        const location = document.getElementById("pref-location").value;
        const type = document.getElementById("pref-type").value;
        const qs = new URLSearchParams();
        if (location) qs.set("location", location);
        if (type && type !== "All Properties") qs.set("type", type);
        const query = qs.toString();
        window.location.href = `index.html${query ? "?" + query : ""}#listings`;
      });
    }

    // Admin Add Property toggle
    const toggleAddBtn = document.getElementById("btn-toggle-add-form");
    const addForm = document.getElementById("admin-add-property-form");
    if (toggleAddBtn && addForm) {
      toggleAddBtn.addEventListener("click", () => {
        const isHidden = addForm.classList.toggle("hidden");
        toggleAddBtn.setAttribute("aria-expanded", String(!isHidden));
        toggleAddBtn.textContent = isHidden ? "Show Form" : "Hide Form";
      });
    }

    // Admin Add Property submit
    if (addForm) {
      addForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const titleEl = document.getElementById("admin-prop-title");
        const priceEl = document.getElementById("admin-prop-price");
        const areaEl = document.getElementById("admin-prop-area");
        const titleErr = document.getElementById("admin-prop-title-error");
        const priceErr = document.getElementById("admin-prop-price-error");
        const areaErr = document.getElementById("admin-prop-area-error");

        let valid = true;
        const title = titleEl.value.trim();
        const priceValue = Number(priceEl.value);
        const area = Number(areaEl.value);

        if (!title) {
          titleErr.textContent = "Property title is required.";
          titleErr.classList.remove("hidden");
          titleEl.classList.add("input--error");
          valid = false;
        } else {
          titleErr.classList.add("hidden");
          titleEl.classList.remove("input--error");
        }

        if (!priceValue || priceValue < 1000) {
          priceErr.textContent = "Enter a valid price in ₹ (min 1000).";
          priceErr.classList.remove("hidden");
          priceEl.classList.add("input--error");
          valid = false;
        } else {
          priceErr.classList.add("hidden");
          priceEl.classList.remove("input--error");
        }

        if (!area || area < 100) {
          areaErr.textContent = "Enter built-up area in sq.ft. (min 100).";
          areaErr.classList.remove("hidden");
          areaEl.classList.add("input--error");
          valid = false;
        } else {
          areaErr.classList.add("hidden");
          areaEl.classList.remove("input--error");
        }

        if (!valid) return;

        const photoPreset = document.getElementById("admin-prop-photo").value;
        const imgs = Data.REAL_PROPERTY_IMAGES;
        const presetMap = {
          apartment: imgs.luxuryAptVelachery,
          villa: imgs.modernVillaAdyar,
          house: imgs.indepHouseAnnaNagar,
          studio: imgs.studioOmr,
          penthouse: imgs.penthouseSholinganallur
        };
        const chosenImage = presetMap[photoPreset] || imgs.luxuryAptVelachery;
        const status = document.getElementById("admin-prop-status").value;
        const type = document.getElementById("admin-prop-type").value;
        const location = document.getElementById("admin-prop-location").value;
        const beds = Number(document.getElementById("admin-prop-beds").value) || 0;
        const baths = Number(document.getElementById("admin-prop-baths").value) || 0;
        const desc =
          document.getElementById("admin-prop-desc").value.trim() ||
          `A newly published ${type.toLowerCase()} in ${location} featuring modern finishes and thoughtful residential planning.`;

        const customList = Data.getCustomProperties();
        const newId = `P-${2001 + customList.length}`;
        const newProp = {
          id: newId,
          title,
          location,
          price: formatPrice(priceValue, status).replace("₹", ""),
          priceValue,
          bedrooms: type === "Plot/Land" ? 0 : beds,
          bathrooms: type === "Plot/Land" ? 0 : baths,
          area,
          type,
          status,
          featured: document.getElementById("admin-prop-featured").checked,
          isNew: document.getElementById("admin-prop-new").checked,
          image: chosenImage,
          images: [chosenImage, imgs.smartAptOmr, imgs.gardenVillaAdyar],
          description: desc,
          amenities: ["Parking", "Security", "Power backup", "Water supply"],
          specifications: {
            Flooring: "Vitrified tiles",
            Security: "24x7 CCTV surveillance",
            Possession: "Ready to move"
          },
          nearbyFacilities: ["Sample: Schools nearby", "Sample: Clinics & retail", "Sample: Transit corridor"],
          locationInfo: `${location} is an active residential neighbourhood in Chennai (admin-created sample listing).`,
          highlights: ["Admin published", "Verified specs", "Modern layout"],
          agent: AGENTS[0]
        };

        customList.push(newProp);
        Data.saveCustomProperties(customList);
        addForm.reset();
        document.getElementById("admin-prop-beds").value = "3";
        document.getElementById("admin-prop-baths").value = "2";
        document.getElementById("admin-prop-new").checked = true;

        renderAdminDashboard();
        const statusMsg = document.getElementById("admin-add-status");
        if (statusMsg) {
          statusMsg.textContent = `Published ${newId} (${title})!`;
          setTimeout(() => { statusMsg.textContent = ""; }, 3500);
        }
      });
    }

    // Admin search inventory
    const searchInput = document.getElementById("admin-search-listings");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        dashState.adminQuery = e.target.value;
        renderAdminInventory();
      });
    }

    // Reset inventory to default 20
    const resetBtn = document.getElementById("btn-reset-inventory");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        Data.saveCustomProperties([]);
        Data.saveListingOverrides({});
        dashState.adminQuery = "";
        if (searchInput) searchInput.value = "";
        renderAdminDashboard();
      });
    }

    // Load sample leads
    const seedBtn = document.getElementById("btn-seed-enquiries");
    if (seedBtn) {
      seedBtn.addEventListener("click", () => {
        const existing = getStoredEnquiries();
        const samples = [
          {
            id: "NEST-261213-482910",
            propertyId: "P-1001",
            propertyTitle: "Modern Family Villa",
            propertyLocation: "Adyar",
            propertyPrice: "₹1.2 Cr",
            name: "Karthik Subramanian",
            email: "karthik.s@example.com",
            mobile: "+91 98401 22334",
            contactMethod: "WhatsApp",
            visitDate: "2026-12-20",
            visitors: "3",
            message: "Would like to inspect the garden area and parking bay this Sunday.",
            status: "Visit Scheduled",
            privacyConsent: true,
            createdAt: new Date().toISOString()
          },
          {
            id: "NEST-261213-739104",
            propertyId: "P-1002",
            propertyTitle: "Luxury Apartment",
            propertyLocation: "Velachery",
            propertyPrice: "₹85 Lakh",
            name: "Divya Krishnan",
            email: "divya.k@example.com",
            mobile: "+91 97890 55443",
            contactMethod: "Call",
            visitDate: "2026-12-22",
            visitors: "2",
            message: "Interested in 3BHK availability and monthly maintenance breakdown.",
            status: "Pending Review",
            privacyConsent: true,
            createdAt: new Date().toISOString()
          },
          {
            id: "NEST-261213-915208",
            propertyId: "P-1017",
            propertyTitle: "Executive Rental Apartment",
            propertyLocation: "OMR",
            propertyPrice: "₹32,000/mo",
            name: "Arjun Menon",
            email: "arjun.m@example.com",
            mobile: "+91 99402 88112",
            contactMethod: "Email",
            visitDate: "2026-12-18",
            visitors: "1",
            message: "Looking to move in early next month; please share lease terms.",
            status: "Contacted",
            privacyConsent: true,
            createdAt: new Date().toISOString()
          }
        ];

        const existingIds = new Set(existing.map((e) => e.id));
        const merged = [...existing];
        samples.forEach((s) => {
          if (!existingIds.has(s.id)) merged.push(s);
        });
        saveAllEnquiries(merged);
        renderAdminDashboard();
      });
    }
  }

  initShared();
  bindEvents();
  switchRole(detectInitialRole());
})(window);
