# Kafinta Documentation

This folder documents the whole project — the Laravel backend
(`Dev/backend/kafinta`) and the Nuxt frontend (`Dev/Frontend/kafinta`) — as a
single system.

## Start here

| Document | Read it when you need to… |
|---|---|
| [PROJECT-OVERVIEW.md](PROJECT-OVERVIEW.md) | understand how the two apps fit together: topology, auth, request lifecycle, data model, conventions, how to run everything |
| [FEATURE-AUDIT.md](FEATURE-AUDIT.md) | know how a specific feature is implemented on both sides, and where they disagree. 13 slices, 105 findings, each with `file:line` evidence |
| [BACKEND-CONTRACT-GAPS.md](BACKEND-CONTRACT-GAPS.md) | decide what to build or fix next: unused backend capability, frontend misimplementation, fabricated data, missing contracts, and a P0–P4 backlog |
| [FRONTEND-IMPLEMENTATION-TRACKER.md](FRONTEND-IMPLEMENTATION-TRACKER.md) | track agreed frontend/API follow-up work and mark items complete as they are implemented and verified |

Read in that order. The overview gives the shape, the audit gives the detail per
feature, and the gaps document turns it into work.

## Design system (redesign work)

| Document | Purpose |
|---|---|
| [UI-SYSTEM-CHECKLIST.md](UI-SYSTEM-CHECKLIST.md) | progress tracker for the design-system revamp, including the work log |
| [UI-COMPONENT-STANDARDS.md](UI-COMPONENT-STANDARDS.md) | component, token, icon, and state contract; shared component API reference |
| [UI-MODEL-WORKFLOW.md](UI-MODEL-WORKFLOW.md) | ownership and handoff rules when several agents or models work on UI |

## Operations

| Document | Purpose |
|---|---|
| [environment-setup.md](environment-setup.md) | local environment variables and setup |
| [PRODUCTION-CHECKLIST.md](PRODUCTION-CHECKLIST.md) | deployment and security checklist |

## Conventions used in these documents

- **Evidence**: `BE <path>:<line>` refers to the backend repo; `FE <path>:<line>`
  refers to the frontend repo. Line numbers are from the repository state at the
  time of the audit.
- **Finding IDs** are prefixed by feature area (`A-`, `ONB-`, `CAT-`, `PRD-`,
  `INV-`, `MKT-`, `CRT-`, `PAY-`, `ORD-`, `REV-`, `NOTIF-`, `SD-`). Cite the ID
  rather than repeating evidence.
- **Finding classes** in `FEATURE-AUDIT.md`: `MISSING`, `UNUSED`, `WRONG`,
  `DRIFT`, `DEAD`, `RISK`, `BACKEND-DEFECT`.
- Anything that was not verified at runtime is either stated as code-read
  evidence or listed under a slice's "Open questions".

## Removed documents

These were deleted on 2026-11-28 once their content was absorbed into the
documents above. Anything not captured below remains recoverable from git
history.

| Removed | Where the content lives now |
|---|---|
| `API-QUICK-REFERENCE.md` | endpoint tables in `FEATURE-AUDIT.md`, plus `PROJECT-OVERVIEW.md` |
| `FRONTEND-GUIDE.md`, `frontend-api-guide.md` | `FEATURE-AUDIT.md`, `PROJECT-OVERVIEW.md` |
| `FRONTEND-ORDER-PAYMENT-GUIDE.md` | `FEATURE-AUDIT.md` slice 8 |
| `CATEGORY-ROOM-DECOUPLING.md` | `FEATURE-AUDIT.md` slice 3 |
| `systems/email-queue.md` | `FEATURE-AUDIT.md` slice 11 |
| `systems/seeder-images.md` | `FEATURE-AUDIT.md` slice 4 |
| `PRIORITIZED_ROADMAP.md` | the P0–P4 backlog in `BACKEND-CONTRACT-GAPS.md` |
| `SYSTEM_REVIEW.md` | `FEATURE-AUDIT.md` |
| `SIDEBAR_LAYOUT_ANALYSIS.md` | superseded by `UI-SYSTEM-CHECKLIST.md` and `UI-COMPONENT-STANDARDS.md` |
