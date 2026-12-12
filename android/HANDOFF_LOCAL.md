# RojgarNest — Local Handoff for Another Account

## Play Store Status (as of 2026-12-13)

- **Developer account:** Nadeemsify (Organization)
- **App:** RojgarNest (`in.rojgarnest.app`)
- **Dashboard:** 11 of 12 setup tasks complete
- **Remaining task:** "Set up your store listing" may need a final submit (assets are saved as draft)
- **Store listing saved with:**
  - App icon: `icon-512.png` (512x512)
  - Feature graphic: `feature-graphic-1024x500.png` (1024x500)
  - 7 phone screenshots (1080x1920, 9:16 ratio) — railway enquiry removed per owner request
  - Short description, full description, video URL filled
- **Release type:** Production (no internal/closed testing — owner has no testers)

## What is Left to Publish

1. **Store listing final submit** — go to Dashboard > "Set up your store listing" > review and click Save (not "Save as draft")
2. **Upload AAB** — go to Production > Create new release > upload `app/build/outputs/bundle/release/app-release.aab`
   - If AAB not built yet: `cd android && Remove-Item Env:JAVA_HOME -ErrorAction SilentlyContinue && .\gradlew.bat bundleRelease`
   - Signing key is required. If not set up, create one via `keytool` or use Play App Signing
3. **Release notes** — write brief release notes (e.g., "First release of RojgarNest — government and private job alerts, admit cards, results, mock tests, and resume builder")
4. **Review and rollout** — click "Review release" then "Start rollout to Production"
5. **Google review** — first app review takes 1-7 days

## Project Location

- **Full project:** `C:\Users\LENOVO\Documents\RojgarNest`
- **Android module:** `C:\Users\LENOVO\Documents\RojgarNest\android`
- **Store assets:** `C:\Users\LENOVO\Documents\RojgarNest\android\store-assets`
- **Phone screenshots:** `C:\Users\LENOVO\Documents\RojgarNest\android\store-assets\phone`
- **Claude handoff for Android dev:** `C:\Users\LENOVO\Documents\RojgarNest\android\HANDOFF_CLAUDE.md`

## Play Console Access

- URL: https://play.google.com/console
- Account: Nadeemsify organization account (already signed in on this PC's Chrome)

## Website (Already Live)

- **URL:** https://www.rojgarnest.in
- **Cloudflare Worker (AI + payments):** `cloudflare-worker/` folder
- **Gemini API key:** set via `wrangler secret put GEMINI_API_KEY` (already deployed)
- **PayU keys:** set via wrangler secrets (already deployed)

## Git Status

- Branch: `main`
- Local commits NOT pushed (Gemini AI worker, model URL fix, store listing work)
- Push before any collaboration: `git push origin main`

## Build Requirements

- Java 17 on PATH
- Run `Remove-Item Env:JAVA_HOME -ErrorAction SilentlyContinue` before Gradle commands (machine JAVA_HOME is invalid)
- Android SDK installed
- Node.js for Cloudflare Worker (`npm` / `npx wrangler`)
