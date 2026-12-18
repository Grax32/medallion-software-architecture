# Developing Software with AI — Gold Desired book specification
**Revision 1.0 | 2026-12-16 | Editorial MSA**

## 1. Scope and authority

Product: a 90-page practical guide to developing software with AI using the Medallion Specification Architecture (MSA) skill. This is the desired content and publication specification, not the manuscript. It is designed to be usable independently by a writing agent, with explicit source references for reconciliation.

The user approved proceeding from the Silver blueprint to Gold formalization in the current conversation (“let's do that”). This authorizes formalization of the guide's stated scope and requirements grounded in the skill. It does not individually settle the blueprint's open editorial choices. The user retains decision authority. Proposed properties can be used for reversible drafting, but must not be presented as approved release requirements.

### Source register and pins

| Source | Revision / locator | Relevant scope |
|---|---|---|
| B-01 | User request, December 16, 2026: “Let’s use the msa skill to design a 90 page guide to developing software with AI and the msa skill” | Subject, length, skill usage |
| B-02 | User MSA skill, SKILL.md and references, consulted December 16, 2026; no published edition identifier exposed | Concepts, procedure, constraints |
| B-03 | Current conversation: user approved formalizing the Silver plan into Gold Desired | Authority to formalize |
| Silver | Developing Software with AI - Book Blueprint.md, Library ID libfile_d86be7ada2d48191a0f0cff17417b469, version 0, editorial draft 0.1; 174 lines inspected | S-01–S-07, G-01–G-08 (candidate properties), page budget, spread plan, example and prompts |

The skill is the methodological source, not external independent validation of MSA. The blueprint is the interpreted editorial source; retain it unchanged. The existing G-01–G-08 identities are preserved below. New properties refine the existing intent and trace to identified Silver sections. The Gold property model is an editorial convention for this project, not a claim that MSA defines a publishing standard or mandates Markdown.

### Status definitions

- **Active:** directly supported by the user-approved scope or necessary to represent the skill accurately. Decision authority: user (B-01/B-03); rationale: direct scope or fidelity to B-02.
- **Proposed:** a specific editorial choice, illustration, pedagogical detail or release constraint not separately confirmed. Decision authority: user; see Section 5. Drafting may use it as a labeled assumption.
- **Actual state:** not assessed; no manuscript or rendered book is in scope. A Gold Desired property is not proof of conformance.

All records are revision 1. Scope and exceptions are explicit in the predicate or inherited from the named section. Each verification procedure is prospective; none asserts a result.

## 2. Whole-book properties

These apply across the book, including examples and captions; chapter properties refine them, not replace them.

| ID | Status | Source | Required observable property | Verification and evidence to retain |
|---|---|---|---|---|
| G-01 | Active | S-01; B-01 | The finished guide has exactly 90 pages in its defined publication scope; page allocations do not overlap or omit any page. The proposed scope is interior pages including front/back matter, excluding cover (D-01). | Count pages in rendered release PDF and check page map; record PDF revision and count. Page-plan arithmetic is not release evidence. |
| G-02 | Active | S-02–S-04; B-02 | Bronze, Silver, Gold Desired, Gold Actual and Application are individually explained; each of the four boundaries has a worked comparison and a reader exercise or check. | Review all chapter locations against the boundary matrix (Section 4) and inspect the worked comparisons/checks. |
| G-03 | Proposed | S-06; Silver §5–6 | One complete case begins with preserved intent and reaches scoped conformance evidence; a second entry point begins with existing code and reaches a proposed or authorized desired property without treating observed behavior as authority. | Trace example IDs and revisions across chapters and review end-to-end exercise results. |
| G-04 | Active | S-04–S-05; B-02 | The guide distinguishes ambiguity, unknown evidence and observed mismatch, showing clarification, discovery and authorized implementation as different corrective outputs. It also shows a matching property requiring no implementation. | Review scenarios and their classifications; assess each action against available evidence and authority. |
| G-05 | Active | S-03–S-05; B-02 | Desired and Actual remain separate everywhere; the skill's JSON 0.1 convention, if presented, is explicitly provisional and schema validation is distinguished from semantic agreement, source authority and application conformance. | Check terminology, diagram and record examples; inspect all validator/compliance claims. |
| G-06 | Active | S-02, S-05; B-02; Silver §7 | Skill invocation examples identify operation, scope and permitted edits or implementation; upstream references and unresolved decisions are not silently discarded. Read-only review cannot authorize code changes. | Review every prompt and accompanying result against its stated operation and authority. |
| G-07 | Active | S-05; B-02; Silver §5 | Every claimed code/test/runtime result is either tied to executed evidence at an identified revision and scope or clearly labeled hypothetical, including intentionally failing illustrative checks. No invented output is presented as observed. | Inventory result claims; inspect commands, output locators, revision, environment and limitations or confirm illustration labels. |
| G-08 | Proposed | S-07; Silver §8 | Show authorization, audit, performance and data integrity properties crossing features or technical boundaries; each has a checkable predicate, trace and a suitable verification method. | Inspect concern matrix and corresponding properties; verify their scope is explicit and not implied by a feature heading. |
| G-09 | Active | S-02–S-03; B-02 | Define MSA as Medallion Specification Architecture and distinguish it from medallion data pipelines. Define DSD and CLR consistently with the skill. CLR is repeatable reconciliation, not implicit scheduling authority. | Compare all definitions and lifecycle diagrams with the skill. |
| G-10 | Active | S-03–S-05; B-02 | Preserve the distinction between original sources and interpreted assertions; attribution is not decision authority. Facts, inferences, assumptions, unknowns and conflicts are explicitly differentiated in examples. | Review Bronze/Silver/Gold records and explanatory passages. |
| G-11 | Active | S-04–S-05; B-02 | No passage claims that missing evidence establishes noncompliance or that task completion proves conformance. Evidence is scoped to revisions, methods and conditions; stale and contradictory evidence remain visible. | Review evidence, discrepancy, task and health-assessment examples; confirm claim scope. |
| G-12 | Proposed | Silver §1, §6 | Each numbered chapter contains an engineering problem, explanation, worked artifact, realistic MSA skill invocation, reader exercise and expected check or discussion criteria. | Chapter checklist across all ten chapters; inspect artifacts and exercises. |
| G-13 | Proposed | Silver §1, §8 | Examples use consistent terminology, legible diagrams, code and records; diagrams label real relationships, especially the two Gold planes and all reconciliation links. | Inspect each page at final trim size; compare diagrams with the text. |
| G-14 | Proposed | S-02; Silver §1, §7 | Principles and core prompts are portable across AI agents. Any platform-specific command, installation or capability is scoped and qualified; skill availability is not assumed on every platform. | Review setup and prompt cookbook; verify or qualify any platform-specific instructions at publication. |
| G-15 | Active | S-02, S-04–S-05; B-02 | The book teaches the use of MSA with an AI agent, not merely a conceptual architecture: capture, refine, formalize, discover, reconcile, implement (when authorized), refresh and assess are each demonstrated. | Map demonstrations to all eight operations and inspect scope and order. |
| G-16 | Proposed | Silver §1, §8; S-07 | The guide treats persistent project records rather than chat history as the reproducible source of context, shows how AI and human decisions are tracked, and includes a review gate for unauthorized changes. | Review workflow and example handoff; verify that a new agent could locate required context without relying on prior chat. |

## 3. Chapter and spread properties

Each row defines a stable property for one two-page spread. All spread allocations are **proposed** editorial structure (D-01, D-02); contents marked with active whole-book properties remain required somewhere in the guide even if the allocation changes. Source per row: Silver §4, the matching page range, plus the whole-book IDs listed. The required content is inspectable; the check column states what evidence a reviewer must locate. The final page map is to be reconciled after typesetting. No page or illustration is currently claimed to exist.

| ID | Pages | Required content and observable predicate | Verification check | Parent |
|---|---|---|---|---|
| P-01 | 1–2 | Title, subtitle, central promise and practical audience outcome appear; distinguish guide from completed example software. | Inspect opening pages for all four items. | G-01,G-15 |
| P-02 | 3–4 | Contents covers all sections; guide explains example notation, how to invoke an available skill and how to use exercises. | Follow contents to named sections and locate orientation. | G-01,G-14 |
| P-03 | 5–6 | Show an AI-generated change that loses a previously stated requirement when context is fragmented; label the scenario illustrative. | Identify original constraint, missing behavior and consequence. | G-07,G-16 |
| P-04 | 7–8 | Compare prompt-driven, task-driven and desired-state development using the same request; contrast what persists, who decides and how success is verified. | Check comparison uses common scenario and all three dimensions. | G-04,G-15 |
| P-05 | 9–10 | Human decision authority and AI execution responsibilities are distinguished; exercise asks reader to classify source evidence versus authorized instruction. | Inspect answer criteria and workflow roles. | G-06,G-10 |
| P-06 | 11–12 | Diagram shows Bronze, Silver, Gold Desired, Gold Actual and Application, with four correctly named bidirectional comparisons. | Count five nodes and four labeled boundary links; compare G-09. | G-02,G-05,G-09 |
| P-07 | 13–14 | Follow one stable property/topic from original source through refined meaning, desired property, actual property and application evidence; demonstrate distinct authority. | Trace IDs, revisions and evidence scope across example. | G-02,G-10 |
| P-08 | 15–16 | Define DSD and CLR and explain corrective outputs at all boundaries, including no implementation for a supported match. | Check definitions, input/output and no-change example. | G-04,G-09 |
| P-09 | 17–18 | Show how to locate conventions before initializing records; explain repository-native records vs optional provisional JSON with validation limitations. | Check sample context and absence of universal-format claims. | G-05,G-14 |
| P-10 | 19–20 | Present original fictional stakeholder source text, attribution, source revision and at least one contradiction or later correction preserved distinctly. | Compare Bronze records with quoted notes. | G-03,G-10 |
| P-11 | 21–22 | Describe identifiers, provenance, immutable snapshots and attribution; classify one observation and one expressed need separately. | Inspect source record fields and classification. | G-10 |
| P-12 | 23–24 | Preserve earlier versions, competing statements and scope; demonstrate why newer chronology or existing code cannot settle authority by itself. | Find conflicting revisions and proposed decision, not erased source. | G-10,G-11 |
| P-13 | 25–26 | Prompt captures notes without interpretation or implementation; exercise verifies original text and revisions preserved. | Compare example output to input; review checklist. | G-06,G-15 |
| P-14 | 27–28 | Refine domain terminology and candidate requirements for tickets, requesters, queues, agents and access; link each to Bronze. | Inspect terms, statements and references. | G-02,G-10 |
| P-15 | 29–30 | Label fact, inference, assumption and unknown in Silver; include a negative constraint or exception, and conflicting interpretations if applicable. | Identify each epistemic state and source pin. | G-10 |
| P-16 | 31–32 | Domain/process view illustrates access concerns across features; unresolved administrator or confidential-ticket question specifies impact and decision authority. | Inspect diagram labels and written question. | G-04,G-08 |
| P-17 | 33–34 | Demonstrate Bronze–Silver reconciliation both directions; exercise catches lost meaning and unsupported interpretation. | Review corrections and distinguish proposal from approval. | G-02,G-06 |
| P-18 | 35–36 | Gold Desired record contains stable ID, scope, condition, predicate, verification, trace, status and authority for active state. | Review a complete record against fields and decision. | G-02,G-05 |
| P-19 | 37–38 | Contrast an interface or behavior property with implementation suggestion and task; preserve the same desired identity through implementation change. | Inspect contrasting statements and their roles. | G-05,G-11 |
| P-20 | 39–40 | Include positive and negative authorization predicates and a data-integrity invariant; state actor/scope, conditions and relevant exceptions. | Review predicate checkability and coverage. | G-08,G-10 |
| P-21 | 41–42 | Show an operational or performance property with metric, threshold and measurement conditions; distinguish an approved target from an illustrative assumption. | Review units, conditions, decision state and verification plan. | G-08,G-10 |
| P-22 | 43–44 | Exercise formalizes resolved Silver into proposed Gold Desired, shows authorized activation and leaves disputed properties proposed. | Inspect traces, verification method, authority and open decision. | G-02,G-06 |
| P-23 | 45–46 | Start Actual discovery from bounded application revision, source, configuration, interface and schema; separate observation from requirement. | Inspect asset scope, revision and resulting record. | G-02,G-05 |
| P-24 | 47–48 | Contrast static inference and runtime observation for same topic; record scope, method, revision, time, locator and limitations. | Review evidence records for necessary fields and valid labels. | G-07,G-11 |
| P-25 | 49–50 | Show contract/integration/runtime methods; contrast a refuted predicate with a failed infrastructure check that is inconclusive. Include conflicting observations. | Review classification and applicability of each method. | G-04,G-11 |
| P-26 | 51–52 | Actual-discovery prompt and exercise return observed/inferred/unknown/stale states without modifying application or inventing results. | Inspect prompt, outputs and evidence applicability. | G-06,G-15 |
| P-27 | 53–54 | Explain repeatable reconciliation using semantic meaning, scope, revisions, coverage in both directions and discrepancy identity. | Compare example records with the skill's boundary rules. | G-02,G-09 |
| P-28 | 55–56 | Interpretive comparison exposes lost exception and unsupported statement; resolution is clarification or refinement, not automatic code change. | Trace both discrepancy directions and corrective outcome. | G-02,G-04 |
| P-29 | 57–58 | Specification comparison exposes Silver meaning omitted from Desired or unapproved additions; show proposed correction and needed authority. | Inspect decision status and trace; identify coverage gap. | G-02,G-04 |
| P-30 | 59–60 | Conformance comparison shows supported match, confirmed mismatch and unknown in compatible scopes; no evidence is not a confirmed mismatch. | Inspect all three cases, source pins and results. | G-02,G-04,G-11 |
| P-31 | 61–62 | Observational comparison identifies stale Actual after changed application revision; refresh evidence and avoid duplicate tasks in repeated unchanged reconciliation. | Inspect prior and current revisions, dedup identity, scoped health report. | G-02,G-11 |
| P-32 | 63–64 | Derive tasks from current discrepancies; distinguish clarification, interpretation, specification, discovery, implementation and verification. No task for supported match. | Map each task to discrepancy plus proper action class. | G-04,G-15 |
| P-33 | 65–66 | Worked task states affected property revisions, action, acceptance, verification, dependencies and priority rationale; authority/impact/readiness guide selection. | Review task fields and absence of invented stakeholder priority. | G-06,G-11 |
| P-34 | 67–68 | Illustrate AI implementing the approved bounded access change; show before/after code excerpt and relevant checks, accurately label evidence. | Trace scope, code diff and result labels. | G-03,G-07 |
| P-35 | 69–70 | Refresh Actual at changed revision, compare with preserved Desired identity, perform regression check and report distinct task/discrepancy/property states. | Trace same property before/after with scoped evidence. | G-03,G-11 |
| P-36 | 71–72 | Concern matrix links features with business behavior, authorization, data, interfaces, audit and operational properties, not only one requirement per feature. | Inspect labeled axes and traceable examples. | G-08 |
| P-37 | 73–74 | One change affects multiple features/concerns; identify what must be reassessed and separate asserted effects from speculative impacts. | Review dependency trace, verification scope and assumptions. | G-08,G-11 |
| P-38 | 75–76 | Show human/agent permissions, durable context handoff, source conventions and PR decision/review gates; source material alone grants no authority. | Review process steps and explicit permission boundaries. | G-06,G-16 |
| P-39 | 77–78 | Show CI with schema/references, tests, evidence applicability and an explicit semantic/approval review gate; do not claim validator proves conformance. | Inspect worked CI flow and evidence handling. | G-05,G-11 |
| P-40 | 79–80 | Brownfield scenario establishes a bounded code/configuration snapshot and discovers Actual before inferring target intent. | Review scope and absence of unapproved Desired. | G-03,G-05 |
| P-41 | 81–82 | Recover stakeholder intent for existing code; where target is unclear, propose a property and obtain a recorded decision before activation. | Inspect Bronze/Silver trace and authority checkpoint. | G-03,G-10 |
| P-42 | 83–84 | Capture changed intent as new revision, reassess affected boundaries, preserve history, and demonstrate regression or incremental MSA adoption. | Follow revisions and affected property IDs. | G-02,G-11 |
| P-43 | 85–86 | Cookbook includes the seven prompts in Section 4 and a compact traceable example record; prompts distinguish assessment from implementation. | Match each prompt to operation and scope; inspect record. | G-06,G-15 |
| P-44 | 87–88 | Decision tree differentiates corrective action classes including no work; evidence checklist and anti-patterns address unknown, stale and contradictory cases. | Test tree with the cases in P-28–P-35. | G-04,G-11 |
| P-45 | 89–90 | Glossary defines MSA, DSD, CLR, medallion layers, evidence, authority, discrepancy, task and conformance; quick-reference workflow and source reading map appear. | Compare terminology to skill; inspect final workflow. | G-09,G-15 |

## 4. Cross-chapter trace and verification contracts

### Required prompts
Every prompt must state the intended operation, scope, conditions and writable layers (G-06). The core illustrative progression (Silver §7):
1. Capture notes in Bronze with revisions and contradictions; no interpretation or implementation.
2. Refine Silver and reconcile against Bronze; record open questions, no unauthorized approval.
3. Propose Gold Desired for resolved statements with authority, scope, predicates, checks and traces.
4. Discover Gold Actual at named revision; separate inference and observation, record gaps; no app edits.
5. Reconcile Desired and Actual; classify results and derive appropriate corrective work without duplicate tasks or unauthorized edits.
6. Implement only the approved discrepancy within scope; run checks, refresh Actual and reconcile.
7. Scoped read-only assessment across all four boundaries; report supported matches, mismatches, unknowns, unassessed properties and stale evidence.

### Layer/boundary coverage matrix
| Topic | Explanation | Worked comparison / artifact | Exercise or check |
|---|---|---|---|
| Bronze | P-10–P-12 | Original and revised source records | P-13 |
| Silver | P-14–P-16 | Concept, terms, unresolved exception | P-17 |
| Gold Desired | P-18–P-21 | Approved/proposed property | P-22 |
| Gold Actual | P-23–P-25 | Scoped observed/inferred property | P-26 |
| Application | P-23, P-34 | Revision, behavior and changed code | P-35 |
| Bronze ↔ Silver | P-27–P-28 | Lost exception and unsupported interpretation | P-17, P-28 |
| Silver ↔ Desired | P-18, P-29 | Missing/unauthorized specification | P-22, P-29 |
| Desired ↔ Actual | P-30 | Match, mismatch, unknown | P-30, P-35 |
| Actual ↔ Application | P-23, P-31 | Stale evidence/new revision | P-31, P-35 |

### Proposed case contract (D-03)

The fictional helpdesk is an example, not a real organization's system. A single ticket visibility topic spans all chapters. Retained source quote from Silver §5:
> Employees should be able to submit help requests and see their own tickets. Support staff should be able to manage requests assigned to their team.

Proposed fictional case artifact identities (revision numbers must be real within the example, not merely asserted):
- EX-B01 original statement; EX-B02 a confidential-ticket clarification, separately captured; keep any contradiction visible.
- EX-S01 requester/agent/team concepts and owner-only retrieval candidate requirement, with scopes/exceptions.
- EX-S02 administrator access question, not resolved by inference.
- EX-GD01 approved fictional example predicate: a requester without additional authorized support privileges can retrieve their own ticket but cannot retrieve another requester's ticket by ID. Record HTTP status and administrative exceptions separately if decided.
- EX-GA01 behavior at initial application revision; code inference labeled as such; evidence gap remains until applicable test.
- EX-E01 test fixture with two requesters; own and other ticket retrieval cases. Illustrative results explicitly labeled unless run at recorded revision.
- EX-D01 discrepancy supported by the example evidence, not by assumption alone.
- EX-T01 bounded authorized correction; acceptance verifies own/other ticket cases and relevant regression.
- EX-E02 subsequent result at changed revision, with scope and limitations; EX-GA01 updated at next revision, EX-GD01 retains identity.
- Brownfield branch begins with actual discovery and avoids treating existing behavior as authority.

Case property checks: reviewer can follow references and distinguish the fictional product owner's scripted approval from real editorial authority; all sample records distinguish evidence states. No instructions require disclosure of real tickets or secrets. If the case study changes, reconcile all P-properties that refer to it.

### Visual properties (proposed)

| ID | Diagram | Observable acceptance |
|---|---|---|
| V-01 | Architecture | Five named nodes, Gold Desired/Actual distinct, four bidirectional boundary links with correct endpoints. |
| V-02 | Trace | One topic moves across source and specification records to scoped evidence; identify pins, authority and observations. |
| V-03 | Conformance | Same predicate compared within scope; visually distinguish match, mismatch and unknown. |
| V-04 | Decision tree | Readers can route ambiguity/conflict, missing/stale evidence, specification mismatch and application mismatch to appropriate work or no work. |
| V-05 | Concern matrix | At least two features share a concern; cell references make property relationships inspectable. |
| V-06 | Lifecycle loop | Show changes in intent or application leading to relevant refresh, reconciliation and verification, not necessarily implementation. |
| V-07 | Review workflow | Represent human authority, AI work, PR review, automated checks and evidence gates distinctly. |

All V-properties trace to Silver §8 and G-02/G-08/G-13. Verify by comparing rendered labels and relationships with text; inspect at final reading size. Art style remains flexible.

## 5. Decisions and editorial discrepancies

| ID | Finding | Status and authority | Proposed resolution / impact |
|---|---|---|---|
| D-01 | User stated 90 pages, but whether that means interiors including front/back matter and excluding cover, trim size, and page numbering are not explicitly approved. | Open ambiguity; user | Use 90 interior pages including front/back matter for planning; proposed 6 × 9 inch trim; exact rendering required before release. |
| D-02 | Chapter allocations and 18,000–22,000 word estimate are editorial choices, not user-specified. | Proposed; user | Adopt the 45-spread plan as reversible drafting baseline; page allocations can change by an approved revision. Word count is guidance, not release constraint. |
| D-03 | Helpdesk case and TypeScript API/database stack were proposed rather than selected by user. | Proposed; user | Draft with this case; case/stack decisions affect G-03, G-08 and corresponding P-properties. |
| D-04 | Tool-agnostic vs Codex-centric guide and skill distribution method are unresolved. | Open; user | Draft portable prompts and qualify platform-specific steps. Verify installation and distribution instructions before publication. |
| D-05 | Reader technical level, title/subtitle and visual style were not individually approved. | Proposed; user | Use practicing software developers/architects with basic Git/test literacy; title and visual style as blueprint proposals. |
| D-06 | Companion repository, executable exercises and distribution are optional in Silver. | Open; user | Do not require repository delivery until approved. Hypothetical output may be used if accurately labeled. |
| D-07 | Silver S-01 describes the current task as designing the guide rather than writing it. Gold specifies the eventual book. | Resolved interpretation; B-03 | Formalization authorized; manuscript production not implied. Keep design artifact separate from book conformance. |

## 6. Reconciliation findings and release assessment

Boundary reviewed: Silver draft 0.1 ↔ Gold Desired revision 1.0, using B-01, B-02 and B-03 as authority/context. All seven Silver statements and all eight candidate G-properties have forward mappings; all 45 spread rows trace to the original Silver plan. Reverse review found no unsupported additions classified as active beyond the directly requested scope or documented skill fidelity; new pedagogical/layout choices remain proposed. D-01–D-06 are unresolved decisions, not confirmed defects.

| Silver statement | Gold coverage |
|---|---|
| S-01 | G-01; P-01–P-45; D-01/D-07 |
| S-02 | G-02,G-06,G-14,G-15; all instructional chapters |
| S-03 | G-02,G-05,G-09,G-10; P-06–P-09,P-18–P-26 |
| S-04 | G-02,G-04,G-09,G-15; P-27–P-35 |
| S-05 | G-04,G-05,G-06,G-07,G-10,G-11; P-05,P-17–P-35 |
| S-06 | G-03; case contract; P-10–P-42; D-03/D-06 |
| S-07 | G-08,G-12,G-13,G-14,G-16; P-36–P-45; D-04/D-05 |

Structural checks on this specification can verify unique property IDs, contiguous page coverage and reference integrity, but not semantic accuracy of a future book. There is no Gold Actual manuscript revision. All book-release checks are unassessed; lack of manuscript evidence is not a conformance mismatch. The next reconciliation compares manuscript properties (Gold Actual) to this desired specification once there is a manuscript.

### Evidence record template for later writing/review

For each assessed property: evidence ID, property ID/revision, manuscript or rendered PDF revision, scope (chapter/pages/figure), method (content review, page count, trace inspection, executed check), recorded result (supports/refutes/inconclusive/conflicting), locator to inspectable evidence, observation time, limitations and assessor. Actual records retain the same predicate scope and identify what was observed, inferred or unknown. Neither checklist completion nor author's self-report proves all properties.

### Authoring handoff

Supply this Gold Desired specification, the pinned Silver blueprint and the MSA skill. Draft bounded chapters using the approved requirements and labeled provisional assumptions. Preserve property IDs as manuscript headings/anchors or in a separate mapping. Record material questions and do not silently approve exceptions. Do not change Gold Desired to match the draft. After each batch discover Gold Actual, review evidence, reconcile discrepancies, and derive only current, authorized work. Before release reconcile any changed sources, validate the rendered 90-page scope, inspect legibility and confirm outstanding decisions.
