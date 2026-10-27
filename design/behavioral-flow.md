# Behavioral Flow — Draft 0.6

**Status:** Draft; awaiting Human PM review of the complete behavioral model. This artifact describes business behavior only. It does not select implementation technology.

## Routine equipment issue — behavioral data-flow

This flow records only equipment physically issued to a cadet. Cadets are responsible for coming to the uniform room when they need equipment. The system does not record requests, queues, or fulfillment commitments. Partial issues are permitted where necessary and possible. The team decides whether it can issue some or all of the needed quantity and is responsible for noticing equipment that remains needed but is out of stock, then making a requisition outside the system. The system records only the quantity actually issued; standard-required equipment not yet issued remains visible by comparing requirements with recorded holdings.

```mermaid
flowchart TD
    A([Cadet is present to receive equipment]) --> B[Team member identifies cadet and item variant]
    B --> C[Determine quantity actually to be issued using the defined unit]
    C --> D[Team determines how much equipment can be issued from available stock]
    D --> E{Will any equipment physically be issued?}
    E -- No --> H[Record no issue; leave stock and holdings unchanged]
    E -- Yes --> I[Issue the actual quantity, including a partial quantity if necessary and possible]
    I --> J[Record the actual issue transaction]
    J --> K[Decrease room stock by the quantity issued]
    J --> L[Increase the cadet's recorded holdings by the same quantity]
    K --> M[Make the transaction and resulting records available for review]
    L --> M
    H --> N[End without an inventory movement]
    M --> O([End])
    N --> O
```

### Candidate issue rules
- Record only equipment physically issued, using the variant's defined unit of measure.
- The issued quantity decreases available room stock and increases the cadet's recorded holdings by exactly the same quantity.
- Partial issues are permitted where necessary and possible; the team determines what quantity it can physically issue.
- If no equipment is issued, do not create an issue transaction or change stock/holdings.
- Do not create or retain an outstanding request or fulfillment commitment. Unissued standard-required equipment remains visible through the authoritative standard versus recorded holdings.
- The team is responsible for noticing needed equipment that is out of stock and making a requisition outside the system; the system does not decide whether to requisition or manage procurement.
- Make the transaction and resulting records available for review.

## Shipment receipt — confirmed behavioral data-flow

**Human PM decision:** record only the serviceable quantity accepted into inventory. Do not create a separate inventory event for damaged or unserviceable items in a shipment. Shipment discrepancies are handled outside the system; the system records only confirmed inventory changes.

```mermaid
flowchart TD
    A([Shipment arrives]) --> B[Team member identifies each equipment variant]
    B --> C[Determine serviceable quantity accepted into inventory using the variant's defined unit]
    C --> D{Is the accepted quantity confirmed?}
    D -- No --> E[Resolve shipment discrepancy outside the system; do not record uncertain quantity]
    E --> Z([End without an inventory change for the uncertain quantity])
    D -- Yes --> F{Is accepted serviceable quantity greater than zero?}
    F -- No --> G[Do not create an inventory receipt]
    G --> Z
    F -- Yes --> H[Record receipt: shipment reference, item variant, accepted quantity, date, and relevant details]
    H --> I[Increase recorded room stock by exactly the accepted quantity]
    I --> J[Make receipt transaction and updated stock available for review]
    J --> K([End])
```

### Confirmed receipt rules

- Record only the serviceable quantity the team accepts into inventory, using the equipment variant's defined unit of measure.
- Do not record damaged or unserviceable shipment items as inventory events.
- Handle shipment discrepancies outside the system. Do not create a separate discrepancy record in the system.
- Do not count missing, damaged, unserviceable, or otherwise unconfirmed quantities as available stock.
- Identify each accepted item variant by its unique item number.
- The receipt transaction records the shipment reference or description, item variant, accepted quantity, date, and relevant details.
- Increase recorded room stock by exactly the accepted quantity recorded.
- If no serviceable quantity is accepted, create no inventory receipt and make no stock change.
- Make the receipt transaction and resulting stock balance available for review.

## Cadet-exit equipment return — candidate behavioral data-flow

**Scope:** This ordinary return flow applies when a cadet leaves the detachment and turns in equipment. A serviceable exchange is modeled separately below. Returned equipment is added back to available stock unless the team marks it unserviceable; recorded cadet holdings are reduced by the quantity actually returned.

```mermaid
flowchart TD
    A([Cadet leaving detachment turns in equipment]) --> B[Team member identifies cadet and equipment variant]
    B --> C[Determine returned quantity using the item's defined unit]
    C --> D[Assess whether returned equipment is serviceable]
    D --> E[Record return transaction with cadet, item, quantity, date, and serviceability status]
    E --> F[Decrease cadet recorded holdings by the returned quantity]
    F --> G{Is returned equipment marked unserviceable?}
    G -- No --> H[Increase available room stock by the returned quantity]
    G -- Yes --> I[Do not increase available stock; retain the unserviceable status]
    H --> J[Make return transaction and resulting records available for review]
    I --> J
    J --> K([End])
```

### Candidate return rules

- For a cadet-exit turn-in, record the quantity physically returned, using the item's defined unit of measure.
- Reduce the cadet's recorded holdings by the quantity returned, whether serviceable or unserviceable.
- Returned equipment increases available room stock unless it is marked unserviceable.
- Equipment marked unserviceable must not be counted as available stock for issue or requisition calculations.
- Keep the return transaction and its serviceability status reviewable.
- The later storage, repair, disposal, or possible return-to-service workflow for unserviceable equipment remains outside the current flow unless the stakeholder adds it to scope.



## Serviceable equipment exchange — two transaction records

**Human PM decision:** a serviceable exchange is represented by two separate transaction records, both classified as a **serviceable exchange**. Each record must make its behavioral role clear: **original variant returned** or **replacement variant issued**. The shared category does not mean the records have the same effect. The original-side record decreases the cadet's holdings and increases available stock for that variant; the replacement-side record decreases available stock and increases the cadet's holdings for that variant.

```mermaid
flowchart TD
    A([Cadet presents serviceable equipment for exchange]) --> B[Identify cadet, original variant, replacement variant, and quantities]
    B --> C[Record serviceable exchange transaction for original variant with role: returned]
    C --> D[Decrease cadet holdings and increase available room stock for original variant]
    D --> E{Is the replacement physically issued?}
    E -- Yes --> F[Record second serviceable exchange transaction with role: replacement issued]
    F --> G[Decrease available room stock and increase cadet holdings for replacement variant]
    G --> H[Make both records and resulting balances available for review]
    E -- No --> I[Do not record a replacement-side transaction]
    H --> Z([End])
    I --> Z
```

### Exchange behavior rules
- Record the exchange as two separate records, each classified as serviceable exchange and each explicitly identifiable as either the original variant returned or the replacement variant issued.
- Apply the return effects only to the original variant: increase available room stock and decrease the cadet's recorded holdings by the quantity returned.
- Apply the issue effects only to the replacement variant: decrease available room stock and increase the cadet's recorded holdings by the quantity actually issued.
- Keep variant identities and quantities distinct; do not net the two variants together.
- Record a replacement-side transaction only if the replacement is physically issued. The system does not track a replacement request or pending fulfillment.
- The exchange is limited to serviceable equipment; unserviceable returns follow the normal return rules, not this exchange flow.

## Load quantity conventions — candidate behavioral data-flow

**Human PM direction:** the stakeholder can supply quantity conventions externally as system input. The system consumes the supplied conventions; it does not invent or approve them. Transaction categories are a separate matter and are not assumed to come from the same source.

```mermaid
flowchart TD
    A([Stakeholder provides quantity conventions]) --> B[Identify applicable equipment variants and units]
    B --> C[Associate each convention with the correct variant and unit]
    C --> D{Are conventions complete, unambiguous, and compatible with catalog entries?}
    D -- No --> E[Request clarification or correction from the responsible source]
    E --> B
    D -- Yes --> F[Make interpreted conventions available for review]
    F --> G([End])
```

### Candidate quantity-convention rules
- Quantity conventions are supplied externally by the stakeholder; the system receives and interprets them.
- Conventions must identify the applicable equipment variant and counting unit clearly enough to record and compare quantities consistently.
- Missing, ambiguous, conflicting, or catalog-incompatible conventions are clarified rather than guessed.
- Interpreted conventions are available for review before being relied upon in transactions, holdings, stock balances, or requisition calculations.
- External source format, update cadence, and approval authority remain open.



## Load transaction categories and effects — candidate behavioral data-flow

**Human PM direction:** the stakeholder can provide existing external documentation defining transaction categories and their effects as system input. The system receives and interprets those rules; it does not invent or approve them.

```mermaid
flowchart TD
    A([Stakeholder supplies transaction-category documentation]) --> B[Identify categories and documented effects on inventory and cadet holdings]
    B --> C[Associate each category with its applicable event and recorded effects]
    C --> D{Is the documentation complete, unambiguous, and consistent with the inventory model?}
    D -- No --> E[Request clarification or correction from the responsible source]
    E --> B
    D -- Yes --> F[Make interpreted category rules available for review]
    F --> G([End])
```

### Candidate transaction-category rules
- Transaction categories and their intended effects are supplied through stakeholder-provided external documentation.
- The system receives and interprets documented categories and effects rather than inventing them.
- Missing, ambiguous, conflicting, or behaviorally incompatible rules are clarified with the responsible source instead of guessed.
- Interpreted category rules are available for review before being relied upon to change recorded inventory or cadet holdings.
- External source format, update cadence, and approval authority remain open.

## Correct an incorrect or duplicate transaction — behavioral data-flow

**Human PM decision:** if a recorded transaction is incorrect, an authorized team member corrects that transaction directly. If a transaction is a duplicate, the team member deletes the duplicate. The system must ensure the resulting room stock and cadet holdings reflect the remaining corrected transaction history.

```mermaid
flowchart TD
    A([Team member identifies a suspected transaction error or duplicate]) --> B[Find and review the transaction]
    B --> C{Is the transaction incorrect or duplicated?}
    C -- No --> D[Leave the transaction unchanged]
    D --> Z([End])
    C -- Incorrect --> E[Correct the transaction directly]
    C -- Duplicate --> F[Delete the duplicate transaction]
    E --> G[Recalculate or reconcile affected room stock and cadet holdings from the corrected records]
    F --> G
    G --> H[Make the corrected transaction history and resulting balances available for review]
    H --> Z
```

### Correction rules
- An authorized uniform room team member may correct an incorrect transaction directly.
- An authorized uniform room team member may delete a duplicate transaction.
- After either action, affected room stock and cadet holdings must reflect the resulting transaction history; a correction or deletion must not leave stale or inconsistent balances.
- The correction and resulting records remain available for review.
- This workflow does not prescribe a particular technical storage or audit-history mechanism.

## Add equipment variant — candidate behavioral data-flow

**Scope decision from the Human PM:** the current catalog workflow adds new equipment variants only. Editing existing variants is not in scope. Each variant has its own unique item number and is treated as a distinct equipment item for inventory and holdings. Related-variant links may be recorded as internal catalog information, but substitution recommendations or decisions are outside current scope.

```mermaid
flowchart TD
    A([Team member identifies a new equipment variant])
    A --> B[Determine unique item number and description]
    B --> C[Define the unit of measure]
    C --> D{Identity and unit are clear?}
    D -- No --> E[Resolve missing or conflicting information]
    E --> B
    D -- Yes --> F{Item number or variant conflicts with existing entry?}
    F -- Yes --> E
    F -- No --> G[Record the new equipment variant]
    G --> H{Is it related to another variant?}
    H -- Yes --> I[Record internal relationship]
    H -- No --> J[Make catalog entry reviewable]
    I --> J
    J --> K([End])
```

### Candidate catalog rules

- Each equipment variant has a unique item number and is tracked separately from other variants, including variants that differ only by size or another attribute.
- A new variant has a description and a defined unit of measure before it is used in inventory transactions.
- Potential duplicate or conflicting entries are resolved before adding the new variant.
- A new variant may be linked internally to related variants. This relationship does not merge item identities, stock balances, or cadet holdings.
- Substitution rules are agreed by the team ahead of time, but implementing or enforcing those rules is outside the current scope.
- The current catalog workflow does not edit existing variants. How to correct a mistaken existing catalog entry remains a separate unresolved data-correction question.
- Authorization for adding variants and defining units, and the source of unit conventions, remain open.



## Establish starting inventory balances — candidate behavioral data-flow

**Scope decision from the Human PM:** the physical inventory audit is an existing uniform-room activity outside the system boundary. The system receives the starting quantities produced by that audit, validates that each quantity is associated with the correct equipment variant and unit, and establishes reviewable starting balances.

```mermaid
flowchart TD
    A([Uniform room team completes its physical inventory audit])
    A --> B[Team provides starting quantity for each equipment variant]
    B --> C[Confirm each quantity is associated with the correct item number and unit]
    C --> D{Are all starting quantities usable and unambiguous?}
    D -- No --> E[Ask the team to clarify or correct the supplied information]
    E --> C
    D -- Yes --> F[Establish the recorded starting stock for each variant]
    F --> G[Make starting balances available for review]
    G --> H([End])
```

### Candidate starting-balance rules

- The physical audit itself is performed by the uniform room team and is outside the system's behavioral boundary.
- The system receives a starting quantity for each equipment variant.
- Each quantity must be associated with the correct unique item number and the variant's defined unit of measure.
- Missing, ambiguous, or mismatched quantities must be clarified before a starting balance is established.
- Established starting balances are available for review.
- This flow does not yet specify import format, who authorizes initial balances, or how later changes to an established starting balance are handled.



## Load authoritative equipment requirements — candidate behavioral data-flow

**Scope assumption from the Human PM:** an existing authoritative document provides the equipment standard. Creating or approving that external standard is outside the system boundary. The system receives and interprets the standard so requirements can be used in later holdings and outstanding-needs workflows.

```mermaid
flowchart TD
    A([Existing authoritative equipment standard is provided])
    A --> B[Identify cadet levels, equipment variants, and required quantities]
    B --> C[Associate each requirement with the correct level, variant, and unit]
    C --> D{Are the requirements complete and unambiguous?}
    D -- No --> E[Clarify the supplied standard with the responsible source]
    E --> B
    D -- Yes --> F[Make the interpreted requirements available for review]
    F --> G([End])
```

### Candidate requirements rules

- The authoritative equipment standard exists outside the system and is provided to it.
- The system interprets the standard as requirements associated with a cadet level, equipment variant, required quantity, and the variant's defined unit of measure.
- Missing, ambiguous, or mismatched requirements must be clarified rather than silently treated as zero or as a different item.
- Interpreted requirements are available for review before being relied upon to determine expected holdings or outstanding needs.
- The source document's file format, update cadence, and technical import method remain open; no particular implementation is selected here.
- Creating, approving, or governing the external standard is outside the current system boundary.

## Cadet lifecycle and ongoing equipment needs — candidate behavioral data-flow

**Stakeholder-confirmed rule:** track a cadet's equipment needs until the cadet is dropped or commissions. Advancing to a new cadet level changes which authoritative requirements apply; it does not erase existing recorded holdings or transaction history.

```mermaid
flowchart TD
    A([Cadet is active in the detachment]) --> B[Determine current cadet level]
    B --> C[Apply authoritative requirements for that level]
    C --> D[Compare requirements with recorded holdings]
    D --> E[Make required quantities, recorded holdings, and unmet standard needs reviewable]
    E --> F{Has the cadet advanced to another level?}
    F -- Yes --> G[Update current level]
    G --> C
    F -- No --> H{Has the cadet been dropped or commissioned?}
    H -- No --> I[Continue tracking equipment changes and standard requirements]
    I --> D
    H -- Yes --> J[Identify equipment recorded as issued and not yet returned]
    J --> K[Record actual exit returns using the return flow]
    K --> L{Has all recorded issued equipment been accounted for?}
    L -- No --> M[Flag equipment still not accounted for; do not assume it was returned]
    L -- Yes --> N[Complete equipment return reconciliation]
    M --> O[Stop active-needs tracking and retain history]
    N --> O
    O --> P([End active tracking])
```

### Candidate lifecycle rules
- Track equipment holdings and unmet standard requirements while a cadet remains active, until they are dropped or commission.
- Use the authoritative requirements for the cadet's current level.
- A level change updates the applicable requirements but does not reset or erase previously recorded holdings.
- Compare current-level requirements with recorded holdings to identify unmet standard requirements.
- When a cadet is dropped or commissions, identify all equipment recorded as issued and not yet returned, and reconcile exit turn-in using the return flow.
- Do not assume equipment has been returned merely because the cadet exited. Any issued equipment not accounted for remains flagged as outstanding. Follow-up or escalation is outside the system boundary until the equipment is actually returned.
- After exit reconciliation, stop active-needs tracking but retain historical transactions and holdings for review.

## Determine a cadet's unmet equipment needs — candidate behavioral data-flow

This flow compares the authoritative requirements for a cadet's current level with recorded holdings to identify standard-required equipment not yet issued.

```mermaid
flowchart TD
    A([Determine needs for an active cadet]) --> B[Identify cadet and current level]
    B --> C[Obtain reviewed authoritative requirements for that level]
    C --> D[Obtain recorded holdings from issue, return, and correction history]
    D --> E[Match requirements and holdings by exact equipment variant]
    E --> F{Are requirements, holdings, and units clear and comparable?}
    F -- No --> G[Flag ambiguity or mismatch and seek clarification]
    G --> C
    F -- Yes --> H[Compare required quantity with holdings for each variant]
    H --> I{Does required quantity exceed recorded holdings?}
    I -- Yes --> J[Set unmet quantity to required quantity minus recorded holdings]
    I -- No --> K[Set unmet quantity to zero]
    J --> L[Present required quantity, recorded holdings, and unmet quantity separately]
    K --> L
    J --> K([End])
```

### Candidate unmet-needs rules
- Use the authoritative requirements applicable to the cadet's current level; a level change changes the applicable standard but does not erase previously recorded holdings.
- Compare quantities only when they refer to the same equipment variant and compatible unit of measure. If they do not match or are ambiguous, flag the issue for clarification instead of silently treating it as zero or substituting another variant.
- Determine recorded holdings from recorded equipment changes, including issues, returns, and approved corrections.
- Keep required quantity, recorded holdings, and unmet quantity distinct.
- This flow determines and presents standard-required need; it does not guarantee physical holdings match the records.

## Present stock and unmet needs for team-led requisition decisions — candidate behavioral data-flow

The system presents recorded available stock by variant alongside standard-required unmet needs so the team can make its own requisition decision outside the system. It does not calculate or authorize a requisition quantity. Reliable, consistent inventory records are the intended normal operating condition; the system does not ask the team to make a routine subjective judgment about stock reliability.

```mermaid
flowchart TD
    A([Team member reviews information for requisition decisions]) --> B[Review unmet standard-required needs for active cadets]
    B --> C[Group unmet quantities by exact equipment variant and defined unit]
    C --> D[Retrieve recorded available stock for each variant]
    D --> E[Present unmet needs and available stock side by side by variant]
    E --> F{Is a discrepancy already known to be unresolved for a variant?}
    F -- No --> G[Make the displayed information available for team review]
    F -- Yes --> H[Flag the affected stock balance as unconfirmed]
    H --> I[Require investigation or reconciliation before treating that balance as confirmed]
    I --> G
    G --> J[Team decides whether and how much to requisition outside the system]
    J --> K([End])
```

### Candidate stock-and-needs presentation rules

- Present standard-required unmet needs and recorded available stock separately, grouped by exact equipment variant and compatible unit.
- Do not merge different variants, including size variants, simply because they may be related.
- If a stock discrepancy is already known and unresolved, flag the affected balance and require investigation or reconciliation before treating that balance as confirmed. This is an exception triggered by a known issue; the initial scope does not require independent discrepancy detection or routine reliability assessment.
- Do not count unserviceable returned equipment as available stock.
- The system does not calculate a shortage or requisition quantity, choose procurement factors, authorize a purchase, or place an order. The team uses the presented information and makes requisition decisions outside the system.

## Review a recorded transaction — candidate behavioral data-flow

This flow supports BR-05. Review itself does not change records; suspected errors or duplicates proceed through the separate correction flow.

```mermaid
flowchart TD
    A([Team member needs to review a transaction]) --> B[Search by item, date, cadet, or transaction type]
    B --> C[Present matching transactions]
    C --> D[Select a transaction]
    D --> E[Show transaction details and recorded effects on stock and holdings where applicable]
    E --> F{Suspect an error or duplicate?}
    F -- No --> G[Leave records unchanged]
    F -- Yes --> H[Start the transaction correction flow]
    G --> I([End review])
    H --> I
```

### Candidate transaction-review rules
- Search uses relevant identifiers such as item, date, cadet, or transaction type; the exact interface is not selected here.
- The selected transaction and its recorded details are available for inspection.
- Where applicable, make recorded effects on room stock and cadet holdings understandable.
- Review does not itself alter the transaction or related records.
- Suspected errors or duplicates proceed through the separate correction behavior.

## Record loss or unserviceability in uniform room custody — candidate behavioral data-flow

**Human PM clarification:** the system records inventory-affecting events, not unserviceability assessment or disposal. If equipment is lost while in uniform room custody, record the loss and decrease available room stock by the affected quantity. If equipment becomes unserviceable while in uniform room custody, record the inventory adjustment and decrease available room stock by the affected quantity; the system does not manage or track the unserviceability determination or disposal process. Equipment lost or made unserviceable while in a cadet's custody is the cadet's responsibility and does not need a separate system record. Actual equipment physically returned by a cadet still follows the normal return flow; returned unserviceable equipment reduces recorded cadet holdings but does not increase available stock.

```mermaid
flowchart TD
    A([Inventory-affecting event occurs]) --> B{Was equipment in uniform room custody?}
    B -- No; cadet custody --> C[Do not record a separate loss/unserviceability event; cadet is responsible]
    C --> Z([End])
    B -- Yes --> D{Was equipment lost or made unserviceable?}
    D -- Lost --> E[Record loss details and affected quantity]
    D -- Made unserviceable --> F[Record inventory adjustment and affected quantity]
    E --> G[Decrease available room stock by affected quantity]
    F --> G
    G --> H[Make the inventory change and updated stock balance reviewable]
    H --> Z
```

### Nonstandard-change rules
- For equipment lost while in uniform room custody, record the affected variant, quantity, date, and relevant details; decrease available room stock by that quantity.
- For equipment made unserviceable while in uniform room custody, record the inventory-affecting adjustment and decrease available room stock by the affected quantity. The system does not track the unserviceability determination or disposal process.
- Do not record a separate loss/unserviceability event for equipment lost or made unserviceable while in a cadet's custody; the cadet is responsible for their equipment.
- An actual physical return still uses the normal return flow. Returned unserviceable equipment reduces recorded cadet holdings but does not increase available room stock. The system does not track its subsequent disposal.
- Make in-room inventory adjustments and resulting stock balances reviewable.

## Behavioral rules represented for equipment issue

- The uniform room team member records the transaction; the cadet is the recipient.
- Quantity is interpreted using the item's defined unit of measure (for example, one pair as one unit where that is the approved convention).
- A partial issue may be recorded where operational rules permit it; record only the quantity physically issued.
- The issued quantity decreases room stock and increases the cadet's recorded holdings by exactly the same amount.
- Only the quantity actually issued changes room stock and cadet holdings. If no stock is available, no issue is recorded as completed and stock and holdings remain unchanged; the unissued standard requirement remains visible through the requirements-versus-holdings comparison.
- If the unit or permitted action is unclear, resolve that uncertainty before completing the issue.
- The resulting transaction and records must be reviewable.

## Proposed invariants for review

- An issue must not be complete if only one of room stock or cadet holdings has changed.
- Stock and holdings changes use the same item unit and quantity.
- An unresolved issue must not silently change stock or holdings.
- A shipment receipt increases available room stock by exactly the confirmed serviceable quantity accepted and recorded.
- An issue decreases room stock and increases the recipient cadet's recorded holdings by the same quantity.
- A cadet-exit return decreases recorded cadet holdings by the actual returned quantity; it increases available room stock only for serviceable returned equipment.
- A serviceable exchange applies return effects to the original variant and issue effects to the replacement variant through two separate records; quantities and variants are not netted together.
- Loss or unserviceability while in uniform room custody decreases available room stock by the affected quantity.
- All quantity effects use the applicable variant's defined unit. Equipment marked unserviceable is excluded from available-stock calculations.
- Corrections and duplicate deletions must leave every affected balance consistent with the remaining corrected transaction history.
- Cadet level changes update applicable requirements without erasing existing holdings or transaction history.
- When a cadet exits, the system identifies equipment recorded as issued and not yet returned; return records update holdings and serviceable stock using the return rules.
- Equipment not accounted for at exit remains visible for follow-up; exit alone does not count as a return.
- Ongoing equipment-needs tracking ends after exit reconciliation, while historical records remain reviewable.
- Required quantity, recorded holdings, and unmet quantity remain distinct. When quantities use the same equipment variant and compatible unit, unmet quantity is the positive difference if required quantity exceeds recorded holdings; otherwise unmet quantity is zero.
- If requirements, holdings, variants, or units are ambiguous or incompatible, flag the issue for clarification rather than silently calculating an unmet quantity.
- A correction must reconcile every affected record to the intended corrected outcome.
- A suspected duplicate must not continue to contribute twice to the recorded business outcome once corrected.

These are proposed implications of the in-scope business requirements and applicable catalog/requirements rules; the Human PM should confirm or correct them. The consolidated balance effects above are intended to resolve cross-flow inconsistencies, not to approve the complete behavioral baseline.

## Traceability review — current candidate disposition

This section is a first-pass traceability review, not Human PM approval of the behavioral baseline.

| Requirement | Candidate disposition | Remaining issue or boundary |
|---|---|---|
| BR-01 — Record inventory movements | Candidate coverage | Receipts record only confirmed serviceable quantities accepted into inventory; shipment discrepancies and damaged/unserviceable shipment items are handled outside the system. Issue and in-room loss/unserviceability effects are modeled. |
| BR-02 — Record cadet equipment changes | Candidate coverage | Issue and return are modeled; serviceable exchange is represented by two separately recorded effects, both classified as serviceable exchange. |
| BR-03 — Record nonstandard inventory changes | Candidate coverage; core rule decided | In-room loss or unserviceability causes a recorded stock decrease. The system does not manage unserviceability assessment or disposal. Cadet-custody loss/unserviceability is not separately tracked; cadets are responsible. The scoped inventory-affecting event types are shipment input, issue output, cadet-exit return, serviceable exchange (represented by two records), and loss/unserviceability while in uniform room custody. |
| BR-04 — Apply transaction and quantity conventions | Partial | External inputs for units and category effects are modeled; authority, compatibility, and how the rules map to each event remain to be validated. |
| BR-05 — Review recorded transactions | Candidate coverage | Read-only review is separate from correction. |
| BR-06 — Establish starting inventory | Candidate coverage | Audit results are received, checked, and made reviewable; input format and authorization remain open. |
| BR-07 — Determine current inventory | Partial | Balances are updated by normal movements, but nonstandard events and correction semantics can affect correctness. Explicit balance derivation and reconciliation behavior need validation. |
| BR-08 — Keep affected records consistent | Partial | Issue/return consistency and direct correction/deletion behavior are modeled; handling of failed or incomplete updates remains to be validated. |
| BR-09 — Determine expected equipment | Candidate coverage | Standard and current cadet level are compared; source authority, updates, and ongoing maintenance need clarification. |
| BR-10 — Determine recorded holdings | Partial | Issue/return history supports holdings; nonstandard event effects and correction rules remain unresolved. |
| BR-11 — Identify unmet standard needs | Candidate coverage; calculation rule approved | Unmet quantity is the positive difference when required exceeds holdings, otherwise zero; ambiguous or incompatible variant/unit data requires clarification. |
| BR-12 — Track an additional equipment request | Explicitly out of scope | No request, queue, or fulfillment commitment tracking. |
| BR-13 — Maintain equipment variants | Partial by deliberate scope | Adding variants is modeled; editing existing entries is out of scope. Authorization and correction of bad catalog data remain open. |
| BR-14 — Define item units | Partial | External conventions are loaded; authority and handling of incompatible or later-corrected units remain open. Existing-item edits are out of scope. |
| BR-15 — Maintain equipment requirements | Partial | Initial standard loading is modeled; receiving authorized updates and applying changes to existing requirements need clearer behavior. |
| BR-16 — Add items/requirements without restructuring records | Partial | Adding variants is modeled; independently adding or changing requirement entries without changing cadet records is not yet explicit. |
| BR-17 — Present stock and unmet needs for requisition decisions | Candidate coverage | The system presents available stock and standard-required unmet needs by variant; the team decides whether and how much to requisition outside the system. |
| BR-18 — Flag known unresolved stock discrepancies | Candidate coverage; initial scope decided | Flag a balance only when a discrepancy is already known and unresolved; require investigation/reconciliation before treating it as confirmed for requisition planning. No independent discrepancy detection or routine reliability assessment is required. |

## Remaining behavioral gaps and open questions

1. **Corrections:** Direct correction and duplicate deletion are decided; remaining authorization and review-history requirements for disputed or exceptional corrections need clarification if they affect the initial system.
2. **Authoritative sources and updates:** Who provides authorized changes to the equipment standard, who clarifies ambiguous source data, and how should changed requirements be applied while preserving existing holdings/history?
3. **Catalog/unit authority:** Who authorizes a new variant and its unit? What is the process if an existing variant or unit definition is discovered to be wrong, given that editing existing variants is out of scope?
4. **Requirement-entry maintenance:** How are new or changed cadet-level requirement entries provided and reviewed independently of catalog additions?
5. **Unmet-quantity calculation:** Approved by Human PM. When required quantity and recorded holdings use the same variant and compatible unit, unmet quantity is required minus holdings if required exceeds holdings, otherwise zero. Ambiguous or incompatible data must be clarified rather than silently calculated.

Do not proceed to technical architecture until the Human PM approves the behavioral baseline or explicitly approves a defined subset.

## Approval gate

Review actor responsibilities, normal and exception paths, consistency of stock and holdings, unit conventions, BR traceability, and unresolved rules. Do not proceed to technical architecture until the Human PM approves behavioral fidelity or identifies an explicitly approved subset.
