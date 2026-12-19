# RojgarNest directory redesign handoff

## Owner-approved scope

- Keep the existing RojgarNest header, updates marquee, single global search, counters and coloured service cards. Put the approved directory design immediately below them.
- Add the owner-supplied Private Jobs icon. Keep job sync, existing listing/detail pages, resume, payment, quizzes and footer visitor counter working.
- Publish through the existing GitHub Pages workflow after verification. Do not replace the original application with the standalone local design preview.

## Source and implementation

- Worktree: `C:\Users\LENOVO\Documents\Codex\2026-11-30\loc\rojgarnest-live-redesign`, branch `design/directory-home-20261219`, created from current `origin/main` at `0ae9d31d2`. Older `fix/rojgarnest-complete` worktree is divergent and was not used.
- `site/index.html` loads `directory.css` and `directory.js` and places `#jobDirectory` after the existing hero. The old duplicate `#browse` block was removed. A single share block was restored below the SEO guide because the existing regression test requires it.
- `site/directory.js` renders category, organisation, education, PSU, post, state, exam and location directories from the current `DATA.items`. Links point to existing generated RojgarNest pages or the existing search. Recent records open the existing `openItem` modal.
- `site/directory.css` scopes the new directory appearance. `site/assets/directory-icons.svg` and `site/assets/private-jobs-icon.png` provide lightweight category art.
- `site/app.js` calls the directory renderer after data loads. It now uses `lastSeen` when `checkedAt` is absent; the scraper writes `lastSeen` but no `checkedAt`, which previously hid every job from the interactive homepage.
- `scraper/seo.js` marks job pages without complete JobPosting fields `noindex` and excludes them from the jobs sitemap. Its generated pages and sitemap were refreshed with `npm run seo`.
- `test/site.test.js` checks that sitemap job URLs equal the number of indexable generated job pages.

## Verification at handoff

- `node --check` passed for the changed JavaScript files; `git diff --check` passed before SEO regeneration.
- `npm run seo` passed: 69 collections, 2,742 generated job pages, 123 total sitemap URLs. Only 36 job pages meet the complete JobPosting eligibility rule and appear in `sitemap-jobs.xml`.
- `node --test test/site.test.js`: 40/40 passed. `npm test`: 60/60 passed.
- Browser test before the final data fallback: existing marquee, service cards, 12 category cards, one global search, Private Jobs link to `naukri/private-jobs.html`, and onward job detail URL worked. Browser console errors: none. Browser access then became unavailable, so the data fallback and regenerated SEO pages need live verification after publication.
- `site/counter.js`, visitor worker, payment worker, resume builder, quiz code, scheduled sync workflow and `site/data/jobs.json` were not edited.

## Release / follow-up

- Publish this branch to `main` with a normal fast-forward push only if `origin/main` still matches its base. Never force push. The existing GitHub Actions workflow runs scraping and Pages deployment on a `main` push.
- After Pages deploy, verify the homepage, directory icons, marquee, a category landing page, a job detail page, `sitemap-jobs.xml`, and the footer visitor counter. Check Actions status and the live deployed revision.
- Payment capture, external job application endpoints and real resume checkout were not exercised; the existing unit tests are not proof of those live external flows.
