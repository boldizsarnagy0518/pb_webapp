# Boldizsár Nagy · V3.0.0

Approved design, 12 December 2026. A static Astro site with local fonts, images, illustrations and CV. The homepage, three project pages and error page work on any root-level HTTPS static host with directory indexes and custom error handling.

**[Production checklist and domain setup](DEPLOYMENT.md)**

## Local review

Use Node.js 24 and npm. On Windows, use `npm.cmd` if PowerShell blocks `npm`.

```sh
npm ci --include=dev
npm run check
npm run test:config
npm run build
npm run check:preview
npm run preview -- --port 4322
```

Open [the local preview](http://127.0.0.1:4322/). Run `npm test` in another terminal with Chrome installed to test the preview. Stop the server with Ctrl+C. For development, `npm run dev` serves the source on loopback. Both the development server and normal build keep indexing off.

## Release

Copy `.env.example` to `.env.production.local` and set `PUBLIC_ORIGIN` to the final HTTPS origin, or supply it in the production build environment. Leave `PUBLIC_PREVIEW_ORIGIN` unset. Then run

```sh
npm run build:production
npm run test:production
```

The first command builds and validates `dist/`. The second starts a temporary local server, runs Chrome tests and stops it. Chrome is only needed for browser tests. Neither command deploys anything. A later `npm run build` replaces that output with a noindex preview.

## Source and assets

- `src/site.ts` holds the identity, contact, experience details, technology groups and case copy. The homepage is in `src/pages/index.astro`. The three project pages use `src/pages/[slug].astro`.
- `src/components/Page.astro` sets metadata, Person data and shared controls. `src/pages/robots.txt.ts` and `src/pages/sitemap.xml.ts` emit production crawler files. `astro.production.config.mjs` validates the production origin through `scripts/domain.mjs`.
- The approved design uses the existing components and styles in `src/components/` and `src/styles/`. All ten WebP portrait files, the 1200 × 630 social image, favicon, CV and font licences are in `public/`. The build needs neither original JPEGs nor a personal Downloads folder.
- Newsreader, Manrope and IBM Plex Mono are self-hosted. The Newsreader display subset includes the characters used in this design. Preserve the font licences when moving the site.
- The optional `netlify.toml` is an example hosting profile. The site has no hosting SDK, database, server-side API, tracking, remote font dependency or runtime environment variables.

Maintain the approved archives separately. Make future edits in a fresh copy and give the next release its own version. The source footer renders the build year automatically.
