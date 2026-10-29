> **Status notice — 2026-10-29:** This architecture evaluation was performed against the former broader inventory-management baseline, including calculated stock balances and requisition support. It is historical evidence only; it is not an architecture selection and must not be treated as an evaluation of the narrowed scope. Current scope excludes redesigning the existing inventory tally process and splits work into Phase 1 cadet status followed by Phase 2 transaction entry. Re-evaluate options only after the relevant phase requirements are approved. See [Project Scope](../PROJECT-SCOPE.md).

# Technical Architecture Alternatives — Evaluation 0.1

**Status:** Evaluation in progress. No architecture or implementation has been approved.
**Scope:** Compare credible architectures against the Human-PM-approved behavioral baseline and the confirmed cost, device, and maintenance constraints.

## 1. Confirmed constraints

- Team members can use Windows computers.
- Microsoft Access desktop is installed and available to the team.
- Microsoft 365 / SharePoint is available.
- Internet access is reliable during normal operations.
- **New hard constraint (Human PM):** exclude options that require an ongoing technical maintainer. The stakeholder/team must not be responsible for maintaining custom code, APIs, server infrastructure, or complex app logic. Ordinary operational administration (records, catalog entries, requirements, permissions through standard controls) may still be necessary.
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
| S4 | Correct a prior transaction | Record compensating correction/reversal entries, with reason and original-transaction reference where practical; add the intended correct transaction when needed; all affected balances reflect the complete ledger | Ledger correction semantics, recalculation/reconciliation, auditability, and failure recovery; editing originals and dedicated deletion workflows are out of scope |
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

This is a candidate model, not an approved schema. It would reduce duplicated balance writes, but it introduces questions about how balances are queried and recalculated after compensating correction entries, how pending quantities are represented, and whether SharePoint query behavior and scale remain acceptable.

**Exchange-specific caveat:** the approved behavior calls for two separate transaction records. A return without a replacement issue is a valid outcome when no replacement is physically issued, so the design must not force the two legs to occur as one indivisible business action. However, if both physical movements occur and saving the second record fails, the system needs a practical recovery path and must not silently imply that both movements were recorded. A shared exchange reference may help link the legs, but by itself it does not guarantee both records exist.

This pattern may improve feasibility for a SharePoint-backed design, but it is not evidence that the design will meet consistency, security, or performance needs. The data model and recovery behavior must be reviewed before a proof of concept.

### 4.4 Power Apps is not an automatic consistency fix

Replacing the Access interface with Power Apps would simplify browser deployment, but keeping SharePoint Lists as the data store would not remove the underlying multi-write transaction limitation. It also introduces licensing verification and delegation requirements. Thus Option B should not be preferred solely because it is browser-based.

## 5. Important design question: authoritative data and consistency

The architecture should distinguish the authoritative transaction history from any displayed or cached balances.

A candidate design may calculate stock and holdings from recorded movements, or maintain derived balances with a controlled reconciliation/rebuild mechanism. Neither approach is selected yet. Whichever is evaluated must define how compensating correction entries, duplicate records, partial failures, and pending unserviceable returns affect the results.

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


## 9. Expanded architecture landscape — options and data-flow diagrams

**Purpose:** Explain the potentially feasible architecture shapes before choosing a technology. This section broadens the earlier shortlist; it does not select an architecture or authorize a proof of concept. The user's PostgreSQL + API background is a teaching reference, not a requirement to reproduce that stack.

All options must satisfy the approved behavioral baseline and constraints: Windows-compatible team access, existing Microsoft 365/SharePoint, reliable internet during normal operations, no additional licensing/hosting cost, and minimal IT support. A "central data store" means one authoritative source; local interfaces or cached display data do not become separate authorities.

### Option 1 — Microsoft Lists / SharePoint Lists directly

**Shape:** Team members use Lists' built-in forms, views, and filters. The SharePoint lists are the central data store; there is no separately built application or API.

```mermaid
flowchart TD
    U[Team member] --> UI[Microsoft Lists form or view]
    UI --> V[SharePoint validates supported field rules and permissions]
    V --> DB[(Central SharePoint Lists)]
    DB --> R[Views show saved transactions and records]
    R --> U
```

**Advantages:** Lowest custom-code and deployment burden; native sign-in and permissions; data is already in the cloud.

**Limitations:** This may not express the required workflows and cross-record calculations cleanly. Current stock, per-cadet holdings, pending unserviceable returns, requirements-versus-holdings, and safe correction behavior may require more logic than native forms/views provide. Do not assume list formulas alone are enough.

**Assessment:** Feasible as a baseline or fallback if a requirements-based prototype demonstrates that the required calculations and controls can be maintained without fragile manual steps. Otherwise too limited.

### Option 2 — Power Apps + SharePoint Lists (optionally Power Automate)

**Shape:** Power Apps supplies guided forms and screens; SharePoint Lists remain the central data store. Power Automate may handle notifications or supporting automation, but should not be assumed to provide a database transaction.

```mermaid
flowchart TD
    U[Team member in browser or Teams] --> APP[Power Apps interface]
    APP --> VAL[Validate input and select operation]
    VAL --> SP[SharePoint Lists API]
    SP --> DB[(Central SharePoint Lists)]
    DB --> Q[App reads saved records and derives displayed stock / holdings]
    Q --> U
    SP -. write error .-> REC[Show failure and offer a safe retry or recovery path]
    REC --> U
```

**Advantages:** Guided user experience and central app distribution; likely less custom code than a fully custom web app.

**Limitations:** Confirm the exact license and standard-connector rights for all users. SharePoint multi-write operations are not all-or-nothing; error handling and recovery must be designed. Every inventory/holdings query must be checked for delegation and correctness as history grows.

**Assessment:** Plausible only if licensing is covered and the data model/recovery behavior passes the required scenarios. Power Apps is an interface builder, not a fix for the underlying SharePoint data-store limitations.

### Option 3 — Access desktop front end + SharePoint Lists

**Shape:** Each team member runs Access locally. Access forms and queries connect to central SharePoint Lists; the Access file itself is not the shared database.

```mermaid
flowchart TD
    U[Team member on Windows] --> A[Local Access application]
    A --> SP[Linked SharePoint Lists]
    SP --> DB[(Central SharePoint Lists)]
    DB --> SP
    SP --> A
    A --> U
```

**Advantages:** Uses installed Access desktop; familiar forms, queries, and reports.

**Limitations:** Microsoft warns about distributing copies of Access front ends containing linked SharePoint lists because linked-table connection information is unencrypted and may be tampered with. A supported secure deployment/permission pattern must be demonstrated. Multi-record writes remain non-transactional at the SharePoint layer. Never use a live Access database file in OneDrive/SharePoint as a shared multi-user database.

**Assessment:** Do not advance unless a secure, supportable deployment method and consistency/recovery design are established.

### Option 4 — Custom SharePoint Framework (SPFx) web app + SharePoint Lists

**Shape:** A custom TypeScript/JavaScript web interface is deployed as a SharePoint web part. It uses the signed-in user's SharePoint context and SharePoint APIs. This resembles a custom client application, but SharePoint provides the hosting surface and data API; there is no separate custom API server.

```mermaid
flowchart TD
    U[Team member in browser] --> PAGE[SharePoint page with custom SPFx app]
    PAGE --> AUTH[Microsoft 365 identity and SharePoint permissions]
    PAGE --> API[SharePoint REST API]
    API --> DB[(Central SharePoint Lists)]
    DB --> API
    API --> PAGE
    PAGE --> U
```

**Advantages:** Flexible, tailored interface; avoids a separate app-hosting service and custom API server; can use familiar web-development concepts.

**Limitations:** Requires development, tenant approval/deployment, secure authorization, and a maintainer for custom code. The data store is still SharePoint Lists, so its query and multi-write consistency limits remain. Client-side code alone cannot create atomic database transactions.

**Assessment:** Technically plausible if SharePoint is the required hosting/data environment and the team can maintain the code. It is not necessarily lower-maintenance than Power Apps.

### Option 5 — Power Apps + full Microsoft Dataverse

**Shape:** Power Apps provides the interface; full Dataverse stores related records and provides server-side business logic and richer data integrity capabilities. Multi-record operations that must succeed or fail together need to be implemented as a server-side transactional operation, not merely as two unrelated client writes.

```mermaid
flowchart TD
    U[Team member] --> APP[Power Apps interface]
    APP --> CMD[Submit one business operation]
    CMD --> LOGIC[Dataverse server-side logic / transactional operation]
    LOGIC --> DB[(Central Dataverse tables)]
    DB --> LOGIC
    LOGIC --> APP
    APP --> U
```

**Advantages:** Relational data model, managed identity/security, and more capable server-side rules. Dataverse documents transaction support for grouped operations when invoked through the appropriate server-side mechanism.

**Limitations:** Full Dataverse and associated app capabilities may require premium licensing or capacity not included in the assumed education plan. Exact rights and cost must be verified before this remains a zero-cost candidate. Some transactional approaches require more specialized Power Platform development than simple low-code forms.

**Assessment:** Architecturally attractive, but currently conditional on proving that the required licensing and capacity are already covered.

### Option 6 — Custom web app + API + Azure SQL Database

**Shape:** This is closest to the user's familiar PostgreSQL + API model. A browser app calls an authenticated API; the API validates the operation and performs database work; Azure SQL is the central relational database.

```mermaid
flowchart TD
    U[Team member in browser] --> WEB[Web app]
    WEB --> AUTH[Microsoft Entra ID authentication]
    AUTH --> API[API service]
    API --> VAL[Validate business rules and units]
    VAL --> TX[Execute database transaction]
    TX --> DB[(Central Azure SQL Database)]
    DB --> TX
    TX --> API
    API --> WEB
    WEB --> U
```

**Advantages:** Familiar separation of interface, business logic, and relational database; server-side validation; SQL transactions can coordinate changes to related rows. This offers the clearest path to enforce multi-record invariants.

**Limitations:** Requires cloud-resource setup, identity/security configuration, deployment, monitoring, backups, and a named owner. A Microsoft 365 education license does not itself prove that Azure hosting is covered. Azure SQL's current free offer has monthly limits and explicitly has no SLA; Microsoft recommends it primarily for development/proof-of-concept use. Free quotas and student credits must not be treated as guaranteed organizational production hosting.

**Assessment:** A strong technical fit if the detachment or institution has an authorized, sustainable Azure subscription/service and accepts the support responsibility. Do not select it on the assumption that "Azure has a free tier" guarantees zero-cost, supported production operation.

### Option 7 — Access front end + an already-available SQL Server/Azure SQL service

**Shape:** Access remains the desktop UI, but data lives in an existing central SQL database service rather than in an Access file or SharePoint Lists.

```mermaid
flowchart TD
    U[Team member on Windows] --> A[Access front end]
    A --> DBAPI[Database connection with authorized identity]
    DBAPI --> DB[(Central SQL Server / Azure SQL)]
    DB --> DBAPI
    DBAPI --> A
    A --> U
```

**Advantages:** Combines the installed Access UI with a relational server capable of enforcing constraints and transactions. Avoids building a custom web UI/API if Access is sufficient.

**Limitations:** No existing qualifying SQL service or support owner has been confirmed. Direct database connectivity, credentials/identity, schema deployment, front-end updates, backups, and permissions still need a supported plan. Creating a new paid service would violate the current constraint.

**Assessment:** Keep only if an already-covered service and an appropriate owner are confirmed.

### Nearby approaches screened out or not treated as durable candidates

- **An active shared Access database file stored in OneDrive/SharePoint:** not a supported substitute for a central multi-user database; concurrent opening can produce local copies and unexpected behavior.
- **Dataverse for Teams for a new system:** do not invest in a new solution on this basis. Microsoft's current lifecycle notice says creation of new Dataverse for Teams environments ends November 15, 2026, with later suspension/decommissioning of existing environments. Full Dataverse would need separate licensing verification.
- **Excel workbook on SharePoint/OneDrive:** possible for a very small manual tracker, but not a strong fit for this approved scope's linked catalog, movement history, derived holdings, pending disposition, correction behavior, and reliable multi-user updates. It should not be promoted as a database architecture without evidence that the required behavior can be met.
- **A private/student Azure subscription or expiring credit as the only production host:** not a durable organizational service unless the institution explicitly owns and supports the subscription and its continuing eligibility/cost.

## 10. Cross-option interpretation and evaluation plan

These options vary along three independent dimensions:
1. **Interface:** native Lists, Power Apps, Access, or custom web app.
2. **Data store:** SharePoint Lists, full Dataverse, or SQL Server/Azure SQL.
3. **Business-logic location:** mostly interface-side, automation, or server-side transactional logic.

Do not compare interfaces as if they were databases. The key architecture choice is the combination of data store and business-logic location; the interface can be selected separately where compatible.

For each remaining candidate, evaluate scenarios S1–S10 in Section 3. In particular:
- A serviceable exchange remains two separate business records; when both physical legs occur, failure to record one must be detectable and recoverable without silently claiming both were recorded.
- Compensating correction entries must produce balances consistent with the complete ledger; the design must recover from partial or failed correction operations. Direct editing and dedicated deletion workflows are not required.
- Pending unserviceable returns must remain excluded from available stock until recorded repair/disposal outcomes resolve them.
- Derived balances must be correct for the full dataset, not merely the first page or a client-side subset.
- Confirm license entitlements, tenant permissions, hosting costs, backup/restore, onboarding, and who owns the solution after the current maintainer leaves.

**No option is selected.** Next step is to narrow the candidates based on actual tenant entitlements and operational ownership, then recommend a minimal synthetic-data proof of concept only if documentation leaves a material question unresolved. Explicit Human PM approval is required before that proof of concept or any implementation.


## 11. Candidate elimination based on the no-technical-maintainer constraint

The Human PM clarified that options requiring an ongoing technical maintainer should be eliminated; the system must not depend on the stakeholder maintaining its technical internals.

### Eliminated from the current shortlist

- **Option 3 — Access + SharePoint Lists:** custom Access forms/queries and a secure linked-table deployment pattern would create a technical support burden; previously identified security/deployment concern is unresolved.
- **Option 4 — Custom SPFx web app + SharePoint Lists:** custom code, tenant deployment, and ongoing code ownership require a technical maintainer.
- **Option 5 — Power Apps + full Dataverse:** although Microsoft manages the platform, a tailored app and its server-side logic still need an app owner capable of maintaining configuration/logic, and the required licensing is unconfirmed. Exclude under the current strict maintenance constraint unless later evidence shows the needed behavior is delivered as a supported standard product with no custom logic to maintain.
- **Option 6 — Custom web app + API + Azure SQL:** custom code, API hosting, database administration, deployment, monitoring, and security require technical ownership.
- **Option 7 — Access + SQL Server/Azure SQL:** database service administration and front-end deployment require a technical owner; no existing supported SQL service has been confirmed.

### Not automatically accepted

- **Option 2 — Power Apps + SharePoint Lists:** a custom Power App is still a maintained software artifact. Do not treat it as maintenance-free just because Microsoft hosts the platform. Exclude the custom-app form for now. It could be reconsidered only if a minimal, supported configuration can satisfy the requirements without bespoke logic and with a clear nontechnical ownership/repair path.
- **Option 1 — Native Microsoft Lists / SharePoint Lists:** remains the only current candidate from the original seven that does not inherently require custom software maintenance. It is **not yet shown to satisfy the approved behavioral baseline**. Native lists/views/standard validation may not support all required calculations and recovery behavior robustly enough. This must be tested against the requirements before accepting it.

### Important feasibility conclusion

The new constraint may reveal that **none of the current options has yet been proven both fit-for-purpose and free of technical-maintenance dependence**. Do not relax the inventory correctness requirements or quietly introduce fragile manual workarounds merely to make native Lists appear feasible.

If native Lists cannot meet the approved behavior without custom logic, the next step is to identify whether the institution already provides a supported, managed inventory/business application or service that the team can use at no additional cost. A vendor-managed product would shift software maintenance to its provider, but licensing, data handling, and fit would need verification. Do not assume such a product exists or is free.

### Evaluation rule going forward

For every remaining candidate, ask:
1. Who fixes it if the workflow stops working or a platform change breaks it?
2. Does that person need programming, database, or Power Platform expertise?
3. Can normal catalog, requirements, and user administration be done through supported configuration?
4. Is the service supported and available at no additional cost for the expected lifetime?
5. Can it satisfy the approved behavior without unreliable manual reconciliation?

No architecture is selected. The immediate question is whether native Lists can meet the requirements without creating technical-maintenance obligations; if not, search for an already-covered, vendor-supported application rather than automatically building a custom one.


## 10. Updated correction scope — compensating ledger entries

On 2026-10-28, the Human PM approved correcting inaccurate transactions by adding compensating correction/reversal entries rather than editing the original. Each correction must include a reason and reference the original transaction where practical; if needed, the intended correct transaction is recorded separately. The transaction model must support the required compensating movement without misclassifying the underlying business event. All affected balances must reflect the complete ledger, including the original and correction entries.

Architecture evaluation and any future prototype must test correction entries across item identity, cadet holdings, units, and partial/failure paths. Direct editing of existing transactions and dedicated duplicate-deletion workflows are out of scope. Duplicate records and accidental platform-level deletion remain risks; consider permissions, operating procedures, and recovery expectations without treating deletion support as a required capability.


## 12. Architecture evaluation checkpoint — no currently qualified candidate

**Evaluation finding (2026-10-28):** Under the current hard constraints, no candidate has been demonstrated to satisfy both the approved behavioral baseline and the requirement that the stakeholder/team have no ongoing technical-maintenance responsibility.

- **Native Microsoft Lists / SharePoint Lists:** remains the only current candidate that does not inherently introduce custom software maintenance, but documentation does not establish that native forms, views, and supported list features can correctly derive the required balances and unmet needs, track pending unserviceable quantities, and apply correction/disposal effects without fragile manual reconciliation. It is unproven, not accepted.
- **Power Automate or custom Power Apps logic:** may implement some missing behavior, but introduces maintained workflow/application logic. The fact that Microsoft hosts the service does not eliminate responsibility for diagnosing, repairing, and adapting the custom configuration. It is not an acceptable workaround under the current constraint unless a supported nontechnical ownership and recovery model is demonstrated.
- **Access + SharePoint, custom SPFx, custom API/database, and Access + SQL:** remain excluded or blocked because of the previously documented maintenance, security/deployment, service-availability, cost, or consistency concerns. No existing institution-supported SQL service or local network share has been confirmed.
- **Existing vendor-supported inventory/business application:** is the next candidate class to investigate, but no such service has been confirmed available under the institution's existing entitlements.

**Conclusion:** There is currently no evidence-backed architecture recommendation. Do not proceed with a custom proof of concept or extend the SharePoint/Power Automate prototype as though it were a viable solution; that prototype contains custom automation and cannot validate the no-technical-maintainer constraint.

**Next evidence-gathering step:** Ask the institution's appropriate IT/service owner or ROTC administration whether an inventory, asset-management, or business application is already provided and supported at no additional cost for this team. For any candidate identified, confirm: (1) availability and user entitlement, (2) named vendor/institution support and ownership after the current team leaves, and (3) whether its standard configuration can satisfy scenarios S1–S10, especially correction, multi-balance effects, pending unserviceable returns, and recovery from interrupted operations.

If no supported application is available, return to the Human PM with the constraint conflict and evidence. Do not silently weaken inventory correctness, introduce custom logic, or assume a paid service is covered. This checkpoint is an evaluation finding, not an architecture selection or implementation authorization.


## 13. Native Microsoft Lists feasibility finding — cross-row calculations block full baseline

**New evidence (2026-10-28):** Human PM confirmed that the uniform room team has Microsoft 365 accounts with access to SharePoint Online and Microsoft Lists.

Microsoft's documented calculated-column behavior is a material constraint: calculated columns operate on the current row and cannot reference another row or columns in another list; lookup fields are not supported in calculated-column formulas. Grouped view totals can display sums but are view-level summaries, not stored values that other calculated columns can consume. Sources:
- Microsoft Support, [Examples of common formulas in lists](https://support.microsoft.com/en-us/sharepoint/lists/data-and-lists/examples-of-common-formulas-in-lists)
- Microsoft Support, [Create list relationships by using lookup columns](https://support.microsoft.com/en-us/sharepoint/lists/data-and-lists/create-list-relationships-by-using-lookup-columns)
- Microsoft Learn Q&A, [Calculations in list](https://learn.microsoft.com/en-us/answers/questions/5870118/calculations-in-list)

**Impact:** Native Lists can store a transaction ledger and show grouped sums in views, but the documented native calculated-column feature cannot by itself maintain stored running balances or calculate unmet requirements across transaction rows, inventory rows, and cadet holdings. A view-only grouped sum may be useful for a limited report, but it does not demonstrate the complete approved workflow, including correction effects across three balance categories, pending unserviceable quantities, disposal status, and actionable unmet-needs comparisons.

**Assessment update:** Access to Microsoft 365 is confirmed. Native Lists remains useful as a record store and simple reporting tool, but is **not demonstrated to be a complete standalone solution** for the approved baseline using native list features alone. Do not attempt to bridge this limitation with custom Power Automate/Power Apps logic unless the Human PM explicitly revisits the no-technical-maintainer constraint.

**Next step:** Ask the institution's IT/service owner or ROTC administration whether a supported inventory/business application is available under existing entitlements. If not, present the verified constraint conflict to the Human PM. No architecture selection or implementation is authorized by this finding.
