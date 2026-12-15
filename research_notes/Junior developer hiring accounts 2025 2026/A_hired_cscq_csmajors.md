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

## ENTRIES (draft, HN) — each opened via https://hn.algolia.com/api/v1/items/ID (full text + replies read)

### E1 — aroy21 (HN)
- Link: https://news.ycombinator.com/item?id=45131312 (follow-up post by same user: https://news.ycombinator.com/item?id=46617199)
- Post date: 2025-09-04 (follow-up 2026-01-14)
- Venue: Hacker News (Ask HN) — not Reddit
- Username: aroy21
- Exact title: "Ask HN: Career advice after graduating undergrad" (follow-up: "Ask HN: Amazon Robotics SDE – new grad expectations?")
- Role: new grad SWE/SDE at Amazon; follow-up says the return offer is "for an Amazon Robotics sde role"
- Company type: big tech
- Location: Austin ("my role is in Austin", 46617199)
- How they got the interview: internship return offer ("I recently got a return offer from my internship")
- # applications: not stated; # interviews: not stated
- LeetCode-style interviews: not stated
- Stack: not stated (EE student "with more of a cs focus"; "4 swe internships the past 3 years")
- What they think got them hired: not stated explicitly; context given is 4 SWE internships and the Amazon internship
- Outcome: in 45149582 (2025-09-06) says "what I decided on ... is to take the job offer"
- Quote: "After the summer, I got inclined a return offer." (typo as written)
- Found via: Algolia phrase "new grad offer" (story) and supplementary "return offer" (story)

### E2 — sspehr (HN)
- Link: https://news.ycombinator.com/item?id=48896372
- Post date: 2026-07-13
- Venue: Hacker News (Ask HN), 29 points, 67 top-level comments
- Username: sspehr
- Exact title: "Ask HN: Should I do a CS masters at Cambridge or start as a new grad at Amazon?"
- Role: new grad at Amazon (exact title not stated)
- Company type: big tech
- Location: not stated (OP reply: "would prefer living in the location for which I've got the Amazon offer")
- How they got the interview: not stated in the thread. [Context, same user, 2026-02-04 "Who wants to be hired?" post https://news.ycombinator.com/item?id=46884693: "Currently SDE intern at Amazon" — so likely an internship return offer, but the thread itself does not say so]
- # applications / # interviews: not stated
- LeetCode-style: not stated
- Stack (from same user's 46884693 post): "AWS, Python, JS, Java, C, Docker, SQL, LLVM, Infra as Code, CI/CD, AI compilers (TVM etc.), Agentic systems"
- What they think got them hired: not stated
- Outcome: undecided at time of posting (offer vs Cambridge masters). OP edit: Reddit commenters "14 out of 15" said take the job; HN's first 3 said do the masters.
- Quote: "would prefer living in the location for which I've got the Amazon offer"
- Found via: supplementary query "as a new grad" offer (story)

### E3 — yogorenapan (HN)
- Link: https://news.ycombinator.com/item?id=47173763
- Post date: 2026-02-26
- Venue: Hacker News comment in thread "Layoffs at Block" (story 47172119)
- Username: yogorenapan
- Exact thread title: "Layoffs at Block"
- Role: new grad (role/title not stated)
- Company type: not stated
- Location: not stated
- How they got the interview: not stated for first offer; second offer came "unprompted" (i.e., employer approached — counts as "other (unsolicited offer)"; exact channel not stated)
- # applications: "8 applications"; # interviews: not stated
- LeetCode-style: not stated
- Stack: not stated in this comment. Same user, 2025-09-12 (https://news.ycombinator.com/item?id=45224672): won hackathons "with just CP-SAT & Linear Programming which led to my first jobs"
- What they think got them hired: hackathon wins (45224672) and a high-school bug bounty that made "getting internships really easy, which in turn also made getting a job much easier" (https://news.ycombinator.com/item?id=44935083, 2025-08-17)
- Contrast given: a friend from the same university "has done 300 applications and a couple dozen interviews with no offer"
- Quote: "I'm a new grad and got my first offer after 8 applications"
- Found via: supplementary query "got my first offer"

### E4 — chrisnight (HN)
- Link: https://news.ycombinator.com/item?id=44859204 (follow-up https://news.ycombinator.com/item?id=44860133)
- Post date: 2025-08-10
- Venue: HN comment, thread "Goodbye, Six-Figure Tech Jobs. Young Coders Seek Work at Fast-Food Joints" (story 44854263)
- Username: chrisnight
- Role: new grad; "got 2 offers (1 FAANG)"; role titles not stated
- Company type: big tech (one of the two offers is FAANG; which one was accepted is not stated)
- Location: not stated
- How they got the interview: not stated (says projects got resume past screening; channel not named)
- # applications / # interviews: not stated
- LeetCode-style: not stated (a reply urged LeetCode; chrisnight did not say what interviews involved)
- Stack: not stated; key project = a toy operating system
- What they think got them hired: projects — "specifically my toy operating system"; "presumably got me past resume screenings (confirmed by my hiring manager)"; follow-up: hard part is "the application-to-interview ratio", not interview-to-offer
- Quote: "My projects (specifically my toy operating system) got me my offers."
- Found via: supplementary query "as a new grad" offer

### E5 — greygoo222 (HN)
- Link: https://news.ycombinator.com/item?id=48642400
- Post date: 2026-06-23
- Venue: HN comment, thread "Jobs and Software Is Fucked" (story 48635112)
- Username: greygoo222
- Role: new grad (titles not stated); "background in ML and agentic systems"
- Company type: not stated
- Location: not stated
- How they got the interview: cold apply ("both from cold applications")
- # applications: "~100 jobs in total"; interviews: "first round interviews from 10% of the ones I cold applied to"
- LeetCode-style: not stated for own interviews (separate comment 48642453 says "Leetcode/hackerrank problems aren't that high variance, dedicate a weekend studying")
- Stack: ML and agentic systems
- What they think got them hired: not stated explicitly; notes resume "isn't outstanding. No big tech or frontier lab internships, no published papers, no unicorn startup"
- Outcome: turned both offers down (roles not interesting enough; "170k base"); in final rounds elsewhere at time of posting
- Quote: "It took me about three weeks to get two offers, both from cold applications."
- Found via: supplementary query "I'm a new grad"

### E6 — NossaSra (HN)
- Link: https://news.ycombinator.com/item?id=50790921 ; second account https://news.ycombinator.com/item?id=50817099
- Post date: 2026-12-07 (second: 2026-12-09)
- Venue: HN comments, threads "I randomly started caring about coconut water" (story 50716851) and "Ask HN: I'm burned out"
- Username: NossaSra
- Role: software job (title not stated); "somewhat of a dream job (chill and well paid but not FAANG)"
- Company type: not stated ("not FAANG")
- Location: not stated
- How they got the interview: other (networking — "networked my way into")
- # applications / # interviews: not stated ("struggled to land offers for years")
- LeetCode-style: not stated
- Stack: not stated
- What they think got them hired: networking; path = bootcamp, then years of failed searching, then a full CS degree (graduated 2025), age 32
- Hire timing: "now at the 1-year mark" as of 2026-12-09 → hired roughly late 2025 (approx.)
- Quote: "I graduated in 2025 and networked my way into somewhat of a dream job"
- Found via: supplementary query "graduated in 2025"

### E7 — aladov (HN)  [flag: single-comment account; comment also promotes the poster's own app]
- Link: https://news.ycombinator.com/item?id=48733863
- Post date: 2026-06-30
- Venue: HN comment, thread "Ask HN: How to use AI to learn faster but effectively?" (story 48719671)
- Username: aladov
- Role: hired "to help them build AI agents" (title not stated); "with zero technical background"
- Company type: startup ("a tech startup")
- Location: not stated
- How they got the interview: not stated
- # applications / # interviews: not stated
- LeetCode-style: not stated
- Stack: Claude Code; built several apps; AI agents
- What they think got them hired: not stated explicitly; context = self-taught since start of 2026 by building apps with Claude Code
- Quote: "i just got hired by a tech startup to help them build AI agents"
- Found via: supplementary query "just got hired"
