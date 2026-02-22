# Implementation Plan: UTF Character Favicon Generator

**Branch**: `001-utf-favicon-gen` | **Date**: 2026-02-22 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-utf-favicon-gen/spec.md`

## Summary

A zero-dependency, single-page static web app. The user types one UTF grapheme cluster into
an input field; the app renders it live on a 512×512 canvas (with checkered transparency
indicator), exports PNG files at 16/32/48/512px via individual links and a ZIP download, and
displays ready-to-copy `<link rel="icon">` HTML tags. All processing is client-side; the app
opens via `file://` with no build step.

## Technical Context

**Language/Version**: HTML5, CSS3, ES2020+ JavaScript (no transpiling)
**Primary Dependencies**: None — zero external dependencies (constitution principle I)
**Storage**: N/A — no persistence; all state is in-memory for the session
**Testing**: Manual browser testing in Chrome, Firefox, Safari (latest stable)
**Target Platform**: Modern evergreen browsers; `file://` protocol; static hosting
**Project Type**: Single-page static web app
**Performance Goals**: Canvas preview updates <100ms on input; ZIP generation imperceptible

**Rendering improvements**: Use devicePixelRatio-backed canvases to improve crispness on high-DPI displays; added an optional "pixel-perfect" export mode that renders at a higher logical size then downsamples using nearest-neighbor to preserve hard pixels at 16/32/48px (default scale=4).
**Constraints**: No npm, no CDN, no build step, offline-capable, `file://` compatible
**Scale/Scope**: Single-user client-side tool; 3 source files (HTML, JS, CSS)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|-----------|------|--------|
| I. Zero External Dependencies | No npm packages, CDN libraries, external fonts/icons | ✅ PASS — native Web APIs only |
| II. Vanilla Static Delivery | Opens via `file://`; no build step; no server runtime | ✅ PASS — 3 static files |
| III. Simplicity First (YAGNI) | Shared styles require a CSS file; no premature abstractions | ✅ PASS — CSS file created; no extra layers |
| IV. Accessible by Default | All interactive elements keyboard-navigable; ARIA where needed | ✅ PASS — planned in contracts |
| V. Self-Contained and Auditable | All logic in tracked files; no minification | ✅ PASS — 3 readable source files |

No violations. No Complexity Tracking required.

*Post-Phase 1 re-check: All principles upheld. ZIP writer is vanilla JS; no library introduced.*

## Project Structure

### Documentation (this feature)

```text
specs/001-utf-favicon-gen/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT created here)
```

### Source Code (repository root)

```text
index.html      # App shell: HTML structure, <script> and <link> references
app.js          # All application logic (rendering, export, ZIP, clipboard)
styles.css      # Shared stylesheet (layout, checkered pattern, color pickers)
```

**Structure Decision**: Three flat files at the repository root. No `src/` subdirectory
needed — the app is small enough that nesting adds no clarity benefit. Constitution
principle III (Simplicity First) favors the flat layout.

## Testing Notes

- Visual before/after check (DPR & Pixel-perfect):
  - Render a representative character (emoji or glyph) with "Pixel-perfect" OFF and export 16/32/48 PNGs.
  - Enable "Pixel-perfect" and export the same sizes; compare images — expected result: crisper edges and reduced blur at small sizes.
  - If differences are subtle on your display, open exported PNGs at 100% in an image viewer (Preview on macOS) to inspect pixel-level detail.
- Suggested local server for consistent results: `python3 -m http.server 8080` and open http://localhost:8080
- After manual verification, mark the quickstart.md validation items as done and add a short note in this plan reflecting observed results.
