# Official PDF regression fixtures

These UTF-8 fixtures were extracted from the official PDFs on 2027-01-01 (India time). They exercise PDF layout, false headings, application instructions and actual education requirements. Expected values are asserted independently in `test/pdf-regression.test.js`; do not replace them with parser output when a test fails.

| Fixture | Official source |
| --- | --- |
| iit-delhi-assistant-professor.txt | https://home.iitd.ac.in/jobs-iitd/uploads/MAIN%20SRD%20ADVERTISEMENT_01.01.2027.pdf |
| iit-ropar-jrf-email.txt | https://www.iitrpr.ac.in/api/v2/files/download/253 |
| iit-ropar-jrf-form.txt | https://www.iitrpr.ac.in/api/v2/files/download/252 |
| becil-574.txt | https://www.becil.com/sites/default/files/2026-12/advt574nmedt29dec26.pdf |

Run `npm run test:parser`, `npm run seo`, `npm run audit:jobs`, and `npm test` before publishing. The deployment workflow enforces these checks, including local-data deployments, and repeats the output check immediately before uploading the artifact.

Missing source facts are allowed; malformed values, unsafe links, false vacancy notices and differences between generated cards and the validated eight-field format block publication. Offline fixtures detect known parser regressions, not every possible future employer PDF layout. Scanned PDFs and inaccessible URLs require separate source review and are recorded as such by the enrichment step.
