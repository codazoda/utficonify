# Research: UTF Character Favicon Generator

**Phase 0 output** | **Date**: 2026-02-22 | **Plan**: [plan.md](./plan.md)

## 1. ZIP File Generation — Vanilla JS, No Library

**Decision**: Implement a minimal ZIP writer using `DataView` / `Uint8Array` with the
"store" (no compression) method (ZIP deflate method code 0).

**Rationale**: PNGs are already compressed; storing them uncompressed in a ZIP adds
no meaningful overhead and avoids implementing a compression algorithm. The ZIP
binary format (PKZIP spec) is well-documented and straightforward to produce for a
fixed, known set of files.

**Key format elements** (all little-endian):
- Local file header signature: `0x04034b50`
- Central directory header signature: `0x02014b50`
- End of central directory signature: `0x06054b50`
- Compression method: `0` (store)
- CRC-32: computed per file using a standard lookup table (32 iterations, polynomial
  `0xEDB88320`)

**Alternatives considered**:
- JSZip / fflate: Ruled out — external dependency, violates constitution principle I.
- `CompressionStream` API: Produces gzip/deflate streams, not ZIP archives — unusable.
- Skip ZIP entirely: Rejected — user explicitly chose option C (individual + ZIP).

---

## 2. Single-Character (Grapheme Cluster) Input Enforcement

**Decision**: Use `Intl.Segmenter` to extract the first grapheme cluster from the
input value on every `input` event; replace `input.value` with only that cluster.

**Rationale**: `Intl.Segmenter` is the only standards-compliant way to split text
into user-perceived characters (grapheme clusters), correctly handling multi-codepoint
emoji (flags, family sequences, ZWJ sequences, skin tone modifiers).

**Browser support**: Baseline 2023 — available in Chrome 87+, Firefox 78+, Safari 14.1+.
All modern evergreen browsers covered.

**Implementation sketch**:
```js
const segmenter = new Intl.Segmenter();
function firstGrapheme(str) {
  const segments = [...segmenter.segment(str)];
  return segments.length > 0 ? segments[0].segment : '';
}
```

**Alternatives considered**:
- `[...str][0]` (spread): Handles surrogate pairs but fails for ZWJ sequences and
  combining characters — rejected.
- `str.codePointAt(0)` + `String.fromCodePoint()`: Same failure mode as spread.
- `maxlength="1"` on `<input>`: Enforces byte/char limit, not grapheme cluster limit —
  rejected as sole mechanism (may still allow partial emoji entry).

---

## 3. Font Sizing to Fill the Canvas

**Decision**: Binary search on font size using `ctx.measureText()`, targeting the
largest integer `px` size where both width (`width`) and height
(`actualBoundingBoxAscent + actualBoundingBoxDescent`) fit within a padded canvas area
(canvas size × 0.85 padding factor to prevent edge clipping).

**Rationale**: `measureText()` is the only reliable synchronous API for text metrics
in a `<canvas>` context. Binary search converges in ~10 iterations (range 1–512),
which is imperceptible.

**Font family**: `'system-ui, -apple-system, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'`
— prioritises platform emoji fonts to render colour emoji correctly on all OS.

**Alternatives considered**:
- Fixed font size: Produces inconsistent results across characters — rejected.
- CSS `font-size: fit-content`: Not available on canvas context — N/A.

---

## 4. Transparency Checkered Pattern (Preview Only)

**Decision**: CSS `background-image` linear gradient pattern on the canvas wrapper
`<div>`. The `<canvas>` element itself has `background: transparent`. The CSS pattern
shows through the canvas when no opaque background is painted.

**CSS**:
```css
.canvas-wrapper {
  background-color: #ffffff;
  background-image:
    linear-gradient(45deg, #cccccc 25%, transparent 25%),
    linear-gradient(-45deg, #cccccc 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #cccccc 75%),
    linear-gradient(-45deg, transparent 75%, #cccccc 75%);
  background-size: 16px 16px;
  background-position: 0 0, 0 8px, 8px -8px, -8px 0px;
}
```

**Rationale**: Pattern lives entirely in CSS — zero JS complexity, never touches the
canvas pixel buffer, so it cannot bleed into exports. Exports call `canvas.toBlob()`
on the raw canvas, which has the correct alpha channel.

**Alternatives considered**:
- Draw checkered pattern to canvas before rendering character: Would contaminate
  exports — rejected.
- Solid light-grey background on wrapper: Doesn't distinguish "transparent" from
  "white background" — rejected.

---

## 5. Per-Size PNG Export

**Decision**: For each export size, create a new `OffscreenCanvas` (or `<canvas>`)
at the target dimensions, set font size via the same binary-search approach scaled
proportionally, draw the character, and call `.toBlob('image/png')`. Collect all four
blobs before triggering downloads.

**Rationale**: Re-rendering at each target size ensures pixel-accurate output rather
than scaling a 512×512 bitmap (which would introduce interpolation artefacts at 16px).

**Alternatives considered**:
- Downscale the 512px canvas using `drawImage`: Fast but produces blurry 16px result
  with text — rejected.
- `canvas.toDataURL()` + `<a download>`: Synchronous but blocks UI; `toBlob()` with
  Promise.all is preferred for the ZIP path anyway.
