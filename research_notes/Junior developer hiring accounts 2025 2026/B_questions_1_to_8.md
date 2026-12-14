# Section B: Reddit "is X dead / doomed / is the market recovering" threads, questions 1-8 (2025-2026)

Research date: 2026-12-14. Notes written incrementally.

## Access log (written first, as it happened)

- 2026-12-14 plain `curl` (no custom User-Agent) to `https://www.reddit.com/r/webdev/search.json?q=%22Is+frontend+dead%22&restrict_sr=1&sort=top&t=year` -> HTTP 403, Reddit block page ("blocked by network security").
- 2026-12-14 plain `curl` to a thread `.json` URL on www.reddit.com -> HTTP 403, same Reddit block page.
- 2026-12-14 plain `curl` to `https://old.reddit.com/r/webdev/search?...` and `https://old.reddit.com/r/webdev/.json` -> HTTP 302 redirect to `old.reddit.com/login/?reason=lor2...` (login wall; not followed, since logging in is forbidden).
- 2026-12-14 plain `curl` to `https://www.reddit.com/r/webdev/search.rss?...` and `https://www.reddit.com/search.rss?...` -> HTTP 404, Atom feed titled "Not Found" (search is not served as RSS).
- 2026-12-14 WebFetch on `https://www.reddit.com/r/webdev/search/?q=%22Is+frontend+dead%22&restrict_sr=1&sort=top&t=year` -> tool error: "Claude Code is unable to fetch from www.reddit.com".
- 2026-12-14 WebSearch with `allowed_domains: ["reddit.com"]` -> API error 400: "The following domains are not accessible to our user agent: ['reddit.com']".
- 2026-12-14 WebSearch with `site:reddit.com "<question>"` (no domain filter) for questions 1, 3, 4, 6 and plain-text variants for 2, 5, 7 -> zero reddit.com URLs returned. Results were LinkedIn, dev.to, Blind, Substack, Slashdot, and third-party Reddit mirrors (reddit.rtrace.io, reddit.birdcat.cafe, red.bismuth.it, red.joygnu.org). The mirrors were NOT opened (forbidden by the brief).

Decision: Reddit refuses every sanctioned access path from this environment (WebFetch blocked, WebSearch domain blocked, curl 403 / login redirect). Per the brief ("If a site refuses, accept it and record that"), no further workaround was attempted: no User-Agent change, no mirrors/caches/archives, no login, and no probing of other Reddit endpoints to find one that slips past the block.

