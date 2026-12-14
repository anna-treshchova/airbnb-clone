# Airbnb Clone — Full-Stack Accommodation Platform

Full-stack accommodation platform built with React, TypeScript, and Node.js. Features a modular Express REST API, Feature-Sliced Design (FSD) frontend architecture, URL-driven search, passwordless OTP authentication, optimistic cache updates, and advanced image loading and viewport anchoring.

> **Live Demo:** [airbnb-clone-alpha-ashy.vercel.app](https://airbnb-clone-alpha-ashy.vercel.app)

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, TypeScript, Redux Toolkit, RTK Query, Zustand, React Router (Data Mode), Sass (SCSS Modules), Ant Design, Swiper |
| **Backend** | Node.js, Express, JWT (`jsonwebtoken`), Brevo Transactional Email API, Day.js (UTC/Timezone), Node `crypto` |
| **Architecture & Tooling** | Feature-Sliced Design (FSD), Modular Domain Architecture (`#subpath` imports), Vite, Render, Vercel |

---

## Architecture Overview

* **Frontend (Feature-Sliced Design):** Structured into `app → pages → widgets → features → entities → shared` layers with strict dependency boundaries and public APIs.
* **Routing & Code Splitting (Data Router):**
    * Uses `createBrowserRouter` in **Data Mode** with parallel dynamic imports (`lazy` + `Promise.all`) for page components and route `loader` functions to reduce initial bundle size.
    * Before mounting the router (`AppContent`), if an access token exists in `localStorage`, the app runs a session check (`fetchMe` behind `MainAppSkeleton`) to hydrate user state without UI flicker. Protected routes (e.g., `/wishlist`) are guarded via `PrivateRoute`.
    * Nested `ErrorBoundary` components isolate route-level runtime failures.
* **Backend (Modular Domain Architecture):** Each domain (`auth`, `hotels`, `users`, `wishlist`) is encapsulated as `router → validator → controller → service → model` using Node.js subpath imports (`#shared/*`, `#modules/*`).
* **Unified Error Contract (Backend ↔ Frontend):** Services and validators follow a linear *Happy Path* pattern and throw typed `AppError` instances with operational context. A centralized `errorHandler` maps operational errors to HTTP status codes and structured `errorCode` keys (`CODE_EXPIRED`, `TOO_MANY_ATTEMPTS`, `CODE_RESEND_DELAY`, etc.), which the client translates into step-specific UI messages (`ALLOWED_ERRORS_BY_STEP`).
  
---

## Key Features & Engineering Implementation

### 1. Dynamic Header & Zero-Reflow Animations
Collapsible header with a search panel that switches between an expanded search form (`SearchForm`) and a compact summary pill (`SearchSummary`) on scroll, form submission, or route change, and expands back on pill click or scroll-to-top.

<details>
<summary><strong>Technical Details (Frontend)</strong></summary>

* **Transform/Opacity-Based Transitions:** The header's collapse/expand animation combines navigation fade, a visual morphing effect between `SearchForm` and `SearchSummary` (implemented through synchronized scaling and crossfade), and a synchronized main content shift. All transitions use only `transform` and `opacity`, without animating layout-affecting properties, preventing per-frame layout recalculations.
* **Runtime Geometry Tracking (`ResizeObserver`):** Since `SearchForm` has a fluid width across desktop viewports and `SearchSummary` adapts to the selected search criteria, the parent component (`SearchPanel`) uses `ResizeObserver` to track their width changes and update CSS custom properties (`--form-width`, `--summary-width`), used to calculate accurate scale ratios.
* **Button Scale Compensation:** The search button uses inverse scale factors (`--inv-form-scale-x/y`) to counteract non-uniform parent element scaling, preserving its circular shape and applying its own scale factors to match the button dimensions in the target component.
* **Scroll-Triggered Header Transitions (`IntersectionObserver`):** Two invisible sentinels (`headerSentinel`, `navSentinel`), positioned at the top of the non-fixed header root, detect scroll-threshold crossings and trigger UI state transitions as they leave or re-enter the viewport, without scroll event listeners:
    * **Desktop/Tablet:** `headerSentinel` triggers header collapse/expand and synchronized main content shift.
    * **Mobile:** `headerSentinel` triggers nav icon fade-out/fade-in, while `navSentinel` triggers a seamless swap between the regular navigation and its compact version.
* **Centralized Data-Attribute-Driven Styling (`data-*` & Sass Mixin):** Since the header changes significantly across routes, screen sizes, and scroll positions while also affecting the main content, UI state propagation is centralized through `data-*` attributes on the root elements (`header` and `main`), allowing these elements and their children to update styles based on these attributes purely in CSS.
    * A custom Sass `@mixin layout(...)` encapsulates selector generation, reducing repetition in component styles and making the styling logic easier to extend.
</details>


---

### 2. Search System (URL-driven State & Data Synchronization)
Three-section search form (searchable location selector, calendar with past-date disabling, and bounded guest counters with automatic adult assignment when selecting children or pets), synchronized with the compact summary pill via URL query parameters.

<details>
<summary><strong>Technical Details (Frontend & Backend)</strong></summary>

**Frontend:**
* **Isolated Form Draft (`Zustand`):** `useSearchFormStore` keeps unsubmitted criteria changes locally while the user selects a city, picks dates, or adjusts guest counters. The guest selection logic automatically enforces `adults = 1` whenever children, infants, or pets are added while `adults === 0`. No API requests are made until submission.
* **URL (`location.search`) as Single Source of Truth:** Submitting the form serializes the selected criteria into the URL query parameters (`mapFormStateToSearchParams`), making the URL the common reference for synchronizing the `SearchSummary` pill, local form draft, and the API request parameters:
    * **URL-to-Summary Synchronization:** The collapsed `SearchSummary` pill reads selected criteria directly from the URL via `useSearchParams`, persisting state across page reloads and shared links.
    * **URL-to-Draft Synchronization (`router.subscribe` & `fast-deep-equal`):** A `router.subscribe` listener synchronizes the local form draft with `location.search`, keeping it in sync across browser Back/Forward navigation. `fast-deep-equal` skips redundant Zustand updates when the search criteria parsed from `location.search` match the current local form draft.
    * **URL-to-API Query Parameter Synchronization:** Submitting the search navigates to the hotels route which triggers React Router's `hotelsLoader` to parse `url.searchParams`, remove empty criteria (`removeEmptyCriteria`) and initiate the RTK Query request using the cleaned criteria as query parameters during route loading or revalidation.
* **Mobile Search Form Interaction & Customization (Ant Design):** Adapted the mobile search form and Ant Design's `RangePicker` for touch devices to improve visual focus and resolve desktop-oriented layout:
    * **Overlay & Layer Management:** Added backdrop overlays to all three mobile search sections (location, dates, and guests), with custom stacking to keep the active section and its popup visible above the backdrop. The calendar is an exception, overlaying its parent section.
    * **Single-Panel Calendar Layout:** Overrode the default two-panel calendar view via CSS to render a single-month calendar centered as a modal-style popup with a backdrop overlay.
    * **Single-Tap Calendar Opening:** Made `RangePicker` a controlled component via the `open` prop and added a wrapper-level `onTouchEnd` handler (ignoring taps on `.ant-picker-clear`) to open the calendar on the first tap, avoiding the default two-tap interaction where the first tap only focuses the input. The `inputReadOnly` prop prevents the iOS virtual keyboard from appearing when the input is tapped.
    * **Calendar Ghost-Hover & iOS Tap Highlight Fixes:** Opening the centered calendar popup on `touchend` triggered subsequent compatibility mouse events (such as `mouseover`) activating hover states on the calendar cell beneath the touch point. Patched Ant Design's underlying picker library to ignore hover events on devices without hover capability. The patch is preserved via `patch-package` and automatically reapplied through `postinstall`. Native iOS tap highlighting was also disabled using `-webkit-tap-highlight-color: transparent`.

**Backend:**
* **Unified REST API (`GET /hotels`):** A single endpoint handles both the initial catalog loading (with empty filters) and filtered hotel searches, supporting server-side filtering by destination, guest capacity, and pet-friendly availability.
* **Server-side Pagination & Request Validation:** Validates and normalizes query parameters before reaching the controller, including page numbers, maximum limit, and destination ID format, preventing invalid or excessively large requests.
* **Optimized Response Payloads:** Uses `mapToHotelCards` to return lightweight hotel previews containing only the fields required by catalog cards, excluding full descriptions, amenities, and image galleries. Full hotel data is fetched separately via `GET /hotels/:id`.
* **Optional Authentication & Wishlist Integration:** Public catalog requests work without authentication. For authenticated users, `optionalAuth` retrieves their wishlist and enriches each hotel card with a `favorite` boolean, avoiding additional client-side requests to determine favorite status.
* **In-memory Data Caching (`hotelsCache`):** Loads hotel data into memory at server startup, avoiding repeated disk reads during filtering and pagination.
</details>

---

### 3. Recent Search (Persistent Search State & Preview Synchronization)
Displays the user's most recent hotel search on the homepage, including the selected destination, dates, guest count, and photo previews of the first three hotels returned by the search. Allows users to resume their previous search with a single click, restoring the original search criteria.

<details>
<summary><strong>Technical Details (Frontend)</strong></summary>

* **Two-phase Recent Search Initialization (`initRecentSearch` → `syncRecentSearchImages`):** Separates search criteria persistence from preview image synchronization:
  * **Search Initialization:** When the search form is submitted, immediately stores the selected destination, dates, guest count, timestamp, and a unique `searchId` in Zustand and `localStorage`.
  * **Preview Synchronization:** After the search results are received, retrieves the first three hotel images and updates the corresponding Recent Search entry through `syncRecentSearchImages`.
* **Race Condition Prevention:** Checks `recentSearch.id === searchId` and `page === 1` before synchronizing preview images, ensuring that only results belonging to the current search update the saved preview.
* **Empty Results Handling:** Automatically removes the Recent Search entry through `clearRecentSearch` when the search returns no hotels, preventing empty searches from being displayed on the homepage.
* **Duplicate Search Optimization:** When a new search matches the previously saved criteria, preserves the existing record and updates only its timestamp instead of recreating it. Preview images are subsequently synchronized through `syncRecentSearchImages`.
</details>

---

### 4. Passwordless Authentication (Email OTP & JWT Access Token)
Two-step slider modal for passwordless login and account creation via a 6-digit email verification code. Triggered from the login menu or when an unauthenticated user attempts to favorite a listing. Upon successful verification, the backend issues a JWT Access Token to establish an authenticated session.

<details>
<summary><strong>Technical Details (Frontend & Backend)</strong></summary>

**Frontend:**
* **Separation of UI State and Authentication Session (Zustand + Redux Toolkit):** The `useAuthStore` isolates modal UI state, including the current slider step, input fields, and toast notifications, while `authSlice` and `authApi` manage verification data, timers, and authentication tokens.
* **Authentication Lifecycle Management (`useAuthEffects`):** A shared hook monitors the authentication flow, automatically returning the user to the email entry step if the verification session expires or is lost. `useDelayedExit` handles delayed notification dismissal to preserve exit animations.
* **Automatic Data Synchronization (RTK Query):** After successful authentication, invalidates `['Hotels', 'HotelDetails']` tags, triggering automatic refetching of catalog and hotel details data to retrieve the updated favorite status without a page reload.
* **Centralized Authentication Reset:** Automatically clears the client-side authentication state upon receiving a `401 Unauthorized` response through `isAuthResetAction`.
* **Step-aware Error Handling:** Maps structured backend `errorCode` values to user-friendly messages using a centralized error dictionary. `ALLOWED_ERRORS_BY_STEP` ensures that only relevant errors are displayed on the current authentication step.
  
**Backend:**
* **Secure OTP Generation & Email Delivery (Brevo API):** Generates cryptographically secure 6-digit verification codes using `crypto.randomInt` and sends them through Brevo using an HTML email template. Email timestamps are formatted according to the user's timezone (`timezone`, `is12Hour`). Verification records are rolled back if email delivery fails.
* **OTP Abuse Prevention & Verification Lifecycle:** Implements resend throttling (`resendThrottleMs`) with HTTP `429` responses, code expiration (`expiresAt`), and a maximum number of failed verification attempts (`maxAttempts`), synchronized with client-side lockout timers.
* **JWT-based Authentication & Token Revocation:** Protects private routes (e.g. wishlist operations) using `requireAuth`. On logout (`POST /logout`), the access token is added to a server-side blacklist until its expiration time (`exp`), preventing further reuse.
* **Centralized API Error Handling (`errorHandler`):** Returns structured error codes (`CODE_EXPIRED`, `TOO_MANY_ATTEMPTS`, `CODE_RESEND_DELAY`, etc.) instead of raw error messages, providing a consistent error contract between backend and frontend.
</details>

---

### 5. Wishlist (Optimistic UI & RTK Query Cache Synchronization)
Instantly add or remove hotels from the wishlist with optimistic UI updates, eliminating loading delays and unnecessary refetches. Unauthenticated users are prompted to log in when attempting to favorite a hotel, while removed items on the Wishlist page remain temporarily visible, allowing users to undo accidental removals before refreshing the page.

<details>
<summary><strong>Technical Details (Frontend & Backend)</strong></summary>

**Frontend:**
* **Optimistic Cache Updates Across Multiple Queries (RTK Query):** The `toggleWishlistItem` mutation uses `onQueryStarted` and `updateQueryData` to immediately update the `favorite` flag across all relevant cached queries: `getHotels`, `getHotelDetails`, and `getWishlist`, avoiding unnecessary cache invalidation and refetching.
* **Automatic Rollback on Mutation Failure:** Collects applied cache changes as `UndoablePatch[]` and uses `patch.undo()` to restore the previous UI state if the server request fails.
* **Extensible Entity Configuration:** Uses a declarative `entitiesConfig` to determine entity-specific cache update rules based on `itemId` prefixes, allowing new entity types to be integrated into the wishlist without hardcoding update logic into the mutation.
* **Authentication-aware Wishlist Actions:** Opens the authentication modal when an unauthenticated user attempts to add a hotel to their wishlist by clicking the favorite button.
* **Protected Route Access:** Uses React Router's `PrivateRoute` to restrict access to the Wishlist page to authenticated users.

**Backend:**
* **Route-level Authorization & User Isolation:** Protects both wishlist endpoints with the `requireAuth` middleware. Identifies the current user through `req.user`, ensuring that wishlist operations are scoped to the authenticated user's ID rather than client-supplied identifiers.
* **Toggle-based REST Endpoint:** Uses a single `POST /wishlist/:id` endpoint to add or remove an item depending on whether the user-item pair already exists. Returns `204 No Content` on successful completion.
* **Server-side Wishlist Mapping:** Retrieves the authenticated user's saved item IDs, matches them against available hotels, and transforms them into ready-to-render hotel cards with `favorite: true`.
</details>

---


### 6. Image Delivery Optimization & Grid Anchoring (Scroll & Resize)
Responsive image loading, viewport anchor preservation across breakpoint shifts, and exact scroll/skeleton restoration on page reload.

<details>
<summary><strong>Technical Details (Frontend)</strong></summary>

* **Responsive `srcSet` & Above-the-Fold Prioritization (`OptimizedImage`):** Generates Unsplash `srcSet` candidates (`320w–1200w`) with `auto=format&fit=crop&q=80` and layout-specific `sizes` (`standardCard`, `wideCard`, `galleryMain`, `gallerySecondary`). `useColSpan` and `useContentIntro` calculate `aboveTheFoldCount` for the active breakpoint, so visible cards and the primary gallery photo load with `loading='eager'` and `fetchPriority='high'`, while offscreen assets use `lazy`.
* **Viewport Anchoring on Resize (`useResizeAnchoring` + `useCoverDistance`):** `IntersectionObserver` tracks the active card using its image container (`data-resize-anchor`). The observer root height is calculated dynamically via `useCoverDistance` to match the vertical gap between adjacent rows' images, preventing two rows from intersecting simultaneously and maintaining accurate tracking during upward scrolls. On column count changes, `useLayoutEffect` aligns the tracked card via `scrollIntoView`.
* **Reload Position, Header & Skeleton Restoration (`useReloadAnchoring`):** On `beforeunload`, the count of visible cards below the header and the top offset of the first visible card (`firstVisibleCardTop`) are persisted. On reload, the dynamic header initializes directly into its collapsed state, and card skeletons render at their exact pre-reload coordinates without layout jumps.
</details>

---


## Project Structure

```text
airbnb-clone/
├── frontend/                 # React + TypeScript (FSD)
│   └── src/
│       ├── app/
│       ├── pages/
│       ├── widgets/
│       ├── features/
│       ├── entities/
│       └── shared/
└── backend/                  # Node.js + Express
    ├── data/                 # JSON data storage
    └── src/
        ├── config/
        ├── modules/          # auth, hotels, destinations, users, wishlist
        ├── shared/           # Error handling, external service providers (Brevo, JWT) & validation
        ├── utils/
        ├── app.js
        └── server.js
```