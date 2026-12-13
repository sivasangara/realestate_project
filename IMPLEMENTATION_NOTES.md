# Implementation Notes – NESTORA

## 1. Project Overview
NESTORA is a premium real estate listing frontend prototype. It enables users to search, filter, sort, save, and enquire about fictional residential properties in Chennai, India. The project is built exclusively with HTML5, CSS3, and Vanilla JavaScript (ES6+), with no frameworks, backend, database, or paid APIs.

## 2. Problem Statement
Many student real-estate projects are static landing pages with dead buttons, no working search, no persistence, and poor responsiveness. The objective was to deliver a fully functional, commercial-grade frontend prototype with working interactions across three screens and supporting states.

## 3. Target User Persona
**Name:** Priya Rao, 28, Software Engineer, Chennai  
**Goals:** Buy a 2BHK apartment near OMR within ₹75–95 Lakh; save shortlisted homes; contact an agent for a site visit.  
**Pain Points:** Static listings that don't filter, no saved-favorites, broken detail links, non-responsive mobile menus.  
**Behaviors:** Filters by location/price/bedrooms, saves favourites, compares related properties, submits enquiries.

## 4. User Goals
- Discover properties matching location, type, price, and bedroom criteria.
- Combine multiple filters and sort results.
- Save and unsave favourite properties with persistence across refresh.
- View detailed property information, image gallery, and amenities.
- Navigate between related properties.
- Submit a validated enquiry and receive a demo reference.

## 5. User Journey
1. Land on `index.html` (Home / Property Search).
2. Use hero search or filter panel to narrow listings.
3. Sort and paginate results.
4. Click "Save" to favourite a property (stored in localStorage).
5. Click "View Details" to open `property.html?id=P-XXXX`.
6. Browse gallery, open lightbox, review amenities/specs.
7. Click "Enquire Now" to open `enquiry.html?id=P-XXXX` pre-identified.
8. Fill and submit the enquiry form with validation.
9. View success confirmation with demo enquiry reference.
10. Return to properties.

## 6. Design Decisions
- **Color palette:** Primary Navy #142D4E, Secondary Navy #203F63, Accent Green #20A779, Light Green #E8F7F0, Background #F7F9FC, White #FFFFFF, Primary Text #182536, Secondary Text #718096, Border #E5EAF0, Error #DC4545, Success #1B9865.
- **Typography:** Inter (Google Fonts), consistent scale from large hero headings to small form labels.
- **Components:** Reusable property cards, buttons, badges, form fields, empty states, success messages shared across pages via JavaScript rendering functions.
- **No gradients:** Minimal, premium, flat design with soft shadows.
- **Image fallback:** JS `error` event listener (`attachImageFallback`) swaps failed external images for local SVG assets in `assets/images/`.

## 7. Color Palette
| Token | Hex | Usage |
|-------|-----|-------|
| Primary Navy | #142D4E | Headings, navbar, primary accents |
| Secondary Navy | #203F63 | Nav hover, secondary surfaces |
| Accent Green | #20A779 | Buttons, links, active states |
| Light Green | #E8F7F0 | Saved badges, success backgrounds |
| Background | #F7F9FC | Page background |
| White | #FFFFFF | Cards, panels |
| Primary Text | #182536 | Body, titles |
| Secondary Text | #718096 | Captions, meta |
| Border | #E5EAF0 | Card borders, inputs |
| Error | #DC4545 | Validation errors |
| Success | #1B9865 | Success states |

## 8. Typography
- Font: Inter (fallback to system sans-serif).
- Weights: 300, 400, 500, 600, 700, 800.
- Scale: Hero 2.5–4rem, section headings 2rem, property titles 1.125rem, body 1rem, labels 0.875rem.

## 9. Layout and Spacing System
- Consistent 8px-based spacing.
- Container max-width 1200px, centered.
- Cards: 16px border-radius, soft shadow on hover.
- Buttons: 10px border-radius, 0.2s transitions.

## 10. Technology Stack
- HTML5 semantic elements (`<header>`, `<nav>`, `<section>`, `<article>`, `<footer>`, `<form>`).
- CSS3 custom properties-free design system (hardcoded tokens for clarity), CSS Grid, Flexbox, media queries.
- Vanilla JavaScript ES6+ (`data.js`, `main.js`, `property.js`, `enquiry.js`) structured as modular IIFEs exposing a clean `window.Nestora` / `window.NestoraData` namespace so the prototype runs identically both by opening `index.html` directly (`file://`) and via VS Code Live Server (`http://`).
- `localStorage` with try/catch-safe wrappers for favorites and enquiries.

## 11. Folder Structure
```
NESTORA/
├── index.html
├── property.html
├── enquiry.html
├── dashboard.html
├── wireframe.html
├── css/style.css
├── css/responsive.css
├── css/wireframe.css
├── js/data.js
├── js/main.js
├── js/property.js
├── js/enquiry.js
├── js/dashboard.js
├── assets/images/
├── assets/icons/
├── README.md
├── IMPLEMENTATION_NOTES.md
└── PRESENTATION_OUTLINE.md
```

## 12. Reusable Components
Implemented in `main.js` and shared CSS:
- Navigation bar (sticky, mobile hamburger, active highlight, saved count)
- Footer (links, contact, social, disclaimer)
- Property cards (image, badges, title, location, price, specs, favourite, view details)
- Buttons (primary, outline, small, large, icon)
- Search controls (location, type, price, bedrooms)
- Filter controls (type, price range, bedrooms, bathrooms, location, min area)
- Badges (Featured, New)
- Property gallery (main, thumbnails, prev/next, lightbox)
- Form fields (label, input/select/textarea, inline error)
- Empty states (icon, title, text, clear-filters button)
- Success messages (icon, reference, property summary, actions)

## 13. Interactive Features
- Navigation between all three screens
- Mobile hamburger menu (open/close, close on link click)
- Property search by location
- Combined multi-filters (location + type + price + bedrooms + bathrooms + area)
- Sorting (newest, price low-to-high, price high-to-low)
- Favourite / unfavourite with heart toggle and localStorage persistence
- Saved Properties view with empty state
- Functional pagination (Previous / Next, page info)
- Property detail navigation via URL query parameter
- Image gallery with thumbnails, prev/next
- Image lightbox (open/close, keyboard arrows, Escape)
- Related property navigation
- Enquiry form validation with inline errors
- Enquiry success state with unique demo reference
- localStorage persistence for favourites and enquiries
- Clear filters / reset search
- Back navigation

## 14. Responsive Design Approach
- Mobile-first base styles with media queries at 640px, 1024px, and 1440px.
- Desktop: horizontal nav, 4-column property grid, sticky side filters and enquiry panel.
- Tablet: adjusted grid, sticky filters.
- Mobile: hamburger nav, single-column cards, full-width search, stacked forms, no horizontal overflow.
- Tested at 320px, 375px, 390px, 430px, 768px, 1024px, 1440px, 1920px.

## 15. Accessibility Considerations
- Semantic HTML5 throughout.
- Heading hierarchy (h1 → h2 → h3).
- Form labels with `for` associations and `aria-required="true"`.
- Image `alt` text on all property images.
- `:focus-visible` outline indicators.
- Mobile menu with `aria-expanded`, `aria-controls`.
- Lightbox with `role="dialog"`, `aria-modal`, `aria-label`, Escape key closure.
- Inline validation messages associated via `id`/`aria-describedby` pattern.
- Sufficient contrast ratios per design tokens.

## 16. Validation and Testing
Manual verification performed:
- All three screens load and render correctly.
- Search filters update results; combined filters work.
- Sorting reorders listings correctly.
- Favourite toggle persists after page refresh.
- Each property opens its own correct details page via `?id=`.
- Image gallery prev/next and lightbox work.
- Enquire Now carries the correct property id to `enquiry.html`.
- Form validation shows inline errors for required, email, mobile, date, consent.
- Success state shows unique reference and property summary.
- Empty search state shows when no matches exist.
- Mobile menu opens and closes.
- No horizontal overflow at tested breakpoints.
- No dead buttons or broken internal links.
- Images fall back to placeholders on load failure.
- localStorage read/write wrapped in try/catch.

Note: Automated unit/integration tests were not included; validation is manual browser testing.

## 17. Known Limitations
- No backend/API; all data is local JavaScript sample data.
- Enquiries are simulated and stored only in the browser's localStorage (cleared if user clears site data).
- Favourites are scoped to the browser/device (localStorage).
- Unsplash image URLs rely on external availability; fallbacks are provided.
- Sign In button opens a local demonstration Sign-In modal (persisted in `localStorage`, no password/auth backend).
- Pagination is client-side over the in-memory property array.

## 18. Instructions to Run the Project
1. Extract or open the `NESTORA` folder.
2. Open `index.html` in any modern web browser, or launch with VS Code Live Server.
3. Click navigation links, property cards, View Details, and Enquire Now to move between screens.
4. Refresh the browser to verify favourites persist via localStorage.

**No installation, npm, or server is required.**

## Disclaimer
This is a fictional frontend prototype with demonstration data. All properties, agents, prices, testimonials, and enquiries are sample data for internship assessment purposes. There is no real estate company integration, and no enquiry is transmitted to a real agent.