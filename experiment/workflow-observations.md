# Progressive Design Workflow — Experiment Observations

**Purpose:** Capture evidence about how the Personal AI Organization workflow performs during this real project. This log is not proof that the workflow is universally effective.

## How to record findings
For each entry, distinguish observation, interpretation, recommendation, and status. Record helpful steps, repeated work, unclear boundaries, avoidable delay, defects caught or missed, upstream corrections and rework, the Human PM's ability to independently implement components, and skipped steps with reasons.

## Initial entries

### EXP-001 — Established problem and business needs before solution selection
- **Observation:** The project discussion captured the current spreadsheet workflow, common logging errors, unclear pair/set quantity semantics, absence of running inventory totals, and the distinction between expected equipment, actual holdings, and outstanding requests before choosing a technical solution. The stakeholder validated the problem summary and business needs.
- **Interpretation:** Early problem discovery surfaced several separate business capabilities that could otherwise have been collapsed into a narrow “replace the spreadsheet” solution.
- **Recommendation:** Continue solution-neutral behavioral modeling and watch for implementation choices that obscure these needs.
- **Status:** Monitoring.

### EXP-002 — One transaction affects more than one business record
- **Observation:** The Human PM explicitly agreed that recording an equipment issue should decrease room stock and increase the cadet's recorded holdings by the same quantity.
- **Interpretation:** The model must represent this as one consistent business outcome rather than two unrelated manual updates.
- **Recommendation:** Keep the consistency invariant visible and eventually derive observable tests from it.
- **Status:** Monitoring.

### EXP-003 — Repository creation required a manual first step
- **Observation:** The GitHub connector did not expose a repository-creation action. The Human PM created the private repository and supplied its URL. The repository was initially empty despite reporting a default branch.
- **Interpretation:** Tool capability boundaries caused a small manual handoff.
- **Recommendation:** Consider recording the specific working GitHub access path in organizational tool guidance only if the Human Organization Owner later approves that organizational change.
- **Status:** Resolved for this project setup.

### EXP-004 — Transaction correction keeps business outcome separate from implementation representation
- **Observation:** The Human PM accepted a candidate behavioral flow in which a team member identifies and reviews a suspected error/duplicate, determines the intended correction, applies it, reconciles affected records, and makes the outcome reviewable. The Human PM directed that any authorized team member may make routine corrections but explicitly left the representation of the correction open until the business outcome is defined.
- **Interpretation:** Separating required business behavior from the choice to edit, reverse, or replace a transaction helps defer implementation-shaped decisions. The correction flow remains a candidate model, not stakeholder-approved policy.
- **Recommendation:** Validate correction policy with the stakeholder when practical, especially treatment of original entries, review history, disputed corrections, and authorization for exceptional cases.
- **Status:** Candidate flow added to behavioral model; policy open.


### EXP-005 — Catalog scope narrowed to adding variants only
- **Observation:** While reviewing catalog maintenance, the Human PM clarified that every equipment variant has a unique item number and is treated as distinct equipment for tracking. Related-variant links are useful context for future substitution rules, which are agreed by the team ahead of time, but substitution support is not required now. The Human PM also narrowed the catalog operation to adding new variants only; editing existing variants is not needed in current scope.
- **Interpretation:** Distinct variant identity and internal relationships serve different purposes. Keeping them separate avoids merging stock or holdings while preserving a possible future path for substitution support. Limiting the workflow to additions avoids introducing unnecessary editing and historical-unit-change behavior.
- **Recommendation:** Keep substitution execution and existing-item editing out of the current behavioral scope. Clarify authorization and unit-convention sources before the complete behavioral model is approved.
- **Status:** Candidate flow added to behavioral model; authorization and unit-convention questions remain open.


### EXP-006 — Physical audit separated from system boundary
- **Observation:** The Human PM clarified that the uniform room already knows how to conduct the physical inventory audit; the system only needs the starting quantities the team provides. The Human PM approved a flow where the system receives quantities by equipment variant, checks item identity and unit association, asks for clarification when data is ambiguous, then establishes reviewable starting balances.
- **Interpretation:** Modeling the external audit procedure would expand scope without adding system behavior. The system boundary begins when the audit results are provided.
- **Recommendation:** Keep the audit process external; validate only the completeness and unambiguity of the starting data needed by the system. Leave input format and authorization policy open until needed.
- **Status:** Candidate flow added to behavioral model; input format and authorization questions remain open.


### EXP-007 — Authoritative requirements standard treated as external input
- **Observation:** The Human PM directed that an existing document can provide the authoritative equipment standard. The system's responsibility is to receive and interpret requirements from that source, not to create or approve the external standard.
- **Interpretation:** This keeps the model within the system boundary while preserving the need to validate that each requirement is associated with the correct cadet level, equipment variant, quantity, and unit.
- **Recommendation:** Keep the document format and import mechanism open until the behavioral model is approved and technical alternatives are considered.
- **Status:** Candidate flow added to behavioral model; document format, update cadence, and clarification path remain open.


### EXP-008 — Cadet lifecycle and return serviceability clarified by stakeholder
- **Observation:** The Human PM confirmed with the stakeholder that cadet equipment needs must be tracked until a cadet is dropped or commissions. The stakeholder also confirmed that returned equipment goes back into stock unless it is marked unserviceable.
- **Interpretation:** Cadet level changes must update applicable requirements without resetting recorded holdings. Returns need to distinguish serviceable equipment that becomes available from unserviceable equipment that must not count as available stock. Historical transactions and holdings should remain reviewable after active-needs tracking ends.
- **Recommendation:** Keep active-needs tracking separate from historical record retention, and make serviceability status part of the return behavior. Do not expand the current scope into repair/disposal workflows without stakeholder direction.
- **Status:** Stakeholder-confirmed rules added to candidate behavioral model; complete behavioral model still awaits Human PM review.


### EXP-009 — Exit requires equipment turn-in
- **Observation:** The Human PM confirmed with the stakeholder that cadets are expected to return all equipment issued to them when they leave the detachment, whether dropped or commissioned.
- **Interpretation:** Ending active-needs tracking is not the same as closing out equipment accountability. The system should identify equipment recorded as issued and not yet returned, record exit returns through the normal return process, and leave any unaccounted-for equipment visible rather than assuming it was returned.
- **Recommendation:** Keep missing-equipment follow-up/escalation policy open until the stakeholder defines it. Preserve historical transactions and holdings after active tracking ends.
- **Status:** Exit reconciliation behavior added to candidate behavioral model; follow-up policy for unreturned equipment remains open.


### EXP-010 — Unreturned equipment follow-up excluded from system scope
- **Observation:** The Human PM decided that when a cadet exits, issued equipment that has not been returned should remain flagged as outstanding. The follow-up process is outside the system boundary until the equipment is actually returned.
- **Interpretation:** The system must preserve accountability and expose the outstanding return without expanding into reminders, escalation, or other follow-up workflow.
- **Recommendation:** Keep the outstanding flag visible and clear or reconcile it only when an actual return is recorded; do not add follow-up features without a scope change.
- **Status:** Scope boundary recorded in candidate behavioral model.


### EXP-011 — Unmet need separated from request status (superseded by scope decision)
- **Observation:** While modeling the comparison between authoritative requirements, recorded holdings, and outstanding requests, the flow explicitly treats a pending request as distinct from equipment already held. It presents required quantity, recorded holdings, unmet quantity, and request status separately.
- **Interpretation:** Without this distinction, a pending request could be mistaken for fulfilled equipment, producing an inaccurate view of cadet holdings or remaining needs.
- **Recommendation:** Preserve these distinctions in later behavioral review and derive tests from them only after the Human PM approves the behavior. The policy for duplicate, superseded, or non-requirement-driven requests remains open.
- **Status:** Superseded by EXP-020. The lasting distinction is required quantity versus recorded holdings versus unmet standard need; request status is out of scope.


### EXP-012 — Requisition planning assumes maintained stock balances, with known discrepancies handled as exceptions
- **Observation:** The first candidate flow asked the team to judge whether stock was sufficiently reliable each time they planned a requisition. The Human PM challenged this because the tracking system's purpose is to maintain reliable stock records. The revised flow uses recorded stock as the normal input and flags only a discrepancy already known to be unresolved; it continues to distinguish planning shortages from purchase authorization.
- **Interpretation:** A routine subjective reliability gate undermines the system's intended operating model. However, consistent records do not by themselves guarantee that the records match physical stock if a movement is omitted or entered incorrectly, so known discrepancies still need explicit handling.
- **Recommendation:** Model reliable recorded balances as the normal condition, support consistency through transaction behavior, and define how known discrepancies are investigated or reconciled. Keep procurement factors outside the current model until the stakeholder confirms which matter.
- **Status:** Human PM reviewed and approved the revised candidate behavioral flow.


### EXP-013 — Transaction review separated from correction; nonstandard changes exposed as unresolved policy
- **Observation:** The model did not yet explicitly cover transaction review (BR-05) or nonstandard inventory changes (BR-03). Candidate flows now separate inspection from correction and identify that nonstandard changes need event-specific balance effects.
- **Interpretation:** Review should not silently mutate data. Treating every loss, damage, or disposal as an identical stock adjustment could corrupt available-stock or holdings records.
- **Recommendation:** Validate the review flow and define event-specific business rules for losses, damage, disposal, and other nonstandard changes before treating the behavioral baseline as complete.
- **Status:** Human PM approved both candidate flows. Business-rule clarification for the effects of loss, damage, disposal, and other nonstandard changes remains open; behavioral baseline is not yet complete.

### EXP-014 — Requirement-to-behavior traceability exposed remaining coverage gaps
- **Observation:** The initial traceability review identified incomplete coverage for exception paths, correction behavior, ongoing requirements maintenance, independent requirement-entry changes, and BR-18 scope.
- **Interpretation:** A diagram's existence does not establish complete coverage; each requirement must map to defined behavior or an explicit scope decision.
- **Recommendation:** Maintain a current per-requirement disposition and distinguish unresolved business rules from intentional exclusions. Do not begin technical architecture before the Human PM approves the behavioral baseline or a defined subset.
- **Status:** Initial review superseded by the updated traceability review in the behavioral model and EXP-021. Remaining gaps are enumerated there.

### EXP-015 — Exchanges reuse existing return and issue behavior
- **Observation:** The Human PM accepted treating an equipment exchange as a return of the original variant followed by an issue of the replacement variant, rather than adding a dedicated exchange mechanism.
- **Interpretation:** Reusing existing flows reduces scope and avoids duplicating transaction behavior, provided each side remains individually accurate and variants are not netted together.
- **Recommendation:** Keep return serviceability and issue/partial-fulfillment rules applicable. If the replacement cannot be issued, preserve the actual return and leave any unfulfilled replacement need visible; do not imply that the exchange completed as a single indivisible event.
- **Status:** Human PM decision recorded in behavioral model; complete model and traceability review remain open.

### EXP-016 — External quantity conventions
- The Human PM confirmed that quantity conventions can be provided by the stakeholder as external system input.
- The behavioral model now includes a separate flow for receiving and checking those conventions. Transaction categories are not assumed to come from that same source.
- Source format, update cadence, approval authority, and transaction-category source remain open.
- Status: Decision captured in the behavioral model; workflow observation entry pending.

### EXP-017 — Transaction categories and effects are externally documented
- The Human PM confirmed that the stakeholder has existing external documentation for transaction categories and can supply it as system input.
- The behavioral model includes a separate flow to receive and interpret categories and their documented effects, with clarification required for missing, ambiguous, conflicting, or incompatible rules.
- Source format, update cadence, and approval authority remain open.

### EXP-018 — Earlier BR-01–BR-18 traceability review (superseded)
- **Observation:** This first-pass disposition preceded the explicit exclusion of cadet request tracking and subsequent behavioral-flow cleanup.
- **Interpretation:** Its request-lifecycle gaps and older coverage labels no longer represent the current scope and should not be used as the active traceability record.
- **Recommendation:** Use the current table and open-gap list in `design/behavioral-flow.md`, maintained by EXP-021.
- **Status:** Superseded by the current traceability review.

### EXP-019 — Requests represent genuine equipment needs, including replacements (superseded by scope decision)
- **Observation:** The Human PM clarified that cadets will not request equipment they do not need. A replacement request means the cadet still needs the equipment because their current equipment is lost or unserviceable.
- **Interpretation:** Request tracking should not treat requests as discretionary demand or automatically add replacement requests on top of authoritative requirements. A request is separate from a recorded holding or a completed inventory movement; the request alone does not establish that an item was lost, returned, or issued.
- **Recommendation:** Preserve the distinction between requirements, recorded holdings, and request status. Define how requests are cancelled, superseded, or closed without fulfillment and how request state responds to changes in requirements or original-item status before claiming the request lifecycle is complete.
- **Status:** Superseded by EXP-020. Request lifecycle behavior is out of scope; do not continue defining request closure/update rules unless the Human PM reopens that scope.


### EXP-020 — Cadet request tracking explicitly excluded from scope
- **Observation:** The Human PM clarified with the stakeholder that cadets are responsible for coming to the uniform room when they need equipment. The system only needs to track physical inventory, recorded cadet holdings, and equipment not yet issued relative to the authoritative standard for the cadet's current level.
- **Interpretation:** Requests, queues, and fulfillment commitments are not system responsibilities. Standard-required unmet needs are derived by comparing authoritative requirements with recorded holdings. If a cadet cannot exchange a serviceable item for the desired variant, the cadet is responsible for supplying themselves.
- **Recommendation:** Remove request state from behavioral flows, transaction-review details, correction reconciliation, lifecycle tracking, invariants, and requisition calculations. Preserve only actual inventory movements and the requirements-versus-holdings comparison. Keep BR-12 explicitly marked out of scope rather than silently deleting the requirement.
- **Status:** BR-11/BR-12/BR-17 updated; behavioral-flow request-state paths removed in commits c50db8e and eba2fa5. EXP-019 marked superseded. Verify remaining cross-document references before approving the behavioral baseline.


### EXP-022 — BR-18 limited to known unresolved discrepancies
- **Observation:** The Human PM chose option A: flag known unresolved discrepancies only. For requisition planning, an affected balance must be flagged and investigated or reconciled before it is treated as confirmed. Independent discrepancy detection and routine reliability assessment are outside this initial scope.
- **Interpretation:** This makes the expected exception behavior explicit without introducing a new general stock-audit capability. The normal operating assumption remains that the opening physical count and consistently recorded movements maintain the stock balance.
- **Recommendation:** Keep BR-18 traceability aligned with the requisition-planning flow and revisit broader discrepancy detection only if stakeholder evidence later justifies it.
- **Status:** Human PM decision recorded in the business requirement, behavioral traceability, and project context.


### EXP-023 — Nonstandard equipment loss/unserviceability depends on custody
- **Observation:** The Human PM decided that equipment lost in the uniform room or made unserviceable while in room custody is recorded, removed from available room stock, and disposed of. Loss or unserviceability while in a cadet's custody is the cadet's responsibility and does not need a separate system event. Actual physical returns still use the normal return flow; returned unserviceable equipment does not increase available stock.
- **Interpretation:** Defining the boundary by custody avoids expanding the system into tracking cadet-caused losses or equipment condition while equipment remains with a cadet, while retaining accountability for stock physically held by the uniform room.
- **Recommendation:** Preserve this custody distinction in future transaction categories and tests. Ask about additional nonstandard event types only if they materially affect initial scope.
- **Status:** Human PM decision recorded in BR-03, behavioral flow, traceability, and project context.

### EXP-024 — Disposal process excluded; only inventory-affecting changes are recorded
- **Observation:** The Human PM clarified that when equipment is determined to be unserviceable, the system does not need to interact with that determination or disposal process. The system's responsibility is limited to the inventory-affecting adjustment. In-room loss or unserviceability still requires the recorded available-stock quantity to decrease; an actual unserviceable return still reduces recorded cadet holdings without increasing available stock.
- **Interpretation:** The previous wording could imply the system manages or coordinates disposal. That is outside the system boundary; the record exists to keep inventory and holdings accurate, not to track equipment-condition or disposal operations.
- **Recommendation:** Keep the behavioral flow focused on the inventory adjustment and its reviewable result. Do not introduce condition-management or disposal workflow.
- **Status:** Human PM clarification recorded in BR-03, behavioral flow, and project context. Additional inventory-affecting event types remain an open scope question.

### EXP-025 — Partial issues and requisition decisions remain team responsibilities
- **Observation:** The Human PM clarified that partial issues are permitted where necessary and possible. No additional system behavior is required to decide what is out of stock or whether to requisition; the team is responsible for noticing needed equipment that is unavailable and making the requisition.
- **Interpretation:** The system should accurately record actual movements and expose unmet standard needs, but should not turn stockout handling into a request, queue, fulfillment, or procurement workflow.
- **Recommendation:** Keep the issue flow focused on the actual quantity issued and preserve the existing requirements-versus-holdings and stock-balance views. Keep requisition execution outside the system boundary.
- **Status:** Human PM decision recorded in the behavioral flow and project context.

### EXP-026 — Original correction decision (superseded by EXP-035)
- **Observation:** The earlier Human PM decision was to correct incorrect transactions directly and delete duplicate transactions.
- **Interpretation:** The later scope decision removes dedicated transaction deletion from supported correction behavior while retaining the requirement that corrections update all affected balances.
- **Recommendation:** Follow EXP-035 and the current business requirements/behavioral flow; do not treat deletion as a required workflow.
- **Status:** Superseded by EXP-035.

### EXP-027 — Bound inventory-affecting event types and clarify exchange classification
- **Observation:** The Human PM defined the in-scope inventory-affecting event types as shipment input, issue output, return when a cadet leaves the detachment, serviceable exchange, and loss/unserviceability while equipment is in uniform room custody. A serviceable exchange remains two separate transaction records, but both records are classified as serviceable exchange; return effects apply to the original variant and issue effects apply to the replacement variant.
- **Interpretation:** The event-type scope is bounded. Exchange classification is distinct from the inventory effect applied to each equipment variant. The system does not track cadet-custody loss/unserviceability, or the assessment/disposal process for in-room unserviceability.
- **Recommendation:** Keep the two exchange records distinct and verify their separate balance effects. Remove the open question about whether additional event types are needed, while retaining questions about external category documentation, required details, and receipt exceptions.
- **Status:** Human PM decision recorded in business requirements, behavioral flow, and project context.


### EXP-030 — Unmet-quantity calculation rule approved

- **Observation:** The Human PM approved the rule for calculating unmet standard-required equipment quantities.
- **Interpretation:** For the same equipment variant and compatible unit, unmet quantity is the positive difference when required quantity exceeds recorded holdings; otherwise it is zero. Ambiguous or incompatible requirements/holdings must be clarified rather than silently calculated.
- **Recommendation:** Apply this rule consistently in the unmet-needs flow and traceability table, while keeping available-stock presentation separate from the team's out-of-system requisition decision.
- **Status:** Human PM decision recorded in the behavioral model and project context.

### EXP-029 — Requisition quantity calculation stays outside the system

- **Observation:** The Human PM's existing scope decision is that the uniform room team notices when required equipment is out of stock and makes requisitions outside the system; no additional system behavior is needed to make that decision.
- **Interpretation:** The system should present accurate available stock and standard-required unmet needs without taking ownership of the team's procurement decision or implying that a calculated shortage equals a requisition quantity.
- **Recommendation:** Replace BR-17's requisition-quantity calculation with a requirement to present available stock and unmet needs by variant. Keep known unresolved stock discrepancies flagged under BR-18. Do not add procurement calculations or workflow unless the Human PM explicitly changes scope.
- **Status:** Consistency correction applied to the business requirements and candidate behavioral model; behavioral baseline subsequently approved by Human PM on 2026-10-27.

### EXP-028 — Shipment exception handling stays outside inventory tracking
- **Observation:** The Human PM decided that shipment receipts include only the serviceable quantity accepted into inventory. Damaged or unserviceable items in a shipment do not receive separate inventory events. Shipment discrepancies are handled outside the system; the system records only confirmed inventory changes.
- **Interpretation:** The inventory record represents confirmed accepted stock, not the shipment notice's expected quantity or a log of supplier disputes. This avoids adding discrepancy-management behavior to the system boundary.
- **Recommendation:** Keep receipt behavior limited to accepted serviceable quantity and ensure uncertain or rejected quantities cannot increase recorded stock. Do not add a separate discrepancy workflow without an explicit scope change.
- **Status:** Human PM decision recorded in BR-01, shipment receipt behavioral flow, and project context.

### EXP-031 — Keep setup/configuration documentation separate from recurring operational flowcharts
- **Observation:** The Human PM clarified that flowcharts are needed for operations expected to occur regularly, while initial setup—such as defining quantity conventions and transaction categories—should be documented separately from day-to-day operations.
- **Interpretation:** Modeling every setup task as a behavioral flowchart adds noise to the operational model and makes recurring transaction behavior harder to scan. Setup still requires written inputs, validation rules, unresolved-source handling, and expected outcomes.
- **Recommendation:** Keep recurring inventory movements, corrections, reviews, and ongoing cadet-needs behavior in the behavioral flow document. Move initial configuration, starting-balance establishment, and infrequent catalog/standard setup to a separate written guide. Revisit a setup flowchart only if evidence later shows a specific setup procedure is sufficiently complex and regularly repeated to justify one.
- **Status:** Applied to the project artifacts; behavioral baseline subsequently approved by Human PM on 2026-10-27.

### EXP-032 — Track unserviceable cadet-exit returns through repair or disposal
- **Observation:** The stakeholder clarified that an unserviceable item returned by a cadet leaving the detachment must remain tracked as pending either repair (after which it becomes serviceable and is re-added to inventory) or disposal.
- **Interpretation:** Excluding the item from available stock is not enough; the system must preserve accountability for the quantity while it is pending disposition and apply the correct inventory effect when its outcome is confirmed. This differs from an unserviceable shipment item, which remains outside inventory records, and from in-room unserviceability/loss events whose physical assessment/disposal workflow remains outside scope.
- **Recommendation:** Track the returned quantity separately from available stock. Record confirmed repair outcomes as a transfer into available stock and disposal outcomes as removal from tracked inventory. Keep physical repair/disposal operations outside the system unless the stakeholder expands scope.
- **Status:** Behavioral and business-requirement wording updated; behavioral baseline subsequently approved by Human PM on 2026-10-27.

### EXP-033 — Platform integration is not proof of transactional consistency or secure deployment

- **Observation:** During technical feasibility review, official Microsoft documentation confirmed that Access can link to SharePoint Lists, but warns against sharing copies of an Access database containing linked SharePoint lists because linked-table connection information is unencrypted. Microsoft also documents that SharePoint REST batch change sets containing multiple writes do not provide all-or-nothing transactional behavior. Power Apps can detect write errors, but using Power Apps with SharePoint Lists does not by itself establish atomic multi-record operations.
- **Interpretation:** The initial instinct to prioritize Access + SharePoint based on existing availability was premature without checking deployment security and transaction boundaries. A familiar interface and shared cloud data do not automatically ensure reliable multi-record business outcomes. This is especially material for serviceable exchanges and corrections.
- **Recommendation:** Resolve secure front-end deployment and multi-record failure/recovery behavior before authorizing a proof of concept. Consider a technology-neutral model in which recorded movements are authoritative and balances are derived, but do not treat this as solving a two-record exchange automatically. Revisit a transactional database backend only if an already-covered service and maintainable support model can be confirmed.
- **Status:** Architecture evaluation document updated with official-source findings. No architecture selected; no proof of concept or implementation authorized.


### EXP-034 — Start architecture exploration from responsibilities, not the first available Microsoft product

- **Observation:** During architecture discussion, the Human PM explained familiarity with a conventional PostgreSQL + API + CRUD pattern, not as a requirement to reproduce it but as context for explaining alternatives. The discussion had become anchored on Access + SharePoint because Access was installed, before presenting the full architecture landscape and separating interface, data store, and business-logic responsibilities.
- **Interpretation:** Starting from an available product can prematurely narrow the solution space and make alternatives seem more complicated than they are. The user's existing mental model is useful for explaining the flow of data and responsibilities, but should not constrain the architecture.
- **Recommendation:** Describe architecture options as end-to-end data-flow diagrams; distinguish interface, data store, and business-logic location; include the conventional API/database shape alongside low-code and Microsoft 365-native alternatives. State cost, licensing, lifecycle, security, transaction, and maintenance conditions for each. Treat any shortlist as provisional until evidence and constraints narrow it.
- **Status:** Expanded `design/architecture-alternatives.md` with seven end-to-end options, flowcharts, and explicit screened-out approaches. No architecture selected; no proof of concept or implementation authorized.


### EXP-035 — Transaction deletion not a supported correction workflow (superseded by EXP-036)
- **Observation:** The earlier Human PM decision excluded dedicated duplicate-deletion support while retaining direct editing of inaccurate transactions.
- **Interpretation:** The Human PM later decided that direct edits should also be removed from the correction workflow; inaccuracies should be corrected through compensating ledger entries.
- **Recommendation:** Follow EXP-036 and the current business requirements/behavioral flow. Do not treat direct editing or dedicated duplicate deletion as required workflows.
- **Status:** Superseded by EXP-036.


### EXP-036 — Correct inaccurate transactions through compensating ledger entries
- **Observation:** On 2026-10-28, the Human PM approved narrowing correction scope: rather than editing an inaccurate transaction, a team member records a new transaction that reverses/compensates for the incorrect movement, then records the intended correct transaction when needed. The correction must include a reason and reference the original transaction where practical. Dedicated duplicate-deletion support remains out of scope.
- **Interpretation:** An append-only correction pattern avoids requiring edit-specific recalculation of prior and new inventory identities. It preserves the original event and its correction trail, but it does not automatically solve correctness: the transaction model must support compensating movements, and all affected balances must be recalculated or reconciled from the complete ledger. A correction must not be disguised as a normal receipt/issue if that misstates the business event.
- **Recommendation:** Update requirements, behavioral flow, project decisions, and architecture scenarios. Test reversal/correction entries across item identity, cadet holdings, units, and partial/failed operations. Keep accidental platform-level deletion and duplicate records as separate risks, not as required deletion workflows.
- **Status:** Approved by Human PM on 2026-10-28; dependent artifacts updated.

### EXP-037 — Separate serviceable and unserviceable room stock; record both accepted shipment conditions

- **Observation:** On 2026-10-28, the Human PM approved tracking serviceable room stock, unserviceable room stock, and cadet holdings as distinct balance categories. Accepted serviceable and accepted unserviceable shipment quantities are recorded in separate entries. Unserviceable items are excluded from available-stock and requisition-planning totals.
- **Observation:** The Human PM also approved signed quantities for all transactions: positive quantities increase and negative quantities decrease the explicitly affected balance. Event type and inventory category determine the affected balance and any counterpart effects needed to keep multiple balances consistent.
- **Observation:** Disposal does not require a separate transaction; the team marks pending unserviceable quantity as disposed, and unserviceable stock decreases accordingly. Repair transfers quantity from unserviceable stock to serviceable stock.
- **Interpretation:** The separate balances clarify physical condition and availability, but signed quantities alone do not specify all effects of multi-balance events such as issues, returns, repairs, exchanges, and corrections. The architecture must represent those counterpart effects consistently. The disposal status change also needs a reviewable, reliable balance effect without inventing a separate disposal transaction.
- **Recommendation:** Update the behavioral baseline to version 1.1 and carry the signed-quantity, multi-balance consistency, and disposal-status behavior as explicit architecture/prototype validation points. Do not select an implementation or begin a production build solely from this decision.
- **Status:** Human PM decision approved on 2026-10-28; recorded in business requirements, behavioral flow, and project context. Architecture remains unselected.


### EXP-038 — No architecture has yet been shown to meet both correctness and no-maintainer constraints

- **Observation:** The approved baseline requires ledger-based correction, consistent effects across serviceable stock, unserviceable stock, and cadet holdings, plus a disposal status change that reduces pending unserviceable stock. The Human PM's hard constraint excludes an ongoing technical maintainer. The architecture review identifies native Lists as the only candidate in the original set without inherent custom-software maintenance, but its ability to meet the full baseline using only supported native features has not been demonstrated. The existing SharePoint/Power Automate prototype relies on custom automation and therefore does not prove compliance with the maintenance constraint.
- **Interpretation:** No current candidate has evidence that it satisfies both the business correctness requirements and the maintenance/cost constraints. This is an unresolved feasibility gap, not a reason to lower the requirements or select a familiar platform by default.
- **Recommendation:** Do not extend the custom prototype or select an architecture yet. First ask the institution's appropriate IT/service owner or ROTC administration whether a vendor-supported inventory/business application is already available to this team at no additional cost. Evaluate any identified service against the approved scenarios and ownership requirements. If none is available, return the constraint conflict to the Human PM for an explicit decision.
- **Status:** Architecture evaluation checkpoint recorded on 2026-10-28; no architecture, proof of concept, or implementation authorized.


### EXP-039 — Microsoft 365 access confirmed; native Lists calculation limits are material

- **Observation:** Human PM confirmed the team has Microsoft 365 accounts with SharePoint Online and Microsoft Lists. Official Microsoft documentation says calculated columns operate only on the current row and cannot reference other rows or another list; lookup fields are not supported in calculated-column formulas. Grouped view totals can display sums but are not stored for use in other calculated columns.
- **Interpretation:** Native Lists can hold the transaction ledger and offer grouped reporting, but native calculated columns alone cannot maintain the required cross-row balances and derive unmet need across inventory, transactions, and cadet holdings. Microsoft 365 access is confirmed; complete native-only feasibility is not.
- **Recommendation:** Do not extend the custom Power Automate prototype or weaken the requirements to fit Lists. Check for an institution-supported inventory/business application under existing entitlements. If none is available, bring the resulting constraint conflict to the Human PM for an explicit decision.
- **Status:** Architecture evidence update recorded 2026-10-28; no architecture or implementation authorized.
