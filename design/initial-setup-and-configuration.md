> **Status notice — 2026-10-29:** This setup guide belongs to the former broader inventory-management baseline and is not an active implementation instruction for the narrowed scope. In particular, its procedures for establishing starting inventory balances and configuring stock calculations must not be interpreted as a requirement to redesign inventory tallies. Revisit setup and configuration only after the requirements for the relevant workstream are approved. See [Project Scope](../PROJECT-SCOPE.md).

# Initial Setup and Configuration — Approved Baseline 0.2

**Status:** Setup/configuration baseline approved by Human PM on 2026-10-27; solution-neutral setup guidance. This document separates one-time initialization and infrequent reference-data maintenance from recurring operational behavior. It intentionally uses written procedures and validation rules rather than flowcharts.

## Purpose and boundary

Complete these activities before relying on the system for day-to-day inventory movements and cadet equipment-needs comparisons. The physical audit and creation or approval of external standards remain outside the system boundary. The system receives, interprets, validates, and makes the supplied information reviewable; it must not silently invent missing business rules.

## Recommended setup sequence

1. Establish the equipment catalog and define a unit of measure for every equipment variant.
2. Load and validate the documented quantity conventions.
3. Load and validate the documented transaction categories and their effects.
4. Load and validate the authoritative cadet-level equipment requirements.
5. Complete the external physical inventory audit, then establish starting recorded stock balances from its confirmed results.
6. Review the interpreted configuration and starting balances before relying on them operationally.

This is a dependency-oriented sequence, not a commitment to any particular import format, interface, or technology. If a source is incomplete or ambiguous, resolve it with the responsible source rather than guessing.

## 1. Define quantity conventions

**Human PM direction:** the stakeholder can supply quantity conventions externally as system input. The system consumes the supplied conventions; it does not invent or approve them. Transaction categories are a separate matter and are not assumed to come from the same source.



### Candidate quantity-convention rules
- Quantity conventions are supplied externally by the stakeholder; the system receives and interprets them.
- Conventions must identify the applicable equipment variant and counting unit clearly enough to record and compare quantities consistently.
- Missing, ambiguous, conflicting, or catalog-incompatible conventions are clarified rather than guessed.
- Interpreted conventions are available for review before being relied upon in transactions, holdings, stock balances, or requisition calculations.
- External source format, update cadence, and approval authority remain open.

## 2. Define transaction categories and effects

**Human PM direction:** the stakeholder can provide existing external documentation defining transaction categories and their effects as system input. The system receives and interprets those rules; it does not invent or approve them.



### Candidate transaction-category rules
- Transaction categories and their intended effects are supplied through stakeholder-provided external documentation.
- The system receives and interprets documented categories and effects rather than inventing them.
- Missing, ambiguous, conflicting, or behaviorally incompatible rules are clarified with the responsible source instead of guessed.
- Interpreted category rules are available for review before being relied upon to change recorded inventory or cadet holdings.
- External source format, update cadence, and approval authority remain open.

## 3. Add an equipment variant when needed

**Scope decision from the Human PM:** the current catalog workflow adds new equipment variants only. Editing existing variants is not in scope. Each variant has its own unique item number and is treated as a distinct equipment item for inventory and holdings. Related-variant links may be recorded as internal catalog information, but substitution recommendations or decisions are outside current scope.



### Candidate catalog rules

- Each equipment variant has a unique item number and is tracked separately from other variants, including variants that differ only by size or another attribute.
- A new variant has a description and a defined unit of measure before it is used in inventory transactions.
- Potential duplicate or conflicting entries are resolved before adding the new variant.
- A new variant may be linked internally to related variants. This relationship does not merge item identities, stock balances, or cadet holdings.
- Substitution rules are agreed by the team ahead of time, but implementing or enforcing those rules is outside the current scope.
- The current catalog workflow does not edit existing variants. How to correct a mistaken existing catalog entry remains a separate unresolved data-correction question.
- Authorization for adding variants and defining units, and the source of unit conventions, remain open.

## 4. Establish starting inventory balances

**Scope decision from the Human PM:** the physical inventory audit is an existing uniform-room activity outside the system boundary. The system receives the starting quantities produced by that audit, validates that each quantity is associated with the correct equipment variant and unit, and establishes reviewable starting balances.



### Candidate starting-balance rules

- The physical audit itself is performed by the uniform room team and is outside the system's behavioral boundary.
- The system receives a starting quantity for each equipment variant.
- Each quantity must be associated with the correct unique item number and the variant's defined unit of measure.
- Missing, ambiguous, or mismatched quantities must be clarified before a starting balance is established.
- Established starting balances are available for review.
- This flow does not yet specify import format, who authorizes initial balances, or how later changes to an established starting balance are handled.

## 5. Load authoritative equipment requirements

**Scope assumption from the Human PM:** an existing authoritative document provides the equipment standard. Creating or approving that external standard is outside the system boundary. The system receives and interprets the standard so requirements can be used in later holdings and outstanding-needs workflows.



### Candidate requirements rules

- The authoritative equipment standard exists outside the system and is provided to it.
- The system interprets the standard as requirements associated with a cadet level, equipment variant, required quantity, and the variant's defined unit of measure.
- Missing, ambiguous, or mismatched requirements must be clarified rather than silently treated as zero or as a different item.
- Interpreted requirements are available for review before being relied upon to determine expected holdings or outstanding needs.
- The source document's file format, update cadence, and technical import method remain open; no particular implementation is selected here.
- Creating, approving, or governing the external standard is outside the current system boundary.

## Unresolved setup and configuration questions

- What is the authoritative unit of measure for every item variant, especially pairs and sets?
- What source documents define transaction categories and their effects, and how will they be supplied and interpreted?
- Which source is authoritative for cadet identity, level, applicable requirements, and authorized requirement changes?
- Who authorizes new catalog variants and units?
- How should incorrect existing catalog data be handled when editing existing variants is out of scope?
- How can new or changed requirement entries be maintained independently of catalog additions?
- Who authorizes initial balances, and how can an erroneous starting balance later be corrected without creating inconsistent records?

## Relationship to day-to-day operations

After setup, recurring inventory movements and ongoing cadet needs are covered in [Behavioral Flow](behavioral-flow.md). The setup procedures define the reference information those operational flows rely on; they do not replace the operational validation, transaction, or correction rules.
