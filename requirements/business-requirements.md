> **Status notice — 2026-10-29:** This is a historical requirements baseline for the earlier, broader inventory-management scope. It is retained for traceability but is **not the active requirements baseline**. The Human PM clarified that the existing inventory tallies are sufficient; the new transaction logging system must feed them, but redesigning tally calculations, stock balances, or requisition support is out of scope. Current project scope and workstream order are documented in [Project Scope](../PROJECT-SCOPE.md). Re-baseline requirements for Phase 1 before proceeding. Do not use BRs concerning stock balances, inventory calculations, or requisition decisions as active requirements unless explicitly reapproved.

# Business Requirements — Working Baseline

**Status:** Working baseline approved by the Human PM to proceed to behavioral modeling. The stakeholder has validated the problem summary and business needs. Detailed business rules listed in project context remain open where noted.

## Scenario A — Record equipment transactions

### BR-01 — Record inventory movements
The uniform room team shall be able to record confirmed inventory movements into, between, or out of serviceable room stock and unserviceable room stock, given the item variant, signed quantity, inventory category, transaction type, date, and relevant transaction details. For shipment receipts, record accepted serviceable and accepted unserviceable quantities as separate transaction entries assigned to their respective inventory categories. Unconfirmed, missing, or rejected quantities must not affect recorded inventory; supplier discrepancy management remains outside the system.

### BR-02 — Record cadet equipment changes
The uniform room team shall be able to record equipment issued to a cadet, returned by a cadet leaving the detachment, or involved in a serviceable exchange, given the cadet, item variant, signed quantity, and transaction details. A serviceable exchange is represented by two separate transaction records, both classified as serviceable exchange, with the return effects applied to the original variant and issue effects applied to the replacement variant. Unserviceable equipment returned at cadet exit is added to unserviceable room stock and remains tracked until it is repaired into serviceable stock or marked disposed.

### BR-03 — Record nonstandard inventory changes
The uniform room team shall be able to record loss or unserviceability of equipment in uniform room custody, given the item variant, signed quantity, date, and relevant event details. Loss reduces the applicable recorded room stock; equipment that becomes unserviceable while in room custody moves from serviceable to unserviceable room stock. Unserviceable equipment returned by a cadet leaving the detachment is added to unserviceable room stock and remains tracked until repaired into serviceable stock or marked disposed. Marking equipment disposed reduces unserviceable stock without requiring a separate disposal transaction. The system does not manage physical repair or disposal work. Equipment lost or made unserviceable while in a cadet's custody is the cadet's responsibility and does not need a separate system record.

### BR-04 — Apply consistent transaction and quantity conventions
The uniform room team shall be able to record transactions using defined transaction categories and item-specific units of measure, given documented definitions for individual items, pairs, and sets.

### BR-05 — Review recorded transactions
The uniform room team shall be able to find and review an individual recorded transaction, given relevant identifying information such as item, date, cadet, or transaction type.

## Scenario B — Establish and maintain inventory

### BR-06 — Establish starting inventory
The uniform room team shall be able to establish the starting recorded quantity for each equipment variant, given the results of the initial physical inventory count.

### BR-07 — Determine current recorded inventory
The uniform room team shall be able to determine the current recorded quantity for each equipment variant, given the starting quantity and recorded inventory movements.

### BR-08 — Keep affected records consistent
The uniform room team shall be able to record an in-scope transaction so that all affected room-stock and cadet-holdings balances reflect the same confirmed business event, given the applicable event type, item variant, defined unit, and recorded quantity.

**Behavioral rules:** Maintain separate balances for serviceable room stock, unserviceable room stock, and each cadet's recorded holdings. Quantity is signed: positive quantities increase the explicitly affected balance and negative quantities decrease it. Transaction type and inventory category determine the event's effects; events affecting multiple balances (such as issues, returns, and repairs) must apply all counterpart effects consistently. An issue decreases serviceable room stock and increases the recipient cadet's holdings by the same amount. A cadet-exit return decreases holdings and increases either serviceable or unserviceable room stock according to condition. Repair transfers the repaired quantity from unserviceable to serviceable room stock. Marking pending unserviceable equipment disposed reduces unserviceable stock without a separate disposal transaction. Accepted serviceable and unserviceable shipment quantities are recorded separately. A serviceable exchange applies return and issue effects through two separate records. Inaccurate transactions are corrected through new compensating correction/reversal transaction(s), not by editing the original transaction. A correction must explain its reason and identify the original transaction where practical. If needed, record the intended correct transaction separately. All affected balances must reflect the complete ledger, including the compensating and replacement entries. Editing transactions is not a supported correction workflow; dedicated duplicate-deletion support is out of scope.

## Scenario C — Understand cadet equipment requirements and holdings

### BR-09 — Determine expected equipment
The uniform room team shall be able to determine what equipment a cadet is expected to have, given the applicable authoritative standard, the cadet's level, and relevant history.

### BR-10 — Determine recorded holdings
The uniform room team shall be able to determine what equipment is currently recorded as held by each cadet, given recorded issues, returns, exchanges, and other relevant changes.

### BR-11 — Identify outstanding equipment needs
The uniform room team shall be able to identify standard-required equipment a cadet has not been issued, given the authoritative requirements for the cadet's current level and the cadet's recorded holdings.

### BR-12 — Track an additional equipment request (out of scope)
The system will not track cadet requests, request queues, or fulfillment commitments. Cadets are responsible for coming to the uniform room to obtain needed equipment. Unissued standard-required equipment is identified by comparing the authoritative standard with recorded cadet holdings. If a desired replacement cannot be issued during an exchange, the cadet is responsible for supplying themselves.

## Scenario D — Maintain the equipment catalog and requirements

### BR-13 — Maintain equipment variants
The uniform room team shall be able to maintain a catalog of equipment variants, given each variant's unique item number and descriptive information.

### BR-14 — Define item units
The uniform room team shall be able to determine the standard unit of measure for each equipment variant, given documented definitions for individual items, pairs, and sets.

### BR-15 — Maintain equipment requirements
The responsible team shall be able to maintain the applicable equipment requirements for cadet levels, given the authoritative existing standard and authorized changes to it.

### BR-16 — Add catalog items without restructuring cadet records
The uniform room team shall be able to introduce new equipment variants or requirement entries without restructuring every cadet record for each addition.

## Scenario E — Present information for team-led requisition decisions

### BR-17 — Present stock and unmet needs for requisition decisions
The uniform room team shall be able to review available stock by equipment variant alongside standard-required unmet equipment needs for active cadets, given current recorded inventory balances, applicable authoritative requirements, and recorded cadet holdings. The team is responsible for deciding whether and how much to requisition outside the system; the system does not calculate or authorize a requisition quantity.

### BR-18 — Flag known unresolved stock discrepancies
The uniform room team shall be able to flag an equipment variant whose recorded stock balance is already known to have an unresolved discrepancy and prevent that balance from being treated as confirmed until it is investigated or reconciled.

**Scope decision:** Initial scope covers known unresolved discrepancies only. The system is not required to independently detect discrepancies or routinely assess the reliability of balances that have no known unresolved issue.

## Traceability and unresolved rules
- BR-01–BR-05 address transaction recording and review.
- BR-06–BR-08 address starting balances and inventory consistency; ledger-based correction through compensating entries is required, while direct editing and dedicated transaction deletion are not supported correction workflows.
- BR-09–BR-12 address requirements, holdings, and the explicit exclusion of request tracking.
- BR-13–BR-16 address catalog and requirement scalability.
- BR-17–BR-18 address the presentation of stock/unmet-needs information and the handling of known unresolved stock discrepancies. Requisition decisions and quantity selection remain team responsibilities outside the system.

Authorized team members must be able to correct inaccurate transactions by recording compensating correction/reversal entries and, where needed, the intended correct transaction. Corrections must include a reason and reference the original transaction where practical. Editing the original transaction and dedicated duplicate deletion are not supported correction workflows. Accidental platform-level deletion remains a risk to address through permissions or operating procedures. See [../PROJECT-CONTEXT.md](../PROJECT-CONTEXT.md) for unresolved quantity conventions, correction details, source authority, and other open business rules. These requirements describe business capabilities, not a prescribed interface, database, or technology.
