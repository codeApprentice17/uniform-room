# Behavioral Flow — Draft 0.1

**Status:** Draft; awaiting Human PM review. This artifact describes business behavior only. It does not select implementation technology.

## Routine equipment issue
1. A cadet requests equipment from a uniform room team member.
2. The team member identifies the cadet and item variant.
3. The team determines quantity using the item's defined unit.
4. The team checks recorded available quantity and any related outstanding request.
5. If quantity or permitted fulfillment is unclear, resolve that uncertainty before recording completion.
6. Record the issue with cadet, item, quantity, date, category, and relevant reason/details.
7. As one consistent outcome, decrease room stock and increase the cadet's recorded holdings by the same issued quantity.
8. If linked to an outstanding request, update it to reflect the quantity actually issued.
9. Allow the team to review the transaction and resulting records.

## Proposed invariants for review
- An issue must not be complete if only one of room stock or cadet holdings has changed.
- Both changes use the same item unit and quantity.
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
2. Can the team issue partially when stock is insufficient?
3. Which return conditions restore availability?
4. How should incorrect or duplicate transactions be corrected?
5. Which outcomes close or retain a request?
6. Which source controls cadet-level requirements?
7. Do requisition calculations include factors beyond stock and unmet needs?

## Approval gate
Review actor responsibilities, normal and exception paths, consistency of stock and holdings, unit conventions, request state, BR traceability, and unresolved rules. Do not proceed to technical architecture until the Human PM approves behavioral fidelity or identifies an explicitly approved subset.
