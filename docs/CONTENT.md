# Editing content

## Voice

Short headlines, one supporting sentence, plain English. One idea per section.
Show the product instead of describing it. Avoid "revolutionize", "seamlessly",
"harness the power of AI" and similar.

## Facts

`src/data/site.ts` holds everything that must stay consistent across pages:

- `site.headline`, `site.subheading`, `site.description`
- `site.release`: flip `downloadAvailable` only when a signed installer is
  published, then add the release to the Download page.
- `site.contact`: set the general and security addresses when they exist; the
  Contact and Security pages render them automatically.
- `plans`: Free and Teams, nothing else. Teams pricing comes from
  `teamsPricing` and `teamsMonthly` ($49 per developer per month, no base fee,
  no minimum seats). Teams runs on Vekrun Cloud (our managed hosting,
  included) or self-hosted on the customer's infrastructure at the same price
  (`teamsDeployments`). Enterprise is not a plan: it means custom deployment,
  security, SLA and support arrangements, raised through `enterpriseMailto`
  ("Have enterprise requirements?"). Support: Free community, Teams email.
  Terminology: Vekrun (the product), Vekrun Free, Vekrun Teams, Vekrun Cloud
  (managed hosting), self-hosted (customer-owned hosting). The central message is "Your
  entire engineering team. One shared intelligence."; Vekrun Cloud connects
  developers, AI agents, engineering knowledge and workflows, and reaches
  desktop, mobile and web. Vekrun is local-first, not local-only: code, agents
  and credentials stay on developers' machines by default ("centralized
  coordination, distributed execution"). Lead with what customers gain, keep
  Privacy and Security factual, and avoid absolute guarantees about data
  boundaries, provider routing, encryption, compliance or offline behaviour.
  Never show download badges for mobile or web. There is no peer-to-peer
  option. Never name Vekrun Cloud's implementation stack or present it as a
  separate Cloud tier. Teams is positioned as "Your
  engineering organization, working as one", far more than shared memory.
  There is no checkout; purchase controls must not be added before one
  exists. There is no Cloud or Enterprise tier.
- `teamsInterestMailto`: the Teams interest email to the support inbox.
- `primaryNav`, `footerColumns`: Product, Teams, Pricing, Integrations; How It
  Works and Before & After live in the footer and in contextual links, with
  the utility pages.
- `productSections`: the Product page's numbered chapters after the hero
  (02 Explore, 03 Think, 04 Build, 05 Prove, 06 Deliver, 07 Remember,
  08 Collaborate, 09 Control), closed by central pricing. `productSubAnchors`
  lists every section id inside a chapter, including older ones kept as empty
  anchors; old URLs redirect to either list, and every id must stay on the
  page. There is no roadmap section. Product components live in
  `src/components/product/` and share `src/styles/product-kit.css`.
- `/live-share/` is Live Share's own landing page (components in
  `src/components/liveshare/`). Product's `#live-share` section, the homepage,
  Teams and the footer link to it.
- `/engineering-memory/` is Engineering Memory's own landing page (components
  in `src/components/memory/`). One representative system in
  `src/data/memorySystem.ts` runs through the perspectives and impact demos,
  so the map stays put while the question changes. Performance figures appear
  only with their attribution (development measurements on a VS Code-sized
  repository, Vekrun 0.7.0 / 0.7.2 release notes) and are never combined into
  new claims; "under one second" is drawn to its upper bound and
  "milliseconds" as a marker, never as an invented time. The language showcase
  lists the owner-confirmed 21 languages and formats (full parsing, HTML/CSS/
  SCSS structure, Vue/Svelte scripts); never add Dart, Elixir or other
  extensionless-only languages. Personal Engineering Memory is in Free; shared
  memory is Teams ($49 per developer per month).
  The homepage and Product `#memory`, Product `#architecture`, Teams
  `#shared-memory` and the footer link to it; `/features/engineering-memory/`
  redirects there.
- `/ai-factory/` is the AI Factory's own landing page (components in
  `src/components/ai-factory/`). One engineering run in `src/data/factoryRun.ts`
  (team billing for `acme/portal`: six acceptance criteria, Work Items WI-1 to
  WI-4, PR #512 on revision a41c9e2) runs through the hero, Council, Factory
  Map, verification, resume and delivery, and Product's ProofInspector reads
  the same criteria. Keep the story consistent: the Council's concurrent-invite
  objection becomes criterion 2, tests pass, verification fails that criterion,
  and only Seat permissions goes back for repair. The repair is a new revision
  (c58e1b4 → a41c9e2): earlier results belong to the revision they tested
  until shown to still apply, so the repaired revision is checked before the
  6/6 verdict. The Factory Map inspector reveals each detail only from the
  stage it becomes true; Product's Factory demos take Work Item names, agents,
  PR and revisions from `factoryRun.ts`. Never call tests passing
  "verified"; exceptions are never evidence. PR Guardian merges automatically
  only when explicitly authorized and repository policies, branch protection
  and required checks allow it; merging never approves a deployment. Execution stops while the Mac is
  off and continues from the stopped step. PR Guardian is GitHub only, CI is
  reported as passed only after external CI, and deployment needs its own
  approval that merging never grants. Performance: only the Vekrun 0.7.9
  measurement (36–44 s vs 88–107 s in 0.7.7, four small Codex tasks on
  prepared projects, independent evaluator in a fresh VM) with its source; the
  0.7.13 schedule shows overlap, never stage durations. No Context Compiler
  savings, no Factory subscription, no per-agent pricing. The personal Factory
  is in Free; connected Factories are Teams. The homepage `#direct`, Product
  `#factory-map`, Engineering Memory `#factory`, Live Share `#feedback-loop`,
  Teams `#platform` and the footer link to it; `/features/factory/` redirects
  there.
- `/competitive-engineering/` is Competitive Engineering's own landing page
  (components in `src/components/competitive/`). One comparison in
  `src/data/competition.ts` (prevent duplicate payment processing in
  `acme/portal`, pinned at e93d1c7, four required criteria, candidates A
  Database uniqueness, B Distributed locking, C Durable event ledger) runs
  through every section, and Product's CompeteDemo reads the same candidates.
  Keep the rules: correctness is a hard gate (B fails two criteria and is never
  recommended); differences within 10% are ties; Balanced recommends only a
  candidate at least as good on everything, Cost the clearly cheaper and
  Smallest the clearly smaller; duration is shown for information and never
  decides; calls with unknown prices are listed, never counted as $0; optional
  measurements never stand in for a required criterion. The workload records
  one timing per successful repetition (20 per revision, at most 30), and p50
  and p95 are nearest-rank quantiles of those timings; deliveries per
  repetition are volume, not samples. The behaviour invariant (valid payment
  amounts and invoice totals unchanged) holds at the original and in every
  candidate and is rerun after rollback; duplicate prevention stays a required
  criterion. Change size is lines added plus removed; files changed is
  evidence only. Unpriced calls are shown beside every known total, including
  the revision round. Keep all and Choose none complete the comparison without
  a selected implementation or delivery. A vs C is a real
  trade-off (A smaller, C faster and cheaper), so Balanced gives no clear
  winner. One revision round only, from the same commit, and it can fail.
  Choosing records a decision in Engineering Memory and never merges or
  deploys. The spending limit stops candidates still running and keeps
  finished evidence (`src/scripts/compareBudget.ts`); no billing guarantee.
  Numbers are representative customer-app data, never Vekrun benchmarks. The
  homepage `#competitive`, Product `#competitive`, AI Factory `#council`,
  Engineering Memory `#sources`, How it works and the footer link to it;
  `/product/#competitive` stays.
- `/pr-guardian/` is PR Guardian's own landing page (components in
  `src/components/guardian/`). It continues the AI Factory's `acme/portal`
  #512 from a41c9e2, and one scenario in `src/data/guardian.ts` runs through
  every section: GitHub Actions fails Billing tests, WI-5 repairs it as
  7d3e91f, Copilot finds a seat-limit defect, WI-6 repairs it as b62f0d8,
  round 2 has no actionable findings (limit 3), and a push of e4a7c15 closes
  the delivery gate until it's reassessed. Keep the rules: GitHub only, never
  GitLab automation; Vekrun verification is kept apart from external CI;
  never a force push; a mode grants no GitHub write by itself, each write is
  its own scoped, time-limited opt-in, merging needs its own authorization in
  Deliver, and PR Guardian never approves a pull request; moving up from
  Observe never replays observed actions; no duplicate Copilot request when
  repository rules already request one; a review that hasn't arrived is
  waiting, never complete, and an unavailable Copilot review pauses rather
  than being promised to arrive; Copilot completes a review ("Review complete
  — no new actionable findings"), it never passes or approves a pull request;
  only actionable defects and concrete suggestions become repair Work Items,
  while questions, style notes and informational comments are classified and
  kept (the question stays open for the developer, never answered
  automatically); review comments are data, not instructions; fixed threads
  are resolved only with permission, answered threads stay open; `vekrun/*`
  statuses pass only with evidence, are published only with permission and
  never replace a human review, and `vekrun/policy` is pending while a required
  human review is outstanding; paid calls are admitted only if their maximum
  cost fits every repository, PR and Work Item limit, an admitted call's
  reservation appears in the ledger and the remaining budget, provider billing
  controls still apply, and unknown prices are never $0; stop conditions keep
  the work and resume only on a person's authorization, and at the round limit
  the developer raises the limit before resuming (resuming never adds a
  round); an emergency stop
  never undoes completed actions; deployment needs its own authorization. No
  evidence appears before its stage. The homepage, Product `#guardian`, AI
  Factory `#delivery`, Integrations (GitHub), Engineering Memory
  `#verified-learning`, Teams `#platform`, Competitive Engineering's chain and
  the footer link to it; `/product/#guardian` stays.

`src/data/capabilities.ts` holds content shared between pages: project
examples and the eight Before & After comparisons.

## Claims

Describe what people can do, never how Vekrun does it internally. Never use
the word "Planned" or status badges in demos. Present capabilities as
experience and value, and present everything as done: never write "coming
soon", "coming later", "not available yet", "yet" or similar anywhere, including
for Teams, platforms, downloads and integrations. Calls to action are "Request
early access" and "Register Teams interest"; an e2e test bans the wording site-wide.
Living Architecture Intelligence is
available; show its sources and uncertainty rather than claiming it sees every
relationship. SSO and RBAC are included in Teams: never present them as an
add-on or an enterprise upsell. Remote execution runs on the customer's own
servers; never imply Vekrun hosting, guaranteed security or certifications.
Example measurements (Competitive Engineering, experiments) carry a small
"Example" tag. Don't claim every task convenes a Council, every review is
independent, fully offline execution, or support for physical devices. See
`docs/content-audit-2026-11-12.md` for claims still awaiting confirmation.

## Homepage

The homepage answers a visitor's questions in order, told through one customer
portal from request to review, and stays benefit-first (mechanisms such as the
Council, Factory and Proof Packs are explained on Product and How it works):

1. The promise: "Your AI engineering team. From idea to proven software." with
   the request-to-result film (`HeroFlow`). It plays once and stays on the
   finished portal; Replay and "Watch it work" (`#watch`) play it again.
2. A real outcome: four example outcomes (`OutcomeGallery`).
3. A better way to work: eight manual handoffs against define-and-review
   (`DirectDemo`).
4. Proof, not promises: an agent's claim against independent verification that
   catches and repairs a failure (`EvidenceDemo`), with a pointer to
   Competitive Engineering on Product. Required acceptance criteria decide the
   verdict: "Outcome verified" only when all of them pass, "Not verified"
   while one has failed. Additional checks are reported alongside, and work
   outside the agreed scope is listed as not checked.
5. Intelligence that compounds: `KnowledgeCompounds` over six weeks and the
   week-six recall (`MemoryRecall`).
6. Built for real engineering: the capability bento (`CapabilityBento`).
7. From one developer to an organization: the Teams network (`OrgNetwork`)
   with registration of interest.
8. Your AI, your rules: models, agents and machines (`ModelHub`), then
   Connected engineering (`ConnectedHub`, `#connected`): project management
   and production monitoring flow into Vekrun; pull requests, merge requests
   and deployment targets flow out, with PR Guardian's return lane on GitHub.
   Four scenarios (incident, feature request, PR Guardian, deployment) light
   only the tools taking part. Copilot reviews and PR Guardian's loop are
   GitHub only; GitLab shows merge requests. A deployment always stops at your
   approval of the exact plan, and merging never approves one. Then the three
   plans.

It closes on the four promises: Build more. Supervise less. Ship with evidence.
Never start from zero again. Motion follows one language: branching paths for
parallel work, a green sweep for evidence, amber for a person's decision, red
returning to an earlier step for failure and repair, a growing network for
knowledge. Homepage demos carry no Example labels (the owner removed them);
each renders its final state without JavaScript, respects reduced motion and
pauses off screen. No animation library is needed beyond
`src/scripts/sequence.ts` and CSS. The hero holds each scene long enough to
read (about 24 seconds in all), and the current step stays lit, Deliver
included.

Playback rules in `sequence.ts`: a demo plays only while on screen in a visible
tab; a finished loop waits until it is seen again; a visitor's pause holds
until they press Play; counters use `tween()`, which advances only while the
demo plays; CSS animations inside a demo are paused unless it is playing.
Under reduced motion Play and Replay show the final state. Older anchors stay:
`#demo` (hero film), `#journey` (workflow comparison), `#competitive` and
`#team-memory`.

## Integrations

`src/data/integrations.ts` lists the groups shown on `/integrations/`, in three
bands: model providers (with a `tag` of Direct, Gateway or Local), optional
coding agents, and work and delivery tools. Work Anywhere hosts live in
`hostingProviders`, apart from the integrations, because they're where the
customer's servers run rather than services Vekrun connects to. Add a tool to
the right group with an `id`, `name` and a two-letter `mono` fallback; the page
search picks it up automatically.
Brand marks come from `simple-icons` in `src/components/brand/IntegrationLogo.astro`.
Never add availability badges to integrations. Grok reaches Vekrun three
ways, kept distinct everywhere: Grok Build (optional coding agent, `grok-build`),
Grok models directly through the xAI API (model provider, `xai`), and Grok
models through OpenRouter. Each signs in and bills differently. Name a current
model only as an example, and never imply a partnership or endorsement. xAI and Grok Build use the owner's official marks from the x.ai brand kit
(`src/assets/brand/spacexai-*`, `grok-logomark-*`). Its terms forbid any
alteration, so the files are inlined exactly as provided and the theme picks
the white or black version; never recolour or crop them.

Every brand tile shows an official logo; an e2e test fails on any monogram tile.
Codex uses the OpenAI Blossom from OpenAI's logo pack (openai.com/brand, no
separate Codex mark), white or black per theme. Slack (slack.com/media-kit) and
Antigravity CLI (antigravity.google/press) use their full-colour icons, served
unaltered as images because the files carry their own styles and ids.

## Product concepts and screenshots

Concept visuals in `src/components/` use demonstration data. They carry no
"illustrative concept" notice (the owner removed them); a small "Example" or
"Concept" tag on a mock that could pass for a working control is enough, except
on the homepage, Product and Live Share, which carry no Example tags at all
(shared components take `tag={false}` there). Real screenshots go in
`public/shots/` as `{name}-1440.webp` and `{name}-960.webp` and are placed with
`<Screenshot name="…" alt="…" />`.

## Retired routes

Add a line to `redirects` in `astro.config.mjs` whenever a page moves. Targets
must be live pages, never another redirect; the unit tests enforce this.

## Wording

Call the people who use Vekrun "developers", never "engineers". "Engineering"
stays where it names the work (AI engineering team, Engineering Memory).
