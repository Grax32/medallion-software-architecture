# Project conventions and provisional model

## Initialize only when requested

MSA does not require filesystem storage. Inspect an existing store, source-of-truth rules, approval conventions, and artifact identifiers first. Preserve them when workable. A repository may use `.msa/bronze`, `.msa/silver`, `.msa/gold/desired`, `.msa/gold/actual`, `.msa/reconciliation`, `.msa/evidence`, and `.msa/tasks`; these paths are illustrative.

For a new, small project without conventions, offer the bundled JSON format as a guided starting point. Copy `../assets/project.msa.json` into the user-selected project location without overwriting existing data. Fill in project identity, scope, authority, and application revision. An empty store provides no coverage or compliance evidence. Record unresolved authority as unknown and keep desired properties proposed until the authorized decision is available. Do not infer that the reference conversation approved a particular application's requirements.

## MSA model

- **Bronze:** original stakeholder or source material and provenance, including contradictory or superseded material.
- **Silver:** interpreted knowledge, terminology, candidate requirements, conflicts, and questions traced to Bronze.
- **Gold Desired:** authorized required properties, traced to Silver decisions.
- **Gold Actual:** evidence-backed observed or inferred application properties.
- **Application:** code, configuration, deployed behavior, and execution environment, identified by revision and scope.
- **Discrepancies:** differences or uncertainties at a specific boundary and pair of revisions.
- **Tasks:** work derived from discrepancies, never independent requirement authority.
- **Evidence:** scoped observations with methods, results, revisions, and limitations.

Desired and Actual share a specification metamodel, not authority. Gold can express behavior, interfaces, data constraints, security properties, operational qualities, or other required properties. Formalization need not mean mathematical notation; choose a form that supports a meaningful check.

## Optional JSON format, version 0.1

The source conversation leaves the Gold metamodel unresolved. This bundle supplies a minimal experimental format. Evolve it through explicit decisions and migrations; do not present it as a universal standard.

`../assets/project.msa.json` is an empty starter. `../assets/example.msa.json` is a fictional worked example. The schema is `../assets/project.schema.json`. Paths resolve from this reference file.

The bundle holds `format_version`, project metadata, and an `artifacts` list. Each artifact has a stable `id`, positive integer `revision`, `kind`, `title`, and `status`. Increment revisions on substantive changes; preserve history in the project's revision system rather than silently erasing earlier sources. IDs are unique in the current bundle. Bronze content is preserved inline, or by an immutable locator with a retrievable snapshot/digest; a mutable URL alone is insufficient preservation.

References have `id` and `revision`, pinning the artifact consulted. `source_refs` trace interpretation or desired properties upstream. `evidence_refs` connect Actual specifications to evidence. Discrepancies identify involved records with `subject_refs`; tasks use `discrepancy_refs`. Evidence identifies the application with `application_revision`, `scope`, `method`, `result`, `locator`, `limitations`, and an ISO 8601 `observed_at`. Evidence locators identify inspectable output, never invented test results.

| Kind | Additional fields |
| --- | --- |
| `bronze` | `origin`, `captured_at`, `content`, `source_revision` |
| `silver` | `statement`, `epistemic_state`, `source_refs`, `open_questions` |
| `specification` | `plane` (`desired` or `actual`), `scope`, `predicate`, `verification_method`, `epistemic_state`, `source_refs`, `evidence_refs`, `decision` |
| `evidence` | `application_revision`, `scope`, `method`, `result`, `locator`, `observed_at`, `limitations` |
| `discrepancy` | `boundary`, `subject_refs`, `finding`, `classification`, `resolution`, `dedup_key` |
| `task` | `discrepancy_refs`, `action`, `acceptance`, `dedup_key` |

Statuses: Bronze `captured`/`superseded`; Silver `draft`/`resolved`/`superseded`; specifications `proposed`/`active`/`superseded`; evidence `recorded`/`superseded`; discrepancies `open`/`resolved`/`superseded`; tasks `proposed`/`ready`/`in_progress`/`done`/`cancelled`.

`epistemic_state` is `fact`, `inference`, `assumption`, or `unknown`. An approved desired property uses `fact` to describe the recorded decision, not observed application behavior. `decision` names its authority and rationale; it is required for an active desired property. Evidence results are `supports`, `refutes`, `inconclusive`, or `conflicting`, relative to the recorded scope and method. Only substantive interpretation can establish which property an observation supports.

Boundaries are `interpretive`, `specification`, `conformance`, and `observational`. Classifications are `mismatch`, `missing`, `ambiguous`, `conflicting`, `unknown`, and `stale`. `resolution` is a proposed action or recorded resolution, not proof of closure. A discrepancy's stable `dedup_key` identifies its boundary, property or topic, and scope; revision changes update its assessment rather than create duplicate open work. Task keys also include the corrective action. Reopen or supersede records deliberately when findings change.

The validator rejects broken references, wrong layer links, duplicate active work keys, and invalid record shapes. Stale pins warn that reassessment is needed; they do not imply noncompliance. It cannot validate external history, truth, source authenticity, decision authority, evidence applicability, or semantic equivalence. Projects needing historical-only references should use a revision-aware store rather than weakening integrity checks on this current-snapshot bundle.
