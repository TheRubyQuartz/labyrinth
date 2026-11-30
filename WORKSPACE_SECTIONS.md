# Workshop and Network

Open `?view=workshop` for conservation planning exercises or `?view=social` for the Network workspace (`?view=network` is an alias). Links are relative to support the existing repository path and custom domain.

## Workshop

Three bounded exercises cover an oyster restoration pilot, a lost fishing gear survey and a water monitoring schedule. Each provides three adjustable work allocations, editable unit costs, a budget and a schedule-disruption assumption. The result shows arithmetic work-plan coverage, available work after disruption, planned cost, funding gaps and outstanding tasks. Targets and prices are explicitly fictional training assumptions: this is not an ecological prediction or a replacement for the planned Unreal/GIS training engine.

Save up to 50 input snapshots, load earlier versions, compare a plan with another saved version of the same exercise, or remove a snapshot. The notebook saves automatically. Calculations remain reproducible from the saved inputs.

## Network

The public organization directory links to four official conservation websites. Directory entries are not represented as members, partners or contacts. Search and focus filters combine. The project board supports creating, editing and deleting up to 50 local project briefs, linking saved Workshop plans, updating project status and tracking three milestones. A local profile and discussion draft accompany the project workspace.

## Persistence and scope

All data is browser-local under `labyrinth-conservation-workspace-v1`. Older Workshop notebook and community draft keys migrate on first use without being removed. Profile changes require Save; notes save automatically. A storage failure displays a warning and retains the in-memory workspace for export. Export downloads the local workspace as JSON; this version does not provide an import interface. Removing a plan unlinks it from project briefs while preserving the projects.

There is no shared database, authentication, live member directory, publishing or messaging. Saving does not send messages or publish posts. Exported files can include personal notes; users choose whether to share them. Live collaboration requires a separately configured shared service and access controls.

## Verification

`node --test tests/conservation-workspace.test.mjs` checks funding constraints, schedule disruption, hostile numeric values, damaged storage, linked export round trips and dangling plan references. `npm run build` checks the full React/TypeScript application and produces `docs/`. The dedicated GitHub workflow builds and commits the published files; the existing branch-based Pages workflow deploys them without installing dependencies on the user's computer. The existing daily observation refresh remains separate.


## Social feeds and simulator extension

The primary Network route now opens a social interface with a familiar desktop left navigation, central post timeline, and right discovery column. It supports a 280-character local composer, individual/organization profiles, following, likes, replies, repost markers, bookmarks, keyword/topic search, profile photo/clip filtering, photo carousels and a photo-grid/lightbox view. Its vertical clip feed uses scroll snapping, an action rail, previous/next controls, visibility-driven playback and muted initial audio. Users provide HTTPS image/video links; no remote media is downloaded by the developer. The example identities and posts are explicitly fictional; images reuse existing Labyrinth illustrations. There are no fake member engagement counts. Activity is a summary of the user's real local actions. Messages save drafts only. The local state is versioned and exportable, with no cross-device service or content delivery promises. The existing project workspace is still reachable through Projects (`?view=social&tab=projects`).

Workshop additionally includes an actual time-stepped conceptual population model, three scenario presets, adjustable growth, removal pressure, protection, habitat capacity and duration. Users run a scenario, inspect baseline and intervention curves, view the equation and limitations, save parameter/result snapshots, reopen experiments and export training records. Three decision-based skill exercises provide feedback, explanations, next actions and local completion progress. This model is a learning aid with hypothetical parameters, not field-validated species forecasting. Exercise completion is not certification.

Platform reference review: X explore and Instagram homepage required sign-in. TikTok explore displayed navigation and content behind onboarding; no age, credentials or terms were submitted. Public official X/TikTok guidance supplemented the visible layout. This recreates familiar interaction patterns under Labyrinth branding and does not copy private source code or claim parity with proprietary recommendations, live delivery, moderation or hosting services.


## Field academy mastery tree

Workshop opens to nine exercise nodes across Observer, Ecologist and Strategist paths. Each path has three sequential tiers; prerequisite gates are evaluated from completed exercise IDs. Selecting a locked skill explains its requirement and lets the learner jump to that prerequisite. Correct answers unlock subsequent tiers and award 100 local XP once per skill; repeating an exercise cannot inflate XP. Existing evidence, sampling and model completions are preserved. Knowledge ranks and titles summarize practice progress only. The simulator, experiments and original planning exercises remain available. The scene uses original diamond nodes, linked paths, a dark green and antique gold palette and a selected-skill inspection panel; no game artwork, logos or code were copied.

Design references: [Assassin’s Creed Shadows progression](https://www.ubisoft.com/en-us/game/assassins-creed/news/1uXFMBPEpXS1vSH7lPICnN) for tier gates and mastery presentation; [Horizon Forbidden West](https://www.playstation.com/en-us/games/horizon-forbidden-west/) for role-oriented skill paths.


## Guided classroom and spatial sandbox

The primary Workshop route is now an uncluttered four-step journey: choose one skill, study in a classroom, practise in an interactive wetland, save an applied project. Only one activity is visible at a time. Progress is a separate view, not the landing page. Classroom checks lead into the spatial sandbox; the learner places habitat, observation and protection tools in five named areas and advances seasons. All visible environmental responses are explicitly illustrative. Applying the result produces a project in the existing Network project board with its skill, scenario conditions, placements, modeled result and learner reflection attached. Completing that applied project records the skill and unlocks its next tier. Existing skills, experiments and project storage are preserved; new classroom/world draft storage uses labyrinth-classroom-v1. No real conservation forecasts, 3D engine or shared accounts are implied.
