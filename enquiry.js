/**
 * NESTORA - Enquiry Module
 * Handles property enquiry form: property summary, property selection fallback,
 * inline JavaScript validation, submission simulation, success state, and localStorage.
 */

(function (global) {
  "use strict";

  const {
    PROPERTIES,
    FALLBACK_IMAGES,
    formatPrice,
    initShared,
    storeEnquiry,
    attachImageFallback,
    escapeHtml
  } = global.Nestora;

  const state = {
    property: null
  };

  function getPropertyIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id");
  }

  function findProperty(id) {
    if (!id) return null;
    return PROPERTIES.find((p) => p.id === id) || null;
  }

  function showError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(`${inputId}-error`);
    if (input) {
      input.classList.add("input--error");
      input.setAttribute("aria-invalid", "true");
    }
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.remove("hidden");
    }
  }

  function clearError(inputId) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(`${inputId}-error`);
    if (input) {
      input.classList.remove("input--error");
      input.setAttribute("aria-invalid", "false");
    }
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.classList.add("hidden");
    }
  }

  function generateReference() {
    const prefix = "NEST";
    const random = Math.floor(100000 + Math.random() * 900000);
    const date = new Date().toISOString().slice(2, 10).replace(/-/g, "");
    return `${prefix}-${date}-${random}`;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidIndianMobile(value) {
    const cleaned = value.replace(/[\s\-()]/g, "");
    return /^(?:(?:\+91|91|0)?[6-9]\d{9})$/.test(cleaned);
  }

  function isValidFutureDate(value) {
    if (!value) return false;
    const parts = value.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return false;
    const selected = new Date(parts[0], parts[1] - 1, parts[2]);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selected >= today;
  }

  function buildSummaryMarkup(property, isDesktop) {
    const price = formatPrice(property.priceValue, property.status);
    const bedsText = property.type === "Plot/Land" ? "Residential Plot" : `${property.bedrooms} Bed`;
    const bathsText = property.type === "Plot/Land" ? "Open Land" : `${property.bathrooms} Bath`;
    const options = PROPERTIES.map(
      (p) =>
        `<option value="${escapeHtml(p.id)}" ${p.id === property.id ? "selected" : ""}>${escapeHtml(p.title)} (${escapeHtml(p.location)})</option>`
    ).join("");

    return `
      <div class="enquiry__summary ${isDesktop ? "enquiry__summary--desktop" : ""}">
        <div class="enquiry__summary-image">
          <img src="${escapeHtml(property.image)}" alt="${escapeHtml(property.title)}" loading="lazy" />
        </div>
        <div class="enquiry__summary-info">
          <span class="enquiry__summary-badge">${escapeHtml(property.status)} • ${escapeHtml(property.id)}</span>
          <h3 class="enquiry__summary-title">${escapeHtml(property.title)}</h3>
          <div class="enquiry__summary-location">${escapeHtml(property.location)}, Chennai</div>
          <div class="enquiry__summary-price">${price}</div>
          <div class="enquiry__summary-specs">
            <span>${bedsText}</span>
            <span>${bathsText}</span>
            <span>${property.area.toLocaleString("en-IN")} sq.ft.</span>
          </div>
          <div class="enquiry__summary-switcher">
            <label class="enquiry__switcher-label" for="${isDesktop ? "switch-prop-desktop" : "switch-prop-mobile"}">Change property</label>
            <select id="${isDesktop ? "switch-prop-desktop" : "switch-prop-mobile"}" class="enquiry__switcher-select" aria-label="Select property for enquiry">
              ${options}
            </select>
          </div>
        </div>
      </div>
    `;
  }

  function renderSummaryContainers(property) {
    const summaryMobile = document.getElementById("enquiry-property-summary");
    const summaryDesktop = document.getElementById("enquiry-property-summary-desktop");

    if (summaryMobile) {
      summaryMobile.innerHTML = buildSummaryMarkup(property, false);
      attachImageFallback(summaryMobile.querySelector("img"), FALLBACK_IMAGES.property);
      const sel = summaryMobile.querySelector(".enquiry__switcher-select");
      if (sel) {
        sel.addEventListener("change", (e) => selectPropertyById(e.target.value));
      }
    }

    if (summaryDesktop) {
      summaryDesktop.innerHTML = buildSummaryMarkup(property, true);
      attachImageFallback(summaryDesktop.querySelector("img"), FALLBACK_IMAGES.property);
      const sel = summaryDesktop.querySelector(".enquiry__switcher-select");
      if (sel) {
        sel.addEventListener("change", (e) => selectPropertyById(e.target.value));
      }
    }

    const backLink = document.getElementById("enquiry-back-link");
    if (backLink) {
      backLink.href = `property.html?id=${encodeURIComponent(property.id)}`;
      backLink.textContent = "Back to Property";
    }
  }

  function selectPropertyById(id) {
    const found = findProperty(id) || PROPERTIES[0];
    state.property = found;
    document.title = `Enquire: ${found.title} - Nestora`;
    renderSummaryContainers(found);
  }

  function render() {
    const requestedId = getPropertyIdFromUrl();
    const property = findProperty(requestedId) || PROPERTIES[0];
    state.property = property;

    document.title = `Enquire: ${property.title} - Nestora`;
    renderSummaryContainers(property);

    const visitDate = document.getElementById("enquiry-visit-date");
    if (visitDate) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");
      visitDate.min = `${yyyy}-${mm}-${dd}`;
    }
  }

  // ---------------------------------------------------------------------------
  // Validation & Submission
  // ---------------------------------------------------------------------------
  function initForm() {
    const form = document.getElementById("enquiry-form");
    if (!form) return;

    const fields = [
      "enquiry-name",
      "enquiry-email",
      "enquiry-mobile",
      "enquiry-contact-method",
      "enquiry-visit-date",
      "enquiry-visitors",
      "enquiry-message"
    ];

    fields.forEach((fieldId) => {
      const el = document.getElementById(fieldId);
      if (!el) return;
      el.addEventListener("input", () => clearError(fieldId));
      el.addEventListener("change", () => clearError(fieldId));
    });

    const messageEl = document.getElementById("enquiry-message");
    const messageHint = document.getElementById("enquiry-message-hint");
    if (messageEl && messageHint) {
      messageEl.addEventListener("input", () => {
        const len = messageEl.value.trim().length;
        messageHint.textContent =
          len < 10 ? `${len}/10 min characters` : `${len}/1000 characters`;
      });
    }

    const consent = document.getElementById("enquiry-privacy");
    if (consent) {
      consent.addEventListener("change", () => clearError("enquiry-privacy"));
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let hasError = false;

      // Required checks
      fields.forEach((fieldId) => {
        const el = document.getElementById(fieldId);
        if (!el) return;
        if (el.value.trim() === "") {
          showError(fieldId, "This field is required.");
          hasError = true;
        }
      });

      // Email format
      const emailEl = document.getElementById("enquiry-email");
      if (emailEl && emailEl.value.trim() !== "" && !isValidEmail(emailEl.value.trim())) {
        showError("enquiry-email", "Please enter a valid email address (e.g. name@example.com).");
        hasError = true;
      }

      // Indian mobile format
      const mobileEl = document.getElementById("enquiry-mobile");
      if (mobileEl && mobileEl.value.trim() !== "" && !isValidIndianMobile(mobileEl.value.trim())) {
        showError("enquiry-mobile", "Please enter a valid 10-digit Indian mobile number (starting with 6–9).");
        hasError = true;
      }

      // Valid visit date
      const dateEl = document.getElementById("enquiry-visit-date");
      if (dateEl && dateEl.value !== "" && !isValidFutureDate(dateEl.value)) {
        showError("enquiry-visit-date", "Please select today or a future visit date.");
        hasError = true;
      }

      // Message length
      if (messageEl) {
        const msgLen = messageEl.value.trim().length;
        if (msgLen > 0 && msgLen < 10) {
          showError("enquiry-message", "Please enter at least 10 characters so we understand your requirements.");
          hasError = true;
        } else if (msgLen > 1000) {
          showError("enquiry-message", "Message must be 1000 characters or fewer.");
          hasError = true;
        }
      }

      // Privacy consent
      if (consent && !consent.checked) {
        showError("enquiry-privacy", "Please confirm privacy consent to continue.");
        hasError = true;
      }

      if (hasError) {
        const firstError = form.querySelector(".input--error");
        if (firstError) firstError.focus();
        return;
      }

      submitEnquiry();
    });
  }

  function submitEnquiry() {
    const getValue = (id) => {
      const el = document.getElementById(id);
      return el ? el.value.trim() : "";
    };

    const property = state.property || PROPERTIES[0];
    const enquiry = {
      id: generateReference(),
      propertyId: property.id,
      propertyTitle: property.title,
      propertyLocation: property.location,
      propertyPrice: formatPrice(property.priceValue, property.status),
      name: getValue("enquiry-name"),
      email: getValue("enquiry-email"),
      mobile: getValue("enquiry-mobile"),
      contactMethod: getValue("enquiry-contact-method"),
      visitDate: getValue("enquiry-visit-date"),
      visitors: getValue("enquiry-visitors"),
      message: getValue("enquiry-message"),
      status: "Pending Review",
      privacyConsent: true,
      createdAt: new Date().toISOString()
    };

    storeEnquiry(enquiry);
    renderSuccess(enquiry, property);
  }

  function renderSuccess(enquiry, property) {
    const enquiryBody = document.getElementById("enquiry-body");
    const summaryMobile = document.getElementById("enquiry-property-summary");

    if (enquiryBody) enquiryBody.style.display = "none";
    if (summaryMobile) summaryMobile.style.display = "none";

    const container = document.getElementById("enquiry-root");
    if (!container) return;

    container.innerHTML = `
      <div class="enquiry__success">
        <div class="enquiry__success-icon" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1B9865" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h2 class="enquiry__success-title">Enquiry Submitted Successfully</h2>
        <p class="enquiry__success-text">
          Thank you, <strong>${escapeHtml(enquiry.name)}</strong>. Your demonstration enquiry for
          <strong>${escapeHtml(enquiry.propertyTitle)}</strong> has been recorded locally.
        </p>
        <div class="enquiry__success-ref">
          <span class="enquiry__success-ref-label">Demo Enquiry Reference</span>
          <span class="enquiry__success-ref-value">${escapeHtml(enquiry.id)}</span>
        </div>
        <div class="enquiry__success-property">
          <div class="enquiry__success-property-image">
            <img src="${escapeHtml(property.image)}" alt="${escapeHtml(property.title)}" />
          </div>
          <div class="enquiry__success-property-info">
            <div class="enquiry__success-property-title">${escapeHtml(property.title)}</div>
            <div class="enquiry__success-property-location">${escapeHtml(property.location)}, Chennai • ${escapeHtml(enquiry.propertyPrice)}</div>
            <div class="enquiry__success-property-meta">Preferred Visit: ${escapeHtml(enquiry.visitDate)} via ${escapeHtml(enquiry.contactMethod)}</div>
          </div>
        </div>
        <p class="enquiry__success-disclaimer">
          Notice: This is a frontend prototype. This enquiry has <strong>not</strong> been transmitted to a real estate agent and is stored only in your browser's localStorage.
        </p>
        <div class="enquiry__success-actions">
          <a href="index.html#listings" class="btn btn--primary btn--large">Back to Properties</a>
          <button type="button" class="btn btn--outline btn--large" id="btn-new-enquiry">Submit Another Enquiry</button>
        </div>
      </div>
    `;

    attachImageFallback(
      container.querySelector(".enquiry__success-property-image img"),
      FALLBACK_IMAGES.property
    );

    const newBtn = document.getElementById("btn-new-enquiry");
    if (newBtn) {
      newBtn.addEventListener("click", () => {
        container.innerHTML = "";
        if (enquiryBody) enquiryBody.style.display = "";
        if (summaryMobile) summaryMobile.style.display = "";
        const form = document.getElementById("enquiry-form");
        if (form) form.reset();
        const hint = document.getElementById("enquiry-message-hint");
        if (hint) hint.textContent = "Min 10 characters";
        render();
      });
    }
  }

  initShared();
  render();
  initForm();
})(window);
