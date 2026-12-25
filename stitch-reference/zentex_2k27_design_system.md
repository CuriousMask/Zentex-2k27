---
name: "ZENTEX 2K27 Design System"
description: "Futuristic dark-foundation design system for ZENTEX 2K27, an international-caliber college technology symposium built on Persian Blue, Aqua Blue, and Deep Navy."
---

## Overview

ZENTEX 2K27 ("Where Tech Meets Talent") is a flagship technology symposium hosted by the Department of Computer Science at New Prince Shri Bhavani Arts and Science College on 30 January 2027. The visual language rejects generic academic templates in favor of an international technology festival aesthetic: deep cosmic surfaces, architectural grid discipline, layered 3D orbital geometry, and restrained luminous accents.

The design style blends **High-Contrast Futuristic Dark** with **Selective Glassmorphism** and **Architectural Editorial Typography**. Deep Navy (`#090D1C`) and Neutral Charcoal (`#151C30`) establish a quiet, high-contrast stage so Persian Blue (`#1C39BB`) structural surfaces and Aqua Blue (`#00D9FF`) interactive highlights command attention without visual noise.

---

## Colors

The palette is strictly anchored to the official ZENTEX 2K27 brand specification:

- **Persian Blue (`primary`, `persian-blue`)**: `#1C39BB` — Dominant brand color for primary buttons, active navigation highlights, featured section surfaces, and core interactive states.
- **Aqua Blue (`secondary`, `aqua-blue`)**: `#00D9FF` — Primary accent for glowing borders, interactive hover states, key data highlights, and gradient endpoints.
- **Deep Navy (`surface`, `deep-navy`)**: `#090D1C` — Primary canvas background providing depth and crisp contrast.
- **Neutral Charcoal (`surface-container`, `neutral-charcoal`)**: `#151C30` — Elevated card and panel surface.
- **Ice White (`on-surface`, `ice-white`)**: `#F5FAFF` — Primary readable text on dark surfaces.
- **Soft Sky (`on-surface-variant`, `soft-sky`)**: `#B9EFFF` — Secondary copy, metadata, and subtle cyan-tinted labels.
- **Electric Violet (`tertiary`, `electric-violet`)**: `#8B5CF6` — Supporting accent used selectively for Esports, Cosmic Fusion transitions, and secondary highlights.

Signature gradients (composed from system tokens):
- **Blue Horizon**: `#1C39BB` → `#00D9FF`
- **Deep Future**: `#090D1C` → `#1C39BB`
- **Cosmic Fusion**: `#8B5CF6` → `#00D9FF`

```yaml
colors:
  persian-blue: "#1C39BB"
  aqua-blue: "#00D9FF"
  deep-navy: "#090D1C"
  ice-white: "#F5FAFF"
  soft-sky: "#B9EFFF"
  electric-violet: "#8B5CF6"
  neutral-charcoal: "#151C30"
  primary: "#1C39BB"
  on-primary: "#FFFFFF"
  primary-container: "#001F8F"
  on-primary-container: "#DEE0FF"
  secondary: "#00D9FF"
  on-secondary: "#001F26"
  secondary-container: "#003641"
  on-secondary-container: "#AEECFF"
  tertiary: "#8B5CF6"
  on-tertiary: "#090D1C"
  tertiary-container: "#3C0091"
  on-tertiary-container: "#E9DDFF"
  surface: "#090D1C"
  surface-container-low: "#0F1426"
  surface-container: "#151C30"
  surface-container-high: "#1D2640"
  on-surface: "#F5FAFF"
  on-surface-variant: "#B9EFFF"
  outline: "#424657"
  outline-variant: "#2C3040"
  error: "#FF5449"
  on-error: "#410002"
  success: "#00D9FF"
  on-success: "#001F26"
```

---

## Typography

ZENTEX 2K27 pairs **Space Grotesk** for geometric, futuristic display and section headlines with **Ubuntu** for crisp, approachable body copy and **Space Mono** for event codes, dates, tabular metrics, and technical metadata.

```yaml
typography:
  display-xl:
    fontFamily: "Space Grotesk"
    fontSize: 64px
    fontWeight: 700
    lineHeight: 70px
    letterSpacing: -1.5px
  display-xl-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Space Grotesk"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Ubuntu"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Ubuntu"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Ubuntu"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Space Grotesk"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.8px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
```

---

## Layout & Spacing

Desktop layouts use a **12-column Fixed-Max-Width Grid** (`max-w-7xl`, 1280px container) with asymmetric editorial splits and generous vertical breathing room between sections. Mobile layouts collapse cleanly to a single-column **Fluid Grid** with 20px horizontal margins and `-mobile` typography tokens. Every spacing value follows a strict 4px/8px rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-lg: 96px
  page-margin: 24px
```

---

## Elevation & Depth

Hierarchy is established through **Tonal Surface Layering** (`deep-navy` → `surface-container-low` → `neutral-charcoal` → `surface-container-high`) paired with **Selective Glassmorphism** on floating navigation bars and featured overlays. Interactive cards use subtle 1px `outline-variant` borders that illuminate toward `aqua-blue` on hover, backed by diffused Persian Blue and Aqua Blue ambient glows rather than harsh drop shadows.

---

## Shapes

Architectural precision meets futuristic fluidity: cards and panels use crisp `16px` (`lg`) to `24px` (`xl`) radii, while primary buttons and category pills use `full` (`9999px`) or `12px` (`md`) corners depending on context.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

---

## Motion & Micro-interaction

Motion is purposeful, fluid, and GPU-composited (`transform` and `opacity` only). Hero orbital rings and floating elements drift slowly, cards lift subtly on hover (`translateY(-4px)`) with border illumination, and scroll-triggered reveals decelerate smoothly into place. All animations respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  card-hover:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-enter:
    duration: 420ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
```

---

## Voice & Content Strategy

- **Tone of Voice**: Confident, futuristic, welcoming, and razor-sharp. Avoid generic academic filler or buzzword clichés.
- **Capitalisation**: Title Case for event titles, navigation links, and primary CTAs; Uppercase `Space Mono` for category tags, dates, and technical telemetry; Sentence case for descriptions.
- **Terminology**: Use "Technical Events", "Non-Technical Events", "Fun Events", "Symposium Head", and "ZENTEX 2K27" consistently.
- **Action Labels**: Direct verb phrases — `Explore Events`, `Register Now`, `Explore Details`, `Back to Events`.
- **Do's and Don'ts**:
  - **Do** keep Persian Blue (`#1C39BB`) as the dominant brand color and Aqua Blue (`#00D9FF`) as the primary accent.
  - **Do** preserve editable placeholders for Technical Events (4), Non-Technical Events (4, including Esports), and Chief Guest details.
  - **Do** display the exact Esports instruction: *"Register and pay the entry fee directly to the symposium head."*
  - **Don't** display prize information inside Fun Events cards.
  - **Don't** add online payment gateways or invent fake event names where placeholders are required.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
