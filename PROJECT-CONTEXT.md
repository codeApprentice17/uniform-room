# Uniform Room — Project Context

## Purpose
Improve the ROTC detachment uniform room team's ability to record equipment movements reliably, determine which cadets have received their standard issue, maintain accountability for equipment issued to cadets, and provide transaction records to the existing inventory tally process.

## Governance and status
- **Repository:** Private GitHub repository, `codeApprentice17/uniform-room`.
- **Project type:** Real project; stakeholder input and Human PM decisions are real unless explicitly labelled otherwise.
- **Human PM:** The user.
- **PM AI responsibility:** Requirements coordination, traceability, and surfacing business decisions. The PM AI does not make business decisions or infer approval on the Human PM's behalf.
- **Governing workflow:** Personal AI Organization's Progressive Design and Human Implementation Workflow and AI Organization Operating Model — Single Chat. Those documents remain the process source of truth; this repository holds project artifacts.
- **Current phase:** Project scope has been clarified and the work split into two sequential workstreams. Phase 1 requirements and design have not yet been approved. No implementation approach is selected or authorized for the revised scope.
- **Important baseline change (2026-10-29):** The earlier project baseline treated inventory balances, stock sufficiency, and requisition support as core capabilities. The Human PM has now clarified that current inventory tallies are sufficient and redesigning tally calculations is out of scope. The new transaction logging system must feed the existing tally process. Prior requirements and architecture artifacts that conflict with this direction are historical inputs, not the active scope.

## Stakeholder and current context
The stakeholder is an ROTC detachment cadet leading the uniform room team. The uniform room team receives, stores, and distributes equipment. Team members perform the transactions; cadets are recipients, not independent transaction recorders.

The current process uses Google Sheets. The cadet standard-issue status is represented with separate columns for possible equipment types associated with cadet levels. This becomes cumbersome as the equipment catalog grows and makes it difficult to see what each cadet has and has not received. Transaction logging is error-prone. Movement records and cadet status updates are separate activities. Each equipment variant has a unique item number; cadets generally retain existing equipment as they advance and accumulate additional equipment.

The current inventory tallies are considered sufficient by the Human PM. The project is not intended to redesign or replace the tallying process. It must ensure that the new transaction-entry system supplies accurate movement records to that existing process.

## Current approved scope
The Human PM has confirmed that the project scope is best organized into two sequential workstreams:

1. **Phase 1 — Revise the existing cadet standard-issue status system.** Prefer revising the current spreadsheet to minimize setup and training costs. A new interface or tool remains acceptable if its benefits justify the change. Determine cumulative requirements from the authoritative standard and cadet progression; show fulfilled and outstanding requirements; use successful issue history to track exact issued equipment and support return accountability. Investigate the existing spreadsheet and source data before designing a replacement. Phase 1 is the first focus.
2. **Phase 2 — Create a new equipment transaction-entry system.** Record all equipment movements, including shipment receipts, successful cadet issues, cadet-exit returns, and exchanges, as well as other previously agreed in-scope movement types where relevant. Maintain reviewable transaction history and provide the recorded movement data to the existing inventory tally process. Phase 2 follows Phase 1; do not design or implement both workstreams concurrently.

These are separate deliverables with shared definitions and data dependencies. Phase 1 needs a trustworthy representation of successful issues and equipment accountability. Phase 2 must ultimately support the status/accountability behavior and the existing tally process. The integration method is not yet selected.

## Business rules already confirmed
- Requirements accumulate across the cadet's program levels; advancement adds the equipment allocation for the new level rather than erasing prior requirements.
- A successful issue of a suitable item fulfills the corresponding standard-issue requirement and makes the exact issued variant accountable to that cadet.
- Different variants may satisfy the same requirement if the item fits when the cadet tries it on. Preserve the exact variant issued for accountability and exchanges.
- If no candidate variant fits and no equipment is issued, record no issue transaction; the requirement remains outstanding and visible.
- Serviceable exchanges must preserve the history of the returned and replacement variants without creating an extra standard-issue entitlement or a false shortage.
- If equipment is lost or damaged after successful issue while in cadet custody, the standard-issue requirement remains fulfilled. The issue history remains relevant to accountability; cadet-custody loss/unserviceability does not create a separate replacement-management workflow.
- On departure from the detachment, the team needs to reconcile equipment issued against equipment returned and identify unresolved items.
- All equipment movements must be logged by the new transaction-entry system. Transaction records must contain sufficient information for cadet accountability and to feed the existing inventory tally process.
- Quantity conventions, including whether pairs or sets count as one or multiple units, must be defined consistently with the existing tally process rather than guessed.
- The existing inventory tally process remains in place. Designing its calculations, display, or reconciliation process is out of scope.

## Explicit exclusions from the current project scope
- Redesigning, replacing, or independently implementing the existing inventory tally process.
- Building a new stock-balance or inventory-reconciliation capability as a separate project deliverable.
- Requisition calculation, purchasing, or supplier discrepancy management.
- Managing cadet equipment request queues or fulfillment commitments. Outstanding standard-issue needs are identified from requirements versus successful issue records; a request-management workflow has not been approved.
- Managing physical repair or disposal work.
- Choosing a platform, database, custom application, automation, or interface before requirements and feasibility justify it.

## Implementation strategy
- Prefer revising the existing spreadsheet for Phase 1 to minimize setup and training cost.
- A replacement is acceptable only if the benefits justify the additional setup and training cost.
- The preference is not a hard technology constraint. Evaluate the current spreadsheet and actual team workflow before recommending a solution.
- Keep Phase 1 and Phase 2 sequential. Complete and validate Phase 1 before detailed design and implementation of Phase 2.
- Do not assume the existing records are complete or trustworthy enough for the revised status view; assess their suitability as part of Phase 1 discovery.
- No additional licensing or hosting cost and no ongoing technical maintainer are important project constraints previously stated by the Human PM. Verify whether these remain applicable to the narrowed scope before selecting a solution.
- Do not place real cadet personally identifying information, credentials, or sensitive operational data in this repository.

## Decisions and open questions
| Topic | Current status |
|---|---|
| Overall functional scope | Approved in principle by Human PM on 2026-10-29; see `PROJECT-SCOPE.md`. |
| Two workstreams and order | Approved direction: Phase 1 cadet status first, Phase 2 transaction entry second. |
| Phase 1 implementation preference | Prefer revising existing spreadsheet; replacement allowed if benefits justify setup/training cost. |
| Existing inventory tallies | Current tallies are sufficient. New transaction logging must feed them; tally design is out of scope. |
| Phase 1 requirements and acceptance criteria | Not yet drafted/approved. |
| Existing spreadsheet structure and data quality | Must be inspected before detailed design. |
| Transaction fields and category rules | Must be validated, including quantity conventions and fields needed by the existing tally process. |
| How Phase 2 feeds the existing tally | Open; do not assume manual export or automation. |
| Platform/architecture | Not selected for the revised scope. |
| Data migration and handling of historical issue records | Open; determine from the current spreadsheet and source data. |

## Historical artifacts
The former business requirements, behavioral flows, setup guide, and architecture alternatives were created for a broader inventory-management scope. They are retained for traceability but marked as superseded or inactive where they conflict with the 2026-10-29 scope decision. Do not treat the former stock-balance, requisition, or inventory-calculation requirements as active without explicit reapproval.

## Trial workflow observations
See [experiment/workflow-observations.md](experiment/workflow-observations.md). Keep observations separate from interpretations and recommendations, and do not generalize beyond evidence from this project.
