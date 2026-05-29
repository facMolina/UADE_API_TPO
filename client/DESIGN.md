# Design System: Liga de Básquet

## 1. Visual Theme & Atmosphere

A cockpit-dense, data-forward sports management interface. The atmosphere is disciplined and precise — like a professional coaching dashboard mid-game. High information density balanced by generous internal spacing and confident typographic hierarchy. Dark surfaces eliminate visual fatigue during long sessions. A single searing orange accent cuts through the neutrals, signaling actions and live states without noise. Variance is moderate: layouts are grid-structured but not symmetrical — sidebar anchored left, content flows right with occasional asymmetric feature blocks. Motion is restrained and purposeful — spring-physics transitions, staggered table reveals, no decorative animation.

- **Density:** 7/10 — Cockpit Dense. Tables, stats, badges co-exist without crowding
- **Variance:** 5/10 — Structured asymmetry. Sidebar + main split, offset section headers
- **Motion:** 4/10 — Restrained. Meaningful spring transitions only. No perpetual loops on data surfaces

---

## 2. Color Palette & Roles

- **Pitch Canvas** (`#0F0F11`) — Root background. Off-black base. Never pure black
- **Deep Zinc Surface** (`#18181B`) — Primary card and panel fill
- **Elevated Zinc** (`#27272A`) — Modals, dropdown menus, sidebar background
- **Hairline Border** (`rgba(63,63,70,0.7)`) — 1px structural lines, table row dividers, card edges
- **Solid Border** (`#3F3F46`) — High-contrast borders for focused inputs, active nav items
- **Smoke Text** (`#FAFAFA`) — Primary text, headings, active labels
- **Steel Text** (`#A1A1AA`) — Secondary text, metadata, descriptions, table sub-labels
- **Ghost Text** (`#71717A`) — Placeholders, disabled states, timestamps
- **Ember Orange** (`#EA580C`) — Single accent. Primary buttons, active nav indicator, score highlights, focus rings. Tailwind `orange-600`
- **Ember Dim** (`#9A3412`) — Accent hover state. Tailwind `orange-800`
- **Ember Glow Surface** (`rgba(234,88,12,0.1)`) — Accent-tinted background for active rows, badges
- **Victory Green** (`#16A34A`) — Win badge background tint only. Never for structural elements
- **Defeat Red** (`#DC2626`) — Loss badge background tint only. Never for structural elements
- **Draw Zinc** (`#52525B`) — Draw badge. Neutral match outcome

---

## 3. Typography Rules

- **Display/Headlines:** `Geist` — Track-tight (`-0.03em`), weight 700. Hierarchy via size + weight, not color gradients. Section titles at `1.5rem`/`24px`, page titles at `2rem`/`32px`
- **Body/UI Labels:** `Geist` — Weight 400–500. `0.875rem`/`14px` for table cells, `1rem`/`16px` for body content. Line-height `1.5`. Max `65ch` per line
- **Monospace/Stats:** `Geist Mono` — All numeric stats (points, standings positions, scores). Tabular nums (`font-variant-numeric: tabular-nums`). Ensures score columns align perfectly
- **Load via:** Google Fonts CDN — `Geist` + `Geist Mono` from `fonts.googleapis.com`
- **Banned:** `Inter`, `Arial`, `Helvetica Neue` as primary fonts. Serif fonts entirely banned. Pure black (`#000000`) on any surface

---

## 4. Component Stylings

### Navigation Sidebar
- Width `240px` desktop, collapses to icon-only `64px` on tablet, hidden off-canvas on mobile
- Background: `Elevated Zinc` (`#27272A`)
- Active nav item: left `3px` solid `Ember Orange` border, background `Ember Glow Surface`, text `Smoke Text`
- Inactive item: text `Steel Text`, hover text `Smoke Text` + background `rgba(255,255,255,0.04)`
- App logo/name at top with `Ember Orange` icon mark. No avatar or user photo in sidebar top
- User menu at bottom with ghost button style

### Buttons
- **Primary:** `Ember Orange` (`#EA580C`) fill. Text `#FFFFFF`. No outer glow. `border-radius: 0.5rem`. Padding `0.5rem 1rem`. Hover: `Ember Dim` (`#9A3412`). Active: `-1px translateY` tactile push. `transition: background 150ms ease`
- **Ghost/Secondary:** Transparent fill, `1px solid Hairline Border`. Text `Steel Text`. Hover: `rgba(255,255,255,0.06)` fill. Same border-radius
- **Destructive:** Ghost style default, on hover fills `rgba(220,38,38,0.15)`, text becomes `#DC2626`
- **Icon Button:** `40px × 40px`, centered icon, ghost style
- No neon outer glows on any button state

### Data Tables
- Full-width within container. `border-collapse: collapse`
- Header row: Background `Elevated Zinc`. Text `Steel Text` `uppercase` `0.75rem` `tracking-wider`. `border-bottom: 1px solid Solid Border`
- Body rows: Background `Deep Zinc Surface` alternating with `rgba(39,39,42,0.5)`. `border-bottom: 1px solid Hairline Border`
- Row hover: `rgba(234,88,12,0.06)` background tint
- Cell padding: `0.75rem 1rem`
- Numeric columns (scores, stats): `Geist Mono`, right-aligned
- Action column: right-aligned icon buttons

### Cards / Panels
- Background `Deep Zinc Surface` (`#18181B`)
- Border: `1px solid Hairline Border`
- `border-radius: 0.75rem`
- Shadow: `0 1px 3px rgba(0,0,0,0.4)` — tinted to background hue, never pure black shadow
- Internal padding: `1.5rem`
- No card stacking for table data — use table rows with dividers instead

### Modal Forms
- Overlay: `rgba(0,0,0,0.7)` backdrop with `backdrop-filter: blur(4px)`
- Modal surface: `Elevated Zinc` (`#27272A`), `border-radius: 1rem`
- Max-width: `480px`, centered. Full-screen on mobile
- Header: title in `Geist 600`, close icon button top-right
- Form fields grouped with `1rem` gap
- Submit button: Primary style, full-width at bottom of form

### Form Inputs
- Background: `#0F0F11` (slightly darker than surface for depth)
- Border: `1px solid Solid Border` (`#3F3F46`)
- Focus ring: `2px solid Ember Orange` (`#EA580C`), `outline-offset: 0`
- Text: `Smoke Text`. Placeholder: `Ghost Text`
- Label: above input, `0.875rem`, `Steel Text`, `margin-bottom: 0.25rem`
- Error text: below input, `0.75rem`, `#DC2626`
- `border-radius: 0.5rem`, padding `0.625rem 0.75rem`
- No floating labels

### Badges / Status Pills
- `border-radius: 9999px` (full pill)
- Padding: `0.125rem 0.625rem`
- Font: `0.75rem`, weight `500`, `Geist`
- **Jugado (played):** Background `rgba(22,163,74,0.15)`, text `#16A34A`
- **Pendiente (pending):** Background `rgba(161,161,170,0.15)`, text `#A1A1AA`
- **Ganado (win):** Background `rgba(22,163,74,0.15)`, text `#16A34A`
- **Perdido (loss):** Background `rgba(220,38,38,0.15)`, text `#DC2626`
- **Empatado (draw):** Background `rgba(82,82,91,0.3)`, text `#A1A1AA`

### Standings Table (Clasificación)
- Position `#` column: `Geist Mono`, `Ember Orange` for top 3, `Steel Text` for rest
- Team name column: `Smoke Text`, weight `500`
- All stat columns: `Geist Mono`, right-aligned, `Steel Text`
- `puntosTotales` column: `Smoke Text`, weight `600` — visually emphasized
- Top-3 rows: subtle `Ember Glow Surface` left border `3px solid Ember Orange`

### Skeletal Loaders
- Match exact layout dimensions of the content they replace
- Animated shimmer via CSS `background: linear-gradient(90deg, #27272A 25%, #3F3F46 50%, #27272A 75%)` with `background-size: 200% 100%` keyframe animation
- No generic circular spinners anywhere

### Empty States
- Centered within their container
- SVG illustration (simple, monochrome) related to the data type
- Title: `Smoke Text`, `1rem`, weight `500`
- Description: `Steel Text`, `0.875rem`
- CTA button if applicable

---

## 5. Layout Principles

- **Shell:** Fixed sidebar `240px` left, main content fills remaining width. `min-h-[100dvh]` on root
- **Content max-width:** `1280px` centered within main area with `2rem` horizontal padding
- **Page header:** Page title left, primary action button right. `border-bottom: 1px solid Hairline Border`. `padding-bottom: 1.5rem margin-bottom: 1.5rem`
- **Grid:** CSS Grid for all multi-column layouts. No `calc()` percentage hacks. No flexbox for page-level structure
- **Dashboard grid:** `grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))` for stat cards
- **Spacing scale:** `0.25rem` base unit. Section gaps `2rem`. Component internal gaps `1rem`–`1.5rem`
- **No overlapping elements** — every element occupies its own spatial zone. No absolute-positioned stacking over content
- **No 3-equal-column feature rows** — use asymmetric 2-column or full-width table layouts

---

## 6. Motion & Interaction

- **Spring physics:** `stiffness: 120, damping: 22` — weighty, precise. Applied via CSS `transition` or Framer Motion if added
- **Page transitions:** Fade `opacity 0→1` + `translateY 8px→0` over `200ms`. No slide animations for data-heavy pages
- **Table row reveal:** Staggered cascade on initial mount. Rows appear with `30ms` delay increments
- **Modal:** Enter `scale(0.97)→scale(1)` + `opacity 0→1` over `180ms`. Exit reversed
- **Button active:** `-1px translateY` on `:active` state, `80ms` instant snap back
- **Focus transitions:** `transition: box-shadow 100ms ease` for focus rings
- **Hardware-accelerated only:** Animate `transform` and `opacity` exclusively. Never animate `top`, `left`, `width`, `height`, `background-color` on large surfaces

---

## 7. Anti-Patterns (Banned)

- No emojis anywhere in the UI
- No `Inter` font
- No serif fonts (`Times New Roman`, `Georgia`, `Garamond`)
- No pure black (`#000000`) on any surface or text
- No neon glow shadows or outer glow effects on any element
- No gradient text on headings or UI labels
- No oversaturated accent colors — `Ember Orange` at `#EA580C` is the ceiling
- No custom mouse cursors
- No overlapping elements — clean spatial separation always enforced
- No 3-column equal card grids for feature content
- No generic placeholder names ("Equipo A", "John Doe", "Acme")
- No fake precision stats ("99.9% uptime", "50% faster")
- No AI copywriting clichés ("Seamless", "Unleash", "Next-Gen", "Elevate", "Powerful")
- No filler UI text: "Scroll to explore", "Swipe down", bouncing chevrons
- No generic circular loading spinners — skeletal loaders only
- No centered hero/auth layouts on high-variance pages — Login uses split-screen or offset asymmetric layout
- No warm/cool gray mixing — Zinc scale exclusively throughout
- No `h-screen` — always `min-h-[100dvh]` for full-height sections

---

## 8. Page-Specific Notes

### Login
- Split layout: left panel `40%` with app branding + abstract orange geometric element, right panel `60%` with form
- Background left: `Elevated Zinc`. Background right: `Pitch Canvas`
- Form card NOT needed — form floats directly on the right panel background
- Single `Ember Orange` CTA button, full-width

### Dashboard
- Top row: 4 stat cards (Equipos, Jugadores, Partidos jugados, Partidos pendientes) in auto-fit grid
- Middle: Clasificación top-5 table (truncated, link to full view)
- Bottom: Próximos partidos list (next 5 upcoming matches)

### Clasificación
- Full-width table. No cards. `posicion` column with `Ember Orange` for top 3
- Sticky header on scroll

### Equipos / Jugadores / Partidos / Ligas
- Page header with title + "Agregar" primary button
- Filter bar below header (search input + optional dropdowns)
- Full-width data table
- Row actions: Edit (ghost icon button) + Delete (destructive icon button)
- Modals for create/edit forms
