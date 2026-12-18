# Verification at eae78aa1

- node --test test/job-card.test.js passed 3/3.
- npm run seo generated 69 collections and 2,606 detail pages.
- npm test passed 84/84, zero skipped. No separate lint or typecheck script.
- Live script and JSON rendered 2,606 cards and detail tables in each language through Node VM. No invalid dates or undefined values. IPPB and NHPC amounts matched, THSTI showed no invalid amount.
- Browser pixel layout, form submission and Android compatibility were not tested in this release.
