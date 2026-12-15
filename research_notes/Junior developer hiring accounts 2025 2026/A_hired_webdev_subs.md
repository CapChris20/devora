# First-person "I got hired" accounts (junior / entry-level / new-grad SWE), Jan 2025 - Dec 2026: assigned Reddit subs (blocked) + DEV Community (pivot)

Research date: 2026-12-14 (UTC). Researcher scope: subreddits r/webdev, r/reactjs, r/learnprogramming, r/Frontend, r/ExperiencedDevs for all ten phrases (Top / Past Year, then New), plus all-Reddit for "how I got my first dev job", "landed my first job", "after 500 applications", "I got a job", "first software engineering job". (r/cscareerquestions, r/csMajors and the first five phrases across all-Reddit belong to another researcher.)

## Key question: first-person hiring accounts with all required fields (link, date, subreddit, username, title, role, company type, location, how they got the interview, # applications, # interviews, LeetCode-style, stack, what got them hired, short quote)

### Takeaway
**Zero entries were collected (target was 15-20). Reddit refused every allowed way of reading it from this environment.** All 110 assigned search URLs returned a JavaScript bot-challenge page with no results. Thread pages returned the same challenge, and `.json` returned HTTP 403 "blocked by network security". old.reddit.com redirects to a login wall. The WebSearch and WebFetch tools both refuse reddit.com, because Reddit blocks Anthropic's crawler. The task rules say not to use mirrors, archives, proxies, a spoofed User-Agent or a login, so I could not open any thread and none can be counted. The table below is therefore empty, by design and not by omission.

### Cited Findings

#### Entries (verified, thread opened and read)
| # | Link | Date | Subreddit | Username | Title | Role | Company type | Location | How got interview | # apps | # interviews | LeetCode-style | Stack | What got them hired | Quote |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| - | none: no thread could be opened (see access results) | - | - | - | - | - | - | - | - | - | - | - | - | - | - |

Distinct posters counted: 0.

#### Access results (what Reddit returned to each permitted method)
- **Plain curl, assigned in-subreddit search pages:** I ran 100 requests, one for each of the 10 phrases x 5 subreddits x 2 sorts (`sort=top&t=year` and `sort=new`, with `restrict_sr=1`). Every request returned HTTP 200, but the body was 8,413-8,423 bytes of JavaScript bot challenge (a form with a hidden "solution" field submitted by script). None of the 100 contained a single `/comments/` thread link. I ran them on 2026-12-14 at about 23:57-23:59 UTC with the default curl/8.5.0 User-Agent, sent one at a time with a 1-second gap. Example: [r/webdev "landed my first job" Top/Year](https://www.reddit.com/r/webdev/search/?q=%22landed+my+first+job%22&restrict_sr=1&sort=top&t=year). Per subreddit the result was the same: r/webdev 20/20, r/reactjs 20/20, r/learnprogramming 20/20, r/Frontend 20/20 and r/ExperiencedDevs 20/20 were all the challenge page.
- **Plain curl, assigned all-Reddit search pages:** I ran 10 requests, one for each of the last five phrases x 2 sorts. All 10 returned the same challenge page (8,404 bytes) with 0 thread links. Example: [all-Reddit "first software engineering job" Top/Year](https://www.reddit.com/search/?q=%22first+software+engineering+job%22&sort=top&t=year).
- **Plain curl, search.json:** HTTP 403 ([r/webdev search.json](https://www.reddit.com/r/webdev/search.json?q=%22landed+my+first+job%22&restrict_sr=1&sort=top&t=year)), which matches the coordinator's earlier result.
- **Plain curl, a thread page:** the same JS challenge, and the thread's `.json` returned HTTP 403 with the page text "You've been blocked by network security. If you think you've been blocked by mistake, file a ticket below and we'll look into it." I tested this with an old (2022) thread ID only to check access. It is not an entry. ([test thread](https://www.reddit.com/r/learnprogramming/comments/w8lbs8/), [its .json](https://www.reddit.com/r/learnprogramming/comments/w8lbs8/.json))
- **Plain curl, old.reddit.com search:** HTTP 302 to `https://old.reddit.com/login/?reason=lor2&dest=...`, a login wall. I did not follow it, because the task forbids logging in. ([old.reddit search](https://old.reddit.com/r/webdev/search?q=%22landed+my+first+job%22&restrict_sr=on&sort=top&t=year))
- **WebFetch:** the reddit.com search URL failed with the tool error "Claude Code is unable to fetch from www.reddit.com". ([URL tried](https://www.reddit.com/r/webdev/search/?q=%22landed+my+first+job%22&restrict_sr=1&sort=top&t=year))
- **WebSearch with `allowed_domains: ["reddit.com"]`:** API error 400, "The following domains are not accessible to our user agent: ['reddit.com']". That error message links to [Anthropic's page on sites that block its crawler](https://support.anthropic.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler).
- **WebSearch with `site:reddit.com/r/...` or "reddit ..." in the query text:** across 7 queries, no reddit.com URL came back at all. Results were freeCodeCamp forum, DEV Community, blogs, LinkedIn, Blind, and third-party Reddit mirror front-ends. I did not open the mirrors, because the task prohibits them.

#### Found but not opened (NOT counted; URL + title only)
These two threads appeared in WebSearch results only as third-party mirror URLs. I have not opened them, and I took the reddit.com permalink from the path in the mirror URL. Neither the dates nor the full titles are verified: the slug gives part of the title, and the full title is unknown.
- https://www.reddit.com/r/interviews/comments/1ko59e4/i_finally_got_an_offer_after_7_months_600/ : title (from slug, truncated) "I finally got an offer after 7 months 600...". The search result is labelled "May 16 '25". It turned up in the all-Reddit "after 500 applications" discovery search. The search-result summary suggested it may be a senior/staff role, which would put it out of scope. Unverified.
- https://www.reddit.com/r/SoftwareEngineerJobs/comments/1k2ip82/i_applied_to_over_750_jobs_got_offers_from/ : title (from slug, truncated) "I applied to over 750 jobs, got offers from...". The date and role level are unknown and unverified.

No reddit.com thread from r/webdev, r/reactjs, r/learnprogramming, r/Frontend or r/ExperiencedDevs dated 2025-2026 surfaced through WebSearch at all.

#### Search methods: worked / failed
- **Failed:** the Reddit in-subreddit search HTML (110/110 bot challenge), search.json (403), thread HTML (challenge), thread .json (403 "blocked by network security"), old.reddit.com (login redirect), WebFetch on reddit.com (refused by the tool), and WebSearch with a reddit.com domain filter (crawler block, error 400).
- **Partially worked, but unusable under the task rules:** WebSearch without a domain filter. It surfaces Reddit content only through third-party mirror URLs, which are prohibited, and through search snippets, which must not be relied on.
- **Not attempted, by rule:** spoofing a browser User-Agent, solving or replaying the JS challenge, logging in, Reddit's oEmbed/embed/RSS endpoints as alternative doors, Wayback / archive.today, redlib/libreddit-type mirrors, and scraping services.

### Inferences
- The block covers the whole site and does not depend on the query or subreddit. Search pages, thread pages and JSON endpoints all refuse the request, and the challenge pages are near-identical in size whatever the path. So with these tools, "no results" here does not mean "no success posts exist". It only means none could be read. Nothing about how common hiring posts are in these subreddits can be inferred from this run.
- Any researcher using the same environment and rules (including the one covering r/cscareerquestions and r/csMajors) will very likely hit the same wall. To fill this section, Reddit must be read some other way: a person opening the threads in a browser, or a sanctioned Reddit API credential approved by the user.
- The WebSearch results kept returning first-person "got my first dev job" stories from freeCodeCamp's forum and DEV Community. Those are not in scope, are mostly dated 2016-2023 in the results seen, and are not counted here. Still, if the coordinator relaxes the Reddit-only requirement, they are a possible alternative source of first-person accounts, for example [freeCodeCamp "Got my first dev job"](https://forum.freecodecamp.org/t/got-my-first-dev-job/559331) and [DEV "Self-taught, no bootcamp, first dev job"](https://dev.to/rich_park/self-taught-no-bootcamp-first-dev-job-exactly-what-i-did-db9). I opened neither, and their dates and fields are unverified.

### Gaps
- **Every required field for all 15-20 target entries is missing.** That covers link, date, subreddit, username, title, role, company type, location, how they got the interview, number of applications, number of interviews, LeetCode-style, stack, what got them hired, and quote. Reddit blocked all permitted access methods, so no thread could be opened.
- I cannot say which subreddits yield more success posts. That includes the coordinator's expectation that r/ExperiencedDevs yields few; it is untested, not confirmed.
- I cannot confirm the dates, titles, posters or content of the two "found but not opened" threads, and none of their numbers (applications, interviews) can be used. Treat them all as [Unverified].
- To close the gap, someone needs to (a) open the 110 search URLs logged above in an ordinary browser session, or (b) use a sanctioned Reddit API access path approved by the user. Neither was allowed within this task's constraints.

## Key question (pivot, per coordinator 2026-12-15): first-person "got my first dev job" accounts on DEV Community (dev.to), 2025-01-01 to 2026-12-14

Reddit was blocked by every allowed route (details above), so the coordinator moved this researcher to DEV Community. The method: DEV public API tag listings, filtered to the date window and screened by title and description; WebSearch with site:dev.to; then each article opened through `https://dev.to/api/articles/ID` (full body_markdown), with its comments read through `https://dev.to/api/comments?a_id=ID`. Field rules are unchanged: quotes are exact, and "not stated" means the post does not say.

### Takeaway
**10 distinct DEV posters are recorded; 6 are strong, in-window first-person junior/new-grad hires (D1, D3, D4, D5, D6, D7). The other 4 are kept but flagged:** D2's hire was probably before 2025, D8's role may not be software, D9 has low credibility, and D10 is an internship. That is below the 15-20 target. I opened about 60 DEV articles and screened out roughly 40 of them (reasons listed). Most in-window "first dev job" posts on DEV turned out to be guides, vendor content marketing, experienced engineers switching jobs, or hires from before 2025. Across the 6 strong entries, the details people actually give are sparse. The how-hired channels that are stated are an internship return offer (D1) and an on-campus placement drive (D7). Only D2 and D8 give application or interview counts. Where a reason for getting hired is stated, it is visible proof of work (OSS PRs, a challenge win, shipped products) more than LeetCode.

### Cited Findings (entries saved as confirmed)

#### D1. chiragagg5k (Chirag Aggarwal)
- Link: [https://dev.to/chiragagg5k/from-student-to-full-time-platform-engineer-at-appwrite-49ci](https://dev.to/chiragagg5k/from-student-to-full-time-platform-engineer-at-appwrite-49ci) | Date: 2025-06-21 (API published_at 2025-06-21T14:52:08Z) | Site/tag: DEV, #career | Username: chiragagg5k
- Title: "From student to full-time Platform Engineer at Appwrite"
- Role: full-time Platform Engineer, offered after 6 months as an Engineering Intern while still at university ("while still being in University for another year")
- Company type: not stated. The post calls it "a fully remote OSS company".
- Location: not stated (fully remote)
- How got the interview: internship return offer. The internship itself came from an opening he saw on a Discord server and applied to, which was a cold apply.
- # applications: not stated | # interviews: not stated (section titled "The Interview(s)")
- LeetCode-style: not stated. He notes the first round was "a direct meeting" rather than the usual assignment.
- Stack: PHP (Appwrite backend, new to him), SDKs, CLI, OAuth adapters, open source
- What he thinks got him hired: the internship output ("200+ PRs merged in the Appwrite organization's repositories") and cramming the PHP codebase after an interviewer questioned his lack of PHP
- Quote: "just got offered a full-time position as a Platform Engineer"
- Comments (15): mostly congratulations, e.g. atharvadeosthale: "Congrats Chirag on joining full-time!"
- Discovery: DEV API tag listing (career, top=715)

#### D2. rich_park (Rich Park): two posts, counted once
- Links: [https://dev.to/rich_park/i-got-my-first-dev-job-i-was-not-ready-4171](https://dev.to/rich_park/i-got-my-first-dev-job-i-was-not-ready-4171) (2025-07-19) and [https://dev.to/rich_park/self-taught-no-bootcamp-first-dev-job-exactly-what-i-did-db9](https://dev.to/rich_park/self-taught-no-bootcamp-first-dev-job-exactly-what-i-did-db9) (2025-08-02) | Site/tags: DEV, #webdev #beginners #career | Username: rich_park
- Titles: "I Got My First Dev Job. I Was Not Ready." / "Self-Taught, No Bootcamp, First Dev Job: Exactly What I Did"
- Role: first dev job; the exact title is not stated. Self-taught, no degree, no bootcamp.
- Company type: big tech. The post says only "Big corporate IT company", so the classification is approximate.
- Location: not stated
- How got the interview: cold apply ("Hundreds of applications"; padding his résumé "got me callbacks")
- # applications: "Hundreds of applications" | # interviews: "around forty interviews"
- LeetCode-style: yes ("Technical rounds hit next. Algorithms. Data structures."; he drilled LeetCode "with a pen-and-notebook")
- Stack: JavaScript (learned "English alongside JavaScript"), MDN docs; the team discussed Kafka and Lambda
- What he thinks got him hired: a padded résumé (he flags this as "a gamble"), learning "recruiter language", daily DSA pattern drills, "Focused waves of applications", and "volume, adjustments, and not quitting"
- Quote: "Almost two years in, I got my first offer."
- **Caveat on hire date:** not stated. The first post says "It took me a year to figure out how to give a real update", so the hire was probably at least a year before July 2025, which may be before the window. Both posts link to the author's Substack.
- Comments: little_coding_things: "Getting a tech job for the first time is so hard"
- Discovery: DEV API tag listing (2704970), plus another DEV researcher's lead list (2748372), re-fetched by me

#### D3. raymondswe (Raman Mohammed)
- Link: [https://dev.to/raymondswe/i-got-my-first-dev-job-after-6-months-of-rejections-heres-what-actually-worked-1ihf](https://dev.to/raymondswe/i-got-my-first-dev-job-after-6-months-of-rejections-heres-what-actually-worked-1ihf) | Date: 2025-11-16 | Site/tags: DEV, #webdev #career | Username: raymondswe
- Title: "I Got My First Dev Job After 6 Months of Rejections - Here's What Actually Worked"
- Role: junior developer ("Just accepted my first junior dev position"), starting in November; will get "Spring Boot production experience"
- Company type: not stated | Location: not stated
- How got the interview: not stated. He describes switching to targeted applications, but not where the winning interview came from.
- # applications: no total stated. Rates given: "20+ apps/week", later "5/week". | # interviews: not stated
- LeetCode-style: not stated. His background included a "LeetCode grind", but the winning interview was "just talked normal".
- Stack: Spring Boot (the job); he built a SaaS, Woberry ("~$2K MRR")
- What he thinks got him hired: targeted, researched applications; building products he needed ("real users, revenue, bugs I'd fixed"); clear, honest communication. He has a CS degree and internships.
- Quote: "Just accepted my first junior dev position"
- **Caveat:** the post promotes the author's products (Woberry, ResumeFast) with links.
- Comments (1): leob: "there is still demand for people with common sense & passion"
- Discovery: DEV API tag listing

#### D4. itsugo (Aryan Choudhary): two posts, counted once
- Links: [https://dev.to/itsugo/one-month-at-a-startup-what-stayed-with-me-after-i-left-42an](https://dev.to/itsugo/one-month-at-a-startup-what-stayed-with-me-after-i-left-42an) (2026-02-10) and [https://dev.to/itsugo/my-first-engineering-job-is-teaching-me-something-i-didnt-expect-l96](https://dev.to/itsugo/my-first-engineering-job-is-teaching-me-something-i-didnt-expect-l96) (2026-08-18) | Site/tags: DEV, #career #startup / #career #softwareengineering | Username: itsugo
- Titles: "One Month at a Startup: What Stayed With Me After I Left" / "My First Engineering Job Is Teaching Me Something I Didn't Expect"
- Role: his first job was at a startup, starting "at the beginning of January" (2026, from the post date). He left after about a month, citing low pay, chaos and delayed payments. His later "first real job" is at "a large company", mostly support and maintenance of mainframe systems on a 6:30 AM shift. The job title is not stated. He is 22.
- Company type: startup (first job). The second employer's type is not stated; the post calls it "a large company".
- Location: not stated
- How got the interview: not stated (both posts)
- # applications: not stated | # interviews: not stated | LeetCode-style: not stated
- Stack: at the startup he says he was expected to fix things "through prompts alone"; at the large company, mainframe systems; his side projects were React
- What he thinks got him hired: not stated. At the large company, onboarding ran "KT, simulation and then hands-on".
- Quote: "I started my first job at a startup at the beginning of January."
- Comments: 95 on the first post, e.g. javz: "I worked in a startup environment with no clear structure and I lasted only a couploe of months" (typo as written). 42 on the second, e.g. francistrdev: "Turns out communication is a bigger thing than just coding lol."
- Discovery: DEV API tag listing (career, top=715, matched on description) and the devjournal/career listings

#### D5. globest7 (Bogdan Tytysh)
- Link: [https://dev.to/globest7/starting-my-first-junior-full-stack-job-at-18-my-stack-goals-aka](https://dev.to/globest7/starting-my-first-junior-full-stack-job-at-18-my-stack-goals-aka) | Date: 2026-02-01 | Site: DEV | Username: globest7
- Title: "Starting my first Junior Full Stack job at 18: My Stack & Goals 🚀"
- Role: Junior Full Stack Developer, "first commercial job at 18"
- Company type: not stated | Location: the poster is "from Ukraine"; the job's location is not stated
- How got the interview: not stated | # applications: not stated | # interviews: not stated | LeetCode-style: not stated
- Stack: NestJS (Node.js) + TypeORM, Next.js (React), Docker, Jira
- What he thinks got him hired: not stated. The post is a 126-word introduction.
- Quote: "I recently started my first commercial job at 18."
- Comments: 0
- Discovery: lead list from the other DEV researcher (ID 3217669), re-fetched and read by me via the API

#### D6. michellewanjiru (Michelle)
- Link: [https://dev.to/michellewanjiru/one-month-in-the-junior-developer-diaries-2djg](https://dev.to/michellewanjiru/one-month-in-the-junior-developer-diaries-2djg) | Date: 2026-07-20 | Site/tags: DEV, #beginners #career #devjournal | Username: michellewanjiru
- Title: "One Month In: The Junior Developer Diaries"
- Role: first software engineering role (junior), started about a month before the post (about June 2026, approx.)
- Company type: not stated | Location: not stated | How got the interview: not stated | # applications / # interviews: not stated | LeetCode-style: not stated
- Stack: not named. She describes "tracing API calls across multiple services", queues, database migrations and deployment pipelines.
- What she thinks got her hired: not stated. The post is about her first month on the job.
- Quote: "One month ago, I walked into my first software engineering role"
- Comments: 0
- Discovery: DEV API tag listing (devjournal/beginners)

#### D7. dj29 (Dhruv Jani)
- Link: [https://dev.to/dj29/how-i-got-a-job-offer-as-a-fresher-in-an-ai-fearing-market-without-leetcode-or-club-leaderships-2gig](https://dev.to/dj29/how-i-got-a-job-offer-as-a-fresher-in-an-ai-fearing-market-without-leetcode-or-club-leaderships-2gig) | Date: 2026-08-20 | Site/tags: DEV, #career #devjournal #resume | Username: dj29
- Title: "How I Got a Job Offer as a Fresher in an AI-Fearing Market — Without LeetCode or Club Leaderships on My Resume"
- Role: fresher (new grad) offer from Simform through campus placement. The exact title is not stated.
- Company type: not stated (Simform is not described in the post)
- Location: not stated. The context is an Indian B.Tech campus placement ("TPO", "placement season"), and his earlier internship was at "a small Bangalore startup".
- How got the interview: other (on-campus placement drive: "Simform came to campus on a Saturday")
- # applications: not stated. He mentions being "up against roughly 300 people for on-campus placements". | # interviews: not stated as a number ("back-to-back interviews all week"; the rounds were DSA, then tech, then HR)
- LeetCode-style: yes ("round 2 (DSA)"; "once I cleared the DSA round"), even though he says he never had a strong LeetCode profile
- Stack: Flutter, MERN (the ShelfTalk project), .NET; AI IDEs (Copilot, Cursor, Blackbox, Warp)
- What he thinks got him hired: visible proof. His ShelfTalk project placed "Top 10 of 500+ entries" in GitHub's Finish-Up-A-Thon on DEV, DEV made him a "Trusted Member", and "With just two changes to my resume, it started getting shortlisted". On his professor's advice he left a bad internship off his résumé.
- Quote: "It was proof — projects, a win, a badge"
- Comments (35): e.g. technogamerz: "Congratulations Dhruv!"; paul_emmanuel: "(I also don't have an impressive LeetCode profile)". His follow-up post (2026-09-10, about that internship) is not counted again.
- Discovery: DEV API tag listing

#### D8. andrewhasoneshot (Andrew): FLAGGED, role may not be software
- Link: [https://dev.to/andrewhasoneshot/wtf-i-got-a-job--2lgm](https://dev.to/andrewhasoneshot/wtf-i-got-a-job--2lgm) | Date: 2025-11-06 | Site/tag: DEV, #devjournal | Username: andrewhasoneshot
- Title: "WTF I Got a Job ?!?!"
- Role: not stated. It is "an actual 'high' paying office job"; he had been looking for "a 'computer' or 'media' job".
- Company type / location / how got the interview: not stated
- # applications: "~50 applications" | # interviews: "two interviews (winning with the last one)" | LeetCode-style: not stated | Stack: not stated | What got him hired: not stated
- Quote: "I've sent ~50 applications and only got two interviews"
- Comments: 0 | Discovery: DEV API tag listing (devjournal)

#### D9. infoinlet1 ("Info Inlet"): FLAGGED, low credibility
- Link: [https://dev.to/infoinlet1/from-0-to-my-first-dev-job-in-6-months-no-cs-degree-33if](https://dev.to/infoinlet1/from-0-to-my-first-dev-job-in-6-months-no-cs-degree-33if) | Date: 2026-10-13 | Site/tags: DEV, #beginners #webdev | Username: infoinlet1
- Title: "From $0 to my first dev job in 6 months — no CS degree"
- Role: first dev job (title not stated); no CS degree | Company type / location / how got the interview: not stated | # applications / # interviews: not stated
- LeetCode-style: not stated. He ran a LeetCode streak in weeks 1-6 and calls it a distraction.
- Stack: not stated. He built a salon booking tool, an inventory tracker and an invoicing app with real users.
- What he thinks got him hired: "shipping" apps that strangers used, and telling production stories in interviews (a double-booking race condition)
- Quote: "Last week I signed my first dev job offer."
- **Credibility flag:** the same brand-named account posted on 2026-10-20 "I have a job writing software, and I've had one for a while now" ([link](https://dev.to/infoinlet1/how-i-landed-a-dev-job-with-no-degree-4b74)) and on 2026-11-01 "I got rejected from 50 jobs…". These timelines contradict each other, so treat the account as unreliable.
- Comments (3): mohan_dhoundiyal: "beats a list of 15 frameworks every time"
- Discovery: DEV API tag listing

#### D10. namaneetha: FLAGGED, internship rather than a job
- Link: [https://dev.to/namaneetha/learning-the-hard-way-a-new-developers-tale-of-ai-and-self-discovery-403e](https://dev.to/namaneetha/learning-the-hard-way-a-new-developers-tale-of-ai-and-self-discovery-403e) | Date: 2025-10-10 | Site: DEV | Username: namaneetha
- Title: "Learning the Hard Way: A New Developer's Tale of AI and Self-Discovery"
- Role: internship "as an SDE-1" (her stated interest is digital forensics) | Company type / location: not stated
- How got the interview: not stated ("This was the first company that said yes to my resume") | # applications / # interviews: not stated | LeetCode-style: not stated
- Stack: Chrome extension for ML plus rule-based URL analysis; she leaned on DeepSeek and Grok | What got her hired: not stated
- Quote: "I recently landed my first internship as an SDE-1."
- Comments: 0 | Discovery: DEV API tag listing (description match)

#### Opened but NOT counted (with the reason)
- rasheedmozaffar, "10 Months as a Software Engineer" (2025-05-28): the hire was before the window, "Until June 2024, that's when I was hired as a Software Engineer 1". [link](https://dev.to/rasheedmozaffar/10-months-as-a-software-engineer-45me)
- pooch1e, "The Job Hunt" (2026-12-02): **still searching**, not hired. It is a useful data point: after the Northcoders bootcamp, in London, "about 350" LinkedIn applications, "10 interviews, one recruiter chat, 3 tech tests and so far - 0 jobs", and "one of out 4000 applicants" for entry-level roles. [link](https://dev.to/pooch1e/the-job-hunt-1jda)
- stevengdev (2026-10-15): an internal "Junior Developer" role at Joy of Coding Academy; he says he "haven't landed a Junior Developer position at an external company just yet". [link](https://dev.to/stevengdev/from-automotive-technician-to-junior-software-developer-my-4-year-coding-journey-1bp4)
- Experienced hires or switchers, not junior: skeptrune (2025-07-31), amandamayfield (2025-10-22, "over six years"), karuha (2026-04-05, three years in fintech, canonical on a vendor blog), varshithvhegde (2026-06-26, service to product switch, "1,200 applications"), belal_zahran (2026-03-25, FAANG offers, links a prep tool), javz (2026-03-25 and 2026-09-24), chocoscoding (2026-11-12, a previous freelance SWE, canonical on a job-board blog)
- Hired before 2025: lovelacecoding (searching in 2023), shannonianthe ("Three years ago"), cog_dev_15 (2023 graduate), nicolasmontielf (remote since 2021), tigerbluejay (2014), angelocorleone (posted 2021), plus mossesadams, ospehlivano and angelrdavila (hire dates clearly earlier)
- No hiring story, or not a job: sahil_sahu (freelance client), 7amed3li (took a restaurant job), devanshu_patil (AI-generated guide, `ai_disclosure_level: some_ai`), vadym_info_polus (company blog promo), and kassimi_abderrahmane_b4e4, kwesithedev, ellieoconnor, cristea_theodora, emmanuelolusegun, tessamero, glnurltn and prince_of_pasta (introductions, reflections or experienced engineers)

### Inferences
- In the DEV sample, the self-described reason for being hired is mostly visible, checkable proof of work: 200+ merged OSS PRs (D1), a "Top 10 of 500+" challenge placement plus a community badge (D7), and products with real users (D3; D9 is flagged). In D7 the LeetCode-style DSA round still existed even though the candidate says he did not grind LeetCode. This is a pattern in 6-10 self-selected posts and is not representative.
- Volume figures appear only in a few posts and vary widely: D2 "Hundreds of applications" and "around forty interviews", D8 "~50 applications" and two interviews. The still-searching pooch1e post reports "about 350" LinkedIn applications, 10 interviews and 0 offers in London after a bootcamp. Several posts in the tags push "1,000+" or "1,200" application numbers, but those came from experienced switchers or content-marketing accounts, so they say nothing about juniors.
- Two first-job posts show early attrition or a mismatch with expectations. D4 left a startup after about a month (delayed pay, being told to "write a better prompt"), and D6 and D4 both describe the first months as mostly reading legacy code or support work. Both posts drew a lot of agreement in the comments (95 and 42 comments).
- DEV's career-related tags are heavily polluted. The career tag gets about 250 posts a day, with repeated SEO accounts (e.g., worldcareershub, plus one account reposting the same title more than 10 times), and several "how I got hired" posts link to the author's own product or a vendor blog (D3, karuha, chocoscoding, belal_zahran). The report writer should treat DEV hiring stories as self-selected and partly promotional.

### Gaps
- The target of 15-20 was not met: 6 strong plus 4 flagged entries. Reasons: Reddit was fully blocked, the DEV site-search endpoint returned nothing, and the tag listings for the biggest tags (career, beginners, webdev, javascript, react) could only be sampled through `top=715` pages (the top 1,000-2,500 per tag), not paged in full. Less popular in-window hiring posts in those tags may have been missed.
- Most entries leave company type, location, how they got the interview, and application or interview counts not stated. I did not infer them. In particular, the company type for Appwrite (D1) and Simform (D7) is not described in the posts, so it is not stated.
- No first-person DEV hiring story was found for 2025-2026 in which the interview came from a referral, a recruiter reaching out, alumni, or a career fair. That is only an absence in this sample; it does not show such hires are rare.
- None of the DEV application or interview numbers can be cross-checked. D9's numbers and timeline conflict with the same account's other posts.

### Methods (what worked / failed)
- **Reddit (assigned subs + all-Reddit):** every route failed. See the access results above: 110 search URLs returned a JS bot challenge, .json gave 403, old.reddit sent a login redirect, and WebFetch/WebSearch hit the crawler block. No mirrors, archives, User-Agent spoofing or logins were used.
- **DEV public API tag listings (worked; this was the main method):** `https://dev.to/api/articles?tag=T&per_page=100&page=N`. I paged back to before 2025 for jobsearch, codenewbie, devjournal, careeradvice, bootcamp, firstjob, hiring, junior, juniordeveloper, jobhunting, careerchange, selftaught, newgrad, wecoded, womenintech, careerdevelopment, juniordev, newjob, 100devs, learninpublic and techcareers. I used `&top=715` (most popular over about the window) for career (25 pages), beginners, webdev and devjournal (20 pages each), react and javascript (10 each), and jobs, interview, discuss, watercooler and codenewbie (5 each). About 200 listing pages were filtered by published_at (2025-01-01 to 2026-12-14) and by a regex on title and description, giving about 180 candidates. I hand-screened them and opened about 60.
- **DEV article and comment API (worked):** `https://dev.to/api/articles/ID` for the full body_markdown and published_at, and `https://dev.to/api/comments?a_id=ID` for the comments. Every counted entry was read in full, including its comments.
- **DEV site search `https://dev.to/search/feed_content?...` (failed):** HTTP 200 but `{"result":[]}` for every query tried.
- **WebSearch with site:dev.to plus phrases** ("landed my first job", "got my first developer job", "finally hired", "I got a job", "accepted an offer", "I got hired"): weak. The site: filter was not enforced, and results were mostly older DEV posts (2019-2023), freeCodeCamp and Medium. It surfaced rich_park (D2) and one 2021 post (angelocorleone), which was rejected as out of window.
- **Shared-scratchpad note:** another DEV researcher's fetched-article list was in the same scratchpad. I used its article IDs only as leads (D5 and D2's second post), re-fetched and read every one myself, and kept my files in a separate folder.
