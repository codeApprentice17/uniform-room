> **Status notice — 2026-10-29:** The behavioral flows below describe the former broader inventory-management scope, including stock balance calculations and inventory reconciliation. They are retained as historical design inputs, not as the active behavioral baseline. The current scope excludes redesigning the existing inventory tally process; the new transaction logging system must feed that process. The cadet issue-status workstream is Phase 1 and must be designed and validated before Phase 2 transaction-entry design. See [Project Scope](../PROJECT-SCOPE.md) and [Project Context](../PROJECT-CONTEXT.md).

# Behavioral Flow — Approved Baseline 1.1

**Status:** Behavioral baseline 1.1. The Human PM approved the original behavioral baseline and setup/configuration guide on 2026-10-27, then approved the signed-quantity model, separate serviceable/unserviceable room-stock balances, and separate shipment entries by condition on 2026-10-28. This document describes recurring operational behavior only; it does not select implementation technology. Initial setup and infrequent reference-data configuration are documented separately in [Initial Setup and Configuration](initial-setup-and-configuration.md).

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

**Human PM decision (2026-10-28):** record accepted serviceable and accepted unserviceable quantities as separate transaction entries, assigned to their respective room-stock balances. Do not count unconfirmed, missing, or rejected quantities. Supplier discrepancy management remains outside the system.

```mermaid
flowchart TD
    A([Shipment arrives]) --> B[Team member identifies each equipment variant]
    B --> C[Determine accepted serviceable and unserviceable quantities using the variant's defined unit]
    C --> D{Are the quantities confirmed?}
    D -- No --> E[Resolve shipment discrepancy outside the system; do not record uncertain quantity]
    E --> Z([End without an inventory change for uncertain quantities])
    D -- Yes --> F{Is accepted serviceable quantity greater than zero?}
    F -- Yes --> G[Record a positive serviceable-stock receipt]
    F -- No --> H[No serviceable-stock entry needed]
    G --> I{Is accepted unserviceable quantity greater than zero?}
    H --> I
    I -- Yes --> J[Record a separate positive unserviceable-stock receipt]
    I -- No --> K[No unserviceable-stock entry needed]
    J --> L[Make both applicable entries and resulting balances reviewable]
    K --> L
    L --> M([End])
```

### Confirmed receipt rules

- Record accepted serviceable quantity as a positive movement into serviceable room stock.
- Record accepted unserviceable quantity as a separate positive movement into unserviceable room stock; it is not available for issue or counted as available stock for requisition planning.
- Do not combine serviceable and unserviceable quantities into one entry.
- Handle supplier discrepancies outside the system. Do not record missing, rejected, or unconfirmed quantities as inventory.
- Identify each accepted item variant by its unique item number and use its defined unit of measure.
- Each entry records the shipment reference or description, item variant, signed quantity, inventory category, date, and relevant details.
- If no quantity of a condition is accepted, create no entry for that category.
- Make both applicable entries and resulting balances available for review.

## Cadet-exit equipment return — candidate behavioral data-flow

**Scope:** This return flow applies when a cadet leaves the detachment and turns in equipment. A serviceable exchange is modeled separately below. Recorded cadet holdings are reduced by the quantity actually returned. Serviceable returns increase serviceable room stock; unserviceable returns increase unserviceable room stock and remain excluded from available stock until repaired or marked disposed.

```mermaid
flowchart TD
    A([Cadet leaving detachment turns in equipment]) --> B[Team member identifies cadet and equipment variant]
    B --> C[Determine returned quantity using the item's defined unit]
    C --> D[Assess whether returned equipment is serviceable]
    D --> E[Record return transaction with cadet, item, quantity, date, and serviceability status]
    E --> F[Decrease cadet recorded holdings by the returned quantity]
    F --> G{Is returned equipment marked unserviceable?}
    G -- No --> H[Increase serviceable room stock by the returned quantity]
    G -- Yes --> I[Increase unserviceable room stock by the returned quantity]
    H --> J[Make return transaction and resulting records available for review]
    I --> L[Make unserviceable quantity and status available for review]
    J --> K([End])
    L --> K
```

### Candidate return rules

- For a cadet-exit turn-in, record the quantity physically returned, using the item's defined unit of measure.
- Reduce the cadet's recorded holdings by the quantity returned, whether serviceable or unserviceable.
- Serviceable returned equipment increases serviceable room stock.
- Unserviceable returned equipment increases unserviceable room stock, remains tracked separately, and must not be counted as available for issue or requisition planning.
- The unserviceable quantity remains reviewable until repaired into serviceable stock or marked disposed.
- Keep the return transaction, serviceability status, and resulting stock/holding changes reviewable.



## Resolve unserviceable equipment returned at cadet exit — candidate behavioral data-flow

**Human PM decision:** unserviceable items are tracked in a separate unserviceable room-stock balance. Repair work and physical disposal are outside the system. Recording a repair transfers quantity to serviceable stock; marking quantity disposed reduces unserviceable stock without a separate disposal transaction.

```mermaid
flowchart TD
    A([Unserviceable room stock exists]) --> B{What happened to the affected quantity?}
    B -- Repaired and confirmed serviceable --> C[Record repair movement: negative unserviceable quantity]
    C --> D[Record corresponding positive serviceable quantity]
    B -- Disposed --> E[Mark the affected quantity as disposed]
    E --> F[Reduce unserviceable balance; no separate disposal transaction]
    D --> G[Make updated balances reviewable]
    F --> G
    G --> H([End; repeat for remaining unserviceable stock as needed])
```

### Candidate disposition rules
- Track unserviceable equipment in a separate room-stock balance, distinct from serviceable stock and cadet holdings.
- Only transfer a quantity to serviceable stock after repair is complete and the quantity is confirmed serviceable; record a negative movement from unserviceable stock and a corresponding positive movement into serviceable stock.
- Mark disposed quantities as disposed. This status change reduces unserviceable stock; do not require a separate disposal transaction.
- Partial repairs or disposals are permitted; the remaining unserviceable quantity stays tracked.
- Physical repair and disposal work remain outside the system. Keep the resulting balances and disposition status reviewable.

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


## Correct an incorrect transaction — behavioral data-flow

**Human PM decision (2026-10-28):** do not edit the original transaction as a correction method. An authorized team member records new compensating correction/reversal transaction(s), with a reason and a reference to the original transaction where practical; if needed, the intended correct transaction is then recorded separately. The ledger, including all correction entries, must produce correct affected balances. Dedicated duplicate-deletion support is out of scope.

```mermaid
flowchart TD
    A([Team member identifies a suspected transaction error]) --> B[Find and review the original transaction]
    B --> C{Is the transaction incorrect?}
    C -- No --> D[Leave the ledger unchanged]
    D --> Z([End])
    C -- Yes --> E[Record a correction/reversal entry that compensates for the incorrect movement]
    E --> F[Record the reason and reference the original transaction where practical]
    F --> G{Is a different intended transaction needed?}
    G -- Yes --> H[Record the intended correct transaction as a new entry]
    G -- No --> I[Keep the compensating entry as the correction]
    H --> J[Recalculate or reconcile all affected balances from the complete ledger]
    I --> J
    J --> K[Make the original, correction entries, and resulting balances available for review]
    K --> Z
```

### Correction rules
- An authorized uniform room team member corrects an inaccurate transaction by adding new correction/reversal transaction(s); the original transaction is not edited.
- Quantity is signed: positive increases and negative decreases the explicitly affected balance. The transaction type and inventory category identify the affected balance; events affecting multiple balances must reverse or apply every corresponding effect.
- A correction/reversal entry records the compensating signed movement(s) and a reason, and references the original transaction where practical.
- If the intended business event should still be recorded after reversing the erroneous entry, record it as a separate new transaction.
- The transaction model must support the required compensating movement without misclassifying the event or falsifying its business meaning.
- Recalculate or reconcile every affected inventory and cadet-holdings balance from the complete ledger; no affected balance may remain stale or inconsistent.
- The original entry, correction entries, and resulting balances remain available for review.
- Editing existing transactions and dedicated duplicate-deletion workflows are out of scope. Accidental platform-level deletion remains a risk; consider permissions/operating procedures and recovery expectations.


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

This flow supports BR-05. Review itself does not change records; suspected errors or duplicates proceed through the separate correction flow, which adds compensating ledger entries rather than editing the original.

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
- Suspected errors or duplicates proceed through the separate correction behavior. Errors are corrected with new compensating entries, not by editing the original transaction; duplicate deletion remains out of scope.

## Record loss or unserviceability in uniform room custody — candidate behavioral data-flow

**Human PM clarification:** if equipment is lost while in uniform room custody, reduce the applicable room-stock balance by the lost quantity. If equipment becomes unserviceable while in room custody, transfer the quantity from serviceable to unserviceable room stock; the system does not manage physical assessment or disposal work for this event. Equipment lost or made unserviceable while in a cadet's custody is the cadet's responsibility and does not need a separate system record. For equipment returned unserviceable at cadet exit, reduce the cadet's holdings and increase unserviceable room stock.

```mermaid
flowchart TD
    A([Inventory-affecting event occurs]) --> B{Was equipment in uniform room custody?}
    B -- No; cadet custody --> C[Do not record a separate loss/unserviceability event; cadet is responsible]
    C --> Z([End])
    B -- Yes --> D{Was equipment lost or made unserviceable?}
    D -- Lost --> E[Record loss details and affected quantity]
    D -- Made unserviceable --> F[Record condition change and affected quantity]
    E --> G[Decrease serviceable room stock by affected quantity]
    F --> H[Decrease serviceable stock and increase unserviceable stock by the same quantity]
    G --> I[Make the inventory change and updated balance reviewable]
    H --> I
    I --> Z
```

### Nonstandard-change rules
- For equipment lost while in uniform room custody, record the affected variant, signed quantity, date, and relevant details; decrease the applicable room-stock balance by that quantity.
- For equipment made unserviceable while in uniform room custody, record the condition change and transfer the quantity from serviceable to unserviceable room stock. The system does not manage the physical assessment process.
- Do not record a separate loss/unserviceability event for equipment lost or made unserviceable while in a cadet's custody; the cadet is responsible for their equipment.
- An actual physical return still uses the normal return flow. Returned unserviceable equipment reduces recorded cadet holdings and increases unserviceable room stock. If subsequently disposed of, the team marks the affected quantity disposed, reducing unserviceable stock without a separate disposal transaction.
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
- Maintain three distinct balance categories: serviceable room stock, unserviceable room stock, and each cadet's recorded holdings.
- Quantities are signed: positive quantities increase and negative quantities decrease the explicitly affected balance. Event type determines any required counterpart effects; for example, issue reduces serviceable room stock and increases cadet holdings, while repair reduces unserviceable stock and increases serviceable stock.
- A shipment receipt records accepted serviceable and accepted unserviceable quantities as separate entries. Unserviceable stock is excluded from available-stock and requisition-planning totals.
- A cadet-exit return decreases recorded holdings and increases either serviceable or unserviceable room stock according to condition.
- Repair transfers quantity from unserviceable to serviceable stock. Marking disposed reduces unserviceable stock without a separate disposal transaction.
- A serviceable exchange applies return effects to the original variant and issue effects to the replacement variant through two separate records; quantities and variants are not netted together.
- Loss reduces the applicable stock balance; unserviceability in room custody transfers quantity from serviceable to unserviceable stock.
- All quantity effects use the applicable variant's defined unit. Unserviceable stock is excluded from available stock.
- Corrections use new compensating correction/reversal entries rather than editing existing transactions. Every affected balance must reflect the complete ledger, including correction entries and any new intended transaction. Dedicated duplicate deletion is out of scope.
- Cadet level changes update applicable requirements without erasing existing holdings or transaction history.
- When a cadet exits, the system identifies equipment recorded as issued and not yet returned; return records update holdings and serviceable stock using the return rules.
- Equipment not accounted for at exit remains visible for follow-up; exit alone does not count as a return.
- Ongoing equipment-needs tracking ends after exit reconciliation, while historical records remain reviewable.
- Required quantity, recorded holdings, and unmet quantity remain distinct. When quantities use the same equipment variant and compatible unit, unmet quantity is the positive difference if required quantity exceeds recorded holdings; otherwise unmet quantity is zero.
- If requirements, holdings, variants, or units are ambiguous or incompatible, flag the issue for clarification rather than silently calculating an unmet quantity.
- A correction must reconcile every affected balance to the intended outcome through compensating entries, with a reason and a reference to the original transaction where practical.
- Duplicate records remain a known risk because dedicated deletion support is out of scope; the system must prioritize reliable compensating corrections and must not imply duplicate handling is solved.

These are proposed implications of the in-scope business requirements and applicable catalog/requirements rules; the Human PM should confirm or correct them. The consolidated balance effects above are intended to resolve cross-flow inconsistencies, not to approve the complete behavioral baseline.

## Traceability review — current candidate disposition

This section is a first-pass traceability review, not Human PM approval of the behavioral baseline.

| Requirement | Candidate disposition | Remaining issue or boundary |
|---|---|---|
| BR-01 — Record inventory movements | Candidate coverage | Record confirmed accepted serviceable and unserviceable shipment quantities as separate entries in separate room-stock balances; unconfirmed quantities and supplier discrepancy management remain outside the system. Issue and in-room loss/unserviceability effects are modeled. |
| BR-02 — Record cadet equipment changes | Candidate coverage | Issue and return are modeled; serviceable exchange is represented by two separately recorded effects, both classified as serviceable exchange. Unserviceable cadet-exit returns enter pending disposition and remain tracked through repair or disposal. |
| BR-03 — Record nonstandard inventory changes | Candidate coverage; core rule updated | In-room loss or unserviceability causes a recorded stock decrease. Unserviceable cadet-exit returns remain tracked pending repair or disposal; repair returns the confirmed quantity to available stock and disposal removes it from tracked inventory. Physical repair/disposal work is outside scope. Cadet-custody loss/unserviceability is not separately tracked. |
| BR-04 — Apply transaction and quantity conventions | Partial | Initial loading and validation are documented in the setup guide; source authority, compatibility, and how rules map to each event remain to be validated. |
| BR-05 — Review recorded transactions | Candidate coverage | Read-only review is separate from correction. |
| BR-06 — Establish starting inventory | Documented separately | Starting-balance setup procedure is in the setup guide; input format and authorization remain open. |
| BR-07 — Determine current inventory | Partial | Balances are updated by normal movements, but nonstandard events and correction semantics can affect correctness. Explicit balance derivation and reconciliation behavior need validation. |
| BR-08 — Keep affected records consistent | Partial | Issue/return consistency and compensating-entry correction behavior are modeled; handling of failed or incomplete updates remains to be validated. Editing originals and dedicated transaction deletion are not supported correction workflows. |
| BR-09 — Determine expected equipment | Candidate coverage | Standard and current cadet level are compared; source authority, updates, and ongoing maintenance need clarification. |
| BR-10 — Determine recorded holdings | Partial | Issue/return history supports holdings; nonstandard event effects and correction rules remain unresolved. |
| BR-11 — Identify unmet standard needs | Candidate coverage; calculation rule approved | Unmet quantity is the positive difference when required exceeds holdings, otherwise zero; ambiguous or incompatible variant/unit data requires clarification. |
| BR-12 — Track an additional equipment request | Explicitly out of scope | No request, queue, or fulfillment commitment tracking. |
| BR-13 — Maintain equipment variants | Documented separately | Adding variants is described in the setup guide; editing existing entries is out of scope. Authorization and correction of bad catalog data remain open. |
| BR-14 — Define item units | Documented separately | Unit definitions and quantity conventions are addressed in the setup guide; authority and handling of incompatible or later-corrected units remain open. Existing-item edits are out of scope. |
| BR-15 — Maintain equipment requirements | Documented separately / partial | Initial loading is addressed in the setup guide; receiving authorized updates and applying changes to existing requirements need clearer behavior. |
| BR-16 — Add items/requirements without restructuring records | Partial | Adding variants is addressed in the setup guide; independently adding or changing requirement entries without changing cadet records is not yet explicit. |
| BR-17 — Present stock and unmet needs for requisition decisions | Candidate coverage | The system presents available stock and standard-required unmet needs by variant; the team decides whether and how much to requisition outside the system. |
| BR-18 — Flag known unresolved stock discrepancies | Candidate coverage; initial scope decided | Flag a balance only when a discrepancy is already known and unresolved; require investigation/reconciliation before treating it as confirmed for requisition planning. No independent discrepancy detection or routine reliability assessment is required. |

## Remaining behavioral gaps and open questions

1. **Corrections:** Inaccurate transactions are corrected through new compensating correction/reversal entries, not by editing the original. Each correction needs a reason and should reference the original transaction where practical; record the intended correct transaction separately when needed. The transaction model must represent compensating movement without misclassifying the business event. Dedicated duplicate deletion is out of scope. Accidental platform-level deletion remains a risk to address through permissions or operating procedures.
2. **Authoritative sources and updates:** Who provides authorized changes to the equipment standard, who clarifies ambiguous source data, and how should changed requirements be applied while preserving existing holdings/history?
3. **Catalog/unit authority:** Who authorizes a new variant and its unit? What is the process if an existing variant or unit definition is discovered to be wrong, given that editing existing variants is out of scope?
4. **Requirement-entry maintenance:** How are new or changed cadet-level requirement entries provided and reviewed independently of catalog additions?
5. **Unmet-quantity calculation:** Approved by Human PM. When required quantity and recorded holdings use the same variant and compatible unit, unmet quantity is required minus holdings if required exceeds holdings, otherwise zero. Ambiguous or incompatible data must be clarified rather than silently calculated.

The Human PM approved this behavioral baseline and the separate initial setup/configuration guide on 2026-10-27. Proceed to technical architecture while preserving listed unresolved questions as constraints or explicit design dependencies.

## Approval gate

Review actor responsibilities, normal and exception paths, consistency of serviceable room stock, unserviceable room stock, and cadet holdings, signed-quantity semantics, unit conventions, BR traceability, and unresolved rules. The original behavioral baseline and setup/configuration guide were approved on 2026-10-27. The Human PM approved the amendments for signed quantities, separate serviceable/unserviceable stock, and separate shipment entries by condition on 2026-10-28.
