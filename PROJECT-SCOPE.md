# Project Scope and Workstreams

**Status:** Scope and project sequencing confirmed by the Human PM on 2026-10-29. Detailed Phase 1 requirements and acceptance criteria are not yet approved. No implementation technology is selected.

## Purpose

Improve the uniform room team's ability to determine whether cadets have received their standard-issue equipment and to record equipment movements reliably. Movement records must also feed the existing inventory tally process.

## Scope at a glance

The project has two major workstreams, to be completed sequentially:

1. **Phase 1 — Revise the cadet standard-issue status system.** This is the first priority.
2. **Phase 2 — Create a new equipment transaction-entry system.** Begin after Phase 1 has been designed, implemented, and validated.

These workstreams share information and business rules, but they are not to be designed or implemented concurrently. Phase 1 should establish a useful, validated view of cadet issue status before Phase 2's detailed workflow is designed.

## Phase 1 — Revise cadet standard-issue status

### Objective

Make it straightforward for the uniform room team to determine, for each cadet, which standard-issue requirements have been fulfilled and which remain outstanding, while preserving the issue history needed for equipment accountability.

### Expected capabilities

- Represent the authoritative standard-issue requirements for each program level.
- Determine cumulative expected equipment from the levels a cadet has progressed through; advancing adds requirements rather than replacing previous ones.
- Show requirements as fulfilled only when a suitable item has actually been successfully issued.
- Allow different item variants to satisfy the same requirement when the variant fits the cadet, while retaining the exact variant issued for accountability.
- Keep requirements outstanding if the cadet tries available variants but none fits and no item is issued.
- Preserve issue, return, and exchange history needed to reconcile equipment when a cadet leaves the detachment.
- Present fulfilled and outstanding requirements clearly enough for the team to identify which cadets still need standard-issue equipment.
- Avoid treating post-issue loss or damage in cadet custody as if the original standard-issue requirement had never been fulfilled.

### Implementation preference

Prefer revising the existing spreadsheet to keep setup and training costs down. Creating a new interface or using a different tool is acceptable if the expected benefit justifies the additional change, setup, and training costs. This is a preference, not an absolute technology constraint.

### Phase 1 discovery and validation

Before choosing a design:
- Inspect the current spreadsheet structure and how cadet level and item status are represented.
- Understand how team members currently determine whether a cadet has received each requirement.
- Assess the accuracy and completeness of existing issue history; do not assume it is reliable without evidence.
- Identify which information must be retained, corrected, or migrated.
- Confirm the authoritative source for cadet identity, level progression, standard-issue requirements, and authorized changes.
- Define acceptance criteria with the Human PM before implementation.

### Phase 1 completion boundary

Phase 1 is complete when the revised status system has been validated against agreed scenarios and can reliably show fulfilled and outstanding standard-issue requirements while retaining the necessary issue-accountability information. The new transaction-entry workflow is Phase 2 and is not required to be built concurrently. Any temporary dependence on existing issue records must be explicit and its limitations documented.

## Phase 2 — Create a new transaction-entry system

### Objective

Provide a reliable, reviewable way for uniform room team members to record all equipment movements, reducing missed or incorrect entries and supplying data needed by both cadet accountability and the existing inventory tally process.

### Expected capabilities

- Record all equipment movements within the agreed operational boundary, including shipment receipts, successful issues to cadets, cadet-exit returns, and serviceable exchanges. Other movement categories already identified in the historical project artifacts—such as loss or unserviceability while equipment is in uniform room custody, repair, or disposition of unserviceable items—must be reconciled against the authoritative transaction-category documentation before Phase 2 requirements are approved.
- Record enough information for each movement to identify the item variant, quantity and unit, date, movement type, and relevant person, shipment, or reference.
- Preserve a reviewable transaction history.
- Support the cadet issue/accountability rules established in Phase 1.
- Provide movement records to the existing inventory tally process in a form that process can use.
- Use quantity conventions and transaction categories consistent with the existing tally process and authoritative source documentation; do not guess whether pairs or sets count as one or multiple units.
- Validate required fields and movement behavior to reduce incomplete, ambiguous, or inconsistent records.
- Determine how erroneous entries are corrected while preserving a trustworthy history, using the previously approved compensating-entry policy only if it remains appropriate after the narrowed requirements are revalidated.

### Phase 2 boundary

The system records and supplies movement data; it does **not** redesign the existing inventory tally process. The existing tally process remains the owner of how stock totals are calculated, reconciled, displayed, or otherwise maintained. No new stock-balance engine, tallying interface, or requisition-calculation feature is included in this scope unless the Human PM explicitly changes the scope.

The exact handoff from transaction records to the existing tally process remains an open design decision. Do not assume it must be manual, exported, or automated before examining the actual tally workflow and constraints.

## Shared business rules

1. **Cumulative requirements:** Equipment requirements from prior cadet levels remain relevant when the cadet advances.
2. **Successful issue fulfills the requirement:** A suitable item counts as issued only when it is physically issued to the cadet.
3. **No successful issue means still outstanding:** Trying on equipment that does not fit does not fulfill the requirement and does not create an issue transaction.
4. **Variant identity matters:** Different variants may fulfill the same requirement, but the exact variant issued must be preserved for accountability and exchanges.
5. **Exchange is not a new entitlement:** A serviceable exchange must preserve the return and replacement history without creating a duplicate standard-issue entitlement.
6. **Issue accountability persists:** A successful issue remains part of the cadet's equipment accountability history even if the cadet later loses or damages the item.
7. **Departure reconciliation:** The team must be able to compare equipment issued with equipment returned and identify unresolved items.
8. **One movement record source, multiple consumers:** Transaction data supports cadet accountability and feeds the existing inventory tally process. These consumers must not be treated as permission to redesign the tally itself.

## Out of scope

- Redesigning or replacing the existing inventory tally process, including its calculations, totals, displays, or reconciliation procedures.
- Building a separate inventory-balance or inventory-counting system.
- Calculating, recommending, authorizing, or managing requisitions or purchases.
- Managing cadet request queues, appointments, or fulfillment commitments. Outstanding standard-issue requirements remain visible, but request management has not been approved.
- Managing the physical work of repair or disposal.
- Choosing a platform, database, application framework, or automation before requirements and feasibility have been established.
- Adding unapproved capabilities simply because they appeared in the former broader project baseline.

## Constraints and decision principles

- Prefer a solution that the uniform room team can operate and maintain without an ongoing technical maintainer; verify this constraint against the actual requirements before selecting an implementation.
- No additional licensing or hosting cost is an existing project constraint to revalidate before implementation.
- Prefer changes that minimize setup and training costs, especially for Phase 1.
- Do not sacrifice record correctness or make unsupported assumptions to force a particular tool to fit.
- Keep the repository free of real cadet personally identifying information and sensitive operational data.
- The Human PM explicitly approves meaningful requirements and design levels. Silence does not imply approval.

## Open decisions

- Which existing spreadsheet and source documents are authoritative, and what do they currently contain?
- How complete and accurate is historical cadet issue data?
- What format best represents the revised cadet status while minimizing team effort?
- What acceptance scenarios will demonstrate that Phase 1 correctly handles progression, multiple variants, no-fit cases, exchanges, and departure accountability?
- What transaction fields, movement categories, and quantity conventions are required to feed the existing tally process?
- How should transaction data be handed to the existing tally process?
- How should historical records and the Phase 1 status data be migrated or reconciled when Phase 2 becomes available?
- Which former project constraints and decisions still apply after the scope reduction, and which need explicit revalidation?

## Decision history

- **2026-10-29 — Scope narrowed:** The Human PM clarified that current inventory tallies are sufficient. Inventory tallying itself is out of scope; the new transaction logging system must feed the existing tallies.
- **2026-10-29 — Two workstreams established:** The Human PM approved the direction to split the project into revising the existing cadet standard-issue status system first, then creating a new data-entry system, focusing on one at a time.
- **2026-10-29 — Implementation preference:** Revising the existing spreadsheet is preferred to minimize setup and training costs, but a new solution is acceptable if the benefits justify the change.
- Earlier broader inventory-management requirements and architecture evaluation are retained as historical artifacts only. They must be reconciled with this scope before being reused.
