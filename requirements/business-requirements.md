# Business Requirements — Working Baseline

**Status:** Working baseline approved by the Human PM to proceed to behavioral modeling. The stakeholder has validated the problem summary and business needs. Detailed business rules listed in project context remain open where noted.

## Scenario A — Record equipment transactions

### BR-01 — Record inventory movements
The uniform room team shall be able to record confirmed inventory movements into or out of uniform room inventory, given the item variant, quantity, transaction type, date, and relevant transaction details. For shipment receipts, record only the serviceable quantity accepted into inventory; handle shipment discrepancies outside the system and do not create separate inventory records for damaged or unserviceable shipment items.

### BR-02 — Record cadet equipment changes
The uniform room team shall be able to record equipment issued to a cadet, returned by a cadet leaving the detachment, or involved in a serviceable exchange, given the cadet, item variant, quantity, and transaction details. A serviceable exchange is represented by two separate transaction records, both classified as serviceable exchange, with the return effects applied to the original variant and issue effects applied to the replacement variant.

### BR-03 — Record nonstandard inventory changes
The uniform room team shall be able to record loss or unserviceability of equipment in uniform room custody and decrease available room stock by the affected quantity, given the item variant, quantity, date, and relevant event details. The system does not manage or track unserviceability assessment or disposal. Equipment lost or made unserviceable while in a cadet's custody is the cadet's responsibility and does not need a separate system record.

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
The uniform room team shall be able to record a transaction that affects room stock, cadet holdings, or both as one consistent business outcome, given the transaction's applicable effects.

**Approved behavior:** Recording an equipment issue updates room stock downward and the recipient cadet's recorded holdings upward by the same issued quantity. Return and exception semantics still require definition.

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

## Scenario E — Support requisition decisions

### BR-17 — Determine requisition quantity
The uniform room team shall be able to determine the quantity to requisition, given reliable current stock and the aggregate difference between authoritative equipment requirements and recorded cadet holdings.

### BR-18 — Flag known unresolved stock discrepancies
The uniform room team shall be able to flag an equipment variant whose recorded stock balance is already known to have an unresolved discrepancy and prevent that balance from being treated as confirmed for requisition planning until it is investigated or reconciled.

**Scope decision:** Initial scope covers known unresolved discrepancies only. The system is not required to independently detect discrepancies or routinely assess the reliability of balances that have no known unresolved issue.

## Traceability and unresolved rules
- BR-01–BR-05 address transaction recording and review.
- BR-06–BR-08 address starting balances and inventory consistency.
- BR-09–BR-12 address requirements, holdings, and the explicit exclusion of request tracking.
- BR-13–BR-16 address catalog and requirement scalability.
- BR-17–BR-18 address requisition support and confidence in the stock figure.

See [../PROJECT-CONTEXT.md](../PROJECT-CONTEXT.md) for unresolved quantity conventions, corrections, losses/damage, partial fulfillment, source authority, and requisition policy. These requirements describe business capabilities, not a prescribed interface, database, or technology.
