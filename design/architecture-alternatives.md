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
- Access-to-SharePoint linking, permissions, authentication, and local front-end distribution require setup and support.
- The team must not rely on offline edits or synchronization for routine operations unless conflict behavior is explicitly tested.
- SharePoint list relationships and query capabilities may constrain the data model.

**Hard exclusion:** Do not place an active shared Access database file in OneDrive or a SharePoint document library and treat it as a multi-user cloud database.

### B. Power Apps + SharePoint Lists

A browser-based Power Apps interface uses SharePoint Lists as the shared data store.

**Why it merits evaluation**
- Browser access and centrally published UI may simplify distribution and updates.
- Guided forms can constrain data entry and make common workflows easier to follow.
- Uses existing SharePoint data.

**Risks to validate**
- The exact Microsoft 365 licenses and Power Apps use rights must cover every intended user and the proposed app. No premium connector, premium entitlement, or paid capacity may be assumed.
- Multi-record operations, correction behavior, validation, and data consistency still require explicit design and testing.
- App ownership and maintenance may require maker skills and permissions that the uniform room team does not currently have.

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

## 4. Important design question: authoritative data and consistency

The architecture should distinguish the authoritative transaction history from any displayed or cached balances.

A candidate design may calculate stock and holdings from recorded movements, or maintain derived balances with a controlled reconciliation/rebuild mechanism. Neither approach is selected yet. Whichever is evaluated must define how corrections, duplicate removal, partial failures, and pending unserviceable returns affect the results.

In particular, do not assume that two separate SharePoint list updates behave as one atomic database transaction. If an operation affects multiple records, the design must either provide a reliable consistency mechanism or make incomplete operations detectable and recoverable before affected balances are trusted.

## 5. Preliminary assessment (not a selection)

1. **Evaluate A first** because it uses existing Access and SharePoint and aligns with Windows desktop use.
2. **Keep B as a comparison candidate** only while its licensing is verified as fully covered and its consistency/maintenance design appears feasible.
3. **Keep C conditional** on confirmation that a suitable database service is already available without additional cost or unacceptable support burden.
4. **Deprioritize D** unless a suitable local network share and support model are confirmed.

This ordering is a proposal for evaluation effort, not an architecture decision.

## 6. Evaluation gates

Before recommending a direction:

1. Confirm the exact Microsoft 365 license/service entitlement and SharePoint permissions available to this team; do not infer these from the statement that Microsoft 365 is available.
2. Review the approved behavioral flows and identify which operations span multiple records or lists.
3. Compare the candidates against S1–S10, including realistic failure and correction paths.
4. If documentation cannot settle a material risk, propose the smallest synthetic-data proof of concept that can test it. Seek explicit Human PM approval before building that proof of concept.
5. Record test evidence, unresolved risks, total-cost assumptions, deployment/maintenance responsibilities, and the tradeoffs.
6. Present a recommendation with credible alternatives and obtain explicit Human PM approval before selecting an architecture or beginning implementation.

## 7. External technical references

- Microsoft Support, [Import, link, or move data to SharePoint](https://support.microsoft.com/en-us/access/import-link-or-move-data-to-sharepoint): Access can link to SharePoint lists; Microsoft warns against opening Access database files directly from OneDrive or a SharePoint document library for multi-user use.
- Microsoft Support, [Work offline with tables linked to SharePoint lists](https://support.microsoft.com/en-us/access/work-offline-with-tables-that-are-linked-to-sharepoint-lists): offline edits are synchronized and conflicts may need resolution; routine offline operation is not assumed for this project.
- Microsoft Learn, [Power Apps licensing FAQ](https://learn.microsoft.com/power-platform/admin/powerapps-licensing-faq) and [Licensing overview](https://learn.microsoft.com/en-us/power-platform/admin/pricing-billing-skus): app capabilities and user access depend on applicable use rights; verify the actual entitlement before retaining Power Apps as a no-extra-cost option.
- Microsoft Support, [Create list relationships using lookup columns](https://support.microsoft.com/en-us/sharepoint/lists/data-and-lists/create-list-relationships-by-using-lookup-columns): SharePoint list relationships have supported-column and scale considerations that should inform the proposed data model.

These references establish platform considerations, not that any candidate meets this project's requirements.
