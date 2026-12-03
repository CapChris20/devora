# Devora

**The official campus hub for CECS students at UM-Dearborn.**

Connect. Collaborate. Create.

Live at **[devora-umich.vercel.app](https://devora-umich.vercel.app)**  
GitHub: [github.com/CapChris20/devora](https://github.com/CapChris20/devora)

---

## What is Devora?

Devora is a student discovery and community platform built exclusively for the College of Engineering and Computer Science (CECS) at the University of Michigan – Dearborn. It gives CECS students one place to find classmates who share their interests and goals, form study groups, follow campus events, and message each other directly.

The problem it solves: UM-Dearborn is a commuter campus. Students share classes but rarely meet outside them. Cold-approaching a classmate without knowing if your interests align is awkward and usually doesn't happen. Devora fixes that by letting students browse and filter real profiles — major, tech stack, career goals, what they're looking for — before reaching out.

**Not a swipe app. Not a job board. Not Discord.** Instagram-style portfolio discovery with async connection requests and real-time messaging.

---

## Features

### Discovery Grid (`/find-students`)

The core of the app. All public CECS student profiles in a filterable, searchable grid.

Filter sidebar sections:
- CECS Major
- Class Year
- Looking For (study partner, coffee chat, project collaborator, friend, and more)
- Technical Niche (pulled from onboarding; every career niche across every major)
- CIS / CIA Concentration (AI, Computer Science, Information Systems, Game Design, Digital Forensics, Cybersecurity & Privacy)
- Personal interest groups (Sports & fitness, Games, Music, Food & cooking, Creative arts, Outdoors, Reading, Film & TV, Tech & gaming, and more)
- Clubs & Orgs (ACM, IEEE, ISC Robotics, NSBE, SHPE, SWE, Game Dev Club, Cybersecurity Club, and 8 more)

Multi-section AND logic: a profile must pass every section that has pills on. Within one section, any matching pill is enough. Active filter count shows in the sidebar. Clear all in one tap.

Name search, real-time filtering, and an isometric empty-state illustration when no results match.

Connected students show a "Message [name]" button instead of "Request sent." Accepted requests in either direction remove the Connect button. Declined requests bring Connect back (the backend still blocks a second request for the same pair).

### Profiles

Built during 5-step onboarding: identity (class rank, major, gender, age, religion), career focus (niche by major), personal interests (grouped), why they're on Devora, and bio + photo.

Profile page shows:
- Glass info cards for Major, Class Rank, Career Niche, Concentration, and Looking For
- Bio with HTML/code safety filter — `<script>` tags and inline handlers are rejected before saving; normal text like `a < b` or `<3` still works
- Tech stack and clubs tags
- Discovery Grid preview (what their card looks like to others)
- Profile strength meter showing how complete the profile is
- Photo upload with size and type validation

Privacy toggle in Settings makes a profile public or private. Private profiles disappear from the Discovery Grid.

### Connections (`/connections`)

Send a request from any profile peek or the Discovery Grid. The recipient gets a navbar badge (live unread count via Firestore). Accept or decline from the Connections tab. Once connected, both students appear in each other's "Your people" list and can message directly.

Request deck inside the Activity Center also shows incoming requests with accept/decline.

### Real-Time Messaging (`/messages`)

1-on-1 chat between connected students. Everything is Firestore real-time — no polling.

- Typing indicators (live, per conversation)
- Sent / seen read receipts
- Unread dots in the inbox list
- Messages persist across reloads
- Quick reply chips: "Sounds good!", "What time works?", "I'm in", "Can you share the notes?"
- Push notifications via Firebase Cloud Messaging — a device token is saved to Firestore when the student enables them; Cloud Functions send on new messages, connection requests, and accepts

### Study Groups (Activity Center)

Create a group with course, topic, description, format (in-person or online), and optional location. Required fields enforced. Other students can join. Groups and member state persist after reload.

### Campus Hub / Activity Center (`/activity-center`)

Nine tabs. GSAP-animated sliding neo-brutalist pill tracks the active route.

| Tab | What it shows |
|---|---|
| Events | Campus events posted by students. Ticket-style cards with gradient date block, perforated stub, and notch cutouts. Save-to-week. Post Event modal (title, description, date, time, location, tags, link). |
| Study Groups | Create and browse study sessions. |
| Messages | Messaging inbox inside the Hub. |
| Connections | Your people list and incoming request deck. |
| Clubs | CECS clubs with category filter (Academic, Cultural, Engineering, Greek, Service, Social, Sports) and follow. Detail page per club. |
| Faculty | 126 CECS faculty searchable by name or course. |
| Courses | 202 CECS courses. Free-tutoring filter. |
| Campus | 28 campus services with open-now indicator (live clock vs. parsed weekly hours from umdearborn.edu). Categories: Tutoring, Labs, Library, Printing, IT help, Food. Buildings + key academic dates. |
| Opportunities | 17 scholarships, internships, campus jobs, competitions, and hackathons. Keyword search + type filter. |

Data sources for Faculty, Courses, Campus, and Opportunities: official public umdearborn.edu pages collected December 2026.

Hub layout includes a hero, an event ticker (scrolling upcoming events), and the week tile strip (HUB-1 known issue: saved tile count resets on reload — see Test Results).

### Auth & Security

Google sign-in only. Two Firebase Cloud Functions enforce university-only access:

- `blockNonUmichSignUp` — fires on account creation; rejects any email that isn't `@umich.edu` or `@umd.umich.edu`
- `blockNonUmichSignIn` — fires on every sign-in; same check

Non-UMich accounts see a clear "University of Michigan accounts only" message, not a vague error. The check lives in Cloud Functions, not the client.

Route protection:
- Signed-out visitors → `/auth/login`
- Students who skipped onboarding → `/onboarding`

Deactivated account screen at `/auth/deactivated` with reactivate option.

### Account Management (`/account-page`, `/settings`)

- Edit profile (all onboarding fields plus photo)
- Public / private toggle
- Deactivate account — hides from Discovery Grid, keeps all data
- Reactivate from the deactivated screen
- Delete account — removes profile, photo, and login credential; requires typing DELETE in caps

### Onboarding (`/onboarding`)

5-step form with a welcome screen before it. Steps:
1. Identity — class rank, major, gender, age, religion (with disclaimer)
2. Career focus — niche options change based on major chosen in step 1
3. Personal interests — grouped (Sports & fitness, Games, Music, Food & cooking, Creative arts, Outdoors, Reading, Film & TV, Tech & gaming, and more)
4. Why you're on Devora — Looking For tags (what a student wants from the platform)
5. Bio + photo — 20–150 character bio with HTML safety check; photo upload optional

Progress bar across all five steps.

### Homepage (`/home`)

Marketing landing page with Lenis smooth scroll and 8 stacked sections:

| Section | What it is |
|---|---|
| Hero (TopSection) | Poster layout over the Pyramid GLSL shader. Title stack, headline, CTA buttons, sponsor seal, scroll hint, marquee strip. |
| GetDevoraOnYourPhone | PWA install instructions per device — iPhone (Share → Add to Home Screen), Android (Chrome Install button or menu steps), laptop. Hides once installed or dismissed. |
| WhatIsDevora | Chapter rail, giant headline, Lottie animation on a tilted slab with "Classmates → Friends" sticker, three numbered claim cards, Discovery Grid pill. GSAP ScrollTrigger reveal. |
| ScrollingTextStrip | Gradient marquee band. |
| FeatureCards | Key platform info on a "paper" background tone. |
| BestUseCases | 8 use cases with custom icons — finding peers, handling anxiety, getting feedback, event coordination, study help, collaboration, networking, decisions. Night background. |
| WhyDevora | Tabbed comparison vs. GitHub, LinkedIn, and Discord. 8-second autoplay progress bar (pauses on hover, stops on click). Three-column compare grid per tab. GSAP animations. |
| GoodReasons | 5 benefit cards (verified network, reduce anxiety, portfolio presence, skill match, launch together). Orange background. |
| JoinNowSection | Final CTA + Footer. |

### Design System

Synthwave / retro-futuristic brand. Defined in `src/docs/DESIGN_SCOPE.md`.

| Token | Value |
|---|---|
| Background | `#1a0a2e` Deep Purple |
| Primary accent | `#FFD700` Gold |
| Secondary accent | `#FF006E` Neon Pink |
| Tertiary accent | `#FF6B35` Orange/Coral |
| Interactive / hover | `#00D9FF` Cyan |
| Text primary | `#ffffff` |
| Text secondary | `#b0b0b0` |

Dark / light theme toggle. Preference persists via `ThemeProvider`. Every color defined as a CSS token; dark and light values both declared so the toggle works from any OS setting.

Typography uses NB Architekt Now (NB font family). Section headers 28–36px bold, card titles 16–18px bold, body 14–16px regular. Cards hover at scale 1.05x with cyan glow. Transitions 200–300ms ease-in-out.

### GLSL Shader Backgrounds

7 custom WebGL shaders, each ported from ShaderToy or hand-written, rendered on a `<canvas>` element with `requestAnimationFrame`. Each shader reads a time uniform and a theme uniform so colors respond to dark/light mode.

| Shader | Used on |
|---|---|
| Pyramid | Homepage hero, most inner pages (default) |
| Voronoi | Alternative inner page background |
| VoronoiKaleidoscope | Auth pages |
| Hexblocks | Available via PageLayout prop |
| Iso | Available via PageLayout prop |
| Voxel | Available via PageLayout prop |
| Entrance | Available via PageLayout prop |

`PageLayout` accepts a `background` prop to swap shaders per route. `ShaderBackgroundCanvas` handles WebGL context setup (alpha off, antialias off, depth off — low-power GPU preference).

### Lottie Animations

5 recolored Lottie JSON animations embedded in the marketing homepage. Colors overridden at runtime via `recolor-lottie.ts` to match the synthwave palette.

| Animation | Section |
|---|---|
| `what-is-devora` | WhatIsDevora section — plays on the tilted laptop slab |
| `why-devora-github` | WhyDevora tab — GitHub comparison |
| `why-devora-linkedin` | WhyDevora tab — LinkedIn comparison |
| `why-devora-discord` | WhyDevora tab — Discord comparison |
| `everything-a-builder-needs` | GoodReasons section |

### PWA

Web app manifest served at `/manifest.webmanifest`. Opens on `/find-students` (signed-out users redirect to login). Standalone display mode. Icons at 192px, 512px, and 180px (apple-touch-icon). Maskable icon at 512px. Push notifications require the app to be added to the Home Screen on iOS 16.4+.

### Cookie Consent & Analytics

Banner on every page (via `AppWrapper`). Student can Accept or Reject. Firebase Analytics only starts after Accept. Consent stored in localStorage. Consent key can be changed in `backend/privacy/cookie-consent.ts` to re-prompt all users after a policy update.

### Legal Pages

`/privacy-page`, `/terms-page`, `/cookies-page` — static pages rendered from `src/ui/legal/legal-document-copy.ts`.

FAQ at `/faqs-page` — accordion component.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, React |
| Backend | Firebase Auth, Firestore, Storage, Cloud Functions v2 |
| Auth enforcement | `blockNonUmichSignUp` + `blockNonUmichSignIn` Cloud Functions |
| Real-time | Firestore `onSnapshot` listeners (messaging, typing, read receipts, connection badges) |
| Animation | GSAP + ScrollTrigger (homepage and Hub), Lenis smooth scroll, Lottie |
| Shader backgrounds | Custom WebGL / GLSL (7 shaders) |
| Deployment | Vercel |
| Testing | Playwright (browser automation, live site), Firebase Emulator Suite (auth, Firestore, functions) |

---

## Project Structure

```
devora/
├── Devora_SDS_filled.pdf       # System Design Specification
├── README.md
├── assets/
└── devora/                     # Next.js app root
    ├── src/
    │   ├── app/                # App Router pages and layouts
    │   │   ├── home/           # Marketing homepage
    │   │   ├── auth/           # login, signup, deactivated
    │   │   ├── onboarding/     # 5-step onboarding + welcome
    │   │   ├── find-students/  # Discovery Grid
    │   │   ├── connections/    # Requests + connected people
    │   │   ├── messages/       # Real-time messaging
    │   │   ├── activity-center/ # Campus Hub (9 tabs)
    │   │   ├── account-page/   # Profile view + edit
    │   │   ├── settings/       # Privacy, deactivate, delete
    │   │   ├── privacy-page/   # Legal pages
    │   │   ├── terms-page/
    │   │   ├── cookies-page/
    │   │   ├── faqs-page/
    │   │   ├── manifest.ts     # PWA manifest
    │   │   └── layout.tsx      # Root layout (AppWrapper → ThemeProvider + CookieConsentBanner)
    │   ├── ui/                 # All React components
    │   │   ├── home/           # Hero components + 8 landing sections
    │   │   │   ├── hero/       # TopSection, HeroHeadline, HeroMarquee, etc.
    │   │   │   └── sections/   # WhatIsDevora, WhyDevora, GoodReasons, etc.
    │   │   ├── activity-center/ # Hub layout + all 9 tab components
    │   │   │   ├── layout/     # ActivityCenterLayoutShell, TabNav (GSAP pill), Hero, WeekTiles, EventTicker
    │   │   │   ├── events/     # EventTicket, EventFeed, EventFilter, PostEventModal
    │   │   │   ├── study-groups/ # GroupCard, GroupFeed, CreateGroupModal
    │   │   │   ├── messaging/  # ChatThread, ConversationList, MessageInput, QuickReplies
    │   │   │   ├── connections/ # ConnectionCard, ConnectionsFeed, RequestDeck, ConnectionSearch
    │   │   │   ├── clubs/      # ClubCard, ClubsFeed, ClubCategoryFilter + club detail page
    │   │   │   ├── faculty/    # FacultyCard, FacultyDirectory (126 faculty)
    │   │   │   ├── courses/    # CourseCard, CourseCatalog (202 courses)
    │   │   │   ├── campus/     # ServiceCard, ServicesAndHours, BuildingCard, KeyDates
    │   │   │   ├── opportunities/ # OpportunityCard, OpportunityBoard
    │   │   │   └── shared/     # Avatar, EmptyState, FilterChips, HubSearch, HubTabHeader, Tag, Toast
    │   │   ├── discovery/      # Discovery Grid, filter sidebar, profile cards, profile peek
    │   │   ├── auth/           # Login, Signup, DeactivatedAccountScreen, GoogleAuthCard
    │   │   ├── account/        # AccountProfileView, AccountProfileEditor, AccountDiscoveryPreview
    │   │   │   └── onboarding/ # OnboardingForm (5 steps), WelcomeScreen
    │   │   ├── messages/       # MessagesScreen
    │   │   ├── connections/    # ConnectionsScreen
    │   │   ├── settings/       # SettingsPageContent, GradientToggle
    │   │   ├── shared/
    │   │   │   ├── backgrounds/ # 7 GLSL shader backgrounds (Pyramid, Voronoi, VoronoiKaleidoscope, Hexblocks, Iso, Voxel, Entrance)
    │   │   │   ├── assets/      # Lottie animations (5) + recolor utility + small assets
    │   │   │   ├── consent/     # CookieConsentBanner
    │   │   │   ├── design-law/  # NB font, SignedInGate, shared design primitives
    │   │   │   ├── navbar/      # NavBar, usePendingConnectionCount
    │   │   │   ├── notifications/ # PushNotificationPrompt
    │   │   │   ├── theme/       # AppWrapper, ThemeProvider, DarkLightButton
    │   │   │   ├── footer/      # Footer
    │   │   │   └── pills/       # PillGroup
    │   │   ├── legal/          # LegalDocumentView, legal-document-copy.ts
    │   │   └── faqs/           # FAQAccordion
    │   ├── backend/
    │   │   ├── firebase/
    │   │   │   ├── auth.ts              # Google sign-in helpers
    │   │   │   ├── auth-errors.ts       # Error message mapping (includes() match for Firebase-wrapped errors)
    │   │   │   ├── bio-safety.ts        # HTML/script tag rejection for bios
    │   │   │   ├── connection-requests.ts
    │   │   │   ├── conversations.ts
    │   │   │   ├── discovery-profile-sync.ts
    │   │   │   ├── push-notifications.ts # FCM token save/delete, iOS Home Screen check
    │   │   │   ├── storage-upload.ts
    │   │   │   ├── usage-tracking.ts    # Firebase Analytics (gated by cookie consent)
    │   │   │   ├── user-profile.ts
    │   │   │   ├── clubs.ts
    │   │   │   └── account-lifecycle.ts # Deactivate / reactivate / delete
    │   │   └── privacy/
    │   │       └── cookie-consent.ts
    │   ├── types/              # Shared TypeScript types
    │   └── docs/               # Internal design docs (DESIGN_SCOPE.md, firestore-schema.md, etc.)
    ├── functions/              # Firebase Cloud Functions (blockNonUmichSignUp, blockNonUmichSignIn)
    ├── firestore.rules
    ├── storage.rules
    ├── tests/                  # Playwright test scripts + emulator tests
    └── test-results/           # test-cases.md, SDS-test-results.md
```

---

## Running Locally

### Prerequisites

- Node.js 18+
- npm
- Firebase CLI (`npm install -g firebase-tools`)
- A Firebase project with Auth, Firestore, and Storage enabled

### Steps

```bash
# Clone the repo
git clone https://github.com/CapChris20/devora.git
cd devora/devora

# Install dependencies
npm install

# Create .env.local with your Firebase config
# (Firebase Console → Project Settings → Web app → Config)

# Run the dev server
npm run dev
```

App runs at `http://localhost:3000`.

### Running with the Firebase Emulator

```bash
# From the devora/devora directory
firebase emulators:start

# In a separate terminal
npm run dev
```

The emulator runs Auth, Firestore, Storage, and Cloud Functions locally. All security rules and blocking functions apply exactly as they do in production.

---

## Test Results

46 test cases run across the live site (Playwright, headless Chromium) and the Firebase Emulator Suite (signed-in flows, two-student real-time tests).

**Result: 45 Pass, 1 Fail (known limitation)**

| Area | Cases | Result |
|---|---|---|
| Navigation & routing | 5 | All pass |
| Auth | 6 | All pass |
| Profile | 3 | All pass |
| Discovery Grid | 6 | All pass |
| Connections | 5 | All pass |
| Messaging | 6 | All pass |
| Study Groups | 3 | All pass |
| Campus Hub | 4 | 3 pass, 1 known issue |
| Settings & account | 3 | All pass |
| Appearance & responsive | 3 | All pass |

**Known issue (HUB-1):** The "Saved" tile count in WeekTiles resets to 0 on page reload. The root cause is a timing conflict between the count-up animation and localStorage restore — the animation runs before the saved state loads. The saved state itself persists correctly. Scheduled fix: saved events will move to Firestore in a later update.

**Fixed this semester:**
- **CONN-5** — Discovery Grid was marking all outgoing requests as "requested" regardless of status. Fixed by filtering to `status === "pending"` only; accepted requests in either direction now correctly show the Message button.
- **AUTH-2** — Non-UMich sign-in showed a vague "Sign-in failed (auth/internal-error)" instead of the university-only message. Fixed by switching `auth-errors.ts` from exact string match to `includes()` to handle Firebase's wrapped error format.

Full test cases in `test-results/test-cases.md`.

---

## Validation

**March 2026 survey — 83% approval (25/30 respondents).** 100% approval across three course group chats (CIS 200, CIS 275, MATH 115). One respondent independently asked "can we link our GitHub?" — showing students already think portfolio-first.

Core data: students feel isolated (peer connection avg 2.8/5) and struggle to find collaborators (difficulty avg 3.7/5). Discovery needs to be fast — under 30 seconds — or time-strapped commuter students won't use it.

---

## Capstone Context

| Item | Detail |
|---|---|
| Course | ENGR 492 (Fall 2026) → ENGR 493 (Winter 2027) |
| Advisor | Dr. Bruce Maxim |
| Student | Chris Shina (chrishin@umich.edu) |
| University | University of Michigan – Dearborn, CECS |
| Final submission | December 9, 2026 |
| Winter 2027 | Pilot with 15–20 students, usage metrics, 5–8 interviews, 10–15 page research report |

---

## Credits

Sponsored by the University of Michigan – Dearborn CECS Department.  
Created by Chris Shina.  
Proctored by Dr. Bruce Maxim.

© 2026 Devora, Chris Shina, UM-Dearborn CECS
