# Uniform Room — Project Context

## Purpose
Improve the uniform room team's ability to record equipment movements, maintain a trustworthy picture of inventory and cadet holdings, identify outstanding equipment needs, and support accurate requisitions.

## Governance and status
- **Repository:** Private GitHub repository, `codeApprentice17/uniform-room`.
- **Project type:** Real project; stakeholder input and Human PM decisions are real unless explicitly labelled otherwise.
- **Current phase:** Behavioral baseline approved by Human PM; technical architecture alternatives are being evaluated. No architecture or implementation is approved.
- **Human PM:** The user.
- **PM AI responsibility:** Requirements coordination, traceability, and surfacing business decisions; no authority to make business decisions on the Human PM's behalf.
- **Governing workflow:** Personal AI Organization's *Progressive Design and Human Implementation Workflow v1* and *AI Organization Operating Model — Single Chat v1*. Those documents remain the process source of truth; this repository holds project artifacts.

## Stakeholder and current context
The stakeholder is an ROTC detachment cadet leading the uniform room team. The uniform room team receives, stores, and distributes equipment. Team members record transactions when cadets come to them; cadets are recipients, not independent transaction recorders.

The current process uses Google Sheets. A transaction is recorded in a transaction log, and the cadet's record is then updated separately. Cadet records use a separate column for each possible equipment type associated with a cadet's level. This becomes cumbersome as the equipment catalog grows. The current process does not provide a dependable running inventory balance.

Transaction information currently includes the receiving cadet or “shipment” when stock is received, item number, item name, transaction category, date, reason, and quantity. Quantity conventions are undocumented for items issued or sold as pairs or sets.

Each equipment variant has a unique item number; new variants receive new numbers. Cadets generally retain existing equipment as they advance and accumulate additional equipment. The existing equipment catalog and cadet-level requirements standard are useful foundations.

## Stakeholder-validated problem summary
> The uniform room team cannot confidently determine how much equipment is available or how much to requisition because its current spreadsheet-based process relies on cumbersome manual transaction logging, inconsistent quantity conventions, and separate updates to cadet records. The current system records transactions but does not maintain a running inventory balance. It also lacks documented rules for counting items sold or issued in pairs or sets. Consequently, omitted or incorrectly recorded transactions can leave the records inconsistent with physical inventory. Meanwhile, each equipment type occupies its own column in cadet records, making the process increasingly cumbersome as the catalog grows. The existing equipment catalog and cadet-level requirements standard provide a foundation, but the current structure makes it difficult to maintain a clear, scalable picture of what each cadet should have, what they actually have, and what remains outstanding.

## Stakeholder-validated business needs
1. Reliably track available inventory.
2. Make transaction recording low-friction enough to reduce omissions and incorrect entries.
3. Standardize quantity definitions and transaction categories.
4. Maintain accurate records of equipment held by each cadet.
5. Support growth of the equipment catalog without repeatedly restructuring cadet records.
6. Support accurate requisition decisions.

The stakeholder's primary priority is reliable tracking of future changes after an initial manual count establishes a verified starting inventory. The initial count is a prerequisite, not the main process problem.

## Approved decisions
| Decision | Status | Notes |
|---|---|---|
| Use the stakeholder-validated problem summary and business needs as the baseline | Approved | Human PM authorized progression without another stakeholder round for the current BR baseline. |
| Treat the drafted business requirements as the working baseline | Approved to proceed | This does not mean every detailed business rule is resolved. |
| Recording an equipment issue updates room stock and the cadet's recorded holdings together by the same issued quantity | Approved behavioral decision | Exact return, condition, correction, and exception behavior remains to be defined. |
| Correct inaccurate transactions using compensating ledger entries; do not edit the original transaction | Approved by Human PM on 2026-10-28 | Record a correction/reversal entry with a reason and reference to the original transaction where practical. If needed, record the intended correct transaction as a separate new entry. All affected balances must reflect the complete ledger. Direct editing and dedicated duplicate-deletion workflows are out of scope; accidental platform-level deletion remains a permissions/recovery risk. |
| Use signed quantities and separate condition inventories | Approved by Human PM on 2026-10-28 | Positive quantities increase and negative quantities decrease the explicitly affected balance. Event type and inventory category determine the affected balance and required counterpart effects; multi-balance events must keep all affected balances consistent. Track serviceable room stock, unserviceable room stock, and cadet holdings separately. |
| Partial issues are permitted where necessary and possible; stockout recognition and requisitioning remain team responsibilities | Approved by Human PM | Record only the quantity physically issued. The system presents available stock and unmet standard-required needs; the team decides whether and how much to requisition outside the system. |
| BR-18 initial scope is limited to known unresolved stock discrepancies | Approved by Human PM | Flag affected balances and require investigation/reconciliation before treating them as confirmed for requisition planning; no independent detection or routine reliability assessment. |
| Inventory-affecting event types and condition handling | Approved by Human PM | Maintain separate serviceable room stock, unserviceable room stock, and cadet holdings. Shipment receipts record accepted serviceable and unserviceable quantities as separate entries in their respective room-stock categories. Unserviceable returns and in-room unserviceability increase/transfer into unserviceable stock; repair transfers quantity from unserviceable to serviceable stock. Marking pending unserviceable quantity disposed reduces unserviceable stock without requiring a separate disposal transaction. Loss reduces the applicable stock balance. Serviceable exchange remains two separate records, both classified as serviceable exchange: return effects apply to the original variant and issue effects to the replacement variant. Cadet-custody loss/unserviceability is not separately tracked. |
| Shipment receipt condition handling | Approved by Human PM on 2026-10-28 | Record accepted serviceable and accepted unserviceable shipment quantities as separate entries in separate room-stock balances. Do not record missing, rejected, or unconfirmed quantities. Supplier discrepancy management remains outside the system. |
| Separate recurring operational flows from setup/configuration procedures | Approved by Human PM | Flowcharts are reserved for recurring operational behavior. Initial setup and infrequent reference-data configuration are documented separately in `design/initial-setup-and-configuration.md`. |
| Track unserviceable cadet-exit returns until repair or disposal | Approved by Human PM | Returned unserviceable quantity remains tracked as pending disposition and excluded from available stock. Record repair outcomes as available stock; record disposal outcomes as removal from tracked inventory. Physical repair/disposal work remains outside scope. |
| Keep this repository private at project start | Approved | Avoid adding personal cadet information unless necessary and authorized. |

| Unmet-quantity calculation | Approved by Human PM | For matching variants and compatible units, unmet quantity is required minus holdings when required exceeds holdings; otherwise zero. Ambiguous or incompatible data must be clarified. |

## Current assumptions and constraints
- The existing catalog and equipment-level requirements standard can be accessed and interpreted by the project team; their exact formats and authority should be confirmed before detailed modeling depends on them.
- The initial physical inventory count will establish starting balances.
- Item numbers uniquely identify equipment variants.
- A transaction should not leave room inventory and cadet holdings inconsistent when both are affected.
- Everyone on the team can use Windows computers, Access desktop is installed and available, Microsoft 365 / SharePoint is available, and internet access is reliable during normal operations.
- The uniform room team should maintain the solution with minimal IT support.
- No additional licensing or hosting cost is acceptable; use only currently covered services.
- No implementation technology, database, or interface has been selected.

## Open business questions and design dependencies
Resolve these when needed by the behavior being modeled; do not silently invent rules.
1. What is the authoritative unit of measure for every item variant, especially pairs and sets?
2. Inaccurate transactions are corrected through compensating correction/reversal entries rather than editing the original. Each correction needs a reason and should reference the original transaction where practical; record the intended correct transaction separately when needed. Determine practical permissions/operating procedures to reduce accidental platform-level deletion and define recovery expectations.
3. None — the in-scope event types are shipment input, issue output, cadet-exit return, serviceable exchange (two records), and loss/unserviceability while in uniform room custody.
4. None — partial issues are permitted where necessary and possible, and the team handles stockout recognition and requisitioning outside the system. The system presents stock and unmet-needs information but does not calculate requisition quantity.
5. What exact required details and effects are specified in the external transaction-category documentation, and how will that documentation be supplied and interpreted?
6. Which source is authoritative for cadet identity, level, applicable requirements, and authorized requirement changes?
7. Who authorizes new catalog variants and units, and how should incorrect existing catalog data be handled when editing existing variants is out of scope?
8. Are requisition calculations based only on standard unmet needs and recorded available stock, or do safety stock, lead time, minimum order quantities, budget, or other constraints matter?
9. **Design dependency:** how should marking unserviceable quantity as disposed reduce the unserviceable balance while preserving a reviewable audit trail, given that the Human PM does not want a separate disposal transaction?
10. **Design dependency:** how should signed quantities, inventory-category selection, and event-specific counterpart effects be represented so issues, returns, repairs, exchanges, and corrections update all affected balances consistently?

## Scope boundary
The current work is requirements and architecture evaluation, not implementation. The recurring operational model is in `design/behavioral-flow.md`; initial setup and infrequent reference-data configuration are documented in `design/initial-setup-and-configuration.md`. The Human PM approved the original recurring behavioral flows and setup/configuration guide on 2026-10-27, then approved the compensating-entry correction policy, signed quantities, separate serviceable/unserviceable room-stock balances, and separate shipment entries by condition on 2026-10-28. The behavioral baseline is version 1.1. The initial architecture alternatives and scenario-based evaluation are in `design/architecture-alternatives.md`. No proof of concept or production implementation is authorized by this evaluation.

## Trial workflow observations
See [experiment/workflow-observations.md](experiment/workflow-observations.md). Keep observations separate from interpretations and recommendations, and do not generalize beyond the evidence from this project.


## Architecture constraint update — no technical maintainer
- **Human PM constraint:** eliminate architecture options that require an ongoing technical maintainer. The stakeholder/team must not maintain custom code, APIs, server infrastructure, or complex application logic.
- Ordinary operational administration through supported interfaces (e.g. authorized records, catalog entries, requirements, and permissions) may still be necessary.
- The previous custom-code/API/SQL and tailored-app candidates are excluded under this constraint. Native Microsoft Lists/SharePoint Lists is the only remaining candidate from the current seven-option set, but it has not been proven capable of meeting the approved behavioral baseline.
- Do not weaken inventory correctness requirements to force a native-list solution. If native Lists cannot meet the baseline without fragile manual workarounds, look for an institution-provided, vendor-supported inventory/business application already covered at no extra cost.
- No architecture selection or proof of concept has been approved. The team has confirmed Microsoft 365 access. Official Microsoft documentation shows native calculated columns cannot aggregate across rows or lists, and grouped view totals are not reusable calculated values; therefore native Lists alone is not demonstrated to meet the complete balance and unmet-needs requirements. Next step is to check for an institution-supported inventory/business application under existing entitlements, then return the constraint conflict to the Human PM if none exists.


### EXP-035 — Transaction deletion not a supported correction workflow (superseded by EXP-036)
- **Observation:** The earlier Human PM decision excluded dedicated duplicate-deletion support while retaining direct editing of inaccurate transactions.
- **Interpretation:** The 2026-10-28 decision further changed correction policy: the original transaction is not edited; new compensating correction/reversal entries are recorded instead.
- **Recommendation:** Follow EXP-036 and the current business requirements/behavioral flow. Do not treat direct editing or dedicated duplicate deletion as required workflows.
- **Status:** Approved by Human PM on 2026-10-28; dependent artifacts updated.
