<!--
Sync Impact Report
==================
Version change: (none) → 1.0.0  (initial ratification)
Modified principles: N/A — first version
Added sections: Core Principles (I–V), Technology Stack Constraints, Development Workflow, Governance
Removed sections: N/A
Templates: ✅ plan-template.md — Constitution Check section references principle gates (no edits needed; gates are derived at plan time)
           ✅ spec-template.md — no constitution-specific mandatory sections added
           ✅ tasks-template.md — no new principle-driven task types required beyond existing structure
Deferred TODOs: none
-->

# utficonify Constitution


## Core Principles

### I. Zero External Dependencies (NON-NEGOTIABLE)

The application MUST be built using only native browser technologies: HTML, CSS, and JavaScript.
No npm packages, CDN-hosted libraries, frameworks (React, Vue, etc.), or external fonts/icons
are permitted. Every capability MUST be achievable with what the browser provides natively.

**Rationale**: Eliminates supply-chain risk, guarantees offline capability, removes build
tooling complexity, and ensures the app remains functional indefinitely without dependency rot.

### II. Vanilla Static Delivery

The app MUST be deliverable as one or more static files (HTML, CSS, JS) with no server-side
runtime required. It MUST open correctly by double-clicking the HTML file locally (file://
protocol) or serving from any static host. No build step, bundler, or transpiler is permitted.

**Rationale**: Maximum portability and simplicity. Anyone can run or audit the app without
installing tools. Deployable to GitHub Pages, S3, or a USB stick without modification.

### III. Simplicity First (YAGNI)

Complexity MUST be justified. Features are added only when a concrete user need is identified.
Abstractions MUST NOT be introduced until a pattern repeats at least three times. Inline styles
are acceptable when scoping to a single element; a separate CSS file is REQUIRED once styles
are shared across two or more elements.

**Rationale**: A small, focused codebase is easier to audit, extend, and hand off. Over-
engineering a zero-dependency app defeats the purpose of the constraint.

### IV. Accessible by Default

All interactive elements MUST be keyboard-navigable and carry appropriate ARIA attributes
where native semantics are insufficient. Color MUST NOT be the sole means of conveying
information. Contrast ratios MUST meet WCAG 2.1 AA (4.5:1 for normal text, 3:1 for large
text).

**Rationale**: Accessibility is not an enhancement—it is a baseline quality requirement.
Native HTML semantics make compliance low-cost in a vanilla stack.

### V. Self-Contained and Auditable

All logic MUST reside in tracked source files. No minification or obfuscation of the shipped
source. Variable and function names MUST be descriptive. Comments are REQUIRED for any
non-obvious algorithm or browser-compatibility workaround.

**Rationale**: The app's simplicity claim is only credible if the source is readable by any
developer in minutes. Obfuscated "vanilla" code is not simpler than a framework.

## Technology Stack Constraints

- **Languages**: HTML5, CSS3 (custom properties permitted), ES2020+ JavaScript (no transpiling)
- **APIs**: Web APIs available in modern evergreen browsers (Chrome, Firefox, Safari, Edge)
- **Storage**: `localStorage` / `sessionStorage` / `IndexedDB` as needed; no server storage
- **Fonts**: System font stack only — no web font requests
- **Icons**: Inline SVG or Unicode/emoji only — no icon font CDN calls
- **Testing**: Manual browser testing + optional vanilla JS unit tests (no test framework CDN)
- **Deployment**: Static file hosting (GitHub Pages, S3, local filesystem)

## Development Workflow

- All source files MUST be committed to the repository root or a `src/` directory.
- Each logical change MUST be a focused, atomic commit with a descriptive message.
- A feature is considered done when it works in the latest stable version of Chrome, Firefox,
  and Safari without polyfills.
- Before marking a task complete, verify the app opens correctly via `file://` locally.
- Any browser-specific workaround MUST be documented in a code comment referencing the issue.

## Governance

This constitution supersedes all other development practices for utficonify. Amendments MUST:

1. Be proposed with a rationale explaining why the constraint no longer serves the project.
2. Increment the version following semantic versioning (MAJOR for principle removal/redefinition,
   MINOR for additions, PATCH for clarifications).
3. Update the `LAST_AMENDED_DATE` to the date of the change.
4. Be reflected in dependent templates (plan-template.md, spec-template.md, tasks-template.md)
   before the amendment is considered ratified.

All code reviews MUST verify compliance with the Zero External Dependencies and Vanilla Static
Delivery principles before merge.

**Version**: 1.0.0 | **Ratified**: 2026-02-22 | **Last Amended**: 2026-02-22
