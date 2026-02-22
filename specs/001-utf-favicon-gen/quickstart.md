# Quickstart: UTF Character Favicon Generator

## Run Locally

No installation, no build step.

```bash
# Option 1: open directly (works in Chrome; Firefox may restrict canvas in file://)
open index.html

# Option 2: serve with any static server (recommended for full browser compatibility)
npx serve .          # or: python3 -m http.server 8080
# then open http://localhost:8080
```

> **Note**: Chrome and Edge open `file://` without restrictions. Firefox 68+ restricts
> some canvas features (e.g. `toBlob`) under `file://` due to origin policies. Serve
> locally to avoid this.

## Use the App

1. Type or paste a single character into the input field (letter, symbol, or emoji).
2. The 512×512 canvas updates immediately with the character centered on a
   transparent (checkered) background.
3. *(Optional)* Pick a background or foreground color using the color pickers.
4. Click **Download All** to save a `favicons.zip` containing all four PNG sizes, or
   click an individual size link to download just that PNG.
5. Copy the HTML snippet using the **Copy** button and paste it into your project's
   `<head>`.

## Validate After Changes

Before marking any task done:

- [ ] Open `index.html` via `file://` in Chrome — app loads and functions correctly.
- [ ] Open via `localhost` in Firefox and Safari — same behavior.
- [ ] Type an emoji (e.g. `🦊`) — single character enforced; canvas renders correctly.
- [ ] Download All — ZIP contains exactly 4 PNGs at 16, 32, 48, 512px.
- [ ] Individual links — each downloads a single correctly-named PNG.
- [ ] Transparent background — checkered pattern visible in preview; PNG alpha confirmed
  via browser DevTools or image inspector.
- [ ] Solid background color — selected color renders in preview and in all exports.
- [ ] Copy button — clipboard contains all 4 `<link>` tags; button briefly shows "Copied!".
- [ ] DevTools Network tab (offline mode) — zero network requests after initial page load.


## Cross-browser Validation Checklist (recommended)

Run these checks in the latest stable versions of Chrome, Firefox, and Safari (macOS):

- [ ] Chrome (desktop)
  - [ ] Open via `file://` and via `http://localhost:8080` — both should behave the same.
  - [ ] Verify `toBlob()`/`toDataURL()` succeed and downloads start without console errors.
- [ ] Firefox (desktop)
  - [ ] Prefer serving via `http://localhost` — Firefox may restrict some canvas/file APIs under `file://`.
  - [ ] Verify ZIP download creates a valid archive (open in Finder or Archive Utility).
- [ ] Safari (desktop)
  - [ ] Test color pickers and emoji rendering (system fonts may differ).
  - [ ] Confirm PNG alpha channel preserved when viewed in Preview.

If any browser shows differing behavior, document the steps to reproduce and add a short comment in `app.js` referencing the browser and the observed issue.

Suggested local server command (portable):

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

