# Medallion Specification Architecture

MSA means **Medallion Specification Architecture**. The former `medallion-software-architecture` directory name is historical.

The reusable [skill](../msa-skill/msa/SKILL.md) and its [project model](../msa-skill/msa/references/project-model.md) describe the methodology:

| Representation | Purpose |
| --- | --- |
| Bronze | Original source material, provenance, revisions, and contradictions |
| Silver | Interpretations and candidate requirements traced to Bronze, with assumptions and decisions visible |
| Gold Desired | Authorized required properties traced to Silver decisions |
| Gold Actual | Observed or inferred properties supported by scoped, revision-specific evidence |
| Application | Code, configuration, and execution environment identified by revision and scope |

CLR compares four boundaries: Bronze ↔ Silver, Silver ↔ Gold Desired, Gold Desired ↔ Gold Actual, and Gold Actual ↔ Application. Missing evidence remains unknown. Tasks derive from discrepancies; task completion does not establish conformance. Desired and Actual share a property model but have distinct sources of authority.

## Deliverable boundaries

The skill is reusable methodology and tooling. Its JSON schema is a provisional local convention, not a mandatory MSA standard.

The book is a separate editorial project with its own blueprint, desired properties, manuscript, and generated publications. Preserve its identifiers and distinguish illustrated examples from executed evidence.

The ticketing application is a separate software project under `examples/trouble-desk/`. Its `docs/m/` files retain their original meaning and paths relative to the example. Their older documentation model groups progress and implementation evidence into a Gold desired view. This merge preserves those documents without declaring that model reconciled with the skill.

## Pending reconciliation

Before presenting the ticketing project as the book's executable companion, map its source intent and requirements to the book's examples, resolve differences through explicit decisions, and establish evidence against named revisions. Preserve the distinction between required behavior, implementation observations, evidence, discrepancies, and delivery tasks. Existing implementation reports and manuscript examples do not establish current conformance by themselves.
