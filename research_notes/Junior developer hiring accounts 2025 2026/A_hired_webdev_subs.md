# First-person "I got hired" accounts (junior / entry-level / new-grad SWE), Jan 2025 - Dec 2026: r/webdev, r/reactjs, r/learnprogramming, r/Frontend, r/ExperiencedDevs + all-Reddit (last five phrases)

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
