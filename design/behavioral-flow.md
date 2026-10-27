# Behavioral Flow — Draft 0.6

**Status:** Draft; awaiting Human PM review of the complete behavioral model. This artifact describes business behavior only. It does not select implementation technology.

## Routine equipment issue — behavioral data-flow

This flow covers a cadet requesting equipment, including when the uniform room has less available stock than requested. The Human PM has approved partial fulfillment as intended behavior.

```mermaid
flowchart TD
    A([Cadet requests equipment]) --> B[Team member identifies cadet and item variant]
    B --> C[Determine requested quantity using item's defined unit]
    C --> D[Check recorded available stock and any related outstanding request]
    D --> E{Is quantity and fulfillment policy clear?}
    E -- No --> F[Resolve uncertainty before recording a completed issue]
    F --> D
    E -- Yes --> G{Is recorded stock enough for full request?}
    G -- Yes --> H[Issue requested quantity]
    G -- No --> I{Is some stock available?}
    I -- No --> J[Record or retain unmet request; issue nothing]
    I -- Yes --> K[Issue available quantity as a partial fulfillment]
    H --> L[Record issue transaction]
    K --> L
    L --> M[Decrease room stock by quantity issued]
    L --> N[Increase cadet recorded holdings by same quantity]
    M --> O[Update linked outstanding request, if any]
    N --> O
    O --> P{Is requested quantity fully fulfilled?}
    P -- Yes --> Q[Mark request fulfilled, if linked]
    P -- No --> R[Keep remaining quantity outstanding]
    Q --> S[Make transaction and resulting records available for review]
    R --> S
    J --> T[Make outstanding need available for review]
    S --> U([End])
    T --> U
```

## Shipment receipt — provisional behavioral data-flow

**Provisional assumption for this draft:** the team can accurately identify and count the equipment received from a shipment. This assumption is awaiting stakeholder confirmation. The flow therefore models the normal receipt path and does not yet define discrepancy, damaged-item, or rejected-item handling.

```mermaid
flowchart TD
    A([Shipment arrives]) --> B[Team member identifies each equipment variant]
    B --> C[Count the quantity received using the variant's defined unit]
    C --> D[Record the receipt: shipment, item, quantity, date, and relevant details]
    D --> E[Increase recorded room stock by the received quantity]
    E --> F[Make the receipt transaction and updated stock available for review]
    F --> G([End])
```

### Provisional receipt rules

- Record the quantity actually received, not merely the quantity expected on a shipment notice.
- Identify each item variant using its unique item number and use its defined unit of measure.
- The receipt transaction records the shipment reference or description, item variant, quantity, date, and relevant details.
- Increase recorded room stock by exactly the quantity recorded as received.
- Make the receipt transaction and resulting stock balance available for review.
- The assumption that the team can always accurately identify and count shipments is provisional until confirmed by the stakeholder.
- This flow does not yet specify handling for discrepancies, damaged equipment, rejected items, or uncertain quantities.

## Cadet equipment return — candidate behavioral data-flow

**Stakeholder-confirmed rule:** returned equipment is added back to available stock unless the team marks it unserviceable. The return is recorded either way, and the cadet's recorded holdings are reduced by the quantity actually returned.

```mermaid
flowchart TD
    A([Cadet returns equipment]) --> B[Team member identifies cadet and equipment variant]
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

- Record the quantity physically returned, using the item's defined unit of measure.
- Reduce the cadet's recorded holdings by the quantity returned, whether serviceable or unserviceable.
- Returned equipment increases available room stock unless it is marked unserviceable.
- Equipment marked unserviceable must not be counted as available stock for issue or requisition calculations.
- Keep the return transaction and its serviceability status reviewable.
- The later storage, repair, disposal, or possible return-to-service workflow for unserviceable equipment remains outside the current flow unless the stakeholder adds it to scope.



## Equipment exchange — reuse return and issue flows

**Human PM scope decision:** an exchange may be handled as two ordinary transactions—a return of the original equipment variant followed by an issue of the replacement variant. A dedicated combined exchange mechanism is not required for the current scope.

```mermaid
flowchart TD
    A([Cadet requests an equipment exchange]) --> B[Identify original and replacement variants and quantities]
    B --> C[Record return of original variant using the return flow]
    C --> D[Record issue of replacement variant using the issue flow]
    D --> E[Review both transactions and resulting records]
    E --> F([End])
```

### Exchange behavior rules
- Treat the return and replacement issue as separate transactions using the existing return and issue behavior.
- The return updates the original variant's cadet holdings and available room stock according to the return's serviceability status.
- The issue updates the replacement variant's room stock and the cadet's holdings according to the issue behavior, including partial fulfillment if applicable.
- Keep each variant's identity, quantities, and effects distinct; do not net the two variants together.
- If the return succeeds but the replacement issue cannot be completed, retain the accurately recorded return and handle the unfulfilled issue through the existing request/partial-fulfillment behavior. Do not imply that both sides completed merely because an exchange was requested.
- No additional atomic exchange behavior is assumed in the current scope.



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
- Interpreted category rules are available for review before being relied upon to change recorded inventory, cadet holdings, or request status.
- External source format, update cadence, and approval authority remain open.

## Incorrect or duplicate transaction correction — candidate behavioral data-flow

**Current direction from the Human PM:** any authorized uniform room team member may make a routine correction. The representation of the correction remains open until the required business outcome and policy are defined. This direction is not stakeholder approval of unresolved correction rules.

```mermaid
flowchart TD
    A([Team member identifies a suspected error or duplicate])
    A --> B[Find and review the recorded transaction]
    B --> C{Is the transaction incorrect or duplicated?}
    C -- No --> D[Leave the transaction unchanged]
    D --> Z([End])
    C -- Yes --> E[Determine the intended transaction and affected records]
    E --> F{Can the intended correction be determined?}
    F -- No --> G[Investigate and resolve uncertainty]
    G --> F
    F -- Yes --> H[Authorized team member applies the correction]
    H --> I[Reconcile affected stock, cadet holdings, and request state]
    I --> J{Are all affected records consistent with the correction?}
    J -- No --> K[Investigate and resolve the inconsistency]
    K --> I
    J -- Yes --> L[Make the correction and resulting records available for review]
    L --> Z
```

### Candidate correction rules

- An authorized uniform room team member may make a routine correction.
- The intended outcome must be determined before applying a correction; uncertainty should be investigated rather than resolved by guessing.
- The correction must account for all affected records, including room stock, cadet holdings, and linked outstanding requests where applicable.
- The resulting records must be consistent with the intended correction and available for review.
- The model does not yet choose whether to edit an original entry, record a reversal and replacement, or use another correction representation.
- The authorization policy for exceptional or disputed corrections remains open.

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
    C --> D[Compare required quantities with recorded holdings and outstanding requests]
    D --> E[Make expected holdings, recorded holdings, and unmet needs available for review]
    E --> F{Has the cadet advanced to another level?}
    F -- Yes --> G[Update current level]
    G --> C
    F -- No --> H{Has the cadet been dropped or commissioned?}
    H -- No --> I[Continue tracking changes, requests, and needs]
    I --> D
    H -- Yes --> J[Identify all equipment recorded as issued to the cadet and not yet returned]
    J --> K[Uniform room team records equipment returned at exit using the return flow]
    K --> L{Has all recorded issued equipment been accounted for?}
    L -- No --> M[Make outstanding equipment visible for follow-up; do not assume it was returned]
    L -- Yes --> N[Complete equipment return reconciliation]
    M --> O[Stop active-needs tracking and retain history]
    N --> O
    O --> P([End active tracking])
```

### Candidate lifecycle rules

- Track equipment holdings, requests, and unmet needs while a cadet remains active, until they are dropped or commission.
- Use the authoritative requirements for the cadet's current level when determining expected equipment.
- A level change updates the applicable requirements but does not reset or erase previously recorded holdings.
- Compare current-level requirements with recorded holdings to identify unmet needs, and show outstanding requests separately; a pending request is not equipment held or a fulfilled requirement.
- When a cadet is dropped or commissions, identify all equipment recorded as issued and not yet returned, and reconcile the exit turn-in using the return flow.
- Do not assume that equipment has been returned merely because the cadet exited. Any issued equipment not accounted for remains flagged as outstanding. Follow-up or escalation is outside the system boundary until the equipment is actually returned.
- After exit reconciliation, stop active-needs tracking but retain historical transactions and holdings for review.

## Determine a cadet's unmet equipment needs — candidate behavioral data-flow

This flow compares the authoritative requirements for a cadet's current level with recorded holdings and separately shows any outstanding requests. A request does not count as equipment held or as a fulfilled requirement.

```mermaid
flowchart TD
    A([Determine needs for an active cadet]) --> B[Identify cadet and current level]
    B --> C[Obtain reviewed authoritative requirements for that level]
    C --> D[Obtain recorded holdings from issue, return, and correction history]
    D --> E[Match requirements and holdings by exact equipment variant]
    E --> F{Are requirements, holdings, and units clear and comparable?}
    F -- No --> G[Flag ambiguity or mismatch and seek clarification]
    G --> C
    F -- Yes --> H[Compare required quantity with recorded holdings for each variant]
    H --> I[Determine unmet quantity without counting requests as holdings]
    I --> J[Retrieve related outstanding requests, if any]
    J --> K[Present required quantity, recorded holdings, unmet quantity, and request status separately]
    K --> L([End])
```

### Candidate unmet-needs rules

- Use the authoritative requirements applicable to the cadet's current level; a level change changes the applicable standard but does not erase previously recorded holdings.
- Compare quantities only when they refer to the same equipment variant and compatible unit of measure. If they do not match or are ambiguous, flag the issue for clarification instead of silently treating it as zero or substituting another variant.
- Determine recorded holdings from recorded equipment changes, including issues, returns, and approved corrections.
- Keep three distinct values visible: required quantity, recorded holdings, and unmet quantity.
- An outstanding request is not a holding and does not itself satisfy any part of the requirement. Do not add requested quantities to holdings or treat a pending request as fulfilled equipment.
- Show related outstanding requests separately so the team can see whether an unmet need already has a request in progress. This flow does not yet define whether or how request quantities should be reconciled against unmet quantities when requests are duplicated, superseded, or made for reasons other than standard requirements.
- This flow determines and presents the recorded need; it does not guarantee physical holdings match the records.

## Plan equipment requisitions — candidate behavioral data-flow

This flow helps the team assess replenishment needs from recorded unmet equipment needs and the stock balances maintained by the tracking system. Reliable, consistent inventory records are the intended normal operating condition; the flow does not ask the team to make a routine subjective judgment about stock reliability.

```mermaid
flowchart TD
    A([Team member begins requisition planning]) --> B[Review unmet equipment needs for active cadets]
    B --> C[Group unmet quantities by exact equipment variant and defined unit]
    C --> D[Retrieve recorded available stock for each variant]
    D --> E[Compare total unmet need with recorded available stock]
    E --> F[Determine any shortage for each variant]
    F --> G[Present unmet need, available stock, and calculated shortage separately]
    G --> H{Is a discrepancy already known to be unresolved?}
    H -- No --> I[Make planning results available for review]
    H -- Yes --> J[Flag the affected variant and identify the unresolved discrepancy]
    J --> K[Require investigation or reconciliation before treating the affected quantity as confirmed]
    K --> I
    I --> L([End])
```

### Candidate requisition-planning rules

- Use unmet needs determined from authoritative requirements and recorded cadet holdings; an outstanding request does not count as equipment already held.
- Aggregate quantities only for the same equipment variant and compatible unit of measure. Do not merge different variants, including size variants, simply because they may be related.
- Compare total unmet need for each variant with the recorded available room stock for that same variant.
- Show unmet need, available stock, and any resulting shortage as distinct values. A shortage is a planning input, not a completed purchase or requisition.
- The tracking system is intended to maintain reliable stock balances through the initial audited baseline and consistent recording of subsequent movements. A routine subjective reliability assessment is not part of requisition planning.
- If a discrepancy is already known and unresolved, flag the affected balance and require investigation or reconciliation before presenting the quantity as confirmed. This exception is triggered by a known issue, not a routine reliability judgment.
- Do not count unserviceable returned equipment as available stock.
- This flow does not yet account for safety stock, expected future demand, supplier packaging or minimum order quantities, lead times, budget, approval thresholds, or other procurement rules. Whether any of these factors are required remains open.
- Requests for equipment outside the authoritative standard may not be represented by standard unmet-need totals; how such requests should affect requisition planning remains open.
- The flow presents planning information for team review. It does not place an order or assume that a calculated shortage is automatically authorized for purchase.

## Review a recorded transaction — candidate behavioral data-flow

This flow supports BR-05. Review itself does not change records; suspected errors or duplicates proceed through the separate correction flow.

```mermaid
flowchart TD
    A([Team member needs to review a transaction]) --> B[Search by item, date, cadet, or transaction type]
    B --> C[Present matching transactions]
    C --> D[Select a transaction]
    D --> E[Show transaction details and recorded effects on stock, holdings, and request status where applicable]
    E --> F{Suspect an error or duplicate?}
    F -- No --> G[Leave records unchanged]
    F -- Yes --> H[Start the transaction correction flow]
    G --> I([End review])
    H --> I
```

### Candidate transaction-review rules
- Search uses relevant identifiers such as item, date, cadet, or transaction type; the exact interface is not selected here.
- The selected transaction and its recorded details are available for inspection.
- Where applicable, make recorded effects on room stock, cadet holdings, and request status understandable.
- Review does not itself alter the transaction or related records.
- Suspected errors or duplicates proceed through the separate correction behavior.

## Record a nonstandard inventory change — candidate behavioral data-flow

BR-03 includes losses, damage, disposal, and other nonstandard changes. The common recording path is modeled here, but balance effects remain unresolved because different events may affect available stock and cadet holdings differently.

```mermaid
flowchart TD
    A([Team member identifies a nonstandard equipment change]) --> B[Identify item, quantity, date, and nature of change]
    B --> C[Identify where the equipment is recorded as held or located]
    C --> D{Are the applicable effects on stock and holdings defined?}
    D -- No --> E[Seek a business decision before applying balance changes]
    E --> F[Keep event unresolved; do not guess its effects]
    D -- Yes --> G[Record the event with required details]
    G --> H[Apply defined effects to available stock and cadet holdings, as applicable]
    H --> I[Make transaction and resulting records reviewable]
    F --> J([End pending clarification])
    I --> K([End])
```

### Candidate nonstandard-change rules
- Record the affected variant, quantity, date, nature of change, and relevant cadet or location association.
- Do not treat every nonstandard event as the same stock adjustment.
- Do not apply balance changes until the effects on available stock and cadet holdings are defined for that event.
- Once defined, record the event and update affected records consistently; make the transaction and resulting balances reviewable.
- Loss, damage, disposal, and other nonstandard-change rules remain unresolved and require Human PM/stakeholder direction.

## Behavioral rules represented for equipment issue

- The uniform room team member records the transaction; the cadet is the recipient/requester.
- Quantity is interpreted using the item's defined unit of measure (for example, one pair as one unit where that is the approved convention).
- **Partial fulfillment is permitted:** issue the available quantity when stock is insufficient, rather than requiring the entire request to be available.
- The issued quantity decreases room stock and increases the cadet's recorded holdings by exactly the same amount.
- Any linked request reflects the quantity actually issued. The unfulfilled remainder stays outstanding; a partial issue must not close the request as fully fulfilled.
- If no stock is available, no issue is recorded as completed and the unmet request remains visible.
- If the unit or permitted action is unclear, resolve that uncertainty before completing the issue.
- The resulting transaction and records must be reviewable.

## Proposed invariants for review

- An issue must not be complete if only one of room stock or cadet holdings has changed.
- Stock and holdings changes use the same item unit and quantity.
- A partially fulfilled request must not be treated as fully fulfilled.
- An unresolved issue must not silently change stock or holdings.
- A recorded shipment receipt increases room stock by exactly the receipt quantity recorded.
- A return decreases recorded cadet holdings; it increases available room stock unless the returned equipment is marked unserviceable.
- Equipment marked unserviceable is excluded from available-stock calculations.
- Cadet level changes update applicable requirements without erasing existing holdings or transaction history.
- When a cadet exits, the system identifies equipment recorded as issued and not yet returned; return records update holdings and serviceable stock using the return rules.
- Equipment not accounted for at exit remains visible for follow-up; exit alone does not count as a return.
- Ongoing equipment-needs tracking ends after exit reconciliation, while historical records remain reviewable.
- Outstanding requests do not count as recorded holdings or satisfy equipment requirements; required quantity, recorded holdings, unmet quantity, and request status remain distinct.
- A correction must reconcile every affected record to the intended corrected outcome.
- A suspected duplicate must not continue to contribute twice to the recorded business outcome once corrected.

These are proposed implications of BR-01–BR-12 and the applicable catalog/requirements rules; the Human PM should confirm or correct them. Correction-specific behavior is still a candidate model.

## Adjacent flows to model

- Exit equipment reconciliation, including identifying issued items not yet returned and recording returned items through the return flow. Unreturned items remain flagged; follow-up until return is outside the system boundary.
- Establishing starting balances from the team's completed physical audit (BR-06, BR-07); the audit itself is outside the system boundary.
- Tracking cadet-level changes and calculating expected holdings, recorded holdings, and unmet needs until a cadet is dropped or commissions.
- Adding equipment variants, defining their units, and optionally recording internal relationships (BR-13–BR-14, BR-16). Existing-item editing is out of scope.
- Exceptional receipt handling, and disposition of returned, damaged, or unusable equipment, if in scope.
- Review/investigation behavior for questionable transactions (BR-05).

## Open questions

1. Who approves the unit of measure for each variant, and where is it maintained?
3. What correction representation and review history are required for incorrect or duplicate transactions?
4. Which exceptional or disputed corrections, if any, require additional authorization?
5. Which outcomes close or retain a request beyond ordinary full or partial fulfillment?
6. What source-document format, update cadence, and clarification path are needed to reliably interpret the authoritative standard?
7. Do requisition calculations include factors beyond stock and unmet needs, such as safety stock, future demand, supplier packaging, lead times, budget, or approval thresholds?
8. Does the receiving flow need discrepancy, damaged-item, rejected-item, or uncertain-quantity paths after stakeholder confirmation?
9. What should happen when a correction cannot be established confidently from available evidence?
10. How should requisition planning account for requests outside the authoritative equipment standard?


## Approval gate

Review actor responsibilities, normal and exception paths, consistency of stock and holdings, unit conventions, request state, BR traceability, and unresolved rules. Do not proceed to technical architecture until the Human PM approves behavioral fidelity or identifies an explicitly approved subset.


## Record and maintain an equipment request — candidate behavioral data-flow

**Human PM clarification:** cadets do not request equipment they do not need. A request for a replacement means the cadet needs the required equipment because their existing equipment is lost or unserviceable. A request therefore represents a genuine need, not a discretionary request for additional equipment.

```mermaid
flowchart TD
    A([Cadet requests equipment]) --> B[Identify cadet, equipment variant, requested quantity, and defined unit]
    B --> C[Determine the need represented by the request]
    C --> D{Is this a replacement request?}
    D -- Yes --> E[Identify the existing equipment as reported lost or unserviceable]
    D -- No --> F[Relate the request to the cadet's applicable equipment requirement]
    E --> G{Are the request details and need clear?}
    F --> G
    G -- No --> H[Clarify the request before relying on it]
    H --> B
    G -- Yes --> I[Record or update the outstanding request]
    I --> J[Keep the request distinct from recorded equipment holdings]
    J --> K[Make the request and its status available for review]
    K --> L([End])
```

### Candidate request rules
- A cadet request represents an actual equipment need; requests for discretionary extra equipment are not part of the modeled workflow.
- A replacement request means the cadet needs the equipment because the existing equipment is lost or unserviceable.
- A request records a need; it does not by itself establish that equipment was issued, returned, lost, or rendered unserviceable. Changes to recorded holdings and available stock must follow the applicable transaction behavior and documented category effects.
- A request is associated with a cadet, an exact equipment variant, a quantity, and that variant's defined unit.
- Requests remain distinct from recorded holdings and are not themselves evidence that the need has been fulfilled.
- The model does not yet define when or how a request may be cancelled, superseded, or closed without fulfillment. It also does not yet specify how an existing request is updated when the cadet's requirement or the status of the original item changes.
