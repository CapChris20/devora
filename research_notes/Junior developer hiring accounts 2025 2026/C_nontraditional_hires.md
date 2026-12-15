# Non-traditional junior/entry-level developer hires (2025-2026): first-person accounts

(Working notes - being filled incrementally. Research date: 2026-12-14.)

## Access log (methods tried)
- 2026-12-14: WebFetch of https://www.reddit.com/r/csMajors/search/?q=%22low+GPA%22+offer&restrict_sr=1&sort=top&t=year -> tool error "unable to fetch from www.reddit.com". FAILED.
- 2026-12-14: plain curl (no custom User-Agent) to www.reddit.com/r/csMajors/search.json -> HTTP 403; www.reddit.com/r/csMajors/top.json -> HTTP 403; www.reddit.com thread .json -> HTTP 403. FAILED.
- 2026-12-14: plain curl to old.reddit.com/r/csMajors/search -> HTTP 302 redirect to old.reddit.com/login/?reason=lor2 (login wall). Not followed (read-only, no login). FAILED.
- Conclusion: Reddit (all subreddits, search pages, thread pages, .json) is not readable from this environment without spoofing/logging in/mirrors, all of which are prohibited. Reddit threads found via WebSearch are listed under "Found but not opened" and NOT counted. Coordinator confirmed (2 other researchers): Reddit blocked by every allowed route; switched to HN, DEV Community, Blind.
- WebSearch results for Reddit phrases returned mostly third-party Reddit mirrors (redlib.*, *.hf.space, lr.in.psf.lt) - NOT opened (prohibited).
- Hacker News: Algolia API (hn.algolia.com/api/v1/search, /items/ID) via plain curl -> HTTP 200. WORKS. Note: "&numericFilters=created_at_i>..." must be URL-encoded (%3E) or returns HTTP 400.
- DEV Community: dev.to/search/feed_content returned empty results ({"result":[]}) -> FAILED. Public API dev.to/api/articles?tag=X&per_page=1000&page=N WORKS (occasional "Retry later" rate limit; retried with sleeps). Pulled tags: career (pages 1-31, back to 2025-04-19), selftaught, bootcamp, firstjob, jobsearch, codenewbie, hired, juniordeveloper, junior, newgrad, jobhunting, jobs, careerchange, careeradvice, techcareers, interview, 100daysofcode, womenintech. Filtered titles with a first-person-hire regex, then opened each candidate via dev.to/api/articles/ID (full body_markdown) + dev.to/api/comments?a_id=ID.
- freeCodeCamp forum (Discourse): forum.freecodecamp.org/search.json?q=... "after:2025-01-01" WORKS (HTTP 200).
- Blind: WebFetch of teamblind.com/search/gpa loaded a list of titles without login (previews truncated with "Read more").

## Accounts (counted - each opened and read)

### C1 - dj29 (DEV Community)
- Link: https://dev.to/dj29/how-i-got-a-job-offer-as-a-fresher-in-an-ai-fearing-market-without-leetcode-or-club-leaderships-2gig
- Post date: 2026-08-20 | Source: DEV Community (dev.to) | Username: dj29 | Found via: dev.to API tag=career, title filter
- Thread title: "How I Got a Job Offer as a Fresher in an AI-Fearing Market — Without LeetCode or Club Leaderships on My Resume"
- Role: fresher job offer (exact title not stated) | Company: Simform (company type: not stated in post) | Location: India (campus placement; "atleast in India" in author's comment)
- GPA: CPI 8.28 on a 10-point scale (dipped 8.52 -> 8.13 in sem 4) - not a sub-3.0 case | School type: B.Tech college (tier not stated)
- LeetCode-style interviews: yes - "once I cleared the DSA round for the first time" (round 2 was DSA); his non-traditional angle is no LeetCode profile/no club leadership on resume
- Channel: other (on-campus placement drive; "Simform came to campus on a Saturday"; TPO told him to stop sitting for drives)
- Applications/interviews: ~300 competitors for on-campus placements; counts of own applications not stated
- Stack: not stated for job; portfolio projects in MERN (ShelfTalk), Flutter, .NET
- How hired (own words, paraphrased closely): Resume kept getting filtered out until he added a DEV/GitHub "Finish-Up-A-Thon" Top 10 of 500+ placement and a DEV Trusted Member badge; "With just two changes to my resume, it started getting shortlisted," then cleared DSA, tech and HR rounds at Simform's campus drive.
- Credits: projects + hackathon/challenge win + community recognition on DEV ("It was proof — projects, a win, a badge"); professor's advice to hide a bad internship
- Quote: "So was it LeetCode? No."
- Hire year: 2026 (placement season; post Aug 2026)

### C2 - stevengdev (DEV Community)
- Link: https://dev.to/stevengdev/from-automotive-technician-to-junior-software-developer-my-4-year-coding-journey-1bp4
- Post date: 2026-10-15 | Source: DEV Community | Username: stevengdev | Found via: dev.to API tag=careerchange/career, title filter
- Thread title: "From Automotive Technician to Junior Software Developer: My 4+ Year Coding Journey"
- Role: Junior Developer | Company: Joy of Coding Academy (his own coding academy; company type not stated) | Location: not stated
- GPA: not stated | School type: bootcamp (Freemote freelance web-dev bootcamp, then Joy of Coding Academy from Nov 2023); career changer from automotive technician
- LeetCode-style interviews: not stated
- Channel: other (internal application at his academy after ~6-month internship there - closest to internship return offer)
- Applications/interviews: not stated | Stack: not stated (Git branches/PRs mentioned)
- How hired: After an internship at the academy where he worked tickets, PRs and code reviews on two projects, "My application for the Junior Developer position within the Joy of Coding Academy was approved." He notes he has NOT yet landed an external junior job.
- Credits: persistence over 4+ years; internship giving real workflow experience
- Quote: "slow progress is still progress."
- Hire year: 2026. CAVEAT: internal role at his own training provider, not an external employer.

### C3 - infoinlet1 (DEV Community)
- Link: https://dev.to/infoinlet1/how-i-landed-a-dev-job-with-no-degree-4b74
- Post date: 2026-10-20 | Source: DEV Community | Username: infoinlet1 | Found via: dev.to API tag=career, title filter
- Thread title: "How I landed a dev job with no degree"
- Role: "a job writing software" (title not stated) | Company type: not stated | Location: not stated
- GPA: not stated | School type: no degree; self-taught + "enough of a bootcamp to get a bootcamp line on my résumé"
- LeetCode-style interviews: not stated ("Not one interviewer asked about my LeetCode")
- Channel: not stated | Applications/interviews: not stated ("I got rejected by plenty of" automated filters)
- Stack: not stated (built a booking tool for a small business)
- How hired: Certificates/LeetCode/bootcamp line "got me nothing"; what worked was a live booking tool for a small business - in the interview he told the story of fixing a real double-booking race condition, "and I watched the question evaporate."
- Credits: shipping a real app used by a stranger and keeping it running ("war stories"), not substitute credentials
- Quote: "a degree is not the thing employers want."
- Hire year: NOT STATED/UNCLEAR ("I've had one for a while now") - may predate 2025. CAVEAT: highly formulaic writing ("The rule:" callouts); author posts many generic career articles - treat as lower-confidence.
- **EXCLUDED FROM COUNT - self-contradictory across the author's own posts.** His 2026-10-13 post (https://dev.to/infoinlet1/from-0-to-my-first-dev-job-in-6-months-no-cs-degree-33if) says "Last week I signed my first dev job offer" after six months and that he bought neither a bootcamp nor a course. One week later (2026-10-20) he says he has had the job "for a while now", searched "for about a year", and "enrolled in enough of a bootcamp". Both posts tell the same salon/booking-tool race-condition story. This looks like generated content and is not a reliable first-person account.

### C4 - rich_park (DEV Community; two posts, counted once)
- Links: https://dev.to/rich_park/self-taught-no-bootcamp-first-dev-job-exactly-what-i-did-db9 (2025-08-02) and https://dev.to/rich_park/i-got-my-first-dev-job-i-was-not-ready-4171 (2025-07-19)
- Post date: 2025-08-02 (how-hired post) | Source: DEV Community | Username: rich_park | Found via: dev.to API tag=career + WebSearch (site dev.to)
- Thread title: "Self-Taught, No Bootcamp, First Dev Job: Exactly What I Did"
- Role: first dev job (title not stated) | Company type: not stated (post says "Big corporate IT company") | Location: not stated (was learning English alongside JavaScript)
- GPA: not stated | School type: self-taught, no bootcamp ("I couldn't afford it")
- LeetCode-style interviews: yes ("Technical rounds hit next. Algorithms. Data structures."; drilled LeetCode)
- Channel: cold apply ("Hundreds of applications. Silence.")
- Applications/interviews: "Hundreds of applications"; "around forty interviews" before recognizing patterns; offer "Almost two years in"
- Stack: JavaScript (company used Kafka/Lambda per his first-job post)
- How hired: Padded his resume ("framed my self-study as 'experience'") which "got me callbacks," learned recruiter language, drilled DSA patterns daily with pen and notebook, applied in focused waves adjusting resume every two weeks.
- Credits: resume padding (explicitly "not advice"), DSA pattern drills, recruiter language, Discord communities; "Projects rarely get you hired."
- Quote: "Almost two years in, I got my first offer."
- Hire year: UNCLEAR - July 2025 post says it took him "a year" to learn to give standup updates, implying the hire was ~2024 or earlier.

### C5 - gsphillipsjr (freeCodeCamp forum)
- Link: https://forum.freecodecamp.org/t/if-theres-a-will-theres-way/730015 (post #1; follow-up advice in post #5)
- Post date: 2025-01-15 | Source: freeCodeCamp forum (Career Advice) | Username: gsphillipsjr | Found via: forum.freecodecamp.org/search.json ("got hired"/"first job" after:2025-01-01)
- Thread title: "If there's a will, there's way"
- Role: full stack software developer (full time) | Company type: not stated (a buyer that purchased the IP of two of his apps) | Location: not stated
- GPA: not stated | School type: self-taught (freeCodeCamp since 2021); career changer (woodshop/"prior experience in the industry related to my new employer"), "nearly 35 years old"
- LeetCode-style interviews: not stated
- Channel: other (company reached out after he posted app demo clips on LinkedIn; it bought his apps' IP and hired him)
- Applications/interviews: not stated
- Stack: Unity (published app), React Native (nearly published app)
- How hired: "A company has purchased the IP for two of my apps... the buyer has hired me full time to expand the first app and finish the second." "I was reached out to after recording a few clips of an app I was working on and had posted it to my LinkedIn."
- Credits: prior domain experience in his new employer's industry ("almost certainly the most deciding factor"); building/shipping things; says "I feel I was lucky"
- Quote: "As of January 1st, at nearly 35 years old, I am a full stack software developer."
- Hire year: 2025 (start Jan 1, 2025)

### C6 - woodumstead (freeCodeCamp forum) - BORDERLINE (developer-adjacent role)
- Link: https://forum.freecodecamp.org/t/i-finally-landed-a-job/768045
- Post date: 2025-11-20 | Source: freeCodeCamp forum | Username: woodumstead | Found via: forum.freecodecamp.org/search.json
- Thread title: "I finally landed a job!"
- Role: tech/data role, "mostly raw data entry into excel spreadsheets"; "not technically a software engineer by any means, but I am adjacent" | Company type: non-tech company (his local electric co-op) | Location: local/on-site (place not stated)
- GPA: not stated | School type: no degree ("I do not hold a degree at all"; two years of university, left); self-taught (freeCodeCamp ~3 years) + Professional Google cert; 15 yrs federal govt labor + 5 yrs tree work
- LeetCode-style interviews: not stated (earlier interviews: "I completely flailed on the technical part")
- Channel: cold apply (applied to a local employer; first posting filled, applied to a new posting at same company the next week)
- Applications/interviews: "rewrote my resume maybe 150 times"; 2 interviews at the hiring company (counts of applications not stated)
- Stack: not stated (Excel; learning data analytics)
- How hired: Applied to his local electric co-op, was told the first position was filled, applied to a new opening there the next week, interviewed, and after ~two months of silence HR called: "I GOT THE JOB!!"
- Credits: freeCodeCamp; persistence; chess puzzles for problem solving; a Google cert; leveraging prior experience in resume rewrites
- Quote: "I am not technically a software engineer by any means, but I am adjacent"
- Hire year: 2025 ("This past Aug is when all that would actually pay off"; offer ~2 months later)

### C7 - 00thatguy (Blind)
- Link: https://www.teamblind.com/post/new-grads-hows-the-job-search-4cq2llqm
- Post date: 2025-11-01 | Source: Blind (Software Engineering Career channel; no company label shown) | Username: 00thatguy | Found via: WebSearch site:teamblind.com, opened with WebFetch (loads without login; more comments behind "Join the conversation" prompt; plain curl -> HTTP 403)
- Thread title: "New grads - hows the job search?"
- Role: new grad (title not stated) | Company type: not stated | Location: "MCOL" area (city not stated)
- GPA: not stated | School type: "top 200 school" (i.e., not a top/target school), plus "big tech internship, f500 internship"
- LeetCode-style interviews: not stated
- Channel: not stated (stats include "10 recruiter intros"; mostly mass applying - closest: cold apply)
- Applications/interviews: "4000+ applications (since summer 2024)", "10 recruiter intros," "3 first rounds," "2 2nd rounds," "1 3rd round -> 1 offer"
- Stack: not stated
- How hired: Mass-applied for over a year; one process went through three rounds and produced a single offer at "70k tc MCOL". Visible comments: take the job and build experience; a Notion employee offered a referral.
- Credits: nothing credited; asks whether the market or his resume is the problem
- Quote: "1 offer 70k tc MCOL :("
- Hire year: 2025 (offer by Nov 2025)

### C8 - redeemed (Blind; company label Wells Fargo)
- Link: https://www.teamblind.com/post/worth-getting-a-cs-masters-i465u504
- Post date: 2025-10-25 | Source: Blind (Tech Industry) | Username: redeemed (verified label: Wells Fargo) | Found via: Blind search page "state school new grad offer" (WebFetch)
- Thread title: "Worth getting a CS masters?"
- Role: new grad backend software engineer | Company type: non-tech company (bank, per Blind company label) | Location: not stated
- GPA: not stated | School type: state school ("I can do a masters in 1 year at my state school" - undergrad school not named)
- LeetCode-style interviews: not stated for the hire; says he is "not super great" at LeetCode
- Channel: not stated | Applications/interviews: 2 FAANG+ interviews this year and 2-3 recruiter screens since (for his NEXT job); counts for the current job not stated
- Stack: not stated (backend)
- How hired: Took "whatever job I could get" as a new grad in a tough market; now wants FAANG+ and asks if a state-school masters would help.
- Credits: not stated
- Quote: "I already pass ATS to get FAANG+ interviews" (exact; about his current search). Hire-related wording "whatever job I could get" is per WebFetch rendering.
- Hire year: 2025 (new grad, post Oct 2025) - year implied, not explicitly stated

### C9 - jjmarr (Hacker News comment)
- Link: https://news.ycombinator.com/item?id=47279930 (in story "Tech employment now significantly worse than the 2008 or 2020 recessions", id 47278426)
- Post date: 2026-03-06 | Source: Hacker News | Username: jjmarr | Found via: HN Algolia search "non-target school" (comments, created after 2025-01-01)
- Role: junior developer (works on "a project with 300 developers"; title not stated) | Company type: not stated ("If you don't work at a top company..." - implies not a top company) | Location: not stated (mentions Waterloo/MIT as targets; likely Canada - NOT stated)
- GPA: not stated | School type: non-target (contrasts his school with "target schools like Waterloo or MIT"; "they don't even give interviews or coding assessments to my school")
- LeetCode-style interviews: not stated
- Channel: not stated | Applications/interviews: not stated; "20-30% of my classmates are still unemployed"
- Stack: Kubernetes (built a remote-build cluster), automated code review tool
- How hired: Not described; he "graduated 9 months ago" and is employed, merging more PRs than anyone; argues non-target juniors are being pushed out regardless of output.
- Credits: n/a (argues pedigree now dominates)
- Quote: "Juniors from non target schools are getting pushed out"
- Hire year: ~2025 (graduated ~June 2025; hire date not stated)

### C10 - NossaSra (Hacker News comment)
- Link: https://news.ycombinator.com/item?id=50817099 (story "Ask HN: I'm burned out", id 50808749)
- Post date: 2026-12-09 | Source: Hacker News | Username: NossaSra | Found via: HN Algolia search_by_date "bootcamp" (comments)
- Role: software job ("a good job"; title not stated) | Company type: not stated | Location: not stated
- GPA: not stated | School type: bootcamp grad (~6 years ago) who later "did a full CS degree"
- LeetCode-style interviews: not stated | Channel: not stated | Applications/interviews: not stated ("struggled to land offers for years")
- Stack: not stated (now reviews LLM-generated code; deals with clients)
- How hired: "I did a bootcamp, struggled to land offers for years, did a full CS degree, finally landed a good job" - now burnt out at the 1-year mark.
- Credits: implicitly the CS degree (after bootcamp alone failed)
- Quote: "I did a bootcamp, struggled to land offers for years"
- Hire year: ~late 2025 ("now at the 1-year mark" in Dec 2026)

## Found but not opened (NOT counted)
- (in progress)
