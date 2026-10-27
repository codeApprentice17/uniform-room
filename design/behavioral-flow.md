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

## Cadet equipment return — provisional behavioral data-flow

**Provisional assumption for this draft:** equipment returned by a cadet is not added back to available room stock. This is a working assumption, not yet a confirmed stakeholder rule. The later disposition of returned equipment is outside this flow until clarified.

```mermaid
flowchart TD
    A([Cadet returns equipment]) --> B[Team member identifies cadet and equipment variant]
    B --> C[Determine returned quantity using the item's defined unit]
    C --> D[Record return transaction with cadet, item, quantity, date, and relevant details]
    D --> E[Decrease cadet recorded holdings by the returned quantity]
    E --> F[Do not add returned quantity to available room stock]
    F --> G[Make return transaction and resulting records available for review]
    G --> H([End])
```

### Provisional return rules

- Record the quantity physically returned, using the item's defined unit of measure.
- Reduce the cadet's recorded holdings by the returned quantity.
- Do not increase available room stock for returned equipment under the current provisional assumption.
- Keep the return transaction reviewable.
- This flow does not define the later disposition, storage, repair, or disposal of returned equipment.
- Confirm the rule with the stakeholder and revise the flow if actual policy differs.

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
- Under the provisional return assumption, a return decreases recorded cadet holdings but does not increase available room stock.
- A correction must reconcile every affected record to the intended corrected outcome.
- A suspected duplicate must not continue to contribute twice to the recorded business outcome once corrected.

These are proposed implications of BR-01–BR-12 and the applicable catalog/requirements rules; the Human PM should confirm or correct them. Correction-specific behavior is still a candidate model.

## Adjacent flows to model

- Comparing authoritative equipment requirements with recorded holdings and outstanding requests (BR-09–BR-12, BR-15); the external standard's creation and approval are outside the system boundary.
- Requisition planning and unreliable-stock warnings (BR-17–BR-18).
- Establishing starting balances from the team's completed physical audit (BR-06, BR-07); the audit itself is outside the system boundary.
- Adding equipment variants, defining their units, and optionally recording internal relationships (BR-13–BR-14, BR-16). Existing-item editing is out of scope.
- Exceptional receipt handling, and disposition of returned, damaged, or unusable equipment, if in scope.
- Review/investigation behavior for questionable transactions (BR-05).

## Open questions

1. Who approves the unit of measure for each variant, and where is it maintained?
2. What happens to equipment returned by cadets if it is not added back to available stock?
3. What correction representation and review history are required for incorrect or duplicate transactions?
4. Which exceptional or disputed corrections, if any, require additional authorization?
5. Which outcomes close or retain a request beyond ordinary full or partial fulfillment?
6. What source-document format, update cadence, and clarification path are needed to reliably interpret the authoritative standard?
7. Do requisition calculations include factors beyond stock and unmet needs?
8. Does the receiving flow need discrepancy, damaged-item, rejected-item, or uncertain-quantity paths after stakeholder confirmation?
9. What should happen when a correction cannot be established confidently from available evidence?

## Approval gate

Review actor responsibilities, normal and exception paths, consistency of stock and holdings, unit conventions, request state, BR traceability, and unresolved rules. Do not proceed to technical architecture until the Human PM approves behavioral fidelity or identifies an explicitly approved subset.
