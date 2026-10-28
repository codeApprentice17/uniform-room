# Technical Architecture Alternatives — Evaluation 0.1

**Status:** Evaluation in progress. No architecture or implementation has been approved.
**Scope:** Compare credible architectures against the Human-PM-approved behavioral baseline and the confirmed cost, device, and maintenance constraints.

## 1. Confirmed constraints

- Team members can use Windows computers.
- Microsoft Access desktop is installed and available to the team.
- Microsoft 365 / SharePoint is available.
- Internet access is reliable during normal operations.
- The uniform room team should maintain the solution with minimal IT support.
- No additional licensing or hosting cost is acceptable; only currently covered services may be considered.
- The approved behavioral baseline is authoritative. This document does not change business requirements or authorize implementation.

## 2. Candidates under evaluation

### A. Access desktop front end + SharePoint Lists

Access provides the forms, queries, and reports; SharePoint Lists store shared data. Each user runs Access locally and connects to the shared lists.

**Why it merits evaluation**
- Uses software already installed and an existing Microsoft 365 service.
- Supports desktop forms and reports familiar to the team.
- SharePoint remains the shared data location rather than a synchronized Access database file.

**Risks to validate**
- A logical operation can affect multiple records or lists (for example, an exchange or a correction). The design must prevent or detect partial updates and must not present inconsistent stock/holdings as trustworthy.
- Microsoft specifically cautions against distributing copies of an Access database containing linked SharePoint lists to multiple users because the linked-table connection information is not encrypted and may allow link/permission tampering. A secure deployment pattern must be identified before this candidate can proceed.
- Access-to-SharePoint linking, permissions, authentication, and local front-end distribution require setup and support.
- The team must not rely on offline edits or synchronization for routine operations unless conflict behavior is explicitly tested.
- SharePoint list relationships and query capabilities may constrain the data model.

**Current feasibility status:** Plausible, but not yet cleared for a proof of concept. The linked-table security/deployment warning and multi-record consistency issue are material blockers to resolve first.

**Hard exclusion:** Do not place an active shared Access database file in OneDrive or a SharePoint document library and treat it as a multi-user cloud database.

### B. Power Apps + SharePoint Lists

A browser-based Power Apps interface uses SharePoint Lists as the shared data store.

**Why it merits evaluation**
- Browser access and centrally published UI may simplify distribution and updates.
- Guided forms can constrain data entry and make common workflows easier to follow.
- Uses existing SharePoint data.

**Risks to validate**
- The exact Microsoft 365 licenses and Power Apps use rights must cover every intended user and the proposed app. No premium connector, premium entitlement, or paid capacity may be assumed.
- Multi-record operations, correction behavior, validation, and data consistency still require explicit design and testing. Power Apps error handling can detect failed writes, but multiple SharePoint writes should not be assumed to be one atomic transaction.
- App ownership and maintenance may require maker skills and permissions that the uniform room team does not currently have.
- SharePoint data-source query delegation must be checked for every inventory/holdings query so the app does not silently calculate from only a subset of records.

**Condition:** Keep this candidate only if licensing and required capabilities can be confirmed without additional cost.

### C. Access desktop front end + existing SQL Server/Azure SQL service

Access provides the UI while a database service stores the shared records.

**Why it merits evaluation**
- A database server can offer stronger database-level integrity and transaction controls for related updates.
- Avoids using a shared Access file as the multi-user data store.

**Risks to validate**
- No existing qualifying database service or support owner has been confirmed.
- If it requires new hosting, licensing, or ongoing specialist administration, it violates current constraints.
- Access front-end deployment and update distribution still need a low-maintenance approach.

**Condition:** Do not pursue unless an already-covered service and a practical support model are confirmed.

### D. Split Access database with backend file on a local network share

This is a fallback only if a suitable, reliable local network share exists and is supported for multi-user Access use.

**Risks to validate**
- No such share has been confirmed.
- It does not naturally satisfy the stakeholder's cloud-sharing interest.
- Do not substitute OneDrive/SharePoint document synchronization or a WAN file share for a suitable local network file share.

## 3. Scenario-based evaluation matrix

The following are required evaluation scenarios, not claims that any candidate has passed them. A future proof of concept should use synthetic data only.

| ID | Scenario | Required result | Primary architectural concern |
|---|---|---|---|
| S1 | Two team members record different transactions close together | Both confirmed transactions persist once; neither overwrites or silently loses the other | Concurrency and duplicate submission |
| S2 | Record a serviceable exchange between two equipment variants | Two distinct exchange records preserve each variant and its separate return/issue effects; no netting across variants | Multi-record consistency |
| S3 | Record an unserviceable cadet-exit return, then repair part of it | Pending quantity is excluded from available stock; repaired quantity moves to available stock; unresolved remainder remains pending | State transitions and partial resolution |
| S4 | Correct a prior transaction or delete a duplicate | Resulting inventory and cadet holdings reflect the remaining history; the result is reviewable | Corrections, recalculation, and auditability |
| S5 | Submit an ambiguous or incompatible item unit | The system prevents a silent calculation and prompts for clarification | Validation and reference-data integrity |
| S6 | A save fails or the user closes the application during a multi-record operation | The system does not silently report success with only some effects applied; incomplete state is detectable and recoverable | Failure handling and transaction boundaries |
| S7 | A new team member opens the solution on an authorized Windows computer | Setup and sign-in are documented; shared data is available without copying the live database file | Deployment, identity, and support burden |
| S8 | A team member reviews current stock and standard-required unmet needs | Only compatible item variants and units are compared; known unresolved discrepancies remain flagged | Query correctness and performance |
| S9 | Transaction history grows over multiple semesters | Common operations remain responsive and records can be filtered without fragile manual workarounds | List/query design and maintainability |
| S10 | The primary maintainer leaves the team | Another authorized team member can maintain reference data and perform routine support using documented steps | Ownership and continuity |

## 4. Findings from the documentation review

### 4.1 Access + SharePoint has a deployment/security caveat

Microsoft's Access guidance says linked SharePoint lists can be used as shared data from Access forms and queries, but also warns against sharing copies of an Access database containing links to SharePoint lists among multiple end users because linked-table connection information is unencrypted and can potentially be changed to target a different location or affect site permissions. This is distinct from the warning not to open an active `.accdb` file directly from OneDrive/SharePoint. The first warning means that merely keeping the front-end file locally does not automatically settle deployment security.

Before treating Option A as viable, the team would need a supported way to protect the front end and connection details, ensure least-privilege SharePoint permissions, and distribute updates without requiring specialist intervention. Documentation alone has not established that a secure, maintainable pattern is available within the team's current constraints.

### 4.2 SharePoint Lists do not provide all-or-nothing multi-item writes

Microsoft documents that SharePoint REST batch change sets with multiple write operations are not transactional and do not guarantee all-or-nothing behavior. A client-side sequence of writes must therefore not be treated as an atomic business operation. Power Apps can detect and report write errors, but that alone does not roll back earlier successful writes.

This is especially relevant to a serviceable exchange, which the approved baseline represents as two separate transaction records. A possible design direction is to make the transaction ledger authoritative and derive stock and cadet holdings from recorded movements, reducing the need to update separate balance rows for every event. That is only a candidate design: it does not by itself make a two-record exchange atomic. The design would still need to define how an interrupted exchange is detected, represented, recovered, and prevented from being mistaken for a completed exchange.

### 4.3 Candidate consistency pattern to evaluate (technology-neutral)

A plausible data-model direction is to treat each confirmed physical inventory movement as the authoritative record and derive room stock and cadet holdings from the effects of those records, instead of maintaining separate stock and holdings rows that must be updated for every event.

Candidate record categories would include:
- Opening-balance records for verified starting quantities.
- One movement record for each actual receipt, issue, return, room-custody loss/unserviceability adjustment, or exchange leg.
- A pending-disposition state associated with an unserviceable cadet-exit return, plus separate recorded repair/disposal outcomes for the quantities resolved.
- Catalog, unit definitions, cadet identity/level, and authoritative requirements as reference data rather than repeated free-text values in each movement.

This is a candidate model, not an approved schema. It would reduce duplicated balance writes, but it introduces questions about how balances are queried and recalculated after corrections/deletions, how pending quantities are represented, and whether SharePoint query behavior and scale remain acceptable.

**Exchange-specific caveat:** the approved behavior calls for two separate transaction records. A return without a replacement issue is a valid outcome when no replacement is physically issued, so the design must not force the two legs to occur as one indivisible business action. However, if both physical movements occur and saving the second record fails, the system needs a practical recovery path and must not silently imply that both movements were recorded. A shared exchange reference may help link the legs, but by itself it does not guarantee both records exist.

This pattern may improve feasibility for a SharePoint-backed design, but it is not evidence that the design will meet consistency, security, or performance needs. The data model and recovery behavior must be reviewed before a proof of concept.

### 4.4 Power Apps is not an automatic consistency fix

Replacing the Access interface with Power Apps would simplify browser deployment, but keeping SharePoint Lists as the data store would not remove the underlying multi-write transaction limitation. It also introduces licensing verification and delegation requirements. Thus Option B should not be preferred solely because it is browser-based.

## 5. Important design question: authoritative data and consistency

The architecture should distinguish the authoritative transaction history from any displayed or cached balances.

A candidate design may calculate stock and holdings from recorded movements, or maintain derived balances with a controlled reconciliation/rebuild mechanism. Neither approach is selected yet. Whichever is evaluated must define how corrections, duplicate removal, partial failures, and pending unserviceable returns affect the results.

In particular, do not assume that two separate SharePoint list updates behave as one atomic database transaction. If an operation affects multiple records, the design must either provide a reliable consistency mechanism or make incomplete operations detectable and recoverable before affected balances are trusted.

## 6. Preliminary assessment (not a selection)

1. **Do not yet advance A to a proof of concept.** First resolve the documented linked-table security/deployment caveat and define how interrupted multi-record operations would be detected and recovered. Existing software availability alone does not clear these risks.
2. **Keep B as a comparison candidate**, but do not assume it solves multi-record consistency while SharePoint Lists remain the data store. Retain it only if licensing is fully covered, query delegation is safe, and a credible recovery design is available.
3. **Keep C conditional** on confirming an already-covered database service and a practical support owner. A transactional database backend could address the multi-record consistency concern more directly, but new hosting/licensing or specialist maintenance would violate current constraints.
4. **Deprioritize D** unless a suitable local network share and support model are confirmed.
5. **Next technical task:** conduct a technology-neutral data-model/consistency review. Determine which business operations can be represented by a single authoritative event, which require multiple records, and what the approved behavior should be if only part of an exchange is saved. Do not implement yet.

This ordering is a proposal for evaluation effort, not an architecture decision.

## 7. Evaluation gates

Before recommending a direction:

1. Confirm the exact Microsoft 365 license/service entitlement and SharePoint permissions available to this team; do not infer these from the statement that Microsoft 365 is available.
2. Review the approved behavioral flows and identify which operations span multiple records or lists.
3. Compare the candidates against S1–S10, including realistic failure and correction paths.
4. If documentation cannot settle a material risk, propose the smallest synthetic-data proof of concept that can test it. Seek explicit Human PM approval before building that proof of concept.
5. Record test evidence, unresolved risks, total-cost assumptions, deployment/maintenance responsibilities, and the tradeoffs.
6. Present a recommendation with credible alternatives and obtain explicit Human PM approval before selecting an architecture or beginning implementation.

## 8. External technical references

- Microsoft Support, [Import, link, or move data to SharePoint](https://support.microsoft.com/en-us/access/import-link-or-move-data-to-sharepoint): Access can link to SharePoint lists; Microsoft warns against opening Access database files directly from OneDrive or a SharePoint document library for multi-user use.
- Microsoft Support, [Split an Access database](https://support.microsoft.com/en-us/access/split-an-access-database): Microsoft warns against sharing copies of a database containing links to SharePoint lists because linked-table connection information is unencrypted.
- Microsoft Support, [Work offline with tables linked to SharePoint lists](https://support.microsoft.com/en-us/access/work-offline-with-tables-that-are-linked-to-sharepoint-lists): offline edits are synchronized and conflicts may need resolution; routine offline operation is not assumed for this project.
- Microsoft Learn, [Power Apps licensing FAQ](https://learn.microsoft.com/power-platform/admin/powerapps-licensing-faq) and [Licensing overview](https://learn.microsoft.com/en-us/power-platform/admin/pricing-billing-skus): app capabilities and user access depend on applicable use rights; verify the actual entitlement before retaining Power Apps as a no-extra-cost option.
- Microsoft Support, [Create list relationships using lookup columns](https://support.microsoft.com/en-us/sharepoint/lists/data-and-lists/create-list-relationships-by-using-lookup-columns): SharePoint list relationships have supported-column and scale considerations that should inform the proposed data model.
- Microsoft Learn, [Make batch requests with SharePoint REST APIs](https://learn.microsoft.com/en-us/sharepoint/dev/sp-add-ins/make-batch-requests-with-the-rest-apis): SharePoint REST change sets with multiple writes do not guarantee all-or-nothing transactional behavior.
- Microsoft Learn, [Patch function](https://learn.microsoft.com/en-us/power-platform/power-fx/reference/function-patch): Power Apps can handle and report data-source write errors; this does not by itself establish multi-record rollback.

These references establish platform considerations, not that any candidate meets this project's requirements.
