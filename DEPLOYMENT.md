# Production deployment checklist · V3.0.0

Approved on 12 December 2026. **Prepared for deployment. No production domain or host is configured.** Keep the existing public review site separate. All commands here operate locally until you explicitly upload files or connect a deployment service.

## 1. Before launch

- [ ] Choose a domain you control and a static host. Confirm costs and plan terms before enabling anything. Pick one primary hostname, either the apex or `www`. Use the same hostname everywhere.
- [ ] Retain the approved release ZIP and checksums. If replacing an existing site, save its files, redirects and DNS records. Keep mail and verification records intact.
- [ ] Confirm the public CV, email, LinkedIn destination, current role and planned spring 2027 exchange are still accurate on launch day. LinkedIn previously refused automated checks.
- [ ] Build from the current source for the six-project site. The archived V3.0.0 offline package predates the project updates. Keep the archives, configuration files and review material outside the public directory.

## 2. Configure the domain locally

Set the full HTTPS origin once. The examples below use a reserved domain. Replace it with the chosen hostname before building. Use no path, query, credentials, port or fragment. A trailing slash is optional. This release expects the root of a domain or subdomain.

| Setting | Value and scope |
| --- | --- |
| `PUBLIC_ORIGIN` | Required for production. Example `https://www.example.org`. Set in the production build environment or in `.env.production.local` at the package root. A nonempty environment value takes precedence. |
| `PUBLIC_PREVIEW_ORIGIN` | Optional HTTPS address for absolute share links in a preview build. Set only in a preview environment. Remove it for production. |
| `ASTRO_TELEMETRY_DISABLED` | Optional value `1` during source builds. |
| Node.js | Use version 24 on the build machine. The host serves plain files. |

These settings are build inputs. No secrets, tokens, credentials or runtime configuration are required. Keep local settings out of version control.

**PowerShell** — run once in the extracted folder, then edit the new file.

```powershell
Copy-Item -LiteralPath .env.example -Destination .env.production.local
```

**macOS or Linux** — run once, then edit the new file.

```sh
cp .env.example .env.production.local
```

In that file, replace the blank value with your actual domain.

```dotenv
PUBLIC_ORIGIN=https://www.example.org
```

## 3. Build one package

### Source package

Use this for future maintenance or builds on a hosting provider. Dependencies are locked. Run from the directory containing `package.json`. In PowerShell, `npm.cmd` also works.

```sh
npm ci --include=dev
npm run check
npm run test:config
npm run build:production
```

- [ ] Check that the verification message prints the exact primary HTTPS origin. Run `npm run check:production` to recheck the files without rebuilding.
- [ ] With Google Chrome installed, run `npm run test:production` to check the built site on loopback. The command exercises the copy button and writes the public email address to the test browser’s clipboard. It checks both themes, mobile navigation, project links, CV download, keyboard interaction, reduced motion, accessibility and 200% zoom.
- [ ] For an optional human review, run `npm run preview -- --port 4322` and open [the local server](http://127.0.0.1:4322/). Stop it with Ctrl+C.

### Offline package

Use this for the frozen release without npm, installation or internet access. With Node.js 24 installed, run

```sh
node configure.mjs
```

- [ ] Confirm the printed origin. This fills in only the domain-dependent metadata and crawler files. It verifies the result before creating `dist/`. If that directory already exists, extract a fresh copy. To check existing output, run `node scripts/verify-release.mjs production`.

### Expected result

- [ ] Check that the current build includes all six project directories. All CSS, interactive code, fonts, portraits, illustrations, social image and the CV are local. Only the **contents of `dist/`** belong at the public web root. Stop on any failed command. Never deploy leftovers from an earlier build.
- [ ] The homepage and six projects have absolute canonicals, Open Graph URLs and an indexable response. The homepage contains schema.org Person data. The custom error page remains noindex. The generated `robots.txt` references the absolute sitemap with exactly seven page URLs.
- [ ] For separate review builds, run `npm run build` and `npm run check:preview` in the source package. The default configuration omits the sitemap, robots file and canonical links and emits `noindex, nofollow`, even if `PUBLIC_ORIGIN` is set. Keep preview URLs out of the production sitemap. [Google’s noindex guide](https://developers.google.com/search/docs/crawling-indexing/block-indexing) explains why crawlers need to be able to read that tag.

## 4. Configure hosting and DNS after launch approval

- [ ] Use **static hosting**. For a build service, use the source package, Node 24, `npm ci --include=dev`, `npm run build:production` and publish directory `dist`. For manual hosting, upload the prepared contents of `dist/`. Never expose the project root.
- [ ] Serve directory indexes for `/`, `/third-attempts/`, `/outage-ledger/`, `/residiff/`, `/coaching/`, `/contentops/` and `/weir/`. Redirect slashless project URLs to the trailing-slash paths. Route unknown paths internally to `/404.html` with HTTP status 404. Disable any catch-all rewrite to the homepage.
- [ ] Serve HTML as UTF-8. Use the correct MIME types for CSS, WebP, SVG, WOFF2, PDF, XML and plain text. Cache fingerprinted `/_astro/` assets for one year with `immutable`. Revalidate HTML, crawler files, CV and stable image URLs on change. For the public CV, use the response header `X-Robots-Tag: noindex` if you want to keep it out of search results. The supplied Netlify profile does this. The CV is still publicly downloadable.
- [ ] Add both the primary hostname and its alternate at the host. Record the exact verification and DNS values it provides. Create any required verification TXT record. For `www`, use the supplied CNAME target. At the apex, use the host’s supported ALIAS, ANAME, flattened record or A/AAAA values. Avoid conflicting records. Do not copy addresses from another project.
- [ ] Confirm DNS resolution and valid HTTPS certificates for both names. Configure a permanent 301 or 308 redirect from HTTP and the alternate hostname to the canonical HTTPS origin. Preserve paths and query strings. Redirect any separate production-provider hostname to the primary when supported. Leave the existing review preview alone.
- [ ] Publish only with launch approval. Use an atomic release if the host offers one. Keep the prior version ready for rollback.

### Optional Netlify profile

The source package includes [file-based configuration](https://docs.netlify.com/build/configure-builds/file-based-configuration/) in `netlify.toml`. Its production context runs the explicit production command. Branch and deploy previews inherit the noindex build. Set `PUBLIC_ORIGIN` for production builds only. Keep the default static publish directory. Netlify can use the generated [custom 404 page](https://docs.netlify.com/manage/routing/redirects/redirect-options/) directly. Follow the provider’s [custom DNS instructions](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/) for the actual record values. Other hosts can ignore this file.

## 5. Verify immediately after publishing

- [ ] In a signed-out browser on desktop and phone, open each page directly. Check that the root and all six projects return 200. Try a missing path and confirm the branded page returns 404. Check the alternate domain and plain HTTP redirects on a project path.
- [ ] Check the theme switch and reload, portrait colour, “What I build” selector, email links, copy button, all six project repositories, the Third Attempts results page, social profiles, CV contents, favicon and social preview.
- [ ] Inspect response headers and page source. Confirm no `noindex` on the seven production pages, no host-level indexing block and no leftover example or review hostnames. Verify `/robots.txt`, `/sitemap.xml`, the absolute canonical URLs, Person data and `/images/social.png`. Check [Schema.org Validator](https://validator.schema.org/) if desired.
- [ ] Run mobile and desktop Lighthouse on the final host. Verify the review URL still works and remains noindex. If using Search Console, verify the production property and submit `/sitemap.xml`.

## Rollback

If routing, assets or metadata are wrong, restore the previous successful release or revert the hosting directory as one unit. If DNS was changed incorrectly, restore its saved values. For a first launch with no prior version, disable the new production publication until corrected. Recheck HTTPS, the seven pages, error status and CV. Keep the original review address separate throughout.
