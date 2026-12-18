# RojgarNest Android — Play Store release

## Package and release

- Application ID: `in.rojgarnest.app`
- Version: `1.1.0` (`versionCode 2`)
- Minimum Android: 7.0 (API 24)
- Target Android: API 37
- Privacy policy: `https://www.rojgarnest.in/app-privacy.html`
- App category: Business / Education
- Ads: No — this native build contains no advertising SDK or in-app ads.

## Data safety declaration

The native app has no account system, analytics SDK, advertising SDK, WebView, AI processing or payment flow. Job data is downloaded from `www.rojgarnest.in` and cached in app-private storage. Resume details are used only to create a PDF selected by the user and are not uploaded by the app. Official links open in the user's selected browser/app.

The optional Contact / Enquiry screen passes the name, email address, subject and message entered by the user to their chosen email app, addressed to RojgarNest. For Google Play Data safety, disclose these optional data types as collected for developer communications/app functionality: Name, Email address and Other user-generated content/messages. They are not sold and are not used for advertising. Confirm the final Console wording against the policy form shown at submission time.

RojgarNest is an independent information app. It is not affiliated with or an official representative of any government department, recruitment board, commission or company. Listings link to their named source; users must verify eligibility and dates in the official notice before applying.

## Release signing

Create a Play App Signing upload key outside the repository. Never commit it. Set these environment variables before the release build:

- `ROJGARNEST_KEYSTORE_PATH`
- `ROJGARNEST_KEYSTORE_PASSWORD`
- `ROJGARNEST_KEY_ALIAS`
- `ROJGARNEST_KEY_PASSWORD`

Build with `./gradlew bundleRelease`. Upload `app/build/outputs/bundle/release/app-release.aab` to a Play Console internal testing track first.

## Store listing draft

**Short description:** Sarkari और private jobs, admit cards, results, mock tests और resume tools.

**Full description:** RojgarNest helps job seekers access current government and private job listings, admit cards, results, answer keys, study material, mock tests and a free basic resume builder. Each listing identifies its source and provides the available notification and application links. RojgarNest is an independent information app, is not affiliated with any government entity or employer, does not guarantee employment and never charges a recruitment or selection fee. Always verify eligibility, dates and instructions in the linked official notice before applying.

## Store assets

- Phone screenshots: `store-assets/phone/` (PNG, 1080 × 2160, real native app screens)
- High-resolution icon: `store-assets/icon-512.png` (PNG, 512 × 512)
- Feature graphic: `store-assets/feature-graphic-1024x500.png` (PNG, 1024 × 500)
- Screenshots contain no personal data, rankings, guarantees, prices, Play branding or features absent from the submitted build.
