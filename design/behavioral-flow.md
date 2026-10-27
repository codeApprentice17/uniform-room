# Behavioral Flow — Draft 0.4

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

These are proposed implications of BR-01, BR-02, BR-04, BR-07, BR-08, BR-10, and BR-12; the Human PM should confirm or correct them.

## Adjacent flows to model

- Traceable correction of wrong or duplicate transactions (BR-03, BR-05, BR-08).
- Requirements, holdings, and outstanding requests (BR-09–BR-12, BR-15).
- Requisition planning and unreliable-stock warnings (BR-17–BR-18).
- Initial inventory audit and establishing starting balances (BR-06, BR-07).
- Disposition of returned, damaged, or unusable equipment, if in scope.

## Open questions

1. Who approves the unit of measure for each variant, and where is it maintained?
2. What happens to equipment returned by cadets if it is not added back to available stock?
3. How should incorrect or duplicate transactions be corrected?
4. Which outcomes close or retain a request beyond ordinary full or partial fulfillment?
5. Which source controls cadet-level requirements?
6. Do requisition calculations include factors beyond stock and unmet needs?
7. Does the receiving flow need discrepancy, damaged-item, rejected-item, or uncertain-quantity paths after stakeholder confirmation?

## Approval gate

Review actor responsibilities, normal and exception paths, consistency of stock and holdings, unit conventions, request state, BR traceability, and unresolved rules. Do not proceed to technical architecture until the Human PM approves behavioral fidelity or identifies an explicitly approved subset.
