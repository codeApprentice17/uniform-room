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


### EXP-011 — Unmet need separated from request status
- **Observation:** While modeling the comparison between authoritative requirements, recorded holdings, and outstanding requests, the flow explicitly treats a pending request as distinct from equipment already held. It presents required quantity, recorded holdings, unmet quantity, and request status separately.
- **Interpretation:** Without this distinction, a pending request could be mistaken for fulfilled equipment, producing an inaccurate view of cadet holdings or remaining needs.
- **Recommendation:** Preserve these distinctions in later behavioral review and derive tests from them only after the Human PM approves the behavior. The policy for duplicate, superseded, or non-requirement-driven requests remains open.
- **Status:** Human PM reviewed and approved the candidate behavioral flow.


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
- **Observation:** A first-pass traceability review of BR-01–BR-18 found candidate coverage for the principal workflows, but several requirements are only partially covered. Explicit gaps include equipment exchanges, the complete transaction-category and unit-convention rules, authorized updates to equipment requirements, and adding/changing requirement entries independently of cadet records. Receipt exceptions and event-specific nonstandard-change effects also remain unresolved.
- **Interpretation:** A broad workflow diagram can appear complete while still omitting distinct business outcomes or lifecycle operations. Traceability needs to test each requirement's actual behavior, not merely whether a related section exists.
- **Recommendation:** Close or explicitly defer each partial/gap item, and decide the scope status of BR-18, before asking the Human PM to approve the complete behavioral baseline. Preserve intentional scope exclusions, such as editing existing equipment variants, as explicit decisions rather than treating them as accidental omissions.
- **Status:** Initial review complete; follow-up behavior and business-rule decisions remain open.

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

### EXP-018 — Updated BR-01–BR-18 traceability review after additional behavioral flows
- **Observation:** The model now explicitly includes equipment exchanges, externally supplied quantity conventions, and externally documented transaction categories/effects. Comparing the current flow set with the working BR baseline still shows partial coverage for BR-01, BR-03, BR-04, BR-07, BR-08, BR-10, BR-12, BR-13, BR-14, BR-15, BR-16, and BR-17. BR-18 remains a scope decision. BR-02, BR-05, BR-06, BR-09, and BR-11 have candidate-level coverage, subject to the caveats noted below.
- **Interpretation:** Having a flow for a workflow is not sufficient when it leaves a business outcome undefined or omits an independently required capability. The most consequential remaining gaps are nonstandard-event effects on stock/holdings, authorized maintenance of authoritative requirements, requirement-entry changes independent of cadet records, and the scope/meaning of BR-18.
- **Recommendation:** Resolve gaps by either defining the missing business behavior, recording an explicit scope exclusion, or revising a requirement with Human PM approval. Do not proceed to technical architecture until the Human PM approves the complete behavioral baseline or explicitly approves a defined subset.
- **Status:** First-pass review updated after EXP-015–EXP-017; follow-up decisions remain open.

#### Current traceability dispositions
- **BR-01:** Partial — normal movements are modeled; receipt exceptions and nonstandard movement effects remain unresolved.
- **BR-02:** Candidate-level coverage — issue, return, and exchange behavior exists; consistency depends on correction and exception behavior.
- **BR-03:** Partial — common nonstandard-event path exists, but event-specific effects are intentionally undefined.
- **BR-04:** Partial — externally supplied units and transaction categories/effects are modeled as inputs; their interpretation must be validated against the operational behaviors.
- **BR-05:** Candidate-level coverage — read-only review and separate correction path are modeled.
- **BR-06:** Candidate-level coverage — audited opening balances are received, checked, and made reviewable; authorization/input format remain open.
- **BR-07:** Partial — current balances derive from opening quantities and movements, but unresolved event/correction rules can affect correctness.
- **BR-08:** Partial — ordinary issue/return/exchange consistency is modeled; nonstandard effects and correction representation/policy remain open.
- **BR-09:** Candidate-level coverage — authoritative requirements and cadet level inform expected equipment; source interpretation and maintenance remain open.
- **BR-10:** Partial — holdings derive from recorded changes, but nonstandard-event effects remain unresolved.
- **BR-11:** Candidate-level coverage — required quantity, recorded holdings, and unmet standard-required quantity are distinguished.
- **BR-12:** Out of scope by explicit Human PM decision — the system does not track cadet requests, queues, or fulfillment commitments.
- **BR-13:** Partial by deliberate scope — adding new variants is modeled; editing existing variants is out of scope; authorization remains open.
- **BR-14:** Partial — external quantity conventions are modeled; unit authority and catalog compatibility need validation.
- **BR-15:** Partial — loading the external standard is modeled; authorized changes and ongoing maintenance need clearer behavior.
- **BR-16:** Partial — variant addition is modeled; independent addition/change of requirement entries is not explicit enough.
- **BR-17:** Candidate-level coverage with open policy — shortage calculation is based on standard unmet needs and recorded available stock; procurement constraints remain undecided.
- **BR-18:** Human PM scope decision needed — known unresolved discrepancies are handled as exceptions, but the requirement’s intended capability and initial-scope status must be decided explicitly.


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
