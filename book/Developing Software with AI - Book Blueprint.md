# Developing Software with AI
## A Practical Guide to Medallion Specification Architecture

**Editorial design, draft 0.1 — December 16, 2026**

*From stakeholder intent to verified software using AI, MSA, and Desired-State Development.*

## 1. Editorial intent

The guide teaches developers to work with an AI agent in a durable software-development process in which original intent, interpreted requirements, desired properties, observed properties, application changes, and evidence remain distinct and traceable.

Reader outcome: given either an idea or an existing software system, the reader can use the MSA skill to capture and refine intent, formalize approved desired properties, discover current behavior, reconcile discrepancies, perform authorized work, and verify outcomes. The reader should be able to distinguish a completed task from a verified property.

Audience: practicing developers, architects, technical leads, and teams adopting AI-assisted development. Assume basic Git, code, and test literacy, but no prior MSA experience. Principles are language- and AI-tool-agnostic. The worked example uses a small TypeScript helpdesk service with an API and database; readers may substitute their own stack.

**Format assumption:** 90 interior pages, including front and back matter, excluding the cover. Proposed 6 × 9 inch illustrated technical guide; approximately 18,000–22,000 words depending on diagrams, code excerpts, and layout. Exact page counts require typesetting the eventual manuscript. This is a book design, not the completed guide.

## 2. MSA source and editorial decisions

### Bronze: request and scope
- B-01: User, current conversation, 2026-12-16: “Let’s use the msa skill to design a 90 page guide to developing software with AI and the msa skill”
- B-02: User's MSA skill, SKILL.md and relevant references (project-model, capture-refine, gold-evidence, reconcile, develop), consulted 2026-12-16. The source exposes no formal published edition identifier. It defines MSA, Desired-State Development (DSD), Continuous Layer Reconciliation (CLR), authority, evidence, and a provisional JSON convention.

### Silver: interpreted book requirements
- S-01 (B-01): A 90-page guide is to be designed, not yet written in full.
- S-02 (B-01/B-02): AI development and practical MSA skill usage must be integrated throughout, rather than presented as disconnected topics.
- S-03 (B-02): Teach Bronze, Silver, Gold Desired, Gold Actual and application as distinct representations.
- S-04 (B-02): Explain four reconciliation boundaries; use task derivation, discovery and verification as the development workflow.
- S-05 (B-02): Guard against silent requirements changes, assumptions treated as facts, unsupported compliance claims and task completion mistaken for evidence.
- S-06 (proposal): Use one evolving example, a helpdesk application, both greenfield and an existing implementation.
- S-07 (proposal): Include cross-cutting concerns, collaboration, Git/CI practices, and repeatable skill prompts.

### Candidate gold-level editorial acceptance properties
These are proposed book acceptance checks, not authorized software requirements. They apply an MSA-inspired editorial workflow; no MSA project store is initialized.
- G-01: Page plan contains exactly 90 nonoverlapping interior pages (check page ranges and counts).
- G-02: Each MSA layer and all four reconciliation boundaries have an explicit treatment, worked example and reader exercise or verification check.
- G-03: At least one end-to-end exercise begins with captured intent and ends in scope-specific conformance evidence; at least one begins with existing code.
- G-04: At least one example shows ambiguity requiring authority, one shows missing evidence requiring discovery, and one shows an actual mismatch requiring an implementation change.
- G-05: The guide labels JSON format 0.1 as provisional, retains desired/actual separation, and distinguishes schema integrity from semantic agreement and application conformance.
- G-06: Skill invocation examples identify scope and the authorized operation, preserve upstream traces, and distinguish read-only assessment from edits/implementation.
- G-07: All code/test results in the final manuscript are either executed against a named example revision with inspectable output or explicitly illustrated as hypothetical.
- G-08: Cross-cutting concerns have traceable property examples beyond isolated features, including authorization, audit, performance, and data integrity.

**Open editorial decisions:** target reading level; whether the guide should be Codex-centric or explicitly cover several agents; final worked-example stack; trim size and typography; how the MSA skill will be distributed alongside the guide. None blocks the outline. The page plan assumes tool-agnostic concepts and concrete skill prompts.

## 3. Page budget and chapter design

| Pages | Count | Section | Reader outcome |
|---|---:|---|---|
| 1–4 | 4 | Front matter | Understand the promise and how to use the guide |
| 5–10 | 6 | 1. From prompting to engineering | Recognize why transient instructions and code-first agents drift |
| 11–18 | 8 | 2. The MSA mental model | Understand layers, authority, reconciliation and evidence |
| 19–26 | 8 | 3. Bronze: Capture what people mean | Maintain original sources, provenance, revisions and conflicts |
| 27–34 | 8 | 4. Silver: Turn intent into understanding | Refine meaning, organize domain concerns and resolve ambiguity |
| 35–44 | 10 | 5. Gold Desired: Define what must be true | Write scoped, approved, testable properties without prescribing implementation |
| 45–52 | 8 | 6. Gold Actual: Find out what is true | Discover properties from code, configuration and scoped evidence |
| 53–62 | 10 | 7. Continuous Layer Reconciliation | Compare all four boundaries and identify the correct kind of work |
| 63–70 | 8 | 8. Desired-State Development | Derive, implement, verify and reassess discrepancy-driven work |
| 71–78 | 8 | 9. Working with AI on real systems | Coordinate cross-cutting concerns, agents, decisions, Git and CI |
| 79–84 | 6 | 10. Existing software and evolving intent | Adopt MSA incrementally in brownfield systems and manage change |
| 85–90 | 6 | Field guide and reference | Reuse prompts, templates, checks, glossary and reading map |
| **Total** | **90** | | |

## 4. Spread-by-spread production plan

| Pages | Planned content / illustration |
|---|---|
| 1–2 | Title and book promise; who it is for and what readers will build |
| 3–4 | Contents, how to use the skill and example conventions; book roadmap |
| 5–6 | A familiar AI coding session: fast implementation followed by forgotten constraints |
| 7–8 | Compare prompt-driven, task-driven and desired-state workflows using the same ticket scenario |
| 9–10 | Human and AI responsibilities; persistent context; exercise: classify instruction versus evidence |
| 11–12 | Full MSA architecture diagram with Bronze, Silver, split Gold and Application |
| 13–14 | One property across all layers; original sources and observed behaviors have different authority |
| 15–16 | DSD and CLR: four bidirectional boundaries, corrective outputs, no-change result |
| 17–18 | Using the skill and choosing a project convention; provisional JSON versus repository-native records |
| 19–20 | Helpdesk stakeholder interview and original message snapshots; preserve contradictions |
| 21–22 | Source identities, revisions and attribution; distinguish observation from request |
| 23–24 | Scope, existing code as evidence, new source revisions, conflicting stakeholder input |
| 25–26 | Hands-on skill prompt: capture Bronze; exercise and checks for preservation |
| 27–28 | Refine the helpdesk concepts: tickets, requesters, queues, agents and access |
| 29–30 | Definitions, candidate requirements, facts, assumptions, unknowns and exceptions |
| 31–32 | Process and domain model illustrating cross-cutting concerns; ask a consequential stakeholder question |
| 33–34 | Hands-on skill prompt: reconcile Bronze and Silver; approve only resolved interpretations as appropriate |
| 35–36 | What a Gold property is: identity, scope, conditions, observable predicate and trace |
| 37–38 | Behavior and interface examples; contrast desired property, implementation suggestion and task |
| 39–40 | Security and data properties; business rules, exceptions and invariants |
| 41–42 | Nonfunctional properties and measurable thresholds; performance examples with assumptions labeled |
| 43–44 | Approval authority, property changes, verification design; exercise and proposed Gold record |
| 45–46 | Discover Actual from source, configuration, interfaces and database schema |
| 47–48 | Static inference versus observed tests; evidence revision, scope and locator |
| 49–50 | Contract/integration/runtime checks; failed infrastructure and contradictory or missing evidence |
| 51–52 | Hands-on Actual discovery; compare what is known, inferred, unknown and stale |
| 53–54 | Reconciliation overview; revisions, semantic meaning, and both-direction coverage |
| 55–56 | Bronze ↔ Silver: lost exceptions, unsupported interpretations and clarification |
| 57–58 | Silver ↔ Gold Desired: unapproved behavior, gaps and specification decisions |
| 59–60 | Gold Desired ↔ Gold Actual: confirmed mismatch, unknown and supported match |
| 61–62 | Gold Actual ↔ Application: stale evidence; deduplication, scoped health assessment |
| 63–64 | Convert discrepancies into clarification, discovery, implementation or verification tasks |
| 65–66 | Prioritize by authority, impact and readiness; task acceptance and the smallest coherent change |
| 67–68 | AI implements the authorized ticket access change; review and meaningful checks |
| 69–70 | Refresh Actual; reconcile; distinguish task done, discrepancy resolved and property supported |
| 71–72 | Cross-cutting property map: business, security, persistence, interface and operational concerns |
| 73–74 | Multi-feature change impact and dependency tracing; isolate speculative AI reasoning |
| 75–76 | Human/agent permissions, project conventions, source provenance, PR workflow |
| 77–78 | CI checks, evidence applicability, schema validation limitations and review gates |
| 79–80 | Start from existing application: inventory a bounded slice; derive Actual, not Desired |
| 81–82 | Recover current stakeholder intent and obtain an authorized target; don't canonize defects |
| 83–84 | Handle changing intent, changed revisions, regression and incremental adoption |
| 85–86 | Prompt cookbook; a compact MSA record and traceability example |
| 87–88 | Reconciliation decision tree, evidence checklist and anti-patterns |
| 89–90 | Glossary, further reading and final quick-reference workflow |

## 5. The recurring example: helpdesk software

Use a fictional helpdesk project, small enough to comprehend yet with meaningful cross-cutting concerns. Begin from a stakeholder request:
> Employees should be able to submit help requests and see their own tickets. Support staff should be able to manage requests assigned to their team.

This fictional quotation has no real stakeholder authority. Within the exercise, the designated product owner makes explicit decisions at marked checkpoints. A crucial question arises: are administrators permitted to view all tickets? The book shows the agent surfacing the question, not guessing the answer.

Example thread:
1. **Bronze:** capture the statement unchanged with source identity and revision; preserve a later message regarding confidential tickets.
2. **Silver:** refine actors, queues, ownership and visibility concepts. Identify an unresolved administrator exception.
3. **Gold Desired:** after fictional product-owner approval, define a scoped rule such as: a requester without additional authorized support privileges can retrieve their own ticket but cannot retrieve a different employee's ticket by its identifier. Record response requirements separately if approved.
4. **Gold Actual:** illustrate code analysis suggesting the list endpoint filters by requester, but the detail endpoint might not. Initially record uncertainty; do not claim a test result.
5. **Evidence:** have readers run a two-identity API integration test at a named revision. An illustrative scenario demonstrates the detail endpoint returning another person's ticket. The published version must replace illustrative outcomes with executed evidence or clearly label them.
6. **CLR:** distinguish known conformance versus a confirmed mismatch, an unresolved requirement, and a property never assessed.
7. **DSD:** authorize a narrowly scoped access fix; review changes, run the same test and relevant regression tests.
8. **Refresh:** bind evidence to the changed revision; update Actual and reassess. The original desired property retains its identity.
9. **Evolution:** introduce confidential tickets, queue reassignment, and operational audit requirements; illustrate how changes in the new source propagate to affected properties rather than to unrelated code.

The example repository should eventually include a deliberately imperfect starting implementation, example MSA records, test fixtures, and completed reference checkpoints. No actual implementation or tests are delivered by this blueprint.

## 6. Recurring chapter pattern

- Brief engineering problem, anchored in the helpdesk example.
- Visual model of the concept, then plain-language explanation.
- A realistic skill invocation specifying operation, boundaries, relevant revisions, and write scope.
- Excerpt of AI output or a compact artifact, with decisions and evidence identified.
- Reader evaluation: what did the AI infer, what is known, and what is authorized?
- Exercise and outcome check. Include a “When not to change code” example in reconciliation and DSD.

Keep prompts short but meaningful. Present the skill as an ongoing operating procedure, not magic words or a substitute for verification.

## 7. Prompt progression

These prompts are examples for a configured workspace with the MSA skill available. They do not require a particular vendor's command syntax.

1. **Capture:** “Use the MSA skill to capture these stakeholder notes as Bronze. Preserve source wording and revisions, identify contradictions, and do not interpret or implement them.”
2. **Refine:** “Refine the Bronze ticket-visibility sources into Silver. Record terminology, supported interpretations, assumptions, and open questions. Reconcile in both directions. Do not approve requirements.”
3. **Formalize:** “Propose Gold Desired properties for the resolved ticket-visibility statements. Include scope, predicates, exceptions, verification methods, upstream references, and approval needed. Do not activate undecided properties.”
4. **Discover:** “Discover Gold Actual for ticket visibility at the current application revision. Separate code inference from observed behavior; identify evidence gaps. No application edits.”
5. **Reconcile:** “Reconcile Gold Desired and Gold Actual for ticket visibility. Classify matches, mismatches, unknowns, and stale evidence; identify the next corrective action and avoid duplicate tasks. Do not change the application.”
6. **Implement:** “Implement the approved ticket-visibility discrepancy within the stated scope. Run meaningful checks, record actual results, refresh affected Actual properties, and reconcile again.”
7. **Review:** “Perform a read-only scoped reconciliation across all four boundaries. Report supported properties, unknown or unassessed properties, stale evidence, and decisions needed.”

## 8. Visual direction and companion materials

Proposed recurring figures:
- The MSA medallion architecture, showing two independent Gold representations and four reconciliation arrows.
- A one-property trace from raw intent to test evidence, with revision-pinned links.
- Desired versus Actual property comparison, including match, mismatch and unknown cases.
- Reconciliation decision tree distinguishing clarification, specification, discovery, implementation, verification and no work.
- A cross-cutting concern matrix: features on one axis, shared concerns on the other, with traceable property examples and explicit scope.
- The software lifecycle loop: change intent or application, refresh observations, reconcile, perform authorized work, verify.
- A Git/CI workflow showing AI and human responsibilities and when evidence or decisions must be reviewed.

Optional companion repository (not included in 90 pages): source notes, example MSA record format, a small API, test data, exercises and chapter checkpoints. The JSON format supplied with the skill is explicitly experimental, not an MSA standard. Avoid treating schema-valid files as proof of compliance.

## 9. Editorial reconciliation and next steps

G-01: verified by the page-budget arithmetic and contiguous ranges. G-02 through G-08: planned in the outline; not yet verified in a completed manuscript. No manuscript, rendered 90-page layout, application, executable examples or runtime evidence exists in this deliverable.

Next: confirm audience, tooling emphasis and case study; approve the outline; draft one representative chapter and its illustrated spread; then write and verify chapter batches. Reconcile chapter drafts with the editorial acceptance properties before typesetting; count the final rendered pages and inspect the layout before release.
