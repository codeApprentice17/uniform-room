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
| Incorrect transactions are corrected directly; transaction deletion is not a supported correction workflow | Approved by Human PM | Correcting inaccurate records takes priority over dedicated duplicate deletion support. After correction, affected stock and cadet holdings must reflect the corrected transaction history. Platform-level deletion may still be possible and must be considered in permissions/operating procedures. |
| Partial issues are permitted where necessary and possible; stockout recognition and requisitioning remain team responsibilities | Approved by Human PM | Record only the quantity physically issued. The system presents available stock and unmet standard-required needs; the team decides whether and how much to requisition outside the system. |
| BR-18 initial scope is limited to known unresolved stock discrepancies | Approved by Human PM | Flag affected balances and require investigation/reconciliation before treating them as confirmed for requisition planning; no independent detection or routine reliability assessment. |
| Inventory-affecting event types are shipment input, issue output, cadet-exit return, serviceable exchange, loss/unserviceability while in room custody, and outcomes for pending unserviceable returns | Approved by Human PM | A serviceable exchange is two separate transaction records, both classified as serviceable exchange: return effects apply to the original variant and issue effects to the replacement variant. In-room loss/unserviceability decreases available stock; the system does not manage that event's physical assessment/disposal. Unserviceable equipment returned at cadet exit remains tracked pending disposition; a recorded repair returns the confirmed quantity to available stock, while a recorded disposal removes it from tracked inventory. Cadet-custody loss/unserviceability is not separately tracked. |
| Shipment receipt exceptions are handled outside the system | Approved by Human PM | Record only the confirmed serviceable quantity accepted into inventory. Do not record damaged/unserviceable shipment items or create a separate shipment-discrepancy record; only confirmed inventory changes affect stock. |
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

## Open business questions
Resolve these when needed by the behavior being modeled; do not silently invent rules.
1. What is the authoritative unit of measure for every item variant, especially pairs and sets?
2. Transaction correction is in scope; transaction deletion is not a supported correction workflow. Determine practical permissions/operating procedures to reduce accidental deletion and define recovery expectations if platform-level deletion occurs.
3. None — the in-scope event types are shipment input, issue output, cadet-exit return, serviceable exchange (two records), and loss/unserviceability while in uniform room custody.
4. None — partial issues are permitted where necessary and possible, and the team handles stockout recognition and requisitioning outside the system. The system presents stock and unmet-needs information but does not calculate requisition quantity.
5. What exact required details and effects are specified in the external transaction-category documentation, and how will that documentation be supplied and interpreted?
6. Which source is authoritative for cadet identity, level, applicable requirements, and authorized requirement changes?
7. Who authorizes new catalog variants and units, and how should incorrect existing catalog data be handled when editing existing variants is out of scope?
8. Are requisition calculations based only on standard unmet needs and recorded available stock, or do safety stock, lead time, minimum order quantities, budget, or other constraints matter?

## Scope boundary
The current work is requirements and architecture evaluation, not implementation. The recurring operational model is in `design/behavioral-flow.md`; initial setup and infrequent reference-data configuration are documented in `design/initial-setup-and-configuration.md`. The Human PM has approved the recurring behavioral flows and the separate setup/configuration guide as the behavioral baseline. The initial architecture alternatives and scenario-based evaluation are in `design/architecture-alternatives.md`. No proof of concept or production implementation is authorized by this evaluation.

## Trial workflow observations
See [experiment/workflow-observations.md](experiment/workflow-observations.md). Keep observations separate from interpretations and recommendations, and do not generalize beyond the evidence from this project.


## Architecture constraint update — no technical maintainer
- **Human PM constraint:** eliminate architecture options that require an ongoing technical maintainer. The stakeholder/team must not maintain custom code, APIs, server infrastructure, or complex application logic.
- Ordinary operational administration through supported interfaces (e.g. authorized records, catalog entries, requirements, and permissions) may still be necessary.
- The previous custom-code/API/SQL and tailored-app candidates are excluded under this constraint. Native Microsoft Lists/SharePoint Lists is the only remaining candidate from the current seven-option set, but it has not been proven capable of meeting the approved behavioral baseline.
- Do not weaken inventory correctness requirements to force a native-list solution. If native Lists cannot meet the baseline without fragile manual workarounds, look for an institution-provided, vendor-supported inventory/business application already covered at no extra cost.
- No architecture selection or proof of concept has been approved.


### EXP-035 — Correct inaccurate transactions; transaction deletion is not a supported correction workflow
- **Observation:** The Human PM approved changing scope because correcting inaccurate transactions is more important to the stakeholder than dedicated duplicate deletion support. The stakeholder does not prioritize transaction deletion.
- **Interpretation:** Direct correction of an inaccurate transaction remains mandatory. A dedicated delete-duplicate workflow is excluded. Duplicate records can still distort balances, so the scope change does not make duplicates harmless and does not resolve accidental deletion through the platform's native controls.
- **Recommendation:** Update the business requirements, correction flow, traceability, and architecture scenarios to remove transaction deletion as a required capability. Evaluate supported permissions/operating procedures to reduce accidental deletion, and keep correction integrity, concurrent edits, and failure recovery as required feasibility checks.
- **Status:** Approved by Human PM on 2026-10-28; dependent artifacts updated.
