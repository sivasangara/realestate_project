# Presentation Outline – NESTORA

**Project:** Nestora Real Estate Listing Platform  
**Tagline:** Find a Place. Build a Life.  
**Format:** Individual UI/UX Development Internship Assessment  
**Tech:** HTML5 + CSS3 + Vanilla JavaScript (ES6+)

---

## Slide 1: Project Title
**Nestora – Real Estate Listing Platform**

- Tagline: "Find a Place. Build a Life."
- Premium fictional real estate frontend prototype.
- Built with HTML5, CSS3, and Vanilla JavaScript.
- No frameworks, no backend, no database, no paid APIs.

**Visual:** Nestora wordmark logo + tagline.

---

## Slide 2: Problem Statement & Objective
**Problem:** Most student real-estate projects are static landing pages with dead buttons, no working search, no persistence, and poor mobile experience.

**Objective:** Deliver a fully functional, commercial-grade, responsive real estate frontend prototype with working search, filters, favourites, property details, and enquiry flow.

**Key requirements met:**
- Three screens: Search, Details, Enquiry.
- localStorage persistence for favourites and enquiries.
- Responsive across 320px–1920px.
- Accessible, semantic, polished UI.

---

## Slide 3: Target User Persona
**Priya Rao, 28 – Software Engineer, Chennai**

- **Goal:** Buy a 2BHK apartment near OMR within ₹75–95 Lakh.
- **Behaviours:** Filters by location/price/bedrooms, saves favourites, compares related homes, contacts agents.
- **Pain points:** Static listings, no saved favourites, broken detail links, non-responsive menus.

**Design response:** Filterable listings, persistent favourites, working detail pages, mobile-first responsive nav.

---

## Slide 4: User Journey & Workflow
1. Land on Home / Property Search.
2. Search & filter by location, type, price, bedrooms.
3. Sort results and paginate.
4. Save/unsave favourites (persists after refresh).
5. Click View Details → property page.
6. Browse image gallery + lightbox; review amenities & specs.
7. Click Enquire Now → enquiry page pre-identified with property.
8. Fill validated form → submit.
9. Success confirmation with demo enquiry reference.
10. Return to properties.

**Visual:** Simple flow diagram with 6–8 steps.

---

## Slide 5: Low-Fidelity Wireframes
- Separate `wireframe.html` page.
- Grayscale block layouts for:
  1. Property Search & Listings (hero search, filters panel, card grid, pagination).
  2. Property Details (gallery, info, amenities, enquire panel, related).
  3. Property Enquiry (property summary + form).
- Kept separate from the polished prototype.

**Visual:** Screenshot or embedded view of wireframe.html.

---

## Slide 6: Design System
**Colors:**
- Primary Navy #142D4E
- Secondary Navy #203F63
- Accent Green #20A779
- Light Green #E8F7F0
- Background #F7F9FC
- Primary Text #182536 / Secondary Text #718096
- Border #E5EAF0 / Error #DC4545 / Success #1B9865

**Typography:** Inter, consistent scale (hero 2.5–4rem, headings 2rem, body 1rem, labels 0.875rem).

**Components:** Reusable nav, footer, property cards, buttons, badges, form fields, empty states, success messages.

**Visual:** Color swatches + typography scale + component examples.

---

## Slide 7: Property Search Screen
Features:
- Sticky premium navbar with mobile hamburger menu.
- Hero section with prominent search panel.
- Interactive search: location, property type, min/max price, bedrooms.
- Combined multi-filters; real-time results update.
- Sorting: Price low-to-high, high-to-low, Newest first.
- 12+ fictional property cards with image, badges, price, specs, favourite, view details.
- Separate filter panel with Reset Filters.
- Functional pagination.
- Empty search state ("No properties found.").
- Saved Properties view with empty state.
- Sections: Why Choose Nestora, Categories, How It Works, testimonials, footer.

**Visual:** Screenshot of index.html.

---

## Slide 8: Property Details Screen
Features:
- Property identified via URL query parameter (`?id=`).
- Image gallery: main image, thumbnails, prev/next controls.
- Image lightbox with close button and keyboard navigation.
- Property info: title, location, price, type, beds, baths, area, ID, status.
- Description, amenities (only applicable ones), specifications, nearby facilities, location, highlights.
- Contact agent panel with Enquire Now → navigates to enquiry with property id.
- Related properties (3+) with clickable details links.
- Favourite toggle.

**Visual:** Screenshot of property.html with lightbox open.

---

## Slide 9: Property Enquiry Screen
Features:
- Property summary alongside form (desktop) / above form (mobile).
- Fields: Full Name, Email, Mobile, Contact Method, Visit Date, Visitors, Message, Privacy consent.
- JavaScript validation with inline error messages:
  - Required fields, valid email, Indian mobile format, valid future date, privacy consent.
- Submission simulation:
  - Success confirmation.
  - Unique demo enquiry reference.
  - Selected property + submitted name shown.
  - Stored in localStorage.
  - Back to Properties button.
- Prototype disclaimer: not transmitted to a real agent.

**Visual:** Screenshot of enquiry.html with validation error + success state.

---

## Slide 10: Interactive Features & Responsive Design
**Interactive features:**
- Navigation between all three screens.
- Mobile hamburger menu (open/close).
- Search + multiple combined filters.
- Price sorting, bedroom/type/location filtering.
- Favourite/unfavourite with localStorage.
- Pagination (Previous/Next).
- Gallery, lightbox, related property navigation.
- Form validation, success state.
- Clear filters / reset search / back navigation.

**Responsive:**
- Mobile (320–430px): hamburger nav, single-column cards, full-width search, stacked forms.
- Tablet (768px): adjusted grid, sticky filters.
- Desktop (1024–1920px): horizontal nav, multi-column grid, side panels.
- No horizontal overflow; images keep aspect ratios; touch-friendly buttons.

**Visual:** Side-by-side mobile/tablet/desktop screenshots.

---

## Slide 11: Technology Stack & Implementation
**Stack:** HTML5, CSS3, Vanilla JavaScript (ES6+), Inter font, localStorage.

**Files:**
- `index.html`, `property.html`, `enquiry.html`, `wireframe.html`
- `css/style.css`, `css/responsive.css`, `css/wireframe.css`
- `js/data.js`, `js/main.js`, `js/property.js`, `js/enquiry.js`

**Key implementation points:**
- Semantic HTML, accessible labels, focus indicators.
- localStorage with safe try/catch wrappers.
- `image` fallback to local SVG placeholders in `assets/images/`.
- Modular JS: data, shared components, details page, enquiry page.

**Visual:** File structure tree.

---

## Slide 12: Testing, Conclusion & Future Improvements
**Testing (manual):**
- All screens, filters, sorting, favourites, pagination, gallery, lightbox, enquiry validation, success state.
- Persistence after refresh.
- Responsiveness at 320px, 375px, 390px, 430px, 768px, 1024px, 1440px, 1920px.
- Accessibility labels and focus states.
- No dead buttons, broken links, or console errors.

**Conclusion:** Delivered a complete, functional, responsive, accessible real estate frontend prototype suitable for internship submission.

**Future improvements:**
- Backend integration with real API.
- User authentication & saved favourites across devices.
- Mortgage/affordability calculator.
- Map-based property search.
- Admin panel for listing management.
- Automated test suite.

**Visual:** Checklist-style acceptance testing summary.