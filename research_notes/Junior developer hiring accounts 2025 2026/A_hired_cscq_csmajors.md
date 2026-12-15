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
- Retry of `search.rss` after waiting out the rate-limit window (with `restrict_sr=1` and `restrict_sr=on`): HTTP 404, Atom body titled "Not Found". Thread `.rss` (with and without slug), each after waiting out the window: HTTP 404 "Not Found".
- CONCLUSION: Reddit could not be reached by any allowed route (403 / JS bot check / login redirect / 404 / 429; WebFetch and WebSearch both refuse reddit.com). Two other researchers independently confirmed this. Coordinator instructed (2026-12-15) to stop Reddit work and switch to Hacker News via the Algolia API. No Reddit thread was opened, so NO Reddit entries are counted.

## HN work log (running, after switch)
- Algolia queries run (2026-12-15): each of the ten A1 phrases, quoted, × tags=comment and tags=story × `search` (relevance) and `search_by_date` (newest), numericFilters created_at_i > 1735689600 (2025-01-01) and < 1797292800 (2026-12-15), hitsPerPage=200. All 40 requests HTTP 200.
- Hit counts (comment / story; identical on both endpoints because every query returned < 1 page): "got an offer" 85/11; "finally hired" 6/0; "new grad offer" 2/1; "junior offer" 0/0; "accepted offer" 4/0; "how I got my first dev job" 0/0; "landed my first job" 1/1; "after 500 applications" 0/0; "I got a job" 139/16; "first software engineering job" 5/0.
- Most hits are senior engineers' old anecdotes (1990s–2010s hires), off-topic uses ("finally hired a therapist/lawyer"), or non-SWE roles. Opened parent threads to look for more first-person accounts: 43612448 (MIT senior unemployed), 45870863 (unemployed new grad), 45261848 (job search impossible), 48470152 (CS degree isn't dead), 46384780 (MIT grad junior layoffs), 47928828 (To my students) — almost no 2025–26 junior hire stories in them.
- Interim candidates: aroy21 (45131312, Amazon new-grad return offer) = counted; shaanuknow (47903165, UK, role not stated) = borderline; mirawelner (43699948, 2022 grad, contractor at university lab) = borderline.
