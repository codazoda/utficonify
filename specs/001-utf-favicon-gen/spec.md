# Feature Specification: UTF Character Favicon Generator

**Feature Branch**: `001-utf-favicon-gen`
**Created**: 2026-02-22
**Status**: Draft
**Input**: User description: "A user enters a UTF character in a text field that only allows one character. It should draw it on 512x512 canvas. Create it at 16, 32, 48, and 512 pixel sizes. Below the png image it should give you the html for loading it."

## Clarifications

### Session 2026-02-22

- Q: How should the four PNG files be delivered to the user? → A: Both — individual download links per size AND a "Download All (ZIP)" button.
- Q: How should the canvas preview indicate a transparent background? → A: Show a checkered grey/white grid pattern behind the character to signal transparency.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Generate Favicon Images from a Character (Priority: P1)

A user opens the app, types a single UTF character (letter, emoji, symbol, etc.) into the
input field, and the app immediately renders a live preview of the character on a 512×512
canvas. The user then clicks a button to download PNG files at four sizes: 16×16, 32×32,
48×48, and 512×512. Below the preview the app displays ready-to-copy HTML `<link>` tags
for all four sizes.

**Why this priority**: This is the complete core workflow. Without it the app has no value.
All other stories are enhancements on top of this.

**Independent Test**: Open the app, type "🦊", click Generate/Download. Four PNG files are
produced at the correct pixel dimensions, and four `<link rel="icon">` HTML snippets appear
below the canvas.

**Acceptance Scenarios**:

1. **Given** the app is open with an empty input, **When** the user types a single character,
   **Then** the canvas immediately updates to show that character centered and filling the
   512×512 preview area.
2. **Given** a character is in the input, **When** the user clicks "Download All", **Then** a
   single ZIP file containing all four PNGs (`favicon-16x16.png`, `favicon-32x32.png`,
   `favicon-48x48.png`, `favicon-512x512.png`) is downloaded to the user's device.
3. **Given** a character is in the input, **Then** individual per-size download links are
   also present, each triggering a single PNG download for that size only.
4. **Given** the downloads complete, **Then** the HTML snippet section below the canvas
   displays four `<link rel="icon" type="image/png" sizes="NxN" href="/favicon-NxN.png">`
   tags, one per size.

---

### User Story 2 - Copy HTML Snippet to Clipboard (Priority: P2)

After generating the favicon, the user wants to quickly copy the HTML `<link>` tags without
manually selecting them. A single "Copy" button copies all four `<link>` tags to the
clipboard as a single code block.

**Why this priority**: Eliminates friction in the final step of the workflow. The HTML output
is only useful if it can be easily pasted into a project.

**Independent Test**: Generate a favicon, click Copy, paste into a text editor — all four
`<link>` tags appear correctly formatted.

**Acceptance Scenarios**:

1. **Given** a character has been entered, **When** the user clicks Copy, **Then** the
   clipboard contains the four `<link>` HTML tags as plain text.
2. **Given** the copy succeeds, **Then** the button briefly shows visual confirmation
   (e.g., label changes to "Copied!") before reverting.

---

### User Story 3 - Customize Favicon Appearance (Priority: P3)

A user wants the favicon to have a custom background color and/or foreground (character)
color rather than the defaults (transparent background, black character). Color pickers
or text inputs for background and foreground color are available, and the canvas preview
updates live as colors change.

**Why this priority**: Useful quality-of-life enhancement, but the app delivers its core
value without it. Can be added after P1 and P2 are solid.

**Independent Test**: Change background to red and foreground to white, download — the PNG
files reflect those colors correctly.

**Acceptance Scenarios**:

1. **Given** a character is displayed, **When** the user changes the background color,
   **Then** the canvas preview updates immediately.
2. **Given** custom colors are set, **When** the user downloads, **Then** all four PNG
   files use those colors.
3. **Given** no background color is set (default), **Then** the canvas background is
   transparent in all downloaded PNGs.

---

### Edge Cases

- What happens when the user pastes a multi-character string? Only the first character is
  kept; subsequent characters are discarded and the input field enforces the single-character
  limit.
- What happens with a character that renders as a zero-width or invisible glyph? The canvas
  still renders whatever the system draws; no error is raised, but the preview may appear blank.
- What if the user's system font does not include the character? The browser's fallback glyph
  (typically a box or question mark) is rendered — this is acceptable behavior.
- What happens if the user clicks Download without entering a character? The Download button
  is disabled or shows an error prompt until at least one character is present.
- What happens with emoji that are composed of multiple Unicode code points (e.g., flag
  sequences, family emoji)? The input accepts the full composed grapheme cluster as a single
  visible character; the canvas renders it as-is.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The input field MUST accept exactly one visible character (grapheme cluster);
  any attempt to enter more MUST discard the extra characters.
- **FR-002**: The app MUST render the entered character centered on a 512×512 pixel canvas
  in real time as the user types.
- **FR-003**: The app MUST produce PNG files at exactly four sizes: 16×16, 32×32, 48×48,
  and 512×512 pixels, available via two download mechanisms:
  - A "Download All" button that packages all four PNGs into a single ZIP file.
  - Individual per-size download links, one per size, each downloading a single PNG.
- **FR-004**: Downloaded files MUST be named `favicon-16x16.png`, `favicon-32x32.png`,
  `favicon-48x48.png`, and `favicon-512x512.png`.
- **FR-005**: The app MUST display all four `<link rel="icon" type="image/png">` HTML tags
  below the canvas, one per size, matching the filenames in FR-004.
- **FR-006**: The HTML snippet MUST be copyable to the clipboard via a dedicated button.
- **FR-007**: Both the "Download All" button and all individual per-size download links
  MUST be disabled when no character has been entered.
- **FR-008**: The app MUST function entirely in the browser with no server requests;
  all processing MUST happen client-side.
- **FR-009**: The app MUST work when opened via the `file://` protocol (no server required).
- **FR-011**: The character MUST be scaled to fill the canvas as large as possible while
  remaining fully visible (no clipping).
- **FR-012**: When the background is set to transparent, the canvas preview MUST display a
  checkered grey/white grid pattern to visually indicate transparency; this pattern MUST NOT
  appear in the exported PNG files (exports remain truly transparent).

### Key Entities

- **Character Input**: The single UTF grapheme cluster entered by the user; source of all
  rendering and export.
- **Canvas Preview**: The 512×512 visual representation of the character; the authoritative
  render from which all exports are derived.
- **PNG Export Set**: The four PNG files produced from the canvas at the specified sizes.
- **HTML Snippet**: The four `<link>` tags generated from the export set filenames and sizes.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can go from opening the app to having four downloaded PNG favicon files
  in under 30 seconds.
- **SC-002**: All four exported PNG files are exactly the declared pixel dimensions (verified
  by inspecting image metadata).
- **SC-003**: The HTML snippet displayed matches the filenames and sizes of the downloaded
  files with zero discrepancies.
- **SC-004**: The app loads and is fully functional with no network requests after the initial
  page load (verifiable via browser DevTools network panel with offline mode enabled).
- **SC-005**: The canvas preview updates within 100ms of the user typing a character (no
  perceptible lag on a modern device).
- **SC-006**: The app works correctly when opened as a local file (`file://` URL) in the
  latest stable version of Chrome, Firefox, and Safari.

## Assumptions

- The default background is transparent and the default character color is black.
- The character is rendered using the browser's default system font at the largest size that
  fits within the canvas without clipping.
- No server, build tool, or external dependency is used — consistent with the project
  constitution.
- All four sizes are always generated together; there is no option to generate individual
  sizes.
- The `href` values in the `<link>` tags use the `/favicon-NxN.png` path convention
  (root-relative), matching the example given in the feature description.
