# Canon Tax Guide (v0.4)

Free, private, offline-first federal Form 1040 walkthrough for tax years 2025 (final IRS tables, P.L. 119-21) and 2026 (IRS draft tables).

## Key Features
- **100% local & private:** Zero external network requests (`Content-Security-Policy: connect-src 'none'`), system fonts only, no accounts, no uploads. Optional on-device PDF form reader (`pdfjs-dist@3.11.174` bundled inline).
- **Offline PWA:** Includes `manifest.json`, `favicon.svg`, and `sw.js` service worker.
- **Calming Finance UX:** Warm linen (`#FAF7F2`) + forest emerald (`#146C43`) + honey gold (`#E8B54A`) light/dark palette, inline SVG money illustrations, step progress bar & checkmark animations, and completion confetti honoring `prefers-reduced-motion`.
- **Verified Math:** 0 mismatches across 2025 final and 2026 draft IRS Tax Tables and EIC Tables, plus assertion-based regression tests covering v0.4 tax-rule fixes.

## Build & Test
```bash
npm install
npm run build
npm test
npm run test:verify
```

## Live Test Site
Hosted via GitHub Pages from `main` using `.github/workflows/publish.yml`.
