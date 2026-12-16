# RojgarNest — Google Play Compliance Report
**Date:** 2026-12-16
**Version:** 1.1.0 (versionCode 2)
**Policy:** Government Information and Government Affiliation

---

## Issues Identified & Resolved

### 1. Missing Prominent Government Non-Affiliation Disclaimer
**Before:** Disclaimer existed only inside a privacy dialog, accessible via a menu item (3 taps deep). Google Play requires prominent disclaimers.
**Fix:** Added a persistent yellow disclaimer banner at the top of the main screen:
> "This app is NOT affiliated with any government body. All information is sourced from official websites. Verify details before applying."
**Files:** `activity_main.xml`, `strings.xml`

### 2. Subtitle Used Informal "Sarkari" Branding
**Before:** `app_subtitle` was "Sarkari + Private Jobs" — the word "Sarkari" (Hindi for government) could be interpreted as claiming government affiliation.
**Fix:** Changed to "Government & Private Jobs" — factual English description.
**File:** `strings.xml`

### 3. Privacy Disclaimer Too Vague
**Before:** Privacy text was in Hinglish and did not clearly state non-affiliation in strong terms.
**Fix:** Rewrote `privacy_summary` in clear English with explicit non-affiliation statement: "RojgarNest is NOT affiliated with, endorsed by, or associated with any government department, ministry, recruitment board, public sector undertaking, or official agency."
**File:** `strings.xml`

### 4. Railway/Flight Links Lacked Source Attribution
**Before:** Railway and flight service descriptions did not name the official website being opened. IRCTC, Indian Railways, DGCA, AAI references had no disclaimer.
**Fix:**
- Each service description now names the official website URL it opens (e.g., "opens the official Indian Railways portal (indianrail.gov.in)")
- Added IRCTC non-affiliation note: "RojgarNest is not affiliated with IRCTC"
- Added a disclaimer banner to the Railway/Flight screen: "These links open official government and third-party websites. RojgarNest is not affiliated with Indian Railways, IRCTC, DGCA, AAI, or any airline."
**Files:** `strings.xml`, `activity_railway.xml`

### 5. Study Material Links Lacked Source Attribution
**Before:** Study material section linked to NCERT, CBSE, DIKSHA, SWAYAM, NPTEL etc. without disclaimer.
**Fix:** Added disclaimer banner on Study Material screen: "These links open official educational portals. RojgarNest is not affiliated with NCERT, CBSE, CISCE, NIOS, SWAYAM, NPTEL, or any government educational institution."
**Files:** `FeedActivity.java`, `activity_feed.xml`, `strings.xml`

### 6. Job Detail Sheet Lacked Disclaimer
**Before:** Job detail bottom sheet showed government job data without any non-affiliation note.
**Fix:** Added footer text: "Source: Official government website. RojgarNest is not affiliated with this organisation."
**File:** `sheet_job_detail.xml`

### 7. Version Code Not Incremented
**Before:** versionCode was 1, versionName was 1.0.0.
**Fix:** Incremented to versionCode 2, versionName 1.1.0.
**File:** `build.gradle`

---

## Compliance Checklist

| Check | Status |
|-------|--------|
| App name does not impersonate government | PASS — "RojgarNest" is a branded name |
| App icon does not use government emblems | PASS — custom branded icon, no Ashoka Pillar or govt seals |
| Prominent non-affiliation disclaimer on main screen | PASS — yellow banner at top |
| Disclaimer in every government data view | PASS — job detail, railway, study material |
| Privacy policy clearly states non-affiliation | PASS — explicit statement in privacy dialog |
| All external links point to real official URLs | PASS — verified indianrail.gov.in, irctc.co.in, ssc.gov.in, etc. |
| No fake/placeholder URLs | PASS |
| No unauthorized government logos or branding | PASS |
| Play Store description includes disclaimer | PASS — PLAY_STORE_LISTING.md prepared |
| Minimal permissions (INTERNET, NETWORK_STATE only) | PASS |
| No personal data collection | PASS — no login, no analytics SDK |
| WRITE_EXTERNAL_STORAGE limited to SDK 28 | PASS |
| Data extraction rules defined | PASS — data_extraction_rules.xml |
| cleartext traffic disabled | PASS — usesCleartextTraffic="false" |

---

## Files Modified

1. `app/src/main/res/values/strings.xml` — disclaimer strings, subtitle, privacy text, source URLs in descriptions
2. `app/src/main/res/values/colors.xml` — disclaimer banner colors
3. `app/src/main/res/layout/activity_main.xml` — disclaimer banner
4. `app/src/main/res/layout/activity_railway.xml` — travel disclaimer banner
5. `app/src/main/res/layout/activity_feed.xml` — feed disclaimer banner
6. `app/src/main/res/layout/sheet_job_detail.xml` — job detail disclaimer
7. `app/src/main/java/in/rojgarnest/app/FeedActivity.java` — show study disclaimer
8. `app/build.gradle` — version increment

## Build Output
- **AAB:** `app/build/outputs/bundle/release/app-release.aab`
- **Build:** SUCCESSFUL (lint passed, R8 minified)
- **Signing:** Unsigned (requires keystore env vars for signed release)
