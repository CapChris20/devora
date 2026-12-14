# Non-traditional junior/entry-level developer hires (2025-2026): first-person accounts

(Working notes - being filled incrementally. Research date: 2026-12-14.)

## Access log (methods tried)
- 2026-12-14: WebFetch of https://www.reddit.com/r/csMajors/search/?q=%22low+GPA%22+offer&restrict_sr=1&sort=top&t=year -> tool error "unable to fetch from www.reddit.com". FAILED.
- 2026-12-14: plain curl (no custom User-Agent) to www.reddit.com/r/csMajors/search.json -> HTTP 403; www.reddit.com/r/csMajors/top.json -> HTTP 403; www.reddit.com thread .json -> HTTP 403. FAILED.
- 2026-12-14: plain curl to old.reddit.com/r/csMajors/search -> HTTP 302 redirect to old.reddit.com/login/?reason=lor2 (login wall). Not followed (read-only, no login). FAILED.
- Conclusion: Reddit (all subreddits, search pages, thread pages, .json) is not readable from this environment without spoofing/logging in/mirrors, all of which are prohibited. Reddit threads found via WebSearch are listed under "Found but not opened" and NOT counted.

## Accounts (counted - each opened and read)
- (in progress)

## Found but not opened (NOT counted)
- (in progress)
