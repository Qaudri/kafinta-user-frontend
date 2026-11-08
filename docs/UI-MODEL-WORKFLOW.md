# UI Model Workflow

Use this workflow when assigning the UI revamp to multiple models.

## Before starting

- [ ] Assign one model as the shared-system owner.
- [ ] Assign each other model a non-overlapping page area.
- [ ] Ensure the shared-system owner is the only model editing tokens and primitives.
- [ ] Assign theme-token and theme-state ownership before parallel page work.
- [ ] Give every model the current branch name and the two UI standards documents.
- [ ] Define the verification command for the assigned area.

## Shared-system owner

The shared-system owner may edit:

- `tailwind.config.js`
- `assets/css/main.css`
- `components/Ui/`
- icon dependency and icon registry
- theme tokens and theme-state integration
- global layouts and navigation

The owner must check all consumers after changing a shared API and update the
standards documentation when introducing a new pattern.

## Feature-page owners

Feature-page owners may edit their assigned pages and feature components.
They must:

- use existing primitives
- use semantic tokens
- keep components ready for light and dark themes
- avoid arbitrary colors and spacing
- avoid creating duplicate primitives
- avoid editing another owner's files
- implement all relevant UI states
- verify the page with realistic data
- update `docs/UI-SYSTEM-CHECKLIST.md`

## Suggested workstreams

- [ ] Shared tokens and primitives
- [ ] Theme tokens and theme-state integration
- [ ] Icon migration
- [ ] Marketplace
- [ ] Cart and checkout
- [ ] Seller dashboard
- [ ] Authentication and account
- [ ] Responsive and accessibility verification

## Handoff format

When a model finishes a workstream, report:

```text
Workstream:
Files changed:
Checklist items completed:
Shared APIs changed:
Verification run:
Known follow-up:
```

Do not mark a checklist item complete based only on code generation. It must be
verified in the application or by the relevant automated check.
