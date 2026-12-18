# Continuous Layer Reconciliation

“Continuous” describes repeatable reconciliation throughout development. It does not authorize scheduling, watchers, or background writes.

## Boundaries

| Boundary | Compare | Typical corrective output |
| --- | --- | --- |
| Interpretive | Bronze ↔ Silver | Clarification, restored source meaning, revised interpretation |
| Specification | Silver ↔ Gold Desired | Decision request or proposed property correction |
| Conformance | Gold Desired ↔ Gold Actual | Discovery, implementation, verification, requirements decision proposal |
| Observational | Gold Actual ↔ Application | New observations, refreshed properties, evidence correction |

Read the affected layer workflow when an action requires capture, formalization, or discovery. For a health assessment, cover all four boundaries and identify absent or unassessed layers. For a targeted request, stay within relevant topics and report adjacent blockers without expanding into unrelated work.

## Compare meaning and coverage

Establish source and application revisions before comparing. Match properties by meaning, scope, conditions, units, and exceptions rather than text or ID equality. A renamed property can agree; similarly named properties can differ. Trace both directions to find omissions and unsupported additions. Missing Desired means unspecified behavior, not automatically a defect. Missing Actual or absent evidence means discovery is needed, not automatically a mismatch.

Classify findings as mismatch, missing material, ambiguity, conflict, unknown, or stale evidence. A supported match requires no implementation task. Preserve unassessed topics and incompatible scopes rather than treating them as matches. Distinguish a directly observed contradiction from inferred noncompliance.

For each discrepancy, record boundary, affected identifiers and revisions, scope, finding, supporting evidence, classification, proposed resolution, and any required decision authority. Consult existing discrepancies and tasks by topic and scope before creating work. Refresh an existing finding or reopen it when appropriate; repeated reconciliation of unchanged inputs should create no duplicate work.

## Choose the correction

The layer needing correction depends on evidence and authority, not a fixed rule that downstream always changes. Bronze may need an additional stakeholder correction; Silver may misinterpret it; Gold Desired may lack an authorized exception; Actual may be stale; the application may violate an active property. Do not revise desired state simply because the application differs.

Return scoped outcomes: supported matches, supported mismatches, unknown or unassessed properties, stale evidence, and decisions needed. Use counts only with an explicit denominator and assessed scope. No unsupported “100% compliant” claim based on a small test set. A project can have zero confirmed mismatches and significant unknown coverage.
