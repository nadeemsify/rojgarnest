# Rollback procedure

Only for an authorized release incident. Identify the latest deployed SHA on the canonical domain and fetch origin/main. Prepare a new branch from that remote tip. Revert only the faulty source change with a normal forward commit. Rebuild fresh jobs and collections from verified sources before release. Restoring stale feed files could republish filled vacancies. Run focused checks and npm test, inspect the diff, publish via the existing workflow, then verify revision, data, removed links and root pages. Never force push. No rollback or database restore performed.
