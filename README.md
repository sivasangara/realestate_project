# NESTORA – Premium Real Estate Listing Platform

**Tagline:** Find a Place. Build a Life.

A complete, professional, modern, highly interactive, and fully responsive Real Estate Listing Website built exclusively with **HTML5, CSS3, and Vanilla JavaScript (ES6+)**.

This is a fictional frontend prototype created for an individual UI/UX Development internship assessment. No real estate company integration, no backend, no database, and no paid APIs are used. Persistence is handled via browser `localStorage`.

## Technology Stack

- HTML5 (semantic markup)
- CSS3 (custom design system, CSS Grid, Flexbox, media queries)
- Vanilla JavaScript (ES6+ scripts loaded cleanly via `window.Nestora` namespace — works both via `file://` and VS Code Live Server)
- Inter font (via Google Fonts)
- localStorage for favorites and enquiry persistence

## Project Structure

```
NESTORA/
├── index.html           # Property Search & Listing screen
├── property.html        # Property Details screen
├── enquiry.html         # Property Enquiry screen
├── dashboard.html       # User & Admin Dashboard screen
├── wireframe.html       # Low-fidelity wireframes
│
├── css/
│   ├── style.css        # Main design system & components
│   ├── responsive.css   # Responsive breakpoints
│   └── wireframe.css    # Wireframe styles
│
├── js/
│   ├── data.js          # Property sample data & constants
│   ├── main.js          # Shared components, search, filters, favorites
│   ├── property.js      # Property details page logic
│   ├── enquiry.js       # Enquiry form validation & submission
│   └── dashboard.js     # User & Admin dashboard logic
│
├── assets/
│   ├── images/
│   └── icons/
│
├── README.md
├── IMPLEMENTATION_NOTES.md
└── PRESENTATION_OUTLINE.md
```

## Features

### Screen 1 – Property Search & Listing (`index.html`)
- Premium sticky navigation with mobile hamburger menu
- Hero section with search panel
- Interactive property search (location, type, price, bedrooms)
- Combined multi-filter support
- Sorting (Price low-to-high, high-to-low, Newest first)
- 20 fictional property cards (16 For Sale + 4 For Rent) with image, badges, price, specs, favorite, view details
- Buy / Rent / All listing tabs and interactive category cards
- Demo Sign In modal with localStorage session persistence
- Separate filter panel (type, price, bedrooms, bathrooms, location, min area)
- Favorite / save properties with `localStorage` persistence
- Saved Properties view with empty state
- Functional pagination
- Empty search state ("No properties found.")
- Why Choose Nestora, Property Categories, How It Works, testimonials, footer

### Screen 2 – Property Details (`property.html`)
- Property identified via URL query parameter (`?id=P-1001`)
- Image gallery with main image, thumbnails, prev/next controls
- Image lightbox with close button and keyboard navigation
- Property information, description, amenities, specifications, nearby facilities, location, highlights
- Contact agent panel with Enquire Now (navigates to enquiry with property id)
- Related properties (minimum 3)
- Favorite toggle

### Screen 3 – Property Enquiry (`enquiry.html`)
- Enquiry form: name, email, mobile, contact method, visit date, visitors, message, privacy consent
- Selected property summary displayed alongside (desktop) / above (mobile)
- JavaScript validation with inline error messages:
  - Required fields
  - Valid email format
  - Indian mobile number format
  - Valid future visit date
  - Message length (minimum 10 characters, max 1000)
  - Privacy consent
- Submission simulation:
  - Success confirmation with unique demo enquiry reference
  - Selected property + submitted name displayed
  - Stored in `localStorage`
  - Back to Properties button
- Prototype disclaimer (not transmitted to a real agent)

### Screen 4 – User & Admin Dashboard (`dashboard.html`)
- Role switcher between **User Dashboard** and **Admin Dashboard**
- **User Dashboard**: KPI overview, Saved Properties shortlist manager, Submitted Enquiries & Visits tracker, Profile & Search Preferences
- **Admin Dashboard**: KPI overview, Add New Property form, Inventory table (status, Featured/New toggles, search, delete/reset), Enquiry status triage, and pure-CSS Portfolio Analytics charts

### Supporting States
- Loading state
- Empty search state
- No matching property state
- Form validation error state
- Enquiry success state
- Favorite/saved property state
- Responsive mobile navigation
- Search and filter results

## Responsive Design

Tested across breakpoints: 320px, 375px, 390px, 430px (mobile), 768px (tablet), 1024px (laptop), 1440px (desktop), 1920px (large desktop).

- Desktop: horizontal navigation, multi-column property grid, spacious filters, side enquiry panel
- Tablet: adjusted property grid, collapsible filters, properly sized images
- Mobile: hamburger navigation, single-column cards, full-width search controls, stacked forms, touch-friendly buttons, no horizontal overflow

## Accessibility

- Semantic HTML5
- Correct heading hierarchy
- Accessible form labels with `aria-required`
- Meaningful image `alt` text
- Keyboard navigation
- Visible focus indicators (`:focus-visible`)
- Sufficient text contrast
- Accessible mobile menu (`aria-expanded`, `aria-controls`)
- Clear inline validation messages
- Reduced motion support (`prefers-reduced-motion`)

## How to Run

1. Open the `NESTORA` folder in VS Code or any code editor.
2. Open `index.html` in a web browser, or use the **VS Code Live Server** extension.
3. Navigate between pages using the navigation bar, property cards, View Details buttons, and Enquire Now links.

No installation, build step, or server is required.

## Image Handling

Property photographs are sourced from Unsplash (public image URLs). If an image fails to load or is viewed offline, local architectural SVG fallback assets in `assets/images/` are displayed automatically via JS `error` event handling.

## Data

All property listings, agent names, contact details, and testimonials are **fictional demonstration data**. This is not a real estate platform and no real transactions or enquiries are processed.

## License

Created for internship assessment purposes.