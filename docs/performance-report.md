# Exacta Web Solution performance report

## Phase 1 homepage baseline

The table uses the median of three cold lab navigations per profile on 28 November 2026. The production server ran on loopback. The desktop and mobile measurements used the same build and content. The Phase 3 comparison below begins with the subsequent dependency update installed.

| Metric | Mobile baseline | Desktop baseline |
|---|---:|---:|
| Lighthouse performance | 89 | 100 |
| Accessibility | 94 | 94 |
| Best practices | 96 | 96 |
| SEO | 100 | 100 |
| Largest contentful paint | 2.734 s | 0.619 s |
| Cumulative layout shift | 0.1612 | 0.0049 |
| Total blocking time | 47 ms | 0 ms |
| Transferred JavaScript | 214,177 B | 214,177 B |
| Total transferred | 4,336,051 B | 4,351,207 B |
| Transferred images | 30,445 B | 45,601 B |
| Transferred media | 4,002,849 B | 4,002,849 B |
| Network requests | 23 | 23 |

The mobile homepage exceeded the 0.1 CLS target. Video contributed about 92% of its transferred bytes. All eight measured public pages exceeded the 2.5-second mobile LCP target. Field INP requires real-user measurements on the deployed site.

The audit records Chrome and Lighthouse versions, network and CPU profiles, route-level scores and the procedure for repeating the runs. The CSV contains the timings and transfer totals for all 20 observations. [Test environment and route results](production-audit.md) · [Individual Lighthouse measurements](baseline/lighthouse.csv)

## Phase 3 frontend performance

The control and optimised builds both used Next.js 16.4.6, React 19.2.7, Node 24.11.1, webpack and the same dependency lockfile. Their respective build IDs were `IoWJw2Z5KORejL3CjRTuh` and `iiF4c3iMTQKMCM-Vm30vL`. Both ran on the same local Windows machine and loopback origin with Supabase and external analytics credentials absent. Lighthouse 13.0.1 ran in headless Chrome 158 under the Phase 1 simulated mobile and desktop profiles. Each build received 20 sequential cold-navigation runs across eight routes. Homepage results use per-metric medians of three runs per profile. Other routes have one observation per profile. [Lab environment](production-audit.md) · [All 40 matched Lighthouse observations](phase3/lighthouse.csv)

### Matched homepage measurements

| Metric | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---:|---:|---:|---:|
| Lighthouse performance | 89 | 89 | 100 | 100 |
| Accessibility | 94 | 94 | 94 | 94 |
| Best practices | 100 | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 | 100 |
| LCP (ms) | 2,728 | 2,737 | 613 | 613 |
| CLS | 0.1612 | 0.1612 | 0.0049 | 0.0049 |
| Total blocking time (ms) | 43.5 | 26.5 | 0 | 0 |
| JS transfer (B) | 221,114 | 217,941 | 221,114 | 217,941 |
| CSS transfer (B) | 15,205 | 14,794 | 15,205 | 14,794 |
| Total transfer (B) | 3,432,118 | 3,428,437 | 4,364,778 | 3,443,593 |
| Image transfer (B) | 30,445 | 30,445 | 45,601 | 45,601 |
| Media transfer (B) | 3,083,177 | 3,083,177 | 4,000,681 | 3,083,177 |
| Requests | 24 | 25 | 24 | 25 |
| Long tasks | 3 | 2 | 0 | 0 |

Hero video delivery varied between runs. Its variation accounts for much of the difference in total transferred bytes. The media files are identical in both builds. The Phase 1 baseline used Next.js 16.2.10, so the matched figures above isolate Phase 3 more closely. Real-user INP and deployed Netlify performance still require field data.

### Mobile route results

| Route | JS transfer (B), before → after | CSS transfer (B), before → after | LCP (ms), before → after | Performance, before → after |
|---|---:|---:|---:|---:|
| Home | 221,114 → 217,941 | 15,205 → 14,794 | 2,728 → 2,737 | 89 → 89 |
| About | 176,532 → 168,385 | 15,205 → 14,610 | 3,042 → 2,750 | 94 → 96 |
| Web development | 176,431 → 168,282 | 15,205 → 14,610 | 2,805 → 2,446 | 95 → 97 |
| Work | 200,362 → 168,795 | 15,205 → 17,056 | 3,062 → 2,231 | 93 → 98 |
| Case study | 200,362 → 168,789 | 15,205 → 17,056 | 3,306 → 3,166 | 92 → 93 |
| Contact | 624,472 → 168,742 | 15,205 → 14,610 | 2,598 → 2,512 | 96 → 97 |
| Feedback | 211,119 → 204,153 | 15,205 → 14,610 | 2,332 → 2,729 | 98 → 96 |
| Get in Touch | 217,402 → 201,595 | 15,205 → 14,610 | 2,727 → 2,729 | 96 → 96 |

All 24 sitemap routes referenced fewer raw JavaScript and CSS bytes. Work transferred 15.8% less JavaScript on mobile and Get in Touch transferred 7.3% less. Work and the case study request a separate portfolio stylesheet. On mobile their combined CSS transfer increased by 1,851 B, including request overhead. Raw route asset sizes include HTML-referenced scripts such as the legacy polyfill. Lighthouse transfer figures count the resources that Chrome actually downloaded. [All route footprints](phase3/route-footprints.csv)

In the November comparison, Contact’s third-party transfer went from 472,209 to 0 B on mobile and from 752,256 to 748,762 B on desktop. That build loaded Google Maps within 100 CSS pixels of its panel. The subsequent map update uses a native lazy iframe, so the browser decides when to fetch it. The direct directions link is available immediately.

### Rendering and functional checks

The analytics listener now has its own Suspense boundary. A browser probe retained a reference to the first server-rendered H1, then checked that reference after the client emitted its page-view event. All 16 public route and viewport samples replaced the H1 before the change. All 16 preserved it after the change. This measures DOM reuse during hydration. The long-task counts and script evaluation and parsing times are recorded separately in the Lighthouse CSV. [Hydration observations at 390 and 1440 px](phase3/hydration.csv)

Form validation uses the same eight options and labels as the full service catalogue. Service descriptions and FAQs stay out of both form bundles. Portfolio cards render on the server, with filtering handled in the browser. Route styles load with their consumers, and the shared logo rule applies to public and admin pages.

### Final Phase 3 verification

The final production build, `fJHC1dKQ7IDecTVMcMjBe`, received 20 cold Lighthouse navigations on 1 December 2026. The run used the same eight routes, Lighthouse 13.0.1, Chrome 158, throttling profiles and sampling method as the November comparison. The table compares per-metric homepage medians against the November **pre-optimisation control** on the same Next.js version. The CSV labels the December runs `verified`. [All individual runs](phase3/lighthouse.csv)

| Homepage metric | Mobile control | Mobile final | Desktop control | Desktop final |
|---|---:|---:|---:|---:|
| Lighthouse performance | 89 | 94 | 100 | 100 |
| Largest contentful paint | 2.728 s | 2.964 s | 0.613 s | 0.679 s |
| Cumulative layout shift | 0.1612 | 0.0000 | 0.0049 | 0.0042 |
| Total blocking time | 43.5 ms | 39 ms | 0 ms | 0 ms |
| JavaScript transferred | 221,114 B | 217,974 B | 221,114 B | 217,974 B |
| CSS transferred | 15,205 B | 15,263 B | 15,205 B | 15,263 B |
| Image transfer | 30,445 B | 51,448 B | 45,601 B | 51,448 B |
| Video transfer | 3,083,177 B | 0 B | 4,000,681 B | 2,591,945 B |
| Total transfer | 3,432,118 B | 367,792 B | 4,364,778 B | 2,959,737 B |
| Requests | 24 | 22 | 24 | 25 |

The homepage now shows a 36,060-byte WebP frame from the original video. After the page loads, normal playback starts when at least a quarter of the video is visible and pauses when it leaves view. Reduced motion, Data Saver and reported 2G connections retain the poster. The header logo loads eagerly, while footer and portfolio images can wait. In all three mobile homepage runs the browser requested zero video bytes. The desktop hero was visible on arrival, so its video transfer varied with playback.

Lighthouse attributed the earlier mobile layout shift to the hero text rewrapping when the brand fonts arrived. The narrow layout now reserves the wrapped text height and button positions. CSS runs the entrance animation from the first render, with the headline legible throughout. The final mobile and desktop screenshots retain the baseline text layout, actions and video framing. [Mobile before](baseline/screenshots/home-390.jpg) · [Mobile after](phase3/screenshots/home-390.jpg) · [Desktop before](baseline/screenshots/home-1440.jpg) · [Desktop after](phase3/screenshots/home-1440.jpg)

**Remaining targets.** Final route performance scores ranged from 94–98 on mobile and 99–100 on desktop. Mobile LCP exceeded 2.5 s on Home, About, Web Development, the website transformation case study and Get in Touch. The homepage headline was the LCP element and its median paint time increased by 236 ms against the control. Homepage accessibility scored 94 against the release target of 95. The native Google Maps iframe on Contact transferred 472,219 third-party bytes on mobile and 761,632 on desktop. Real-user INP and hosted performance still require deployment and field data.

**Functional verification.** The frozen dependency install, production build, TypeScript, ESLint, performance checks and animation checks passed. The separate four-route Lighthouse suite also passed its configured thresholds, with mobile performance scores of 92 on Home, 96 on Services, 94 on Work and 94 on Feedback. Across desktop Chrome and emulated mobile Chrome, 26 applicable Playwright cases passed, including playback and pause on scroll, reduced motion, Data Saver, delayed web fonts, navigation, portfolio filtering, the map, feedback and the WhatsApp draft. Login rejection, session persistence and logout used a synthetic account on a loopback authentication service.
