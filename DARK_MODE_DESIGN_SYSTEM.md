# PolyLance Zenith — Dark Mode Design System (`data-theme="storm"`)

This document defines the dark-mode visual architecture, semantic tokens, Fibonacci/Golden Ratio spatial system, component standards, accessibility requirements, and maintenance rules for **PolyLance Zenith** (`polylance-reveal`).

---

## 1. Theme Architecture & Persistence

- **Theme Attribute:** `document.documentElement.dataset.theme` (`"light"` | `"storm"`).
- **Storage Key:** `localStorage` key `"pl-theme"` (default: `"light"`).
- **Pre-Paint Initialization:** [public/theme-init.js](public/theme-init.js) runs synchronously in `<head>` to set `data-theme` and `<meta name="theme-color">` (`#0B0D12` in Storm, `#FFFFFF` in Light) before first paint, preventing flash-of-unstyled-theme (FOUT).
- **React Store:** [src/theme/themeStore.ts](src/theme/themeStore.ts) uses `useSyncExternalStore` so theme updates propagate deterministically without hydration mismatches.
- **Scoping Principle:** All redesigned dark-mode tokens and structural overrides are scoped under `:root[data-theme="storm"]` (or additive `storm-*` classes that are inert in Light mode) so `[data-theme="light"]` remains untouched.

---

## 2. Colour Architecture (60–30–10 Rule & Analogous Harmony)

### Visual Weight Distribution
- **~60% Dominant Dark Neutrals:** Cool slate-obsidian canvases (`#0B0D12`, `#0E1117`).
- **~30% Secondary Neutral Surfaces:** Elevated tonal containers (`#11151D`, `#171D28`, `#1C2432`) separated by `1px` hairlines (`#2A3342`) rather than heavy drop shadows.
- **≤10% Accent & Semantic Emphasis:** Analogous Blue → Indigo → Violet harmony (`#87A2FF`, `#A78BFA`, and dark PolyLance Cobalt `#0F2147` anchored to canonical `#0047AB`).

### Semantic Dark Mode Tokens (`:root[data-theme="storm"]`)

| Token | Value | Purpose |
| --- | --- | --- |
| `--background` | `#0B0D12` | Primary page canvas (never pure `#000000`) |
| `--background-subtle` | `#0E1117` | Alternating section canvas |
| `--surface` | `#11151D` | Base card & navbar surface |
| `--surface-elevated` | `#171D28` | Nested/elevated card, input, & secondary button surface |
| `--surface-hover` | `#1C2432` (OKLCH refined) | Interactive surface hover state |
| `--border` | `#2A3342` | Default `1px` hairline border |
| `--border-subtle` | `#202734` | Subtle divider hairlines |
| `--border-strong` | `#627187` | Hover & emphasized interactive boundaries (≥ 3:1 contrast) |
| `--text-primary` | `#F1F4F9` | Headings & primary copy (never pure `#FFFFFF` for body) |
| `--text-secondary` | `#B6C0D0` | Secondary body & supporting descriptions |
| `--text-muted-token` | `#8995A8` | Captions, placeholders, and metadata |
| `--primary` | `#87A2FF` | Primary dark-mode accent, links, & active indicators |
| `--primary-hover` | `#A0B5FF` (OKLCH refined) | Primary CTA hover state |
| `--primary-active` | `#6C8BF0` (OKLCH refined) | Primary CTA pressed state |
| `--primary-foreground` | `#0B1020` | High-contrast dark ink on `--primary` backgrounds |
| `--accent` | `#A78BFA` | Analogous violet highlight (scroll bar, summit beacon, lightning) |
| `--focus-ring` | `#87A2FF` | Keyboard `:focus-visible` `2px` outline |
| `--success` | `#4ADE80` | On-chain verified, live, & completed states |
| `--warning` | `#FBBF24` | Legacy domain maintenance notice (`polylance.codes`) |
| `--error` | `#FB7185` | Unverified/invalid link checker warning |
| `--info` | `#60A5FA` | Informational states |
| `--overlay` | `rgba(0, 0, 0, 0.65)` | Modal/sheet backdrop overlay |
| `--brand-cobalt-surface` | `#0F2147` | Dark-mode variant of canonical PolyLance Cobalt (`#0047AB`) |

---

## 3. Golden Ratio ($\varphi = 1.6180339887$) & Fibonacci System

### Spacing Scale (`:root`)
- `--space-1`: `3px`
- `--space-2`: `5px`
- `--space-3`: `8px` (micro-interactions & inline icon/chip gaps)
- `--space-4`: `13px` (compact component spacing)
- `--space-5`: `21px` (standard card padding)
- `--space-6`: `34px` (large component/grid gaps)
- `--space-7`: `55px` (mobile section spacing)
- `--space-8`: `89px` (desktop section spacing via `clamp(var(--space-7), 7vw, var(--space-8))`)
- `--space-9`: `144px` (large editorial compositions)

### Border Radius Scale (`:root`)
- `--radius-xs`: `5px` (small badges, icon pills, link focus corners)
- `--radius-sm`: `8px` (logo tile, chips, scene waypoint pills, small controls)
- `--radius-md`: `13px` (buttons, inputs, accordion items, step cards)
- `--radius-lg`: `21px` (feature cards, countdown card, SVG stages)
- `--radius-xl`: `34px` (closing countdown inset banner)

### Golden Ratio Desktop Grids (`>= 1024px` in Storm)
- `.golden-layout`: `minmax(0, 1.618fr) minmax(0, 1fr)` with `gap: var(--space-6)`.
- `.golden-layout-reverse`: `minmax(0, 1fr) minmax(0, 1.618fr)` with `gap: var(--space-6)`.
- `.golden-layout-hero`: `minmax(0, 1.618fr) minmax(480px, 1fr)` with `gap: var(--space-6)` — preserves the `>= 480px` panel width required for desktop floating waypoint labels in `AscentScene`.
- All multi-column layouts collapse cleanly to a single column below `1024px`.

---

## 4. Typography

- **Font Family:** `"Hanken Grotesk"` (weights `400`, `500`, `600`, `700`, `800`) loaded locally via `@fontsource/hanken-grotesk`, paired with zero-CLS `"Hanken Fallback"` metrics and monospace (`font-mono`) for domain identifiers (`polylancezenith.com`, `polylance.codes`).
- **Numeric Precision:** `.font-tabular` (`font-variant-numeric: tabular-nums`) is enforced on all countdown digits and step indices.
- **Scale & Hierarchy:**
  - Display / Rebrand Wordmark: `44px` → `108px`
  - Hero Headline (`#hero-heading`): `34px` → `clamp(38px, 3.6vw, 56px)`
  - Section H2: `34px` → `60px`
  - Card H3: `18px` → `24px`
  - Body / Lead: `16px` → `19px` (`leading-[1.55]`–`1.65`, `max-w-[54ch..62ch]`)
  - Eyebrows & Metadata: `12px`–`13px` (`0.06em`–`0.08em` tracking)

---

## 5. Component Standards & States

- **Navbar (`TopNav`):** Sticky `64px` `--bg` surface with `1px` `--border` bottom separator, active link `2px` bottom bar indicator + `aria-current="location"`, `44×44px` theme toggle (`--warning` sun icon in Storm), and focus-managed mobile drawer with `storm-radius-md` links.
- **Primary Button (`.btn-pill-primary`):** `--primary` (`#87A2FF`) background, `--primary-foreground` (`#0B1020`) text, `--radius-md` (`13px`), hover `--primary-hover`, active `--primary-active` + `scale(0.98)`, disabled `opacity: 0.4`.
- **Secondary Button (`.btn-pill-secondary`):** `--surface-elevated` (`#171D28`) background, `1px` `--border` (`#2A3342`), hover `--surface-hover` + `--border-strong`.
- **Inputs (`.storm-input`):** `--surface-elevated` background, `--border` default, `--border-strong` hover, `2px` `--focus-ring` focus outline, `--text-muted-token` placeholder, `opacity: 0.5` disabled.
- **Countdown Card (`CountdownCard`):** Deep Cobalt Night (`#0F2147`) surface with `--brand-cobalt-border`, `rgb(255, 255, 255)` high-contrast numerals (`> 13:1`), `--primary` primary action ("Add to calendar"), and `--primary` progress fill.
- **SVG Illustrations (`AscentScene`, `HowItWorksSection`, `StormCloudDivider`):** Driven by midnight-indigo/slate palettes with zero CSS blurs or neon glow filters; lightning flash envelope remains `<= 0.12` opacity.

---

## 6. Motion & Accessibility (WCAG 2.2 AA)

- **Durations:** `--duration-fast: 130ms`, `--duration-normal: 210ms`, `--duration-slow: 340ms`, `--duration-emphasis: 550ms` with `--ease-standard: cubic-bezier(0.22, 1, 0.36, 1)`.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` zeros duration tokens and disables all ambient/scroll animations.
- **Contrast:** Verified via `axe-core` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) with `0` violations across both themes. Scroll-reveal text (`RevealText`, `WhySection`) maintains `>= 4.5:1` / `>= 3:1` contrast even before/after animation states.
- **Keyboard Focus:** Explicit `2px solid var(--focus-ring)` with `2px` offset on all interactive controls in Storm mode.
- **Non-Colour Status Indicators:** Domain verification (`OFFICIAL` / `NOT OFFICIAL`), maintenance (`Under maintenance`), and protocol pillars always pair colour with icons and explicit text labels.

---

## 7. Maintenance Rules

1. **Never hardcode component hex colours** when adding or editing dark-mode UI — bind to semantic tokens in [src/index.css](src/index.css).
2. **Never break Light Mode:** Any structural or radius adjustment intended for Dark Mode must be scoped via `:root[data-theme="storm"]` or verified visually against Light Mode baselines.
3. **Preserve Contracts:** Do not rename `data-theme="storm"`, `pl-theme`, `[data-countdown-digit]`, `[data-scene-panel]`, `[data-waypoint-marker]`, or `[data-waypoint-label]` without updating [e2e/reveal.spec.ts](e2e/reveal.spec.ts).
4. **Verification Before Merge:** Run `npx tsc --noEmit`, `npm test`, `npm run build` (which runs `prerender.mjs` and `seo:check`), and `axe-core` browser checks across `360px`–`1920px`.
