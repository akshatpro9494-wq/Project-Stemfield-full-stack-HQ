# Design System — Stemfield Eduventures (Living Emerald v2.1)

## 1. Visual Direction ("Living Emerald")
Designed for modern corporate leadership alongside authentic campus and robotics laboratory clarity:
- **Obsidian Forest Canvas (`--sf-obsidian`)**: `#091F1A`
- **Signature Emerald (`--sf-green`)**: `#0D7452`
- **Fresh Jade Highlight (`--sf-jade`)**: `#37B88A`
- **Warm Porcelain Surface (`--sf-ivory`)**: `#FAF9F5`
- **Mist Sage Soft Ground (`--sf-mist`)**: `#E3EDE7`
- **Champagne Brass Gold (`--sf-gold`)**: `#C5A66B` (light border/detail) / `#D5B97B` (dark surface AA contrast)
- **Deep Botanical Graphite (`--fg-primary`)**: `#142620`

## 2. Typography & Brand Lockups
- **Display & Headings**: `Manrope` (local `@fontsource/manrope`)
- **Body & Forms**: `Source Sans 3` (local `@fontsource/source-sans-3`)
- **Official Marks**: `Wordmark` (`/brand/stemfield-mark.png` + Manrope wordmark) and `InstitutionLogo` enforcing light/dark surface polarity (`stemfield-labs-logo.png` white ink strictly on dark containers; school/group/sports logos strictly on light containers).

## 3. Restraint, 3D Preferences & Accessibility
- Zero generic pill badges for static metadata; status states use high-contrast `StatusIndicator` tokens.
- Minimum `44px` interactive touch targets (`Button`, `InputField`, `SelectField`, lightbox triggers).
- Synchronized `ThreePreferencesProvider` respecting `prefers-reduced-motion` + manual persisted `3D On / 3D Off` header toggle, degrading seamlessly to accessible SVG motifs.
- Zero `backdrop-blur` overlays over active WebGL canvases.
- Internal visual reference available at `/dev/design-system` (`noindex`).
