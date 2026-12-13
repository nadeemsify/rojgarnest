# RojgarNest Android handoff for Claude

## Owner requirement

Build a real Android app for RojgarNest, package `in.rojgarnest.app`, without login. Internal website functions must be native Android screens. Do not use a WebView/browser wrapper. Browser is allowed only for third-party official notification, application, source or verified payment hand-off. Preserve existing website code.

## Active source

- Repository: `C:\Users\LENOVO\Documents\RojgarNest`
- Android module: `android/`
- Website data endpoint: `https://www.rojgarnest.in/data/jobs.json`
- Build JDK: Java 17 on PATH. The machine `JAVA_HOME` is invalid, so run `Remove-Item Env:JAVA_HOME -ErrorAction SilentlyContinue` first.
- Connected test device seen: Samsung SM-M325F, Android device id `RZ8R91Z0CZF`.

## Implemented

- Native Java/Material 3 app; WebView removed.
- Forced light theme, no login, HTTPS-only live JSON, internal offline cache.
- User-supplied RojgarNest logo/launcher assets and matching purple/green/gold palette.
- Compact single header logo; duplicate hero/logo removed.
- Native job search, state dropdown, category chips, government/private filters and RecyclerView cards.
- Footer global search searches all jobs/admit/results/answer-key/material records.
- Native job detail bottom sheet with available vacancy, qualification, age, fee, selection, salary, location and description fields.
- Official notification opens original URL; PDF has a DownloadManager download action; Apply is a separate official link.
- Privacy is a native Material dialog.
- More: Admit Card, Result, Answer Key and Study Material use native filters; Current Affairs/Admissions use native JSON feed screens; mock-test hub is native but its actual test engine is pending.
- Native free basic resume form creates a local PDF with Android `PdfDocument`.
- Requirements/status ledger: `android/TASKS.md`.

## Important files

- `app/src/main/java/in/rojgarnest/app/MainActivity.java`
- `app/src/main/java/in/rojgarnest/app/JobItem.java`
- `app/src/main/java/in/rojgarnest/app/JobAdapter.java`
- `app/src/main/java/in/rojgarnest/app/FeedActivity.java`
- `app/src/main/java/in/rojgarnest/app/ResumeActivity.java`
- `app/src/main/res/layout/` and `app/src/main/res/values/`
- `tools/generate-icons.cjs`

## Current verification state (do not overclaim)

- Full `clean assembleDebug lintDebug` passes with zero errors, zero warnings as of 2026-12-12.
- APK built at `app/build/outputs/apk/debug/app-debug.apk` (7.6 MB).
- Features added this session: MockTestActivity (5 subjects, 10 questions each, scoring engine), ContactActivity (category, name, email, subject, message with email intent), RailwayActivity (PNR, live train, seat, fare, IRCTC, flight status, airports, DGCA, airlines).
- All activities registered in manifest with configChanges for rotation stability.
- All editable fields have accessibility hints; lint clean.
- Phone test on connected device is pending before Play Store submission.

## Required continuation order

1. Run `cd android; Remove-Item Env:JAVA_HOME -ErrorAction SilentlyContinue; .\gradlew.bat clean assembleDebug lintDebug bundleRelease`.
2. Fix all errors/warnings; do not add a lint baseline or suppress checks.
3. Install `app\build\outputs\apk\debug\app-debug.apk` with `adb install -r`.
4. Phone-test: launch, job search, state/category filters, details, PDF download, official apply, Privacy, each More route, global footer search, native resume form and PDF save. Check `adb logcat` for crashes.
5. Continue every unchecked item in `android/TASKS.md`; website feature parity is not complete.

## Known remaining product work

- Full native mock-test attempt/scoring engine.
- Paid Professional ₹299, International ₹399 and ATS ₹499 resume templates with verified PayU callback and safe failure handling.
- Native railway/PNR, flight enquiry, full study/syllabus, detailed admissions/current affairs and contact/enquiry parity.
- Accessibility/rotation/offline/back/device regression, signed release key, store assets, Play data safety and owner-approved Play release.

Never mark these complete without real device/backend evidence.

## 2026-12-13 checkpoint

- Google Play Console store settings saved: category `Education`, tags `Job interview`, `Job seeking`, `Mathematics`, `Resume`, `Test preparation`, and website `https://www.rojgarnest.in/`.
- Play dashboard showed 11 of 12 setup tasks complete; the remaining item is the main store listing upload/save flow. The app remains a Play Console draft until a signed AAB is uploaded and a release is created.
- Website latest-item badges now read `LATEST / CURRENT` in English and `नवीनतम / Current` in Hindi. The label uses the existing three-day freshness check (`isNew`).
- Do not claim Play publication until the signed AAB is uploaded and the Console release status is visibly verified.
