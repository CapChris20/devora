# Section B: Reddit "is X dead / doomed / is the market recovering" threads, questions 1-8 (2025-2026)

Research date: 2026-12-14. Notes written incrementally.

**Bottom line: 0 thread records.** Reddit refused every sanctioned access path from this environment, so no thread could be opened and read. Per the brief, nothing was padded, no snippet was used as a record, and no workaround (User-Agent change, mirror, cache, archive, login, solving a bot challenge) was attempted. Target was 24-40 records. Result: 0 counted, 1 thread found but not opened.

## Access log (in order, all on 2026-12-14)

| # | Method | URL / query | Result |
|---|---|---|---|
| 1 | plain `curl` (default curl UA) | `https://www.reddit.com/r/webdev/search.json?q=%22Is+frontend+dead%22&restrict_sr=1&sort=top&t=year` | HTTP 403, Reddit block page: "blocked by network security" |
| 2 | plain `curl` | thread `.json` on www.reddit.com (test ID) | HTTP 403, same block page |
| 3 | plain `curl` | `https://old.reddit.com/r/webdev/search?q=%22Is+frontend+dead%22&restrict_sr=on&sort=top&t=year` | HTTP 302 to `old.reddit.com/login/?reason=lor2...` (login wall, not followed) |
| 4 | plain `curl` | `https://old.reddit.com/r/webdev/.json` | HTTP 302 to login (not followed) |
| 5 | plain `curl` | `https://www.reddit.com/r/webdev/search.rss?...` and `https://www.reddit.com/search.rss?q=is+frontend+dead&sort=top&t=year` | HTTP 404, Atom feed titled "Not Found" |
| 6 | WebFetch | `https://www.reddit.com/r/webdev/search/?q=%22Is+frontend+dead%22&restrict_sr=1&sort=top&t=year` | Tool error: "Claude Code is unable to fetch from www.reddit.com" |
| 7 | WebSearch, `allowed_domains: ["reddit.com"]` | Q1, Q3, Q7 wording | API error 400: "The following domains are not accessible to our user agent: ['reddit.com']" |
| 8 | WebSearch, no domain filter | `site:reddit.com` + question wording, and `r/<sub>` + question wording (queries listed per question below) | No reddit.com URLs returned. Results were LinkedIn, dev.to, Blind, Substack, Slashdot, blogs, and third-party Reddit mirrors (reddit.rtrace.io, reddit.birdcat.cafe, red.bismuth.it, red.joygnu.org, redlib.hackliberty.org). Mirrors not opened. |
| 9 | WebFetch on DuckDuckGo HTML | `site:reddit.com "is frontend dead"` | DuckDuckGo bot-verification challenge (image CAPTCHA). Not attempted. |
| 10 | WebFetch on Bing | `site:reddit.com "is full stack development cooked"`; `reddit r/webdev "Is frontend dead"` | No thread URLs. First query returned dictionary pages for "is". Second returned only generic Reddit pages (reddit.com home, r/all, Wikipedia). |
| 11 | plain `curl` | `https://www.reddit.com/r/FullStack/comments/1lefxkr/is_full_stack_dead/` (the one thread discovered, see below) | HTTP 200, but the body (8,445 bytes) is a JavaScript proof-of-work bot-verification interstitial, not the thread. Not solved. |
| 12 | plain `curl` | same thread + `.json` | HTTP 403, "blocked by network security" |
| 13 | WebFetch | same thread URL | "Claude Code is unable to fetch from www.reddit.com" |

Decision: Reddit refuses every sanctioned path (WebFetch blocked, WebSearch domain blocked, curl gets 403, a login redirect, or a JS bot challenge). Per the brief ("If a site refuses, accept it and record that"), I stopped there. I did not try other Reddit endpoints (such as per-thread RSS feeds) to find one that slips past the block, because that would be a way around a refusal Reddit has made clear.

---

## Q1. "Is full stack development cooked"

### Takeaway
Zero threads opened. Reddit was unreachable, and web search returned no reddit.com URL for this wording.

### Cited Findings
- Thread records: **none** (0 opened).
- WebSearch `reddit "is full stack development cooked"` returned no Reddit results, only Udemy, InfoWorld, dev.to, Blind and others. The tool's own summary said: "I didn't find a Reddit thread with that exact title." The query was run with WebSearch, so there is no page URL to cite.
- WebSearch `site:reddit.com "full stack" cooked 2025` returned no reddit.com results (Indie Hackers, HN, dev.to, Blind).
- WebSearch with `allowed_domains: ["reddit.com"]` was refused with API error 400, reddit.com "not accessible to our user agent".
- Bing via WebFetch `site:reddit.com "is full stack development cooked"` returned dictionary pages only: [Bing query](https://www.bing.com/search?q=site%3Areddit.com+%22is+full+stack+development+cooked%22).

### Inferences
- The "full stack cooked" wording returned nothing at all, not even mirror hits. That suggests the exact phrase is uncommon as a title, or simply not indexed by the search backend available here. It cannot be told apart from the access block.

### Gaps
- All required fields (title, link, date, subreddit, poster, score, comments, mood, quotes, data cited, conflict of interest) are missing because no thread could be opened.

## Q2. "Is full stack dead"

### Takeaway
One relevant thread was found through a search-result entry on a third-party mirror: r/FullStack, ID 1lefxkr. Its reddit.com URL could not be opened (JS bot challenge, 403, tool block), so it is listed under "Found but not opened" and not counted.

### Cited Findings
- Thread records: **none** (0 opened).
- WebSearch `"is full stack dead" reddit 2025` returned one Reddit-derived entry, a third-party Redlib mirror URL `redlib.hackliberty.org/r/FullStack/comments/1lefxkr/is_full_stack_dead`. The mirror was NOT opened. The canonical URL is [r/FullStack thread 1lefxkr](https://www.reddit.com/r/FullStack/comments/1lefxkr/is_full_stack_dead/), and it returned a JS bot-verification page to plain curl, 403 for `.json`, and a WebFetch block.
- WebSearch `r/webdev "is full stack dead" reddit` returned only mirror listing pages of r/webdev and off-Reddit articles. No thread with this question was found.

### Inferences
- At least one 2025-era thread titled roughly "is full stack dead" exists in r/FullStack. Its post date, score and comments are [Unverified].

### Gaps
- No thread content was read, so mood, quotes, data and conflict of interest are all unknown. The search tool's summary described the post's topic, but that comes from a snippet and the brief bars using it.

## Q3. "Is frontend dead"

### Takeaway
Zero threads opened. This question was the main test case for access: the Reddit search URL from the brief was refused by both curl (403) and WebFetch (tool block).

### Cited Findings
- Thread records: **none** (0 opened).
- [r/webdev search, Top past year](https://www.reddit.com/r/webdev/search/?q=%22Is+frontend+dead%22&restrict_sr=1&sort=top&t=year) refused WebFetch. Its `search.json` form got 403 from plain curl, and its `.rss` form returned 404.
- WebSearch `site:reddit.com "is frontend dead"` returned no reddit.com URLs, only LinkedIn, dev.to and a Substack post.
- DuckDuckGo HTML via WebFetch returned a bot-verification CAPTCHA: [DDG query](https://html.duckduckgo.com/html/?q=site%3Areddit.com+%22is+frontend+dead%22).
- Bing via WebFetch `reddit r/webdev "Is frontend dead"` returned generic Reddit pages only: [Bing query](https://www.bing.com/search?q=reddit+r%2Fwebdev+%22Is+frontend+dead%22).

### Inferences
- None that can be supported by the evidence.

### Gaps
- All fields missing.

## Q4. "Is web development dying"

### Takeaway
Zero threads opened. No reddit.com URL was discovered.

### Cited Findings
- Thread records: **none** (0 opened).
- WebSearch `site:reddit.com "is web development dying"` returned no reddit.com URLs, only Packt, Rasmussen, Clutch, Substack, freeCodeCamp forum, HN, dev.to and vendor blogs.

### Inferences
- None.

### Gaps
- All fields missing.

## Q5. "Is software engineering doomed"

### Takeaway
Zero threads opened. No reddit.com URL was discovered.

### Cited Findings
- Thread records: **none** (0 opened).
- WebSearch `reddit "is software engineering doomed" 2026` returned no reddit.com URLs, only Blind, dev.to, LinkedIn, Substack, Medium and blogs. One blog post appears to discuss r/cscareerquestions second-hand (`singularitymoments.com/content/rcscareerquestions-said-ai-was-just-fancy-autocomplete-they-were-wrong/`). It is not Reddit and was not opened.

### Inferences
- None.

### Gaps
- All fields missing.

## Q6. "Is CS doomed"

### Takeaway
Zero threads opened. The only Reddit-derived hit was a 2024 r/compsci thread on a third-party mirror. It falls outside the 2025-2026 window and was not opened.

### Cited Findings
- Thread records: **none** (0 opened).
- WebSearch `site:reddit.com "is CS doomed"` returned no reddit.com URLs. The single mirror entry (`reddit.rtrace.io/r/compsci/comments/1c9et2p/...`) is labelled by the search result as "Apr 21 '24", so it is out of range and was excluded.
- WebSearch `r/csMajors is CS doomed 2025 thread` returned no reddit.com URLs, only news, Physics Forums, Blind, Slashdot and Built In.

### Inferences
- None.

### Gaps
- All fields missing.

## Q7. "Is the job market getting better"

### Takeaway
Zero threads opened. Searches with this wording mostly surfaced Blind threads, not Reddit.

### Cited Findings
- Thread records: **none** (0 opened).
- WebSearch `r/cscareerquestions "is the job market getting better"` returned no reddit.com URLs. The results were mostly teamblind.com posts with near-identical titles, such as "is the job market getting any better", "is swe hiring actually coming back or are we coping" and "hows the job market compared to last year". Those are not Reddit and were not opened.
- WebSearch with `allowed_domains: ["reddit.com"]` for "is the job market getting better 2026" was refused with API error 400.

### Inferences
- None about Reddit sentiment.

### Gaps
- All fields missing.

## Q8. "Is the market recovering 2026"

### Takeaway
Zero threads opened. No reddit.com URL was discovered. Results were blogs and recruiter or career-site content.

### Cited Findings
- Thread records: **none** (0 opened).
- WebSearch `"is the market recovering" 2026 reddit cscareerquestions` returned no reddit.com URLs, only dev.to, Simplify, Dice, Toptal, a UMass Lowell career blog, slategit.com and a Lemmy post.

### Inferences
- None about Reddit sentiment.

### Gaps
- All fields missing.

---

## Found but not opened (not counted)

| Question | URL | Title | How found | Why not opened |
|---|---|---|---|---|
| Q2 | https://www.reddit.com/r/FullStack/comments/1lefxkr/is_full_stack_dead/ | "is full stack dead" (exact title, casing and punctuation not confirmed; taken from the URL slug) | WebSearch `"is full stack dead" reddit 2025` returned a third-party mirror URL with this post ID. The canonical reddit.com URL was built from that ID. The mirror itself was not opened. | curl: HTTP 200 JS bot-verification interstitial (not solved). `.json`: 403 "blocked by network security". WebFetch: "unable to fetch from www.reddit.com". |

Excluded sightings: r/webdev "Monthly Getting Started / Web Dev Career Thread" (ID 1jottmd, seen as a mirror URL) is off-topic for all 8 questions. r/compsci 1c9et2p is from April 2024, outside the window.

## Per-question tally

| Q | Question | Threads opened | Hopeful | Doom | Mixed | Threads citing real data | Found but not opened | Note |
|---|---|---|---|---|---|---|---|---|
| 1 | Is full stack development cooked | 0 | 0 | 0 | 0 | 0 | 0 | Fewer than 3 relevant threads: none reachable |
| 2 | Is full stack dead | 0 | 0 | 0 | 0 | 0 | 1 | Fewer than 3: none reachable |
| 3 | Is frontend dead | 0 | 0 | 0 | 0 | 0 | 0 | Fewer than 3: none reachable |
| 4 | Is web development dying | 0 | 0 | 0 | 0 | 0 | 0 | Fewer than 3: none reachable |
| 5 | Is software engineering doomed | 0 | 0 | 0 | 0 | 0 | 0 | Fewer than 3: none reachable |
| 6 | Is CS doomed | 0 | 0 | 0 | 0 | 0 | 0 | Fewer than 3: none reachable |
| 7 | Is the job market getting better | 0 | 0 | 0 | 0 | 0 | 0 | Fewer than 3: none reachable |
| 8 | Is the market recovering 2026 | 0 | 0 | 0 | 0 | 0 | 0 | Fewer than 3: none reachable |
| | **Total** | **0** | 0 | 0 | 0 | 0 | 1 | Target was 24-40 |

## Methods that worked / failed

Worked:
- Nothing worked for opening Reddit threads.
- WebSearch, with no domain filter, did run, but it returned almost no reddit.com URLs. It found one canonical thread ID indirectly, through a mirror URL in a result list.

Failed (each one a refusal by the site or tool, not a transient error):
- Reddit `search.json` via plain curl: 403 "blocked by network security".
- Reddit thread `.json` via plain curl: 403 "blocked by network security".
- Reddit thread HTML via plain curl: 200, but the body is a JS proof-of-work bot challenge. Not solved.
- old.reddit.com (search and `.json`) via plain curl: 302 to a login wall.
- Reddit `search.rss` via plain curl: 404 "Not Found".
- WebFetch on any www.reddit.com URL: "Claude Code is unable to fetch from www.reddit.com".
- WebSearch `allowed_domains: ["reddit.com"]`: API 400, domain "not accessible to our user agent".
- WebSearch `site:reddit.com ...`: the operator was effectively ignored and no reddit.com URLs came back.
- DuckDuckGo HTML via WebFetch: bot-verification CAPTCHA.
- Bing via WebFetch: quoted-phrase and `site:` queries came back degraded (dictionary or generic Reddit pages).

Not attempted, because the brief forbids them: browser User-Agent spoofing, third-party Reddit front-ends or mirrors (Redlib instances appeared in results), Wayback or archive.today, scraping services, logging in or the OAuth API, and solving bot challenges.

Possible ways forward, for the coordinator or user to decide:
1. A human runs the 8 searches in a logged-out browser and pastes thread URLs. They could also export each thread's `.json` from the browser and save it locally for reading.
2. Explicit user authorization for a sanctioned Reddit API client (OAuth app). That needs an account, so it is outside this brief's read-only, no-login rule.
3. Off-Reddit sources that the search results showed carry the same questions: Blind, dev.to, Hacker News and freeCodeCamp forum threads. This would change the scope of Section B and was not done.
