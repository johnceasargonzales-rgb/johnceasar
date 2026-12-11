# Repair report — Sinta Pangasinan

## Findings in the uploaded archive

- `app/globals.css` contained only a 2 KB image-layer fragment, not the full responsive design. Even with a successful CSS request, the site would show mostly browser-default formatting. The screenshot is consistent with missing or unserved CSS; the live network response was not inspected.
- CSS image URLs hard-coded `/johnceasar`, while other public assets used root-relative URLs. This breaks root development and some subdirectory deployments.
- Low-data JavaScript set `dataset.dataMode` (HTML `data-data-mode`), but CSS selected `data-mode`. The detail page also used a separate eagerly loaded image.
- Service worker registration, shell cache, manifest and offline link assumed a root-level deployment. The previous worker's cache cleanup could remove unrelated origin caches.
- The workflow did not run the source tests or check all emitted URLs before publishing. The README documented `next start`, which does not support static export.

## Changes

- Recreated the full responsive stylesheet in the original green/cream editorial design, keeping the supplied markup, content and bundled illustrations. The exact earlier stylesheet was not in the uploaded archive; this is a reconstructed design.
- Centralized path handling and made the image CSS use build-time public asset paths. Used the same Visual component on destination detail pages to respect low-data settings.
- Fixed the HTML attribute mismatch and synchronized mobile/desktop low-data controls. Improved saved-place storage-failure behavior.
- Repaired manifest, metadata, sitemap, robots, and scope-aware offline handling. Moved the old app favicon to `public` while retaining the SVG favicon.
- Kept the locked Next.js and React versions. GitHub Actions now derives the deployment URL/path, builds and verifies the static export, and uploads only `out` including `.nojekyll`.
- Added cross-platform Pages build and local preview scripts, regression tests, and deployment instructions.

## Verification performed

- `npm test`: 8/8 passing.
- All 23 TypeScript/TSX source files parsed with the available TypeScript compiler; no syntax diagnostics. This is not a full dependency-aware type check.
- Full CSS parsed with PostCSS (393 rules). All new standalone JavaScript files and service worker parsed successfully.
- Rendered eight source-derived HTML previews using a temporary JSX rendering harness. Checked all eight in Chromium at 1440px and 390px with embedded local images: stylesheet applied, visual boxes visible, no horizontal page overflow, and low-data CSS removed background images. These previews do not exercise React hydration or the real Next.js runtime.
- Unable to install the locked npm dependencies because registry.npmjs.org DNS/network access was unavailable. The actual Next.js build, type check, deployed URLs, and end-to-end client interactions are therefore not verified in this environment. The included Actions workflow performs build/type/export checks and stops before deployment if a check fails.

This archive contains the complete corrected source, not a prebuilt `out` folder. No live GitHub repository has been modified. Follow README.md to deploy through GitHub Actions.
