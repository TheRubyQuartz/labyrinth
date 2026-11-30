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

`node --test tests/conservation-workspace.test.mjs` checks funding constraints, schedule disruption, hostile numeric values, damaged storage, linked export round trips and dangling plan references. `npm run build` checks the full React/TypeScript application and produces `docs/`. The dedicated GitHub workflow builds and deploys using the existing Pages setup without installing dependencies on the user's computer. The existing daily observation refresh remains separate.
