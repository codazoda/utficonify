# Tasks: UTF Character Favicon Generator

**Input**: Design documents from `/specs/001-utf-favicon-gen/`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ quickstart.md ✅

**Tests**: Not requested — manual browser validation per quickstart.md checklist.

**Organization**: Grouped by user story to enable independent delivery of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared state)
- **[Story]**: US1 / US2 / US3
- Paths are relative to repository root

---

## Phase 1: Setup

**Purpose**: Create the three source files with skeletons. No logic yet.

- [X] T001 Create `index.html` — HTML5 shell with: `<input>` for character, `<canvas id="preview">`, download section placeholder, HTML snippet section placeholder, `<link>` to `styles.css`, `<script>` for `app.js`
- [X] T002 [P] Create `styles.css` — base reset, layout (centered column), `.canvas-wrapper` checkered background-image pattern (16px grid, CSS only, see research.md §4)
- [X] T003 [P] Create `app.js` — `AppState` object (`char`, `bgColor`, `fgColor`), `RenderConfig` constants (`EXPORT_SIZES`, `PREVIEW_SIZE`, `PADDING_FACTOR`, `FONT_FAMILY`), empty function stubs

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core utilities that every user story depends on.

**⚠️ CRITICAL**: No user story implementation can begin until this phase is complete.

- [X] T004 [P] Implement `firstGrapheme(str)` in `app.js` — uses `Intl.Segmenter` to return first grapheme cluster or `''`; wire to `<input>` `input` event to enforce single-character limit (see research.md §2)
- [X] T005 [P] Implement `renderCharToCanvas(canvas, char, bgColor, fgColor)` in `app.js` — clears canvas, optionally fills background, binary-searches max font size via `ctx.measureText()` with `PADDING_FACTOR`, draws centered character (see research.md §3)
- [X] T006 [P] Implement `buildZip(fileMap)` in `app.js` — accepts `Map<filename, Uint8Array>`, returns `Uint8Array` of valid ZIP archive using store method + CRC-32 table (see research.md §1); export as standalone function
- [X] T007 [P] Implement `exportPngs(char, bgColor, fgColor)` in `app.js` — for each size in `EXPORT_SIZES`, creates `OffscreenCanvas`, calls `renderCharToCanvas`, resolves `toBlob('image/png')`; returns `Promise<Map<number, Blob>>` (see research.md §5)

**Checkpoint**: All four utilities unit-testable in browser console before proceeding.

---

## Phase 3: User Story 1 — Generate Favicon Images (Priority: P1) 🎯 MVP

**Goal**: User types a character → live preview → downloads PNGs (ZIP + per-size) → sees HTML snippet.

**Independent Test**: Open app, type "🦊", verify canvas updates, click Download All, confirm `favicons.zip` contains 4 correctly-sized PNGs, confirm 4 `<link>` tags appear.

### Implementation

- [X] T008 [US1] Wire `AppState` → canvas: on each `input` event, update `AppState.char` via `firstGrapheme`, call `renderCharToCanvas` on `#preview` canvas in `app.js`
- [X] T009 [P] [US1] Add 4 per-size `<a>` download links to `index.html` (IDs: `dl-16`, `dl-32`, `dl-48`, `dl-512`); style in `styles.css`
- [X] T010 [US1] Implement per-size download logic in `app.js`: on each `<a>` click, call `exportPngs`, get the relevant blob, set `href` via `URL.createObjectURL`, trigger click, revoke URL
- [X] T011 [US1] Add "Download All" `<button id="dl-all">` to `index.html`; implement handler in `app.js`: call `exportPngs`, pass all 4 blobs through `buildZip`, download `favicons.zip`
- [X] T012 [US1] Disable/enable controls: when `AppState.char === ''` set `disabled` + `aria-disabled` on `#dl-all` and all `<a>` links; re-enable on valid input (FR-007)
- [X] T013 [P] [US1] Add `<pre><code id="html-snippet">` block to `index.html`; implement `updateSnippet()` in `app.js` — generates 4 `<link>` tag strings from `EXPORT_SIZES` + filenames, updates `textContent`; call on every render

**Checkpoint**: US1 fully functional and independently testable. Verify via quickstart.md P1 steps.

---

## Phase 4: User Story 2 — Copy HTML Snippet (Priority: P2)

**Goal**: "Copy" button copies all 4 `<link>` tags to clipboard with visual confirmation.

**Independent Test**: Generate favicon, click Copy, paste into text editor — 4 tags present.

### Implementation

- [X] T014 [US2] Add `<button id="copy-snippet">Copy</button>` next to `#html-snippet` in `index.html`; implement handler in `app.js` using `navigator.clipboard.writeText()`; on success set `textContent` to "Copied!" for 1.5s then revert; on failure show brief error text (FR-006)

**Checkpoint**: US1 + US2 both independently functional.

---

## Phase 5: User Story 3 — Color Customization (Priority: P3)

**Goal**: Background and foreground color pickers update canvas and exports in real time.

**Independent Test**: Set bg to #3B82F6, fg to #FFFFFF, download — all PNGs reflect those colors.

### Implementation

- [X] T015 [US3] Add background color control to `index.html`: `<input type="color" id="bg-color">` + `<button id="bg-transparent">Transparent</button>`; wire in `app.js` — color change sets `AppState.bgColor`, transparent button sets `AppState.bgColor = null`; both trigger re-render
- [X] T016 [P] [US3] Add `<input type="color" id="fg-color">` (default `#000000`) to `index.html`; wire in `app.js` — change sets `AppState.fgColor` and triggers re-render
- [X] T017 [US3] Update `renderCharToCanvas` call sites in `app.js` to pass `AppState.bgColor` and `AppState.fgColor` (already accepted as params in T005 — just ensure wired)
- [X] T018 [US3] Toggle `.canvas-wrapper` checkered class in `app.js`: add class `is-transparent` when `bgColor === null`, remove when solid; update `styles.css` to use `.canvas-wrapper.is-transparent` selector for checkered pattern (FR-012)

**Checkpoint**: All three user stories independently functional. Full quickstart.md checklist passes.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Accessibility, code quality, and final validation.

- [X] T019 [P] Accessibility audit in `index.html` + `app.js`: add `aria-label` to all inputs/buttons lacking visible labels; verify tab order; confirm color pickers are keyboard-reachable; check contrast (WCAG 2.1 AA per constitution principle IV)
- [X] T020 [P] Add descriptive comments in `app.js` for: ZIP writer (`buildZip`), font binary search inside `renderCharToCanvas`, `Intl.Segmenter` usage (constitution principle V)
- [X] T021 Cross-browser validation: open app in Chrome, Firefox, Safari; run full quickstart.md checklist in each browser; document any workaround with code comment referencing the issue

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately; T002, T003 parallel with T001
- **Foundational (Phase 2)**: Depends on Phase 1 — T004–T007 all parallel with each other
- **US1 (Phase 3)**: Depends on Phase 2 — T008 first, then T009–T013 where marked [P]
- **US2 (Phase 4)**: Depends on Phase 2 (needs `#html-snippet` from T013) — T014 standalone
- **US3 (Phase 5)**: Depends on Phase 3 (needs render pipeline wired) — T015/T016 parallel
- **Polish (Phase 6)**: Depends on all user stories complete

### Parallel Opportunities

```bash
# Phase 1 — all parallel:
T001 index.html shell  |  T002 styles.css  |  T003 app.js skeleton

# Phase 2 — all parallel:
T004 grapheme  |  T005 renderCharToCanvas  |  T006 buildZip  |  T007 exportPngs

# Phase 3 — after T008:
T009 per-size links  |  T013 HTML snippet display  (then T010, T011, T012 in order)

# Phase 5:
T015 bg color picker  |  T016 fg color picker  (then T017, T018 in order)

# Phase 6:
T019 accessibility  |  T020 code comments
```

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1 (Setup)
2. Complete Phase 2 (Foundational) — blocks everything
3. Complete Phase 3 (US1) → **STOP & VALIDATE** via quickstart.md
4. Ship/demo if ready

### Incremental Delivery

1. Phase 1 + Phase 2 → Foundation ready
2. Phase 3 (US1) → Test independently → Demo (MVP!)
3. Phase 4 (US2) → Test independently → Demo
4. Phase 5 (US3) → Test independently → Demo
5. Phase 6 (Polish) → Final validation → Commit

---

## Notes

- [P] = tasks touch different files or non-overlapping code sections
- All tasks produce committed, working increments — no WIP commits
- Before marking any task done: open `index.html` via `file://` in Chrome and verify
- ZIP writer (T006) is the highest-complexity task — implement and test in isolation first
- `OffscreenCanvas` is supported in all target browsers; use fallback `<canvas>` only if needed
