# Behavioral Flow — Draft 0.2

**Status:** Draft; awaiting Human PM review. This artifact describes business behavior only. It does not select implementation technology.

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

## Behavioral rules represented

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

These are proposed implications of BR-01, BR-02, BR-04, BR-08, BR-10, and BR-12; the Human PM should confirm or correct them.

## Adjacent flows to model

- Shipment receipt and starting balance (BR-01, BR-06, BR-07).
- Return by condition, including damaged/unusable items (BR-02, BR-03, BR-08, BR-10).
- Traceable correction of wrong or duplicate transactions (BR-03, BR-05, BR-08).
- Requirements, holdings, and outstanding requests (BR-09–BR-12, BR-15).
- Requisition planning and unreliable-stock warnings (BR-17–BR-18).

## Open questions

1. Who approves the unit of measure for each variant, and where is it maintained?
2. Which return conditions restore availability?
3. How should incorrect or duplicate transactions be corrected?
4. Which outcomes close or retain a request beyond ordinary full or partial fulfillment?
5. Which source controls cadet-level requirements?
6. Do requisition calculations include factors beyond stock and unmet needs?

## Approval gate

Review actor responsibilities, normal and exception paths, consistency of stock and holdings, unit conventions, request state, BR traceability, and unresolved rules. Do not proceed to technical architecture until the Human PM approves behavioral fidelity or identifies an explicitly approved subset.
