# First-person "I got hired" accounts (junior / entry-level / new-grad SWE), Jan 2025 - Dec 2026: r/webdev, r/reactjs, r/learnprogramming, r/Frontend, r/ExperiencedDevs + all-Reddit (last five phrases)

(Work in progress - notes appended incrementally. Research date: 2026-12-14.)

## Access log (running)
- Started. Testing Reddit access with plain tools (no UA spoofing, no mirrors).

- 2026-12-14 23:55 UTC, plain curl (default curl/8.5.0 UA, no spoofing):
  - `https://www.reddit.com/r/webdev/search.json?q=%22landed+my+first+job%22&restrict_sr=1&sort=top&t=year` -> HTTP 403.
  - `https://www.reddit.com/r/webdev/search/?q=%22landed+my+first+job%22&restrict_sr=1&sort=top&t=year` -> HTTP 200 but body (8,413 bytes) is only a JavaScript bot-challenge page (form with hidden "solution" field + requestSubmit), no search results. Not solved/bypassed (that would be circumventing the block).
  - `https://old.reddit.com/r/webdev/search?...` -> HTTP 302 to `https://old.reddit.com/login/?reason=lor2...` (login wall). Not followed (no logging in).
  - `https://www.reddit.com/r/learnprogramming/search/?q=%22I+got+a+job%22&restrict_sr=1&sort=new` and all-Reddit `https://www.reddit.com/search/?q=%22first+software+engineering+job%22&sort=top&t=year` -> same JS challenge page, no results.
  - Thread page test `https://www.reddit.com/r/learnprogramming/comments/w8lbs8/` -> same JS challenge page; thread `.json` -> HTTP 403 with page text "You've been blocked by network security. If you think you've been blocked by mistake, file a ticket below..."
- WebFetch on `https://www.reddit.com/r/webdev/search/?...` -> tool error "Claude Code is unable to fetch from www.reddit.com" (domain refused by the fetch tool).
- WebSearch with `allowed_domains: ["reddit.com"]` -> API error 400 "The following domains are not accessible to our user agent: ['reddit.com']" (Reddit blocks Anthropic's crawler). WebSearch with `site:reddit.com/r/...` in the query text returned no reddit.com URLs at all; results were freeCodeCamp forum, DEV Community, and third-party Reddit mirror front-ends (redlib-type instances), which I did NOT open because mirrors are prohibited for this task.
- Conclusion so far: Reddit refuses every permitted access route from this environment (JS bot challenge on HTML, 403 "blocked by network security" on .json, login wall on old.reddit, crawler block on WebSearch/WebFetch). Per task rules, accepted and recorded; no workaround attempted.

