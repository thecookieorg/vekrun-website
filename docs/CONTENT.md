# Editing content

## Voice

Write for a developer deciding whether to trust an AI-assisted change in an
existing repository. Lead with what they can do or decide. Describe one
recognizable change, show the result, and use the customer's words for it.
Put implementation details where a reader goes looking for them.

## Facts and navigation

- `src/data/site.ts` owns shared positioning, `site.release`, contact details,
  navigation and plan data. The individual macOS invitation currently goes
  through `personalCta` and the Download page. Update availability when a
  signed installer is published.
- `individualPlan`, `organizationPlans` and `cloudPricing` supply the plan
  cards. Individual early access is free. Tiny, Big and Massive are proposed
  monthly USD prices for a whole organization, with explicit, non-overlapping
  size limits. Keep the amounts in that file. Model provider charges are
  separate. Optional remote execution and app hosting on Vekrun Cloud are
  planned as pay-as-you-go services. Publish rates when they are defined.
- Teams covers organization access, administration and shared engineering
  knowledge. Code execution and memory search run in Vekrun Host.
  `teamsInterestMailto` collects interest by email.
- `primaryNav` offers How it works (/product/) and Pricing. Early access is
  the main action. `footerColumns` links to Product guides, Teams, Pricing
  and support. Place specialist feature links under /product/#guides.
- /product/ uses a real desktop screenshot and a short checkout review.
  Keep previous Product bookmarks at the related guide link. Keep each
  linked guide and its canonical URL available to current readers.
- /live-share/ covers preview sharing and feedback. Its components live in
  `src/components/liveshare/`. The Product guides index links to it.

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
  extensionless-only languages. Personal Engineering Memory belongs to the individual workspace. Teams adds
  shared memory. Product’s memory and architecture bookmarks lead to this
  guide, as does the redirect from `/features/engineering-memory/`.
- `/ai-factory/` is the AI Factory's own landing page (components in
  `src/components/ai-factory/`). One engineering run in `src/data/factoryRun.ts`
  (team billing for `acme/portal`: six acceptance criteria, Work Items WI-1 to
  WI-4, PR #512 on revision a41c9e2) runs through the hero, Council, Factory
  Map, verification, resume and delivery, with the same criteria throughout. Keep the story consistent: the Council's concurrent-invite
  objection becomes criterion 2, tests pass, verification fails that criterion,
  and only Seat permissions goes back for repair. The repair is a new revision
  (c58e1b4 → a41c9e2): earlier results belong to the revision they tested
  until shown to still apply, so the repaired revision is checked before the
  6/6 verdict. The Factory Map inspector reveals each detail only from the
  stage it becomes true. Never call tests passing
  "verified"; exceptions are never evidence. PR Guardian merges automatically
  only when explicitly authorized and repository policies, branch protection
  and required checks allow it; merging never approves a deployment. Execution stops while the Mac is
  off and continues from the stopped step. PR Guardian is GitHub only, CI is
  reported as passed only after external CI, and deployment needs its own
  approval that merging never grants. Performance: only the Vekrun 0.7.9
  measurement (36–44 s vs 88–107 s in 0.7.7, four small Codex tasks on
  prepared projects, independent evaluator in a fresh VM) with its source; the
  0.7.13 schedule shows overlap, never stage durations. No Context Compiler
  savings, no Factory subscription, no per-agent pricing. The individual workspace includes the Factory. Product’s Factory guide
  and the redirect from `/features/factory/` lead to this page.
- `/competitive-engineering/` is Competitive Engineering's own landing page
  (components in `src/components/competitive/`). One comparison in
  `src/data/competition.ts` (prevent duplicate payment processing in
  `acme/portal`, pinned at e93d1c7, four required criteria, candidates A
  Database uniqueness, B Distributed locking, C Durable event ledger) runs
  through every section.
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
  Numbers are representative customer-app data, never Vekrun benchmarks. Product’s `#competitive` bookmark and the contextual links on specialist
  guides lead to the comparison page.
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
  evidence appears before its stage. Product’s `#guardian` bookmark and the contextual links on specialist
  guides lead to the PR Guardian page.

`src/data/capabilities.ts` holds content shared between pages: project
examples and the eight Before & After comparisons.

## Claims

Trace each public claim to a shipping workflow, release record or product
screenshot. Label sample data and proposed offers where visitors see them.
Give people the current next step for invitations, individual use and
organization interest. Use the release record before announcing a public
download, additional operating system or hosting service.

Show readers how to evaluate their risk on one change. A local project,
their existing tools and a free individual invitation lower the commitment
to try it. A separate branch, a reviewable result and the evidence for the
tested revision help them decide whether to accept a change. Be precise
about failed or unchecked work and who authorizes a merge or deployment.
Include qualifications for local model support, data boundaries and
benchmark conditions in the corresponding guides.

## Homepage and design

Use the first screen to show what the developer gets from one change. Give
the example an ordinary starting point such as a checkout bug and show the
review in the desktop app. Explain what happens when the result needs more
work. Keep one clear invitation to take the next step.

Use the existing Astro/Tailwind components, shared design tokens and
light/dark themes. Give the actual interface room to be legible, include
descriptive image text, and let visitors enlarge detailed screenshots.
The main offer, proof and navigation should work without JavaScript. Keep
animation in the guides that benefit from it and respect reduced motion.
Put the full pricing comparison on /pricing/ and specialist stories in the
Product guides index.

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

Keep the origin of each visual clear. Illustrations and interactive guide
examples use demonstration data. Real desktop captures live in `public/shots/`
as `{name}-1440.webp` and `{name}-960.webp`. Give them a meaningful caption
and alt text. Use the `Screenshot` component or a responsive image that links
to the full-size capture.

## Retired routes

Add a line to `redirects` in `astro.config.mjs` whenever a page moves. Targets
must be live pages, never another redirect; the unit tests enforce this.

## Wording

Call the people who use Vekrun "developers", never "engineers". "Engineering"
stays where it names the work (AI engineering team, Engineering Memory).
