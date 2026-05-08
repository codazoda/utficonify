# Data Model: UTF Character Favicon Generator

**Phase 1 output** | **Date**: 2026-02-22 | **Plan**: [plan.md](./plan.md)

## App State

The app holds a single mutable state object. All rendering and export decisions derive
from it. There is no persistence; state resets on page reload.

```
AppState
├── char: string           — First grapheme cluster from input; '' when empty
├── bgColor: string|null   — CSS color string (e.g. '#ff0000') or null (transparent)
└── fgColor: string        — CSS color string; default '#000000' (black)
```

**Validation rules**:
- `char`: MUST be ≤1 grapheme cluster (enforced via `Intl.Segmenter` on each input event).
  Empty string is valid (disabled state).
- `bgColor`: null = transparent export with CSS checkered preview. Any valid CSS color
  string otherwise.
- `fgColor`: Any valid CSS color string. MUST NOT be empty; defaults to '#000000'.

---

## Static Configuration

Constants; not mutated at runtime.

```
RenderConfig (constants)
├── EXPORT_SIZES: [16, 32, 48, 512]   — pixel dimensions for PNG exports
├── PREVIEW_SIZE: 512                  — canvas element width & height (px)
├── PADDING_FACTOR: 0.85               — max fraction of canvas size for character
├── FONT_SEARCH_MIN: 1                 — binary search lower bound (px)
├── FONT_SEARCH_MAX: 512               — binary search upper bound (px)
└── FONT_FAMILY: string                — system-ui + emoji fallback stack
                                         (see research.md §3)
```

---

## Export Set

Produced on demand when the user triggers a download. Not stored in AppState.

```
ExportSet
├── blobs: Map<number, Blob>   — keyed by size (16 | 32 | 48 | 512)
└── zipBlob: Blob              — ZIP archive containing all four PNGs
```

**Filenames** (per FR-004):
- `favicon-16x16.png`
- `favicon-32x32.png`
- `favicon-48x48.png`
- `favicon-512x512.png`

**ZIP filename**: `favicons.zip`

---

## HTML Snippet

Generated synchronously from `RenderConfig.EXPORT_SIZES` and FR-004 filenames. Not
stored; re-derived on every render.

```
HtmlSnippet
└── lines: string[]   — one <link> tag string per export size, in ascending size order

Example line:
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
```

---

## UI Component Map

| Component | Element | State dependency |
|---|---|---|
| Character input | `<input type="text">` | reads/writes `AppState.char` |
| Canvas preview | `<canvas>` | renders from full `AppState` |
| Canvas wrapper | `<div class="canvas-wrapper">` | CSS checkered when `bgColor` is null |
| Background color picker | `<input type="color">` + transparent toggle | reads/writes `AppState.bgColor` |
| Foreground color picker | `<input type="color">` | reads/writes `AppState.fgColor` |
| Download All button | `<button>` | disabled when `char === ''` |
| Per-size download links | `<a>` × 4 | disabled/hidden when `char === ''` |
| HTML snippet display | `<pre><code>` | derived from `HtmlSnippet` |
| Copy button | `<button>` | reads `HtmlSnippet.lines` |
