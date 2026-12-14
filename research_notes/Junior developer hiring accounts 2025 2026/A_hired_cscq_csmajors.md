# First-person "I got hired" accounts — junior/new-grad SWE, r/cscareerquestions + r/csMajors (+ all-Reddit, first five phrases), Jan 2025 – Dec 14 2026

(Work in progress — notes saved incrementally.)

## Access log (running)
- 2026-12-14: started. Testing Reddit access.
- Plain curl (default curl UA, no spoofing) to reddit.com in-subreddit search page (`/r/cscareerquestions/search/?q=...`): HTTP 200 but body is only a JavaScript bot-challenge page (no results). Did NOT attempt to solve the challenge (that would be circumventing a block).
- Plain curl to `search.json`, thread `.json`, and `api.reddit.com`: HTTP 403, body says "You've been blocked by network security."
- Plain curl to `old.reddit.com`: HTTP 302 redirect to the login page (did not log in).
- Plain curl to thread HTML permalink: same JS bot-challenge page (no post content).
- Plain curl to `.rss` endpoints (search.rss and thread .rss): HTTP 429, headers `x-ratelimit-used: 1`, `x-ratelimit-remaining: 0.0`. One retry after waiting for the stated reset window queued.
- WebFetch on any www.reddit.com URL: tool error "Claude Code is unable to fetch from www.reddit.com".
- WebSearch with allowed_domains=["reddit.com"]: API error 400 "The following domains are not accessible to our user agent: ['reddit.com']".
- WebSearch with `site:reddit.com/r/...` queries: returns almost exclusively third-party Reddit mirror/front-end sites (redlib/libreddit instances etc.). Per the constraints these mirrors were NOT opened; only reddit.com permalinks reconstructed from the thread IDs/slugs in result URLs are listed under "Found but not opened".
