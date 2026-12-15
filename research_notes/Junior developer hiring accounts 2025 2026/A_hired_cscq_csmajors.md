# First-person "I got hired" accounts — junior/new-grad SWE, r/cscareerquestions + r/csMajors (+ all-Reddit, first five phrases), Jan 2025 – Dec 14 2026

(Final. Reddit blocked; Hacker News used instead per coordinator. 12 confirmed HN entries.)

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

### E8 — karthik_jain (HN)
- Link: https://news.ycombinator.com/item?id=45004248
- Post date: 2025-08-24
- Venue: Hacker News (Ask HN), 1 point, 0 comments
- Username: karthik_jain
- Exact title: "Ask HN: Advice for a new grad starting as a Software Engineer at a startup"
- Role: "Software Engineer 1" (first role)
- Company type: startup
- Location: not stated
- How they got the interview: not stated
- # applications / # interviews: not stated
- LeetCode-style: not stated
- Stack: not stated (mentions "casual 'vibe-coding' to sharpen my skills")
- What they think got them hired: not stated
- Quote: "about to start my first role as a Software Engineer 1 at a startup"
- Found via: title search, ask_hn stories containing "new grad" (2025-01-01 to 2026-12-14)

### E9 — TheRegularOne (HN)
- Link: https://news.ycombinator.com/item?id=46814599
- Post date: 2026-01-29
- Venue: Hacker News (Ask HN), 50 points, 28 top-level comments
- Username: TheRegularOne
- Exact title: "Ask HN: Junior getting lost"
- Role: junior dev
- Company type: not stated
- Location: not stated
- How they got the interview: not stated
- # applications / # interviews: not stated
- LeetCode-style: not stated
- Stack: not stated (college taught design patterns / domain-application-infrastructure layering; OP reply mentions older colleagues who have "seen C and C++")
- What they think got them hired: not stated
- Hire timing: "recently graduated ... and started working" (exact start date not stated; approx. late 2025 / Jan 2026)
- Quote: "I have recently graduated from a college and started working as a junior dev"
- Found via: title search, ask_hn stories containing "junior"

### E10 — jamboca (HN)  [flag: data engineering, not SWE proper]
- Link: https://news.ycombinator.com/item?id=43033121
- Post date: 2025-02-13
- Venue: Hacker News (Ask HN), 1 point, 2 comments
- Username: jamboca
- Exact title: "Ask HN: Starting as a junior data engineer tips?"
- Role: junior data engineer ("my first real job")
- Company type: not stated ("a health tech company"; size not stated)
- Location: remote ("starting soon remotely"); geography not stated
- How they got the interview: not stated
- # applications / # interviews: not stated
- LeetCode-style: not stated
- Stack: not stated ("some experience in this kind of data stuff but not in the specific technologies of the company")
- What they think got them hired: not stated
- Later post by same user (2025-08-19, https://news.ycombinator.com/item?id=44955858) "Ask HN: Raising high level vision concerns as a junior, internal org takeover?" — consistent with being employed as a junior
- Quote: "starting soon remotely as a junior data engineer at a health tech company"
- Found via: title search, ask_hn stories containing "junior"

### E11 — milotek (HN)  [flag: degree apprenticeship (UK), poster aged 17; offer not yet accepted at posting]
- Link: https://news.ycombinator.com/item?id=43261824
- Post date: 2025-03-05
- Venue: Hacker News (Ask HN), 4 points, 5 top-level comments
- Username: milotek
- Exact title: "Ask HN: Which offer should I take - 18 years old."
- Role: Software Engineering degree apprenticeship (work + degree), "£23,000 starting salary"
- Company type: non-tech company (BBC — poster: "very household name, but not very associated with tech")
- Location: London or Manchester (not yet assigned)
- How they got the interview: not stated
- # applications: not stated ("Out of 1000+ candidates, I was one of the lucky 7!" — candidate pool, not the poster's applications); # interviews: not stated (mentions "the technical interview")
- LeetCode-style: not stated (a "technical interview" is mentioned, format not described)
- Stack: not stated
- What they think got them hired: not stated ("amazing as I thought I completely failed the technical interview")
- Outcome: weighing apprenticeship vs university; OP reply: "if I get a London role I will take it 100%"
- Quote: "Out of 1000+ candidates, I was one of the lucky 7!"
- Found via: title search, ask_hn stories containing "offer"

### E12 — taniquetil (HN)
- Link: https://news.ycombinator.com/item?id=47183118
- Post date: 2026-02-27
- Venue: Hacker News (Ask HN), 2 points, 0 comments
- Username: taniquetil
- Exact title: "Ask HN: How to best use time before starting a SWE job?"
- Role: SWE (new grad, "soon-to-be junior SWE"), starting summer 2026
- Company type: not stated (a "quant firm"; size not given)
- Location: not stated
- How they got the interview: not stated
- # applications / # interviews: not stated
- LeetCode-style: not stated
- Stack: not stated (considering C++/Rust; says they do not use Claude Code/Codex/Copilot)
- What they think got them hired: not stated
- Quote: "accepted a SWE offer at quant firm, starting in the summer"
- Found via: title search, ask_hn stories containing "starting"

## SUMMARY TABLE (confirmed entries; all Hacker News, none Reddit)

| # | User | Date | Link | Role | Company type | Location | How | Apps | Interviews | LeetCode | Flag |
|---|---|---|---|---|---|---|---|---|---|---|---|
| E1 | aroy21 | 2025-09-04 | https://news.ycombinator.com/item?id=45131312 | new grad SDE, Amazon Robotics | big tech | Austin | internship return offer | not stated | not stated | not stated | |
| E2 | sspehr | 2026-07-13 | https://news.ycombinator.com/item?id=48896372 | new grad, Amazon | big tech | not stated | not stated (likely return offer, see entry) | not stated | not stated | not stated | undecided vs masters |
| E3 | yogorenapan | 2026-02-26 | https://news.ycombinator.com/item?id=47173763 | new grad | not stated | not stated | not stated / 2nd offer "unprompted" | "8 applications" | not stated | not stated | |
| E4 | chrisnight | 2025-08-10 | https://news.ycombinator.com/item?id=44859204 | new grad, 2 offers (1 FAANG) | big tech | not stated | not stated | not stated | not stated | not stated | |
| E5 | greygoo222 | 2026-06-23 | https://news.ycombinator.com/item?id=48642400 | new grad, 2 offers | not stated | not stated | cold apply | "~100 jobs in total" | first rounds from "10%" of cold apps | not stated | declined both offers |
| E6 | NossaSra | 2026-12-07 | https://news.ycombinator.com/item?id=50790921 | software job | not stated | not stated | other (networking) | not stated | not stated | not stated | bootcamp → degree, age 32 |
| E7 | aladov | 2026-06-30 | https://news.ycombinator.com/item?id=48733863 | builds AI agents | startup | not stated | not stated | not stated | not stated | not stated | single-comment acct, self-promo |
| E8 | karthik_jain | 2025-08-24 | https://news.ycombinator.com/item?id=45004248 | Software Engineer 1 | startup | not stated | not stated | not stated | not stated | not stated | |
| E9 | TheRegularOne | 2026-01-29 | https://news.ycombinator.com/item?id=46814599 | junior dev | not stated | not stated | not stated | not stated | not stated | not stated | |
| E10 | jamboca | 2025-02-13 | https://news.ycombinator.com/item?id=43033121 | junior data engineer | not stated (health tech) | remote | not stated | not stated | not stated | not stated | data eng, not SWE |
| E11 | milotek | 2025-03-05 | https://news.ycombinator.com/item?id=43261824 | SWE degree apprenticeship | non-tech company (BBC) | London or Manchester | not stated | not stated | not stated ("the technical interview") | not stated | age 17, apprenticeship |
| E12 | taniquetil | 2026-02-27 | https://news.ycombinator.com/item?id=47183118 | SWE (new grad) | not stated (quant firm) | not stated | not stated | not stated | not stated | not stated | |

Count: 12 confirmed first-person accounts (9 core new-grad/junior SWE: E1–E6, E8, E9, E12; 3 flagged: E7, E10, E11). Target of 20–25 NOT met.

## Takeaway / Inferences / Gaps (for report writer)

### Takeaway
Reddit (the assigned source) could not be opened by any permitted route, so this file holds zero Reddit entries. On Hacker News, first-person 2025–26 junior/new-grad hiring accounts exist but are rare and thin: 12 found; most leave role, location, application counts and interview format "not stated".

### Cited findings (patterns across entries)
- Internship/return-offer route into big tech: aroy21 (Amazon return offer) — https://news.ycombinator.com/item?id=46617199 ; sspehr (Amazon new-grad offer; earlier "Currently SDE intern at Amazon") — https://news.ycombinator.com/item?id=48896372 , https://news.ycombinator.com/item?id=46884693
- Low application counts for those who succeeded: "8 applications" (yogorenapan) — https://news.ycombinator.com/item?id=47173763 ; "~100 jobs" with ~10% first-round rate, "both from cold applications" (greygoo222) — https://news.ycombinator.com/item?id=48642400
- Same posts contrast with peers: yogorenapan's friend "has done 300 applications and a couple dozen interviews with no offer" — https://news.ycombinator.com/item?id=47173763
- Projects credited for getting past resume screens: chrisnight ("toy operating system", "confirmed by my hiring manager") — https://news.ycombinator.com/item?id=44859204 ; hackathons and a bug bounty credited by yogorenapan — https://news.ycombinator.com/item?id=45224672 , https://news.ycombinator.com/item?id=44935083
- Networking credited: NossaSra ("networked my way into") — https://news.ycombinator.com/item?id=50790921
- Non-traditional paths: bootcamp → years of failed search → CS degree → job (NossaSra) — https://news.ycombinator.com/item?id=50817099 ; "zero technical background" hire to build AI agents (aladov) — https://news.ycombinator.com/item?id=48733863 ; UK degree apprenticeship, "one of the lucky 7" of "1000+ candidates" (milotek) — https://news.ycombinator.com/item?id=43261824
- No entry states whether interviews were LeetCode-style; only greygoo222 comments generally that "Leetcode/hackerrank problems aren't that high variance" — https://news.ycombinator.com/item?id=48642453

### Inferences
- HN skews senior: the ten A1 phrases mostly returned veterans' 1990s–2010s anecdotes; junior accounts surfaced mainly through Ask HN titles and "I'm a new grad"-style self-identification queries.
- Survivorship: HN accounts here skew toward fast successes (8 / ~100 applications) and big tech return offers; they are not representative of the typical search.

### Gaps
- Reddit r/cscareerquestions and r/csMajors: no thread could be opened (see Access log). All Reddit-specific fields (subreddit, Reddit username, created_utc) are therefore missing.
- Application/interview counts, LeetCode format, stack and location are "not stated" in most HN entries.
- Outcomes after posting (did sspehr take Amazon? did greygoo222 get a better offer? did milotek take the BBC role?) are not stated in anything opened.

## Borderline / excluded (opened, NOT counted)
- shaanuknow — 2026-04-25 — https://news.ycombinator.com/item?id=47903165 — "After 5000 applications, 1000s of rejections got an offer – tech UK"; text: "The number crossed more than 5000"; role and seniority not stated (details only in a YouTube video, not watched). Excluded: not confirmed junior SWE.
- mirawelner — 2025-04-16 — https://news.ycombinator.com/item?id=43699948 (own blog https://mirawelner.com/posts/how_i_got_job.html) — 2022 CS&E grad, ~2.5 yrs at a startup, resumes "probably 200 to 300?", networking (BioBreakfast, board meeting) → contractor at a university biotech lab. Excluded: not entry-level, not SWE title.
- khanmaria — 2026-06-01 — https://news.ycombinator.com/item?id=48353672 — "My first job out of college has been remote" (junior); hire date not stated.
- ynliPbqM — 2025-11-18 — https://news.ycombinator.com/item?id=45971132 — CS PhD with verbal full-time ML research offer at a major bank; research role, not junior SWE.
- gnarlouse — 2025-11-27 — https://news.ycombinator.com/item?id=46073726 — "I just got hired" via a reference; seniority not stated (history suggests experienced).
- ahmedelalaoui — 2025-08-06 — https://news.ycombinator.com/item?id=44809924 — recent grad, first job "as a junior SEO person for a small startup" after "a year of searching"; not SWE.
- megadopechos — 2025-02-22 — https://news.ycombinator.com/item?id=43139541 — "not even done with my first year of my first software engineering job"; hire date likely 2024, not stated.
- usernamed7 — 2025-08-30 — https://news.ycombinator.com/item?id=45073589 — 450+ applications, hired as software architect; senior (15 YOE), excluded.
- Awesomedonut (2025-09) — self-described "new grad/junior dev" but posted job-seeking ads Sept–Nov 2025; no hire account.
- Meta-threads opened, no junior accounts inside: 48762357, 48033457, 45570201, 45224171 ("who got hired via HN" threads); 43612448, 45870863, 45261848, 48470152, 46384780, 47928828, 45073589.

## Found but not opened (Reddit — NOT counted)
- https://www.reddit.com/r/csMajors/comments/1hmsul4/finally_got_an_offer_my_advice/ — "Finally got an offer, my advice" (title from URL slug; ID suggests late Dec 2024, so likely outside window)
- https://www.reddit.com/r/cscareerquestions/comments/1iwwxx2/interview_discussion_february_24_2025/ — "Interview Discussion - February 24, 2025" (daily megathread)
- Titles seen only in WebSearch summaries of mirror pages, with no reddit.com URL: "Finally got job offer but it's COBOL"; "Got an offer from Meta - here are my tips"; "Finally got a offer!"; "Accepted new grad offer but not able to get my degree before start date (Masters)?"

## Search methods — worked / failed
- FAILED (Reddit): curl to search pages and thread HTML (JS bot check); search.json / thread .json / api.reddit.com (403 "blocked by network security"); old.reddit.com (302 to login); .rss (429, then 404 after waiting); WebFetch (refuses reddit.com); WebSearch allowed_domains reddit.com (400 not accessible); site:reddit.com WebSearch (returns only third-party mirrors, not opened per rules). No UA spoofing, mirrors, caches or archives used.
- WORKED (HN Algolia API, plain curl, all HTTP 200):
  - Ten A1 phrases × comment/story × search/search_by_date, 2025-01-01..2026-12-14 (40 requests) — yielded E1 only directly; most hits off-topic or senior.
  - Supplementary comment queries: "as a new grad" offer, "I graduated" offer 2025, "class of 2025", "return offer", "landed a junior", "entry level" "got an offer", "hundreds of applications" offer, "just got hired", "got my first offer", "signed an offer", "received an offer" new grad, "junior developer" "got the job", "junior role" hired, "new grad" "accepted", "I'm a new grad", "I am a new grad", "recent grad" offer, "just graduated" offer, "started my first job", "my first job out of college", "junior dev here", "graduated in 2025", "graduated in 2024", "bootcamp" "got hired", "self-taught" "got hired", "first developer job", "first dev job", "first SWE job", "got two offers", "got 2 offers", "just accepted", "starting my first", "I start next", "got the job", "I landed a", "finally landed".
  - Ask HN title searches: offer, first job, new grad, junior, graduate, starting, first week, new job, my first, accepted, landed; story titles containing "hired".
  - Each candidate opened via https://hn.algolia.com/api/v1/items/ID; author histories via search_by_date?tags=author_NAME for context (contact details in "Who wants to be hired" posts deliberately not recorded).
  - WebFetch + curl of one linked personal blog (mirawelner.com) — worked.
