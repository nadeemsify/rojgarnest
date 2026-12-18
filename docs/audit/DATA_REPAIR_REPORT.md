# Data repair evidence

- b37e9a60 required current source membership and verified destinations. Six confirmed filled Mahindra jobs returned 404 after removal. See HANDOFF-V2.md for the IDs.
- f5308aae added labelled qualifications and experience.
- eae78aa1 removed malformed currency and service-bond false positives. Two exact-document transcriptions are matched by SHA-256. Missing card fields use a hyphen. Job, feed and generated page counts must be compared at one revision.
- Counts in SOURCE_AUDIT.csv measure field presence and connector status. They do not prove the validity of individual applications. An automatic redirect or HTTP 200 alone is insufficient.
