# Section B (alt sites): HN / Blind / DEV threads on "is X dead / cooked / doomed" and "is the market recovering", questions 1-8 (2025-2026)

**SUBSTITUTE FOR A REDDIT SURVEY.** Reddit is unreachable from this environment (see sibling file B_questions_1_to_8.md). Every record below comes from Hacker News (news.ycombinator.com), Blind (teamblind.com) or DEV Community (dev.to), not Reddit. Audiences differ: HN skews toward experienced engineers and founders; DEV skews toward juniors, learners and self-promoting authors; Blind skews toward Big Tech employees.

Research date: 2026-12-14/15. Window: 2025-01-01 to 2026-12-14. Notes written incrementally.

_Status: complete (36 thread records: 26 HN, 6 DEV, 4 Blind). Records are grouped by question below. Q2 and the extra DEV/Blind records for Q1, Q3, Q7 and Q8 come after the HN block. The tally and methods are at the end._

## Incremental log (raw; consolidated records follow below)
- 2026-12-14: HN Algolia search API works (curl). news.ycombinator.com item pages work with plain curl (used only to get the on-page order of top-level comments and the on-page points/comment counts).
- Blind: plain curl returns HTTP 403 block page (not bypassed). WebFetch renders Blind posts without login; Blind shows "Sign up for free to see all comments" so only the first visible comments can be read. The WebFetch summarizer will not return long verbatim text, only short quotes. Blind comments have no per-comment permalinks; comment links below point to the thread URL.
- HN candidate threads opened (via Algolia items API + HN page order): 49927100, 45572779, 46574121, 49660304, 48778312, 50466256, 50555002, 49466597, 47157770, 49956358, 48093950, 46756187, 49664807, 43816853, 44858310, 50353300, 47750939, 42859394, 50620169, 47988268, 48589357, 43310886, 44110943, 50795352, 50756320, 47718458, 45805021, 43878889, 43953092.

---
# THREAD RECORDS (grouped by question)

Conventions: "Pts/Com" = points (HN) or reactions (DEV) and comment count as shown on the page on 2026-12-14. "Top comments" on HN = first top-level comments in news.ycombinator.com page order (HN's own ranking). Quotes are exact (copied from the Algolia items API text). A thread is listed under one question only. All HN text read via hn.algolia.com/api/v1/items/ID.

## Q1. "Is full stack development cooked"

**Q1-1. HN — "Tech is dead – also every tech stack"**
- Link: https://news.ycombinator.com/item?id=50466256 | Date: 2026-11-12 | Poster: yanikkumar | Pts/Com: 6 / 8 (2 top-level, both read)
- Post (paraphrase): web development and tech stacks felt exciting in 2016; now "everything seems boring and lame to learn".
- Mood: mixed (one agrees tech is "exploitative, boring, harmful" but "alive"; one advises pivoting to durable industries).
- Hopeful: "So get interested in the needs that will never go away." — FrankWilhoit, https://news.ycombinator.com/item?id=50466467
- Pessimistic: "it’s very much alive and sucking the life out of us." — latexr, https://news.ycombinator.com/item?id=50466400
- Data: no data cited. COI: none apparent.
- Relevance caveat: about tech stacks/web dev being "dead" in general, not full stack specifically. HN Algolia searches for "full stack cooked", "full stack dead", "full-stack developer dead" returned no other on-topic HN thread in the window.

## Q3. "Is frontend dead"

**Q3-1. HN — "Ask HN: Has AI killed the front end engineer role?"**
- Link: https://news.ycombinator.com/item?id=49660304 | Date: 2026-09-11 | Poster: johndavid9991 | Pts/Com: 9 / 4 (3 top-level, all read; post has no body)
- Mood: mixed (all three answer "No", but two say AI is killing CMS/small-site and "mediocre" roles).
- Hopeful: "But front end in general isn't doomed." — CM30, https://news.ycombinator.com/item?id=49666074
- Pessimistic: "AI is killing the average/mediocre/order taker roles whether frontend or backend or full stack." — codegeek, https://news.ycombinator.com/item?id=49663813
- Data: no data cited. COI: none apparent.

**Q3-2. HN — "Ask HN: Are any startups hiring front-end developers, or are they just using AI?"**
- Link: https://news.ycombinator.com/item?id=48778312 | Date: 2026-07-03 | Poster: Kathan2651 (4+ yrs React/Next.js, job hunting) | Pts/Com: 3 / 3 (2 top-level, both read)
- Mood: mixed (post is despairing; both replies say demand exists, with caveats).
- Hopeful: "we're searching for front-end developers like crazy" — claude-ai (says it is a "bad" alt account; adds: only if also strong in UX), https://news.ycombinator.com/item?id=48778589
- Pessimistic: no pessimistic comment. Post itself: "it feels like the market gave up on me." — https://news.ycombinator.com/item?id=48778312
- Data: no data cited (kathir05 asserts postings are "fragmented and monopolised by few players", no source).
- COI: **yes, commenter kathir05** promotes jobs.huntyourtribe.com ("We started to index jobs ...") = own product. Poster: none apparent.

## Q4. "Is web development dying"

**Q4-1. HN — "The death of web development education"** (link post to https://molily.de/web-dev-education/)
- Link: https://news.ycombinator.com/item?id=49927100 | Date: 2026-10-01 | Poster: ibobev | Pts/Com: 241 / 194 (39 top-level; first 8 read)
- Mood: mixed, leaning doom (educators report falling course/book sales and fear "dumbing down"; others say AI tutoring is better and demand for judgement remains).
- Hopeful: "there is still a desire to learn how to truly build quality systems" — kayashaolu2 (teaches web architecture), https://news.ycombinator.com/item?id=49929172
- Pessimistic: "My course and book sales have dropped significantly." — __mharrison__, https://news.ycombinator.com/item?id=49927710
- Data: top comment by wagslane (Boot.dev founder): Boot.dev revenue up "low double digit percent" in 2026 vs 2025, after 2025 was "nearly double 2024" (company self-report, no figures). Article data: see Q4 article check below.
- COI: **yes, top commenters** — wagslane (HN bio: "Founder of https://www.boot.dev", a paid coding-education site); santiagobasulto (HN bio: founder of DataWars, EdTech; says B2C revenue fell); __mharrison__ (says he is an educator/author selling courses and books). Poster: none apparent (HN bio not checked).

**Q4-2. HN — "Ask HN: Are web development jobs over in the age of AI?"**
- Link: https://news.ycombinator.com/item?id=45572779 | Date: 2025-10-13 | Poster: colesantiago | Pts/Com: 2 / 2 (both read)
- Mood: mixed (one "more or less yes", one "no, they become web dev using AI").
- Hopeful: "No, but they will become 'web dev using AI' jobs." — onion2k, https://news.ycombinator.com/item?id=45576192
- Pessimistic: "More or less yes, but not necessarily because AI is taking over" — proc0, https://news.ycombinator.com/item?id=45572899
- Data: no data cited. COI: none apparent.

**Q4-3. HN — "Ask HN: Is Web Development in a rut?"**
- Link: https://news.ycombinator.com/item?id=46574121 | Date: 2026-01-11 | Poster: falloutx | Pts/Com: 1 / 2 (1 top-level read)
- Mood: mixed (doom post; the one top-level reply is upbeat).
- Hopeful: "I think its fine" — chiengineer, https://news.ycombinator.com/item?id=46574249
- Pessimistic (post): "The industry is kind of in a bad spot" — https://news.ycombinator.com/item?id=46574121
- Data: chiengineer says the industry "is a couple hundred billion per year" — no source [Unverified]. COI: none apparent.

Opened but excluded from Q4 as off-topic: HN 50555002 "Ask HN: Tips for transitioning from web development to embedded/firmware?" (2026-11-19, 154 pts / 97 com; about embedded careers, not web dev's future); HN 49466597 "Ask HN: Should I leave web development to study medicine in my mid-30s?" (2026-08-27, 7 / 13; mostly medicine advice; one comment, bruce511, says "Web development is the lowest form of programming").

## Q5. "Is software engineering doomed"

**Q5-1. HN — "Ask HN: What do I do now that software engineering is dead?"**
- Link: https://news.ycombinator.com/item?id=47157770 | Date: 2026-02-25 | Poster: eerichmond33 (master's student) | Pts/Com: 5 / 6 (5 top-level, all read)
- Mood: hopeful (4 of 5 replies reject "dead").
- Hopeful: "I don't think software engineering is going to die." — anupshinde, https://news.ycombinator.com/item?id=47158089
- Pessimistic (post; no pessimistic reply): "most hard skills i.e. coding, math, etc are just gone in the near future" — https://news.ycombinator.com/item?id=47157770
- Data: no data cited (kerlue: "Anecdotally" companies revisiting buy vs build). COI: none apparent (anupshinde links a YouTube video; owner not checked).

**Q5-2. HN — "Software Engineering Is Dead. Long Live Product Engineering"** (link to newsletter.chainofthought.show)
- Link: https://news.ycombinator.com/item?id=49956358 | Date: 2026-10-04 | Poster: cliffclimber | Pts/Com: 28 / 15 (7 top-level, all read)
- Mood: hopeful (most top-level replies say not dead / it evolves).
- Hopeful: "Software Engineering is not dead, damn it." — betteryet, https://news.ycombinator.com/item?id=49956682
- Pessimistic: "It’s not dead, but it’s starting to feel nostalgic." — trentnix, https://news.ycombinator.com/item?id=49956814
- Data: no data in comments; linked article not opened. COI: link is to a newsletter; poster's HN bio is empty, so whether poster = author is not confirmed.

**Q5-3. HN — "From Today, Software Engineering Is Dead"** (link to building138.com)
- Link: https://news.ycombinator.com/item?id=48093950 | Date: 2026-05-11 | Poster: usernamed7 | Pts/Com: 15 / 11 (8 top-level, all read)
- Mood: mixed (most dispute the article's painting/photography analogy; one says AI progress "only seems to be accelerating").
- Hopeful: "Long live Software Engineering!" — ZeroClickOk, https://news.ycombinator.com/item?id=48094197
- Pessimistic: "this is a rapidly developing tech whose progress only seems to be accelerating" — squidbeak, https://news.ycombinator.com/item?id=48094272
- Data: no data cited. COI: none apparent (poster bio empty; authorship of the blog not confirmed).

**Q5-4. HN — "Ask HN: Software people, where are you taking your careers next?"**
- Link: https://news.ycombinator.com/item?id=49664807 | Date: 2026-09-11 | Poster: cedws | Pts/Com: 12 / 9 (3 top-level, all read)
- Post: "I once arrogantly thought software engineering would be one of the last roles to be impacted by AI, but now it's looking like it's one of the first."
- Mood: mixed (one "not so cooked", one "retirement", one "peers joining union trades").
- Hopeful: "In my opinion, we are not so cooked in software engineering." — nordcode, https://news.ycombinator.com/item?id=49665149
- Pessimistic: "I see my peers joining union trades." — Computer0, https://news.ycombinator.com/item?id=49664814
- Data: no data cited. COI: none apparent.

**Q5-5. HN — "Everyone is wrong about AI and Software Engineering"** (link to deadneurons.substack.com)
- Link: https://news.ycombinator.com/item?id=46756187 | Date: 2026-01-25 | Poster: nr378 (HN bio: "Cambridge Computer Scientist") | Pts/Com: 25 / 12 (7 top-level, all read)
- Mood: mixed (skeptical of the article both ways; one says LLMs will do more of the job, one says humans stay creative).
- Hopeful: "I doubt AI will take over." — WheelsAtLarge, https://news.ycombinator.com/item?id=46757280
- Pessimistic: "won't be able to do more and more of this as time passes." (context: doubting the author's claim that LLMs can't do requirements work) — philipswood, https://news.ycombinator.com/item?id=46756455
- Data: no data cited. COI: possible own-Substack promotion [inferred, not confirmed]: nr378 also submitted "Software Engineering Isn't Dead Yet" (47247067) and "AI Is Not Going to Kill Software Engineering" (47268197).

## Q6. "Is CS doomed"

**Q6-1. HN — "Ask HN: CS degrees, do they matter again?"**
- Link: https://news.ycombinator.com/item?id=43816853 | Date: 2025-04-28 | Poster: platevoltage (ex-bootcamp grad, Upwork freelancer) | Pts/Com: 86 / 240 (46 top-level; first 6 read)
- Post: "The job market is bad for everyone right now." Asks whether a <$15K online CS degree is worth it.
- Mood: mixed, leaning hopeful about the degree as a hiring filter (mostly "yes, cheaply"; some say credential matters little).
- Hopeful: "Those numbers are small enough that they're almost definitely worth it." — WorkerBee28474, https://news.ycombinator.com/item?id=43817064
- Pessimistic: "the raw credential is of little value" (unless tier-2+ school) — wai1234, https://news.ycombinator.com/item?id=43817125
- Data: WorkerBee28474 gives costs (WGU BSCS "5/10K", Georgia Tech OMSCS "7K") with no source [Unverified]. No labour-market data. COI: none apparent.

**Q6-2. HN — "Ask HN: Would you get a CS degree today?"**
- Link: https://news.ycombinator.com/item?id=44858310 | Date: 2025-08-10 | Poster: reilly3000 (asking for his son; ~$130K cost) | Pts/Com: 39 / 124 (46 top-level; first 9 read)
- Mood: hopeful (most of the first 9 say yes or "stay upwind"; tptacek and trenchpilgrim say no CS major).
- Hopeful: "Assuming you are able to finish the degree, no major has better ROI." — SamvitJ, https://news.ycombinator.com/item?id=44859493
- Pessimistic: "I recommended against CS degrees to both my kids" — tptacek, https://news.ycombinator.com/item?id=44859396
- Data: cost figures only (post ~$130K; lexandstuff: University of London on Coursera "~20-25K USD"). No market data. COI: none apparent.

**Q6-3. HN — "Computer science enrollment data suddenly shows a big drop"** (link to Washington Post, 2026-04-13)
- Link: https://news.ycombinator.com/item?id=47750939 | Date: 2026-04-13 | Poster: 1vuio0pswjnm7 | Pts/Com: 47 / 77 (16 top-level; first 10 read)
- Mood: mixed (several blame hype/oversupply and say correction is healthy; one sees doomerism from influencers).
- Hopeful: "I do believe studying CS can still lead to decent paying careers." — cedws, https://news.ycombinator.com/item?id=47752296
- Pessimistic: "Now it's not easy to get a job as a new grad" — garbawarb, https://news.ycombinator.com/item?id=47752215
- Data: the post is a Washington Post article on enrollment; paywalled, NOT opened, so its figures are not recorded here. Comments: anecdotes only (ModernMech: CS was #2 most-asked major at a NYC-area college expo). COI: none apparent.

**Q6-4. HN — "Ask HN: Is there a point in me getting a CS degree anymore?"**
- Link: https://news.ycombinator.com/item?id=42859394 | Date: 2025-01-28 | Poster: vik0 (European CS student considering agriculture) | Pts/Com: 16 / 38 (18 top-level; first 6 read)
- Mood: hopeful on AI risk (most say AI is not replacing engineers; several say switch if you dislike CS).
- Hopeful: "Don't believe the goofballs. AI isn't close to replacing software engineers." — lostdog, https://news.ycombinator.com/item?id=42861418
- Pessimistic: "CS is at the very bottom of that list" (of degrees worth doing if you dislike them) — sky2224, https://news.ycombinator.com/item?id=42861926
- Data: no data cited. COI: none apparent.

**Q6-5. HN — "AI is destroying my CS degree"** (link to lordtoots.bearblog.dev, a student's blog)
- Link: https://news.ycombinator.com/item?id=50353300 | Date: 2026-11-03 | Poster: speckx | Pts/Com: 129 / 121 (33 top-level; first 9 read)
- Mood: mixed (supportive of the student; one top commenter expects AI to wipe out software jobs).
- Hopeful: "AI is not replacing you or an education." — tcdent, https://news.ycombinator.com/item?id=50353569
- Pessimistic: "I actually do think that's still likely to be the case going forward." (context: AI wiping out software jobs) — johsole, https://news.ycombinator.com/item?id=50353634
- Data: no data cited. COI: none apparent. Caveat: moomin notes the post is about learning quality, not jobs.

## Q7. "Is the job market getting better"

**Q7-1. HN — "Ask HN: Is the Job Market Actually Bad?"**
- Link: https://news.ycombinator.com/item?id=47988268 | Date: 2026-05-02 | Poster: idontwantthis (laid off, new job in a week) | Pts/Com: 138 / 211 (56 top-level; first 7 read)
- Mood: doom-leaning mixed (long searches, juniors "bloodbath"; one says better than recent months).
- Hopeful: "it's not as bad as it was in the last several months" — sixhobbits, https://news.ycombinator.com/item?id=47988917
- Pessimistic: "For juniors and new grads, it's a bloodbath." — tavavex, https://news.ycombinator.com/item?id=47993852
- Data: personal only — xboxnolifes: response rate fell from "~35%" to "~18%" (US, n=1); tavavex: application-to-interview rates "probably <1%" (estimate). COI: none apparent (mbgerring links his own portfolio as a job seeker).

**Q7-2. HN — "Ask HN: What is the job market like?"**
- Link: https://news.ycombinator.com/item?id=48589357 | Date: 2026-06-18 | Poster: gardnr | Pts/Com: 56 / 62 (17 top-level; first 10 read)
- Mood: doom-leaning mixed (layoffs, RTO, offshoring; one says June better; one says numbers are "pretty good").
- Hopeful: "To go by the numbers, it's pretty good." — bwestergard, https://news.ycombinator.com/item?id=48589682
- Pessimistic: "Everyone I know is having a hard time in all sorts of industries." — asdff, https://news.ycombinator.com/item?id=48589684
- Data: bwestergard links CompTIA's Tech Jobs Report (comptia.org; date/sample not stated in comment). Mc91 (US programmer, n=1) recruiter LinkedIn mails: 2022 twenty-seven, 2023 four, 2024 none, 2025 none, 2026 one. COI: none apparent.

**Q7-3. HN — "Is the job market for software devs starting to improve?"**
- Link: https://news.ycombinator.com/item?id=43310886 | Date: 2025-03-09 | Poster: rizs12 | Pts/Com: 19 / 22 (11 top-level; first 10 read)
- Mood: mixed (some see more recruiter messages; others "worst I can remember").
- Hopeful: "This is the most frequent I've seen since early 2022." — VirusNewbie, https://news.ycombinator.com/item?id=43322479
- Pessimistic: "Worst i can remember and keeps getting worse." — anovikov, https://news.ycombinator.com/item?id=43310971
- Data: summizeralert claims SWE roles up "~18% YoY (LinkedIn data)" for Q4 2023-Q1 2024, no link [Unverified]; dserban points to purchasing-manager and auto-loan delinquency indicators (no figures); ironmagma links hnhiring.com/trends. COI: none apparent.

**Q7-4. HN — "Ask HN: How bad is the software engineering job market?"** (newest)
- Link: https://news.ycombinator.com/item?id=50795352 | Date: 2026-12-07 | Poster: yoyesyoyes | Pts/Com: 2 / 2 (both read)
- Mood: doom.
- Hopeful: none.
- Pessimistic: "It's all over there and people just switch careers" (non-US) — anovikov, https://news.ycombinator.com/item?id=50795403 ; also "Things are bad." — airhangerf15, https://news.ycombinator.com/item?id=50823056
- Data: personal only (airhangerf15: laid off March 2025, took a job at a "$35k/year cut" after six months; 25 years in industry). COI: none apparent.

**Q7-5. HN — "Tell HN: This Quarter saw the highest 'Who Wants To Be Hired' comments"**
- Link: https://news.ycombinator.com/item?id=50756320 | Date: 2026-12-04 | Poster: shubhamjain | Pts/Com: 12 / 7 (5 top-level, all read)
- Mood: doom (post) with skeptical replies questioning the data.
- Hopeful: none truly hopeful; closest: "I don't worry about job because I have much work to do." — yanlanshi, https://news.ycombinator.com/item?id=50757387
- Pessimistic (post): "it could also be a worrying signal about the state of the job market." — https://news.ycombinator.com/item?id=50756320
- Data: **yes** — poster's own count of comments on HN's monthly "Who wants to be hired?" threads (graph + gist https://gist.github.com/shubhamjain/580a366dac7a578c3ca13ce927327f39); source HN, period through Q4 2026, global HN users; poster notes bots/AI agents may inflate it; nicerice asks whether it controls for HN user growth; sandcat_ notes many new accounts. Exact counts not read (gist not opened).
- COI: none apparent (HN bio links his own product textquery.app, not promoted in the post).

## Q8. "Is the market recovering 2026"

**Q8-1. HN — "Tech job relocation market is recovering. The competition is growing faster"** (link to relocateme.substack.com)
- Link: https://news.ycombinator.com/item?id=47718458 | Date: 2026-04-10 | Poster: andrewstetsenko | Pts/Com: 41 / 71 (7 top-level, all read)
- Mood: mixed, leaning doom ("very divided" market; tariffs, rates, H-1B anger).
- Hopeful: "I had no trouble landing interviews and getting a new role." — lubujackson, https://news.ycombinator.com/item?id=47719555
- Pessimistic: "This remains quite the nasty storm of a job market." — stego-tech, https://news.ycombinator.com/item?id=47719797
- Data: see article check below. Comments: no data (booleandilemma's "10% more jobs but 2-5x times more candidates" is a hypothetical).
- COI: **likely yes, poster** — submits the Relocate.me Substack (Relocate.me = relocation job board/recruiting service); poster's HN bio empty, link between poster and company inferred from repeated Relocate.me submissions (e.g., 42715954 "Relocating for Tech Jobs in 2025"). booleandilemma links a political petition.

**Q8-2. HN — "Is the Job Market Improving?"**
- Link: https://news.ycombinator.com/item?id=43878889 | Date: 2025-05-03 | Poster: rizs12 | Pts/Com: 6 / 7 (5 top-level, all read)
- Mood: mixed (data says flat/declining; anecdotes say recruiters returning).
- Hopeful: "anecdotally for tech jobs in the USA, it seems to be improving." — mooreds, https://news.ycombinator.com/item?id=43878902
- Pessimistic: "Just looking at job postings data it seems like: no" — daemonologist, https://news.ycombinator.com/item?id=43881575
- Data: **yes** — daemonologist cites Indeed Software Development job postings index via FRED (series IHLIDXUSTPSOFTDEVE, US): most decline in 2022H2-2023, "~10% annual decline since then"; and hnhiringtrends.com (HN Who's Hiring counts, "pretty flat since late 2023"). rickcarlino cites layoffs.fyi (no figures). COI: none apparent (mooreds works at FusionAuth per bio; not selling here).

**Q8-3. HN — "Tech hiring still hasn't recovered from 2022 – and may not soon"** (link to lukasz-madon.github.io/hacker-news-monthly-top-level-comments/)
- Link: https://news.ycombinator.com/item?id=45805021 | Date: 2025-11-03 | Poster: lukasm | Pts/Com: 6 / 3 (1 top-level read)
- Mood: mixed (single reply reframes 2022 as an anomaly).
- Hopeful: "wasn't the early covid hiring a spree (above average)" — verdverm, https://news.ycombinator.com/item?id=45805678
- Pessimistic: title of post (no pessimistic comment).
- Data: linked page charts HN monthly hiring-thread top-level comment counts (see article check below). COI: none apparent; poster is probably the page author [inferred from username vs. GitHub Pages name], no product sold.

**Q8-4. HN — "The tech job market is in its best shape in years"** (link to coryalthoff.com essay)
- Link: https://news.ycombinator.com/item?id=50643672 | Date: 2026-11-25 | Poster: coryalthoff | Pts/Com: 2 / 1 (read)
- Mood: doom (the only comment disputes the headline).
- Hopeful: the post/essay title itself (no hopeful comment).
- Pessimistic: "Funny that comp sci new grad unemployment is higher than art history." — bigpapikite, https://news.ycombinator.com/item?id=50643863
- Data: see article check below.
- COI: **yes, poster** — HN bio: "Author of The Self-Taught Programmer and The Self-Taught Computer Scientist. 10K+ people read my AI and tech newsletter Self-Taught Takes"; submitted his own essay.

**Q8-5. HN — "Ask HN: What will tech employment look like in 10 years?"**
- Link: https://news.ycombinator.com/item?id=43953092 | Date: 2025-05-11 | Poster: ipnon | Pts/Com: 79 / 104 (38 top-level; first 7 read)
- Post: predicts "a sustained contraction in the software engineering labor market"; "Headcounts at FAANG I don't see recovering soon if ever."
- Mood: mixed (several doubt LLM replacement; giantg2 expects offshoring and few entry jobs).
- Hopeful: "I don't really think you will see a massive drop-off in employment" — frankc, https://news.ycombinator.com/item?id=43953431
- Pessimistic: "I'm not optimistic." — giantg2, https://news.ycombinator.com/item?id=43953306
- Data: no data cited. COI: none apparent.

Also opened, not counted (1-2 comment link posts, minimal discussion): HN 50477772 and 50448993, both "State of the tech job market: late 2026" (Lenny's Newsletter, 2026-11-13 / 2026-11-11; 9 pts/1 com and 2 pts/2 com). Only comments: "It's the hottest job market I've ever seen for EE and embedded SW." (otekengineering, https://news.ycombinator.com/item?id=50479396) and a quote of the article: "Demand for designers continues to hit record lows" (theroadnotbacon, https://news.ycombinator.com/item?id=50449077). HN 44110943 "Is the job market for software developers collapsing?" (lemire.me, 2025-05-27, 26/19) opened but not recorded for space; jvanderbot's comment summarises the article's BLS-based data ("23% increase in employment the last 3 years"; "Data ends before 2024"; BLS projects "17% growth until 2033").

## Q2. "Is full stack dead" (DEV records; HN had no on-topic thread)

DEV note: comments read via https://dev.to/api/comments?a_id=ID, which returns top-level comments in chronological order (DEV's API does not expose its "top" sort), so "top comments" on DEV = first 7-8 top-level comments by time. Reactions = public_reactions_count from https://dev.to/api/articles/USER/SLUG. Comment links use https://dev.to/USER/comment/ID.

**Q2-1. DEV — "A Full-Stack Developer Is A Myth"**
- Link: https://dev.to/adamthedeveloper/a-full-stack-developer-is-a-myth-3bmk | Date: 2025-11-07 | Poster: adamthedeveloper | Reactions/Com: 132 / 60 (API: 41 top-level, 59 incl. replies; first 8 read)
- Post: "true mastery across the entire modern technology stack is a myth"; argues for T-shaped skills.
- Mood: mixed (most agree the "full-stack" label is overloaded; one veteran says he is a real full-stacker; one blames AI-driven cost cutting).
- Hopeful: "I'd say I am, and have always been, a full-stack developer." — miketalbot, https://dev.to/miketalbot/comment/329bf
- Pessimistic: "The “full-stack” myth has done more harm than good." — milutin_rankovic_92c9e2d9, https://dev.to/milutin_rankovic_92c9e2d9/comment/328ne
- Data: no data cited. COI: **commenter elanatframework** promotes own product ("At Elanat, we offer ... WebForms Core"). Poster: none apparent (profile links a personal portfolio site).

**Q2-2. DEV — "Full Stack Fatigue:"**
- Link: https://dev.to/cheetah100/full-stack-fatigue-22de | Date: 2025-10-27 | Poster: cheetah100 (Peter Harrison) | Reactions/Com: 99 / 21 (API: 16 top-level, 21 total; first 7 read)
- Post: veteran (started with DBase) says the stack needed for a web app is now overwhelming ("Why Staying Relevant Feels Like Climbing Everest").
- Mood: mixed (agreement that the stack is too big; one optimistic that AI helps full-stackers).
- Hopeful: "I'm more optimistic about the role of a fullstack engineer." — dclnbrght, https://dev.to/dclnbrght/comment/322lh
- Pessimistic: "It's a hard time for everyone in this industry now due to job cuts" — steve_tomlin_ced0d3c7183c, https://dev.to/steve_tomlin_ced0d3c7183c/comment/3245o
- Data: no data cited. COI: commenter elanatframework again promotes WebForms Core; poster's profile links devcentre.nz (not checked; nothing sold in post) — none apparent for poster.

**Q2-3. DEV — "There's no Such Thing as FullStack Anymore"** (low engagement)
- Link: https://dev.to/jeramos/theres-no-such-thing-as-fullstack-anymore-535n | Date: 2025-08-23 | Poster: jeramos | Reactions/Com: 0 / 3 (API returns 2: one "well said.", one author reply)
- Post: "there's no such thing as "Full Stack" anymore ... the AI revolution has just made that impossible to ignore"; proposes "MultiStack".
- Mood: agrees with post (doom on the label, not on jobs) — too few comments to judge.
- Hopeful: none. Pessimistic: only "well said." — arnel_walsh_625a6b6b10c2b, https://dev.to/arnel_walsh_625a6b6b10c2b/comment/30n4p
- Data: no data cited. COI: none apparent.

Q2 coverage: 3 DEV posts, but only 2 have real discussion. Also found (metadata only, 0 comments, not counted): DEV "FULL-STACK IS DEAD. (Or Is It?)" (techrajeshnandi, 2026-02-24, 1 reaction/0 comments); "Full-Stack Development in the AI Age: Irreplaceable Skills" (thinkaddict, 2025-12-19, 0/0).

## Additional records (DEV and Blind), filed under their questions

Blind note: Blind posts were read with WebFetch (no login). Plain curl gets HTTP 403, which was not worked around. Blind hides part of each thread behind "Sign up for free to see all comments", so only visible comments were read. Blind quotes below are as WebFetch returned them. WebFetch says they are verbatim, but I could not check them character by character. Blind has no per-comment permalinks, so comment links are the thread URL. Dates without a year follow Blind's format, which drops the year for the current year: "Jul 23" = 2026-07-23 and "Dec 6" = 2026-12-06 [inferred from format; older posts show a year, e.g. "Dec 17, 2025"]. Blind shows a run-together number next to each post (e.g. "421231"), probably likes|comments|views. The splits below are my inference, cross-checked against the "Based on N comments" line in Blind's AI summary.

**Q3-3. DEV — "Are Frontend Developers Cooked? Is Frontend design safe?"**
- Link: https://dev.to/erikch/are-frontend-developers-cooked-is-frontend-design-safe-nn8 | Date: 2026-09-30 | Poster: erikch (Erik Hanchett) | Reactions/Com: 63 / 35 (API: 31 top-level, 33 total; first 8 read)
- Post: "I don't think the work is going away. The frontend developer title is what's changing".
- Mood: hopeful (commenters say frontend is changing, not disappearing; a11y and judgement still need humans).
- Hopeful: "I think frontend development is changing, but not disappearing." — johnnylemonny, https://dev.to/johnnylemonny/comment/3g715
- Pessimistic: "If AI takes anything first, I'd bet on the glue between the two halves" — beusebiu, https://dev.to/beusebiu/comment/3g70k
- Data: no data cited (anecdote of a 62-year-old dev whose workload is about half Claude).
- COI: **poster, mild**. The post promotes his own YouTube video, his profile links programwitherik.com, and he endorses kiro.dev as his agent harness. Whether he is affiliated with Kiro is not verified here.

**Q3-4. Blind — "Front end(web) specialists are cooked. If you disagree explain why they are still needed."**
- Link: https://www.teamblind.com/post/front-endweb-specialists-are-cooked-if-you-disagree-explain-why-they-are-still-needed-x4k67vva | Date: 2026-07-23 [year inferred] | Poster: TpJL35 (no company shown) | Counts: raw "421231", probably 4 likes / 21 comments / 231 views [inferred; AI summary says 21 comments] | Login wall: yes, partial
- Post (paraphrase): a good backend engineer plus a designer has made the frontend specialist role redundant.
- Mood: doom-leaning mixed (OP and some say redundant or "both are cooked"; an Apple commenter says complex web products still need FE).
- Hopeful: "You need FE to build products like google maps, uber on the web" — Apple / ooofa, thread link above
- Pessimistic: "I think both are cooked equally." — Apple / ooofa (first comment, 7 likes), thread link above
- Data: no data cited. COI: none apparent.

**Q7-6. DEV — "What two months of interviewing taught me about the 2026 tech job market"**
- Link: https://dev.to/ale3oula/what-two-months-of-interviewing-taught-me-about-the-2026-tech-job-market-3d8n | Date: 2026-08-28 | Poster: ale3oula (Alexandra; laid off in a July restructuring; interviewed for frontend/SWE/full-stack roles) | Reactions/Com: 84 / 39 (API: 25 top-level, 39 total; first 8 read)
- Post: a job market "I would politely describe as insane"; employers want an exact fit rather than potential.
- Mood: doom (commiseration; long searches, AI screening, data-harvesting fake interviews).
- Hopeful: none among first 8 (closest: "your insights made things much clearer for me" — jsb-securedme, https://dev.to/jsb-securedme/comment/3dlh7)
- Pessimistic: "it has been three years for me and it's the same" — mmg6010, https://dev.to/mmg6010/comment/3dmao
- Data: no data cited. COI: possible, commenter unitbuilds ("You might find this useful" plus a link; target not checked). Poster: none apparent.

**Q7-7. Blind — "is SWE hiring actually coming back or are we coping?"**
- Link: https://www.teamblind.com/post/is-swe-hiring-actually-coming-back-or-are-we-coping-of322r8w | Date: 2026-12-06 [year inferred] | Poster: Newmobiuse (no company shown) | Counts: raw "4183,099", probably 4 likes / 18 comments / 3,099 views [inferred] | Login wall: yes, after 7th comment
- Post (paraphrase): "my team's" forecast ranks SWE as the strongest 90-day outlook (+1.8%) and finance/accounting the weakest (-4.0%). It notes about 75K open US SWE jobs on company career sites as of Nov 30, against 1.01M in retail/hospitality.
- Mood: mixed, mostly joking or skeptical (ghost postings, PERM-application postings; one says SWE hiring "has always been good").
- Hopeful: "SWE hiring has always been good" — Meta / AL291GHC, thread link above
- Pessimistic: "Ghost postings" — Google / Stock Fall, thread link above
- Data: **cited but unsourced**: forecast +1.8% / -4.0%; US career-site open jobs as of Nov 30 (SWE 75K, data & AI 35K, cybersecurity 12K, retail & hospitality 1.01M, healthcare & nursing 682K). No source named, no method given [Unverified].
- COI: **possible, poster** (cites "my team's" jobs forecast, product unnamed). **Commenter** Amazon / FreshPE promotes "JobShifu" (product).

**Q8-6. Blind — "Will the Job Market Be Better in 2026?"**
- Link: https://www.teamblind.com/post/will-the-job-market-be-better-in-2026-ijkj5nvz | Date: 2025-12-17 | Poster: Newjobai (no company shown) | Counts: raw "21180", probably 2 likes / 1 comment / 180 views [inferred]; 1 visible comment
- Post: shares a FinalRound AI blog article describing a "low-hire, low-fire environment" for 2026.
- Mood: doom (only reply: "Nope").
- Hopeful: none. Pessimistic: "Nope" — Google / yoshka, thread link above
- Data: no statistics visible; only the linked vendor blog.
- COI: **yes, poster**. The link goes to FinalRound AI, which sells Interview Copilot, AI Mock Interview, Resume Builder, Auto Apply and a Recruiters Hotline. The username "Newjobai" suggests a promotional account [inferred].

**Q1-2. Blind — "Frontend is cooked, is full-stack next?"**
- Link: https://www.teamblind.com/post/frontend-is-cooked-is-full-stack-next-jaz4elhi | Date: 2026-10-13 [year inferred; the search tool called it "about 62 days old", which is consistent] | Poster: Mercari / vp-soon | Counts: raw "33766,570", probably 33 likes / 76 comments / 6,570 views [inferred] | Login wall: yes, partial
- Post (paraphrase): AI now does most frontend implementation, so FE engineers are moving to full stack. Should people aim for deep backend expertise instead?
- Mood: doom (top comment, 90 likes, says backend is even easier for agents; another says only nepotism is job security; one pushback about hard problems).
- Hopeful: "Some things are just hard. Like serving git at scale." — Meta / mzberg (16 likes), thread link above
- Pessimistic: "Most backend is even easier for agents." — GitHub / hubscrub (90 likes), thread link above
- Data: no data cited. COI: none apparent (one comment says "Try Fable 5.1" without context).

**Q1-3. DEV — "The Software Industry is "Cooked" !"** (low engagement)
- Link: https://dev.to/dehemi_fabio/the-software-industry-is-cooked--f7p | Date: 2025-05-26 | Poster: dehemi_fabio | Reactions/Com: 4 / 2 (1 top-level + 1 reply)
- Post: "the golden age you've been sold is rapidly dimming" (AI, outsourcing and oversupply).
- Mood: the only reply pushes back, so hopeful/skeptical (n=1).
- Hopeful: "That sounds pretty unrealistic." — member_ecce283e, https://dev.to/member_ecce283e/comment/2o4n0
- Pessimistic (post): "the golden age you've been sold is rapidly dimming" — https://dev.to/dehemi_fabio/the-software-industry-is-cooked--f7p
- Data: **cited without sources** [Unverified]: Salesforce engineers "up to 30% more done"; IT outsourcing market "nearing $617 billion in 2024", "projected to exceed $800 billion by 2029"; "64% of IT leaders globally are now outsourcing development". No links in the post.
- COI: none apparent (profile links a personal portfolio).

Q1 coverage: 3 records, but none is strictly about "full stack" being cooked. Q1-1 is about tech stacks generally, Q1-2 asks whether full stack is "next" after frontend, and Q1-3 is about the whole software industry. On HN, no on-topic "full stack cooked" thread exists in the window.

## Article checks for link posts (the linked page was opened, 2026-12-14)
- **Q8-1 Relocate.me Substack** (https://relocateme.substack.com/p/the-tech-relocation-job-market-is, published 2026-04-10 per page metadata). Cites: "The CompTIA 2026 State of the Tech Workforce report projects net tech employment growing by 1.9% this year, with software development roles up 2.6%". Also "Indeed job posting data ... developer listings up roughly 2-4% month over month". Its own "analysis of 4,815 relocation-friendly tech roles". USCIS "roughly 780,000 registrations for 85,000 slots in the FY2025 cycle". The Substack's metadata shows paid plans ("1:1 Advisory", payments enabled), which **confirms a commercial interest**. Note: HN commenter booleandilemma's line "A market with 10% more jobs but 2-5x times more candidates isn’t a better market, it’s a harder one wearing a better outfit" is copied word for word from this article, without saying so.
- **Q8-3 Łukasz Madoń page** (https://lukasz-madon.github.io/hacker-news-monthly-top-level-comments/, "Written on November 3, 2025", updated March and June 2026). Data: top-level comment counts for HN "Who is hiring?" and "Who wants to be hired?" threads 2015-2025, set against the Effective Federal Funds Rate. Also the LinkedIn Workforce Report hiring-rate index (US; indexed to 2016 average): "Technology, Information and Media" Jan 2026 0.89 (+0.7% YoY) and "Professional Services" 0.85 (-5.0%). Conclusion: "a meaningful recovery is unlikely before 2027"; the March 2026 update says "The picture hasn’t materially improved."
- **Q8-4 Cory Althoff essay** (https://coryalthoff.com/essays/tech-job-market-best-shape-in-years, dated November 12, 2026; subtitle "Unless you write code for a living"). It repeats Lenny Rachitsky's State of the Tech Job Market claim. It says "software engineering jobs have plateaued, and entry-level software engineers are getting hit the hardest". It says hardware engineering openings recently doubled and PM openings are "at their highest in nearly four years". It cites "According to TrueUp, open marketing and growth jobs at tech companies are up 61% from their low", and says recent CS grads have higher unemployment than art history majors (source not named in the text read). The essay plugs his own newsletter ("in this newsletter"), which confirms the COI.
- **Q4-1 molily.de "web-dev-education"**: opened. No statistics found by a number/percent scan; it is an essay about the economics of web-dev teaching. So no data cited.
- Not opened: Washington Post (Q6-3, paywall), newsletter.chainofthought.show (Q5-2), building138.com (Q5-3), deadneurons.substack.com (Q5-5), lordtoots.bearblog.dev (Q6-5), Lenny's Newsletter "State of the tech job market: late 2026".

## Opened but not counted
- HN 50555002 (web dev to embedded; off-topic), HN 49466597 (web dev to medicine; off-topic), HN 44110943 "Is the job market for software developers collapsing?" (2025-05-27, 26/19; read; dropped to keep Q7 at its cap), HN 50477772 / 50448993 (Lenny's "State of the tech job market: late 2026"; 1-2 comments each).
- DEV "Is "Vibe Coding" Ruining My CS Degree?" — https://dev.to/maame-codes/is-vibe-coding-ruining-my-cs-degree-3m3 (2025-12-18, 119 reactions / 64 comments; first 8 read). It is about learning, not career doom, and Q6 was full. One comment: "definitely ruining your degree + career" (abdullahjan, https://dev.to/abdullahjan/comment/334pj). Another: "Pretty sure this whole post is AI generated" (nelsonfigueroa).
- Out of date window (excluded): Blind "Is the job market getting any better?" (https://www.teamblind.com/post/is-the-job-market-getting-any-better-2ty0ramc, Jun 17, 2024); DEV "AI is a Loom" (mor10, 2023-09-28); DEV "Is the Full Stack Engineer Dead?" (justanothertechlead, 2024-10-31); DEV "The Front-End Development we're used to is dying" (misterion96, Feb 2024 per search tool).

## Found but NOT opened (not counted; URL + title only)
- HN: https://news.ycombinator.com/item?id=50620169 "Ask HN: Is a college degree still necessary for a programmer?" (fetched but not read); https://news.ycombinator.com/item?id=48403614 "Ask HN: High school student – is learning programming still worthwhile?"; https://news.ycombinator.com/item?id=49802417 "Ask HN: Should we still learn coding?"; https://news.ycombinator.com/item?id=48261753 "There's Never Been a Better Time to Study Computer Science"; https://news.ycombinator.com/item?id=48077790 "Ask HN: Is the job market actually bad or just different?"; https://news.ycombinator.com/item?id=50102558 "Ask HN: How are you navigating the current tech job market?"; https://news.ycombinator.com/item?id=50118474 "Ask HN: Thoughts on hiring junior engineers in 2026?"; https://news.ycombinator.com/item?id=50723971 "Ask HN: Why is coding "solved", but AI hasn't conquered the software world yet?"; https://news.ycombinator.com/item?id=48136029 "Front end isn't dead, but your focus needs to change" (0 comments).
- Blind: https://www.teamblind.com/post/is-backend-dying-olxxyu52 ; https://www.teamblind.com/post/what-do-roles-for-ui-engineers-look-like-now-i1giuhhs ; https://www.teamblind.com/post/front-end-vs-back-end-0kqocwhz ; https://www.teamblind.com/post/did-the-job-market-improve-7ar77ahi ; https://www.teamblind.com/post/is-tech-job-market-getting-better-hrorvb6m ; https://www.teamblind.com/post/when-will-the-job-market-improve-zsni7mnf ; https://www.teamblind.com/post/tech-jobs-back-gaujtmi8 ; https://www.teamblind.com/post/job-market-is-getting-better-ok0ctshw ; https://www.teamblind.com/post/2025-vs-2026-job-market-2cfvensg ; https://www.teamblind.com/post/is-the-job-market-improving-0dtkk7rl ; https://www.teamblind.com/post/job-markett-is-back-bk2x6bee ; https://www.teamblind.com/post/hows-the-job-market-compared-to-last-year-7yxrzslr ; https://www.teamblind.com/post/when-will-dev-market-improve-for-entry-level-hrd0hiua ; https://www.teamblind.com/post/software-engineering-is-so-cooked-by-ai-sstzojbm ; https://www.teamblind.com/post/software-engineering-is-profoundly-over-skfekvko ; https://www.teamblind.com/post/lets-be-real-99-engineers-are-cooked-xvwuyubj ; https://www.teamblind.com/post/engineers-in-tech-are-cooked-with-claude-e0l8sjbb
- DEV (metadata only via API, body/comments not read): https://dev.to/sylwia-lask/were-building-ai-to-replace-ourselves-whats-the-plan-4oll "We're Building AI to Replace Ourselves. What's the Plan?" (2026-11-04, 240 reactions / 220 comments — the most-engaged DEV post found on Q5's theme); https://dev.to/thebitforge/everyone-is-building-ai-to-replace-developers-nobody-is-building-the-plan-for-what-comes-after-4a5o (2026-11-09, 79/38); https://dev.to/james_anderson_h/not-the-end-but-a-shift-how-ai-is-pushing-computer-science-toward-deeper-engineering-47mk (2026-10-28, 39/25); https://dev.to/elshadhu/vibe-coding-fundamentals-and-the-new-job-market-reality-53f1 (2026-04-21, 46/24); https://dev.to/daniel_possiblekwabi_b57/are-you-doomed-learning-coding-in-the-ai-era-33b4 (2026-02-06, 12/13); https://dev.to/dustinmyers/the-frontend-developer-is-dead-and-thats-good-1f43 (2026-02-25, 18/2); https://dev.to/ahmedamirdev/is-frontend-dead-the-evolution-you-cant-ignore-4np6 (2025-11-20, 2/1); https://dev.to/ryo_suwito/the-great-developer-extinction-event-15kl (2025-08-23, 2/2); https://dev.to/kodatolye/ai-didnt-kill-web-development-it-changed-it-np1 (2026-05-15, 2/0); https://dev.to/charliemorrison/the-developer-job-market-just-changed-here-is-what-the-data-says-1l96 (2026-04-29, 0/0); https://dev.to/merbayerp/is-software-engineering-dead-2emk (2026-06-07, 1/0); https://dev.to/dang-w/software-engineering-isnt-dead-ehn (2026-02-06, 0/0). DEV "Software Developer Job Market Recovery: What the Data Shows in 2026" (pooyagolchian) returned 404 from the API (likely removed).

---
# PER-QUESTION TALLY

Mood = overall mood of the top comments as recorded. "Mixed" includes several I marked doom-leaning (Q7-1, Q7-2, Q8-1). "Real data" = the post, linked article or a top comment cites a named, checkable source with figures. Unsourced figures are counted separately.

| Q | Records (site) | Hopeful | Doom | Mixed | Real data cited | Unsourced figures only |
|---|---|---|---|---|---|---|
| Q1 full stack cooked | 3 (HN 1, Blind 1, DEV 1) | 1 | 1 | 1 | 0 | 1 (DEV Q1-3) |
| Q2 full stack dead | 3 (DEV 3) | 0 | 1 | 2 | 0 | 0 |
| Q3 frontend dead | 4 (HN 2, DEV 1, Blind 1) | 1 | 1 | 2 | 0 | 0 |
| Q4 web dev dying | 3 (HN 3) | 0 | 0 | 3 | 0 | 1 (Q4-3; Boot.dev revenue self-report in Q4-1 not counted as data) |
| Q5 SWE doomed | 5 (HN 5) | 2 | 0 | 3 | 0 | 0 |
| Q6 CS doomed | 5 (HN 5) | 2 | 0 | 3 | 1 (Q6-3 WaPo enrollment article; not opened, figures not checked) | 1 (Q6-1 tuition costs) |
| Q7 job market better | 7 (HN 5, DEV 1, Blind 1) | 0 | 3 | 4 | 3 (Q7-2 CompTIA link; Q7-3 hnhiring.com link; Q7-5 HN WWTBH count gist) | 2 (Q7-3 "LinkedIn ~18%" claim; Q7-7 Blind forecast) |
| Q8 market recovering 2026 | 6 (HN 5, Blind 1) | 0 | 2 | 4 | 4 (Q8-1 CompTIA/Indeed/USCIS; Q8-2 FRED Indeed index; Q8-3 LinkedIn Workforce Report + HN counts; Q8-4 TrueUp via Lenny's) | 0 |
| **Total** | **36 (HN 26, DEV 6, Blind 4)** | **6** | **8** | **22** | **8** | **5** |

Shortfalls: Q1 and Q2 have no strongly on-topic HN thread, and Q2 relies on 3 DEV posts, one of which has almost no discussion. Q4 has only 3 on-topic threads, all HN with low engagement apart from Q4-1, which is about web-dev *education*. No Blind thread was opened for Q2, Q4, Q5 or Q6.

Patterns (inference, from the records above):
- "Is X dead / cooked" threads (Q1-Q6) are mostly mixed or hopeful in the top comments on HN and DEV. The common line is "the role is changing, not dying; mediocre/CMS/CRUD work is at risk". Blind is gloomier (Q1-2, Q3-4).
- "Is the market better / recovering" threads (Q7-Q8) are where the doom is. Not one of the 13 records has hopeful top comments overall. Firsthand reports describe long searches, falling response rates, and a "bloodbath" for juniors (Q7-1).
- The only real data sits in Q7-Q8, and it points both ways. Modest posting growth: CompTIA projects software development roles up 2.6% for 2026, and Indeed developer listings are up 2-4% month over month (Q8-1). Against that: no recovery to 2022 levels (Q8-3), Indeed postings were still falling about 10% a year as of May 2025 (Q8-2), and HN "Who wants to be hired" comment volume was at a record high in Q4 2026 (Q7-5).
- The most upbeat recovery framings come from sources with something to sell. Q8-1 is Relocate.me's paid-advisory Substack. Q8-4 is a book author plugging his newsletter, though his own essay says SWE jobs "plateaued". Q8-6 is a FinalRound AI blog posted by "Newjobai". Q4-1's top comments come from EdTech founders.

---
# METHODS: what worked and what failed

Worked:
- HN Algolia search API (`/api/v1/search` and `/search_by_date`, `tags=story` / `ask_hn`, `numericFilters=created_at_i>1735689600`) with plain curl. HN Algolia items API (`/api/v1/items/ID`) for full post and comment text, authors and dates. news.ycombinator.com item pages with plain curl, used only for the order of top-level comments and the on-page points and comment counts. HN Algolia users API for bios (COI checks).
- DEV public API with curl's default client: `/api/articles/USER/SLUG` (metadata and body), `/api/comments?a_id=ID` (comment tree, chronological), and `/api/articles?tag=T&top=715&per_page=1000` for 13 tags to rank posts by comments and reactions. The ranking was the best way to find DEV's most-engaged threads.
- Blind via WebFetch: posts and the first visible comments render without login.
- WebSearch with `site:teamblind.com` / `allowed_domains: teamblind.com` and `site:dev.to` to discover threads.
- Plain curl on linked articles (Substack, GitHub Pages, personal sites) to check cited data.

Failed or limited:
- DEV API with Python urllib's default client: HTTP 403 "Forbidden Bots". Switching to curl's own default client worked. No User-Agent was faked.
- DEV site search JSON (`/search/feed_content`) returned empty results.
- Blind with plain curl: HTTP 403 block page, accepted and not bypassed. Blind's "Sign up for free to see all comments" wall: only visible comments were read, and I did not log in. Blind shows no labeled vote, comment or view counts (the splits above are inferred), no per-comment links, and no year on current-year dates (inferred).
- The WebFetch summarizer will not return long verbatim text, so Blind quotes are short fragments and could not be checked character by character.
- HN ranks comments by an undisclosed score, so "top" = page order. DEV's API gives no "top" sort, so "top" there = chronological.
- Washington Post (Q6-3) is paywalled and was not opened. Several linked newsletters were not opened because of the tool budget.
- Reddit was not attempted (per instructions; see sibling file B_questions_1_to_8.md).
