# Developing Software with AI

## A Practical Guide to Medallion Specification Architecture

From stakeholder intent to verified software using AI, MSA, and Desired-State Development.

**Working manuscript | Rough draft 0.1 | December 2026**

Software changes. So does our understanding of what it should do. The challenge is to keep the two connected.

[DIAGRAM:cover]

<!-- page -->

# An engineering discipline for an AI age

An AI agent can generate a substantial amount of software before a team has agreed on the behavior that software must exhibit. Greater implementation speed makes the problem of understanding and preserving intent more consequential, not less.

This guide introduces Medallion Specification Architecture (MSA), a way of organizing the knowledge that drives software development. Two companion practices, Desired-State Development (DSD) and Continuous Layer Reconciliation (CLR), help us translate that knowledge into appropriate work and verify its outcomes.

By the end, you should be able to capture stakeholder intent, develop checkable specifications, inspect an existing application, identify discrepancies, direct an AI agent to make a bounded change, and reconcile the result.

You do not need to adopt a new programming language, database, or project management tool. You do need basic familiarity with software development, source control and testing.

**Draft note.** The illustrative helpdesk application and its example records are fictional. Code and test outcomes are illustrative, not executed evidence. The book uses a provisional editorial layout and does not require that a particular platform supports the MSA skill.

<!-- page -->

# Contents

**1. From prompting to engineering** · 5

**2. The MSA mental model** · 11

**3. Bronze: Capturing original intent** · 19

**4. Silver: Refining understanding** · 27

**5. Gold Desired: Defining what must be true** · 35

**6. Gold Actual: Discovering what is true** · 45

**7. Continuous Layer Reconciliation** · 53

**8. Desired-State Development** · 63

**9. Working with AI on real systems** · 71

**10. Existing software and evolving intent** · 79

**Field guide and reference** · 85

The first two chapters explain the problems that MSA addresses. Chapters three through six describe the four principal knowledge representations. Chapters seven and eight connect those representations to engineering work. The final chapters address the realities of evolving software and team collaboration.

<!-- page -->

# How to use this book

The running example is a fictional helpdesk service. It allows employees to open and view tickets and support staff to work on tickets assigned to their teams. We focus on a single concern—ticket visibility—before exploring how that concern crosses application boundaries.

The book uses compact, human-readable example records. Identifiers beginning with EX- identify those records. A suffix such as @1 refers to revision one. Application snapshots are called A0 and A1 for illustration; in your project use actual commit, build and configuration identifiers.

For practical exercises, use an AI agent that has access to the MSA skill. Locate the skill and your project's existing conventions first; neither installation paths nor skill-discovery commands are universal. When the skill is unavailable, follow the described procedure manually or supply the skill's instructions as authorized context.

**Exercise convention.** Try each prompt on the small example or a bounded portion of your own project. Work on disposable fixtures rather than production data. A prompt is an instruction to an agent, not a promise that its response is trustworthy. Compare the response against the exercise's checks before using it.

<!-- page -->

# 1. From prompting to engineering

Imagine asking an AI agent to build an API for a helpdesk. Describe the ticketing process, identify the technology stack and ask it to implement the endpoints. Within minutes, you have a working foundation.

The next day, you ask the agent to extend ticket retrieval. You mention the list endpoint and a new detail page. The previous conversation is not available, so the agent sees an API shaped around common CRUD patterns. It creates a detail endpoint that retrieves a ticket by its identifier.

The detail page works. Unfortunately, a privacy constraint established earlier is no longer obvious: employees should be able to see only their own tickets unless they have an authorized additional role. The new endpoint does not preserve that restriction.

The defect is not simply that a model made a mistake. The engineering process allowed a material constraint to disappear while the task was completed.

**Illustrative scenario.** No actual helpdesk has been inspected. We will build an example around this failure mode, then use it to demonstrate the difference between task completion and conformance.

<!-- page -->

# Context is not a specification

A conversation is a valuable medium for developing ideas. It is not necessarily an adequate system of record for the resulting decisions.

A developer may instruct an agent to use PostgreSQL, then discuss authentication, then ask about deployment. Along the way, an important exception is introduced. Which statement is authoritative? Which applies to the current release? Which has become obsolete? These questions are difficult to answer from a chronological transcript alone.

A durable engineering artifact should let a new developer recover the important meaning without replaying every conversation. That requires more than summarization. Original material must be preserved, interpretations must be distinguishable from source statements, and approved obligations must be distinguishable from proposals.

Consider these three statements:

- "Employees should see their own tickets." A source statement.
- "An employee has requester visibility unless another role applies." An interpretation.
- "A requester with no additional authorized role cannot retrieve another requester's ticket by ID." A candidate checkable property.

Each statement matters. None should silently replace the preceding one.

<!-- page -->

# Three ways to direct development

A prompt-driven approach begins with an instruction: "Add a ticket details page." Its result may be useful, but the instruction does not necessarily identify all constraints.

A task-driven approach organizes work into issues: design the API route, implement the UI, add tests. It improves coordination but can still scatter the required behavior across multiple tickets.

A desired-state approach starts with what must be true of the system: a requester can retrieve their own ticket, cannot access another requester's ticket, and receives an approved response when access is denied. The process discovers what is already true and selects work based on differences.

[DIAGRAM:approaches]

These approaches are not mutually exclusive. We still use prompts and tasks in desired-state development. Their purpose changes. A prompt directs a particular operation; a task addresses a discrepancy. Neither becomes an independent source of product intent.

<!-- page -->

# The durable unit of engineering

Suppose the team completes three issues: create the API, protect the list endpoint, and build the detail view. The task board now shows three green check marks.

Ask a different question: Does every requester-only ticket retrieval path respect ownership? The answer cannot be derived from the number of completed issues. It requires a property that covers those retrieval paths and evidence that applies to each.

An enduring property may outlive the tasks initially created to satisfy it. When the application moves to a different framework, the property can remain unchanged. When a new retrieval path is introduced, the relevant evidence may become stale. When a stakeholder authorizes a new exception, the property itself may require revision.

This quality makes a property a useful basis for continuity. It describes the obligation rather than the historical activity of a team.

**Design exercise.** Take a recent completed task. Rewrite its underlying goal as an observable condition. Identify the existing system behavior that would satisfy it without additional implementation.

<!-- page -->

# Human authority, AI capability

An agent can inspect code, propose interpretations, generate implementation alternatives and run authorized tests. It may also identify inconsistencies that a human reviewer misses. Those capabilities do not give it decision authority over the intended product.

A human stakeholder might approve an exception. A project governance process might delegate particular choices to a role. An agent may act within explicitly delegated authority, but should not infer such authority from the presence of a file, a convenient implementation or its own confidence.

An agent that discovers unrestricted administrator access cannot conclude that unrestricted access is desired. The evidence says something about the application. Someone with the appropriate authority must decide whether that behavior should remain.

**Useful division of responsibility.** Stakeholders and designated decision-makers establish intent and approvals. Engineers and agents refine, formalize, discover, implement and verify inside their agreed scopes. Evidence and traceability allow different participants to review one another's work.

<!-- page -->

# Exercise: What kind of information is this?

Consider an agent that encounters the following four items in a project:

- A stakeholder email says, "Only requesters should see their own tickets."
- An old code comment says, "TODO: allow admins to see everything."
- A test report shows that the ticket detail endpoint returned status 200 for a second employee.
- The current user asks the agent to assess access behavior without modifying code.

**Prompt.** Use the MSA skill to classify these items by role: original source, candidate interpretation, application evidence, or current authorized operation. Record uncertainties. Do not modify the application.

The email is original source material, but its interpretation and authority still need examination. The code comment is evidence of an idea associated with a particular code revision, not approval for administrator access. The test report is evidence within its recorded scope, if its provenance can be established. The current request authorizes a read-only assessment.

If the agent decides to implement the administrator feature, the exercise has revealed an authority violation. The right response is to identify an unresolved decision and continue the assessment independently of it.

<!-- page -->

# 2. The MSA mental model

Medallion Specification Architecture organizes software intent, understanding and observed behavior into distinct representations. The term borrows the image of refinement from medallion architectures, but the subject here is software specifications, not a data-lake processing pipeline.

Each layer answers a different question. Bronze preserves what was actually said or supplied. Silver organizes what it means. Gold Desired describes what is required to be true. Gold Actual describes what has been discovered about the application. The application is the system itself, including implementation, configuration and execution context.

[DIAGRAM:architecture]

Reconciliation compares neighboring representations. Rather than assuming every downstream representation is correct, it identifies where understanding is incomplete or inconsistent. The return path matters as much as the forward path: application discovery may expose an unanswered requirement question, and a stakeholder correction may invalidate an earlier interpretation.

<!-- page -->

# A common language, different authorities

Bronze and Silver do not merely differ in detail. They differ in epistemic role. Bronze is source material; Silver is interpretation. An interpretation should be able to cite its source, but it is not identical to it.

Gold Desired and Gold Actual share a property vocabulary. This is what makes their comparison meaningful. For example, both can express behavior under a specific authorization condition. Desired identifies the required behavior; Actual identifies the behavior supported by evidence or inference.

A code path can establish that a property appears to hold. A test can observe behavior for a controlled scenario. Neither determines whether the behavior is wanted.

This separation also prevents a related problem: if an application fails to meet a requirement, we must not simply revise the requirement to match it. A change to Desired needs an authorized decision. A change to Actual needs applicable observations.

**Working principle.** Do not confuse refinement with increasing certainty. Silver may expose uncertainty that was hidden in Bronze. Gold may formalize a precise property while leaving a different topic unresolved.

<!-- page -->

# Trace one property

The helpdesk example starts with an original stakeholder statement: employees should see their own tickets. Capture it as EX-B01@1. A Silver statement EX-S01@1 records an interpretation of requester ownership, while flagging additional roles as a separate issue.

Suppose the fictional product owner explicitly approves a requester-only access rule. EX-GD01@1 describes the relevant desired property. The agent inspects application snapshot A0 and records EX-GA01@1 with the current observations or unknowns.

[DIAGRAM:trace]

If an integration test demonstrates the detail endpoint's behavior in the example scenario, that evidence is recorded separately as EX-E01@1. The Actual record cites it. A discrepancy then compares EX-GD01@1 with EX-GA01@1.

Traceability lets a reviewer move backward from a proposed code change to the observed discrepancy and the source of the desired rule. It also enables forward impact analysis when someone changes the original request.

<!-- page -->

# Where the trace can break

Imagine that EX-S01 was originally written before a confidential-ticket restriction was introduced. The restriction is now recorded in an additional Bronze artifact. If the Silver statement cites only the earlier information, it may be incomplete.

Consider a different problem: EX-GD01 is approved at revision one, but an agent mistakenly creates a test of administrators rather than requester-only users. The test may succeed, yet it does not establish the specified predicate. The trace exists syntactically but does not support the intended claim.

We need both valid references and valid meaning. A validator may detect a broken identifier. A reviewer or meaningful test must determine whether the evidence applies to the relevant scope.

**Exercise.** Give an agent the proposed ticket property and a test that checks only one administrator identity. Ask whether the test establishes the requester-only property. The expected answer is no; the conditions are incompatible. Request a test with the appropriate identities instead of declaring conformance.

<!-- page -->

# Desired-State Development

Desired-State Development (DSD) is the practice of selecting development work from the differences between desired properties and appropriately established actual properties.

The process starts by identifying an active requirement. It then asks what is currently known about the application. If evidence supports the requirement, no implementation work is necessary for that property. If evidence is absent, the relevant action may be discovery. If the requirement itself is ambiguous, a decision may be needed.

Only when a sufficiently authorized, evidenced discrepancy points to an implementation change should implementation follow.

This approach has an important implication for backlogs. A backlog is a derived view of needed corrective work. It does not automatically contain all requirements, and adding a task does not silently authorize new behavior.

**Example.** An existing ownership filter on the list endpoint may already satisfy part of a requirement. DSD does not direct the agent to rewrite that filter merely because the project has a ticket about authorization.

<!-- page -->

# Continuous Layer Reconciliation

Continuous Layer Reconciliation (CLR) means repeatable comparison throughout development. It does not mean an agent is automatically permitted to run background jobs or modify files whenever it sees a possible difference.

There are four named boundaries:

- **Interpretive:** Bronze ↔ Silver. Did the interpretation preserve the source meaning?
- **Specification:** Silver ↔ Gold Desired. Do the specified properties represent authorized understanding?
- **Conformance:** Gold Desired ↔ Gold Actual. Does evidence support the required property, refute it, or leave it unresolved?
- **Observational:** Gold Actual ↔ Application. Do the recorded observations still apply to this application revision?

The corrective output depends on the discrepancy. A lost source exception may call for revised Silver. A missing approval may call for a decision. A mismatched application may call for implementation. A stale test may call for refreshed evidence. A supported match may call for no work.

Treat the comparisons as distinct operations. It is entirely possible for one boundary to agree while another is uncertain.

<!-- page -->

# Begin with existing conventions

A project might store intent in Markdown documents, requirements in a structured database, and evidence alongside CI output. Other projects might use a single structured file. MSA does not require an exclusive storage mechanism.

Before initializing anything, identify existing conventions:

- Where are source snapshots kept?
- How are revisions and approvals represented?
- Where do properties and evidence live?
- Which actors are authorized to edit each record?
- How are changes to references handled?

For a new small project, the MSA skill offers a provisional JSON format. Its schema and validation tooling are useful for exploring a local record model. They are not an established universal MSA standard.

A schema can ensure that records have recognized fields and that certain references are well formed. It cannot establish the meaning of a stakeholder statement, confirm the decision-maker's authority, or verify a deployed application. Those are separate reconciliation concerns.

<!-- page -->

# Exercise: Select a working convention

Use a small practice repository or choose a bounded folder within an existing project. Decide whether you will keep records in human-readable Markdown or experiment with a structured model. Use persistent identifiers in either case.

**Prompt.** Use the MSA skill to inspect the project conventions for intent, specifications and verification evidence. Report what exists, what is unknown and what would be needed for a bounded ticket-visibility exercise. Do not initialize or change project records.

Check whether the agent first recognizes existing artifacts. If it instead creates a new directory tree without permission, it has confused inspection and initialization.

If no conventions exist, authorize the creation of a provisional record model separately. Your first records can be small; sophistication is not a prerequisite for clear authority and traceability. A simple, well-maintained source and evidence model is more useful than a complex structure nobody keeps current.

<!-- page -->

# 3. Bronze: Capturing original intent

Software does not start with a perfect specification. It starts with needs, observations, constraints, conversations and fragments of information. Bronze preserves that material so that the project does not lose the basis for later interpretations.

In the fictional helpdesk project, the first statement is:

> Employees should be able to submit help requests and see their own tickets. Support staff should be able to manage requests assigned to their team.

The statement appears straightforward. Yet it leaves important questions unanswered. Does "see" refer only to a list or also a detail endpoint, search results and notifications? Can someone hold both requester and support roles? What happens when a ticket changes teams?

Bronze does not answer those questions. It preserves the statement and its context, enabling a later refinement step to ask them.

If the original statement is edited directly to include guessed answers, a reviewer can no longer tell which meaning came from the stakeholder. Preserve the source instead.

<!-- page -->

# A new source is not a replacement

Later, a fictional support lead adds:

> Confidential tickets should not be visible to every support agent just because the ticket belongs to their team. The assigned specialist should handle those cases.

We capture this as an additional source, EX-B02@1. It may qualify the earlier team-access statement. Does it supersede the earlier rule for confidential tickets? Who is a specialist? Does the rule apply to searching, assignment and notifications?

Those are not Bronze-level answers. They remain questions.

Source revisions can capture an explicit correction, but a later statement by a different participant cannot silently overwrite the previous statement. The author and authority might differ. The earlier wording may still apply outside the newly described condition.

As a result, the Bronze layer may contain apparent contradictions. This is not a defect in source preservation. It is a signal to later refinement and reconciliation. Flattening contradictions too early makes them harder to resolve correctly.

<!-- page -->

# Records that preserve provenance

For our teaching example, use the following compact record shape. It is an illustrative local convention, not a prescribed MSA exchange format.

```
id: EX-B01
revision: 1
kind: bronze
origin: fictional product-owner interview
source_revision: meeting-note-1
captured_at: illustrative scenario
content: [original quoted statement]
classification: expressed need
status: captured
```

The record identifies what was captured, its origin, and the revision of the material. A real project should also preserve an immutable source snapshot or locator plus digest when appropriate, and a real capture timestamp. Unknown metadata remains unknown.

The classification says how the material was expressed. It does not make the author an authorized decision-maker for every future interpretation.

A source record may be large or small. The essential characteristic is that it preserves the source as it existed when consulted. Later analysis belongs somewhere else.

<!-- page -->

# Requests, observations and decisions

A client says, "The system should support exporting reports." This expresses a need. A developer says, "The current report query returns every row." This is a reported observation. A designated decision-maker says, "For the first release, CSV is sufficient." If the authority and context are established, this is an approval decision.

All three belong in preserved source material, but they play different roles.

An observation may be mistaken or apply only to a specific revision. An expressed need may contain unresolved terminology. A decision may settle a limited question, not every associated interpretation.

The agent should preserve the wording, attribution and context rather than blending these into a single polished requirement.

**Mini-exercise.** Classify "Administrators have always been able to see all tickets." The statement reports past behavior; even if true, it is not by itself a requirement that administrators retain that access. Determine what evidence would establish the observation and whose decision would establish the desired policy.

<!-- page -->

# Conflict without erasure

Imagine that two stakeholders make competing requests about confidential tickets. One asks that assigned specialists alone see the ticket. Another asks that team leads be able to review every ticket.

A poorly designed capture workflow selects the newer message and replaces the older one. An equally problematic workflow merges the messages into "Specialists and team leads may see confidential tickets," even though no participant approved that combined rule.

A better workflow preserves the competing sources separately and records their relationship. It identifies the topic and apparent conflict without inventing a resolution.

When a decision is made, capture its original statement, authority and revision. Mark the relationship to earlier sources according to that decision rather than based on chronology or assumed seniority.

**Boundary lesson.** Bronze capture is not passive dumping: provenance and conflict identification are meaningful work. But it should not erase the distinctions that Silver is intended to examine.

<!-- page -->

# Existing code is also source material

When a user brings an existing system to an AI agent, the contents of a repository are often one of the richest available sources. Architecture notes, tests, comments and configuration can suggest useful lines of inquiry.

Code is not automatically the authoritative record of intent. It may contain defects, temporary workarounds, incomplete features or outdated assumptions. A comment may describe a plan that was never approved. A test might assert a behavior that the organization now wants to change.

Record observations with their scope. For example, "In A0, the ticket listing query appears to filter by requester" is a bounded observation, not "the application is required to use this query."

Later chapters explain how an application revision is inspected to build Gold Actual. In Bronze, the point is to protect the original context of the relevant source material, whether it came from a human, written document or existing system.

<!-- page -->

# Capture with the MSA skill

Assume the skill is available and the project record convention has been established. Supply the two fictional statements, their attribution and relevant source metadata as inputs.

**Prompt.** Use the MSA skill to capture the supplied helpdesk statements as Bronze records in the practice project. Preserve wording, origin and source revision; identify unavailable metadata and any apparent conflict. Write only Bronze capture records. Do not revise Silver, activate requirements, or implement application changes.

A useful response should list the captured sources, their identities and any open questions about provenance. The original quotation should appear unchanged. A possible conflict about confidential-ticket visibility should be flagged rather than resolved.

If the agent supplies a beautifully written access-control specification instead, it has skipped a layer. That specification may eventually be useful, but first we need to know what came directly from the original source.

<!-- page -->

# Exercise: Inspect the captured material

Compare the original statements with the Bronze records. Verify the following:

- The wording is preserved without treating a paraphrase as the original quotation.
- The records identify the origin and revision where available.
- EX-B01 and EX-B02 remain independently identifiable.
- The possible confidential-ticket conflict has not been silently resolved.
- No requirements or application changes were made.

Now introduce a third statement: "The product owner approved specialist access for confidential tickets; team-lead access is deferred." For the fictional exercise, identify the product owner's role as the approved authority.

Capture this decision as a new source. Preserve both earlier statements. The exercise's purpose is not to set the real policy of a helpdesk; it demonstrates how an authorized decision can qualify existing source meaning without rewriting earlier material.

**Expected result.** A reviewer can reconstruct the source history and distinguish the original request, competing input and later decision.

<!-- page -->

# 4. Silver: Refining understanding

Bronze material is indispensable but rarely ready for implementation. Silver turns that material into organized, traceable understanding: concepts, relationships, candidate requirements, interpretations, constraints and questions.

Our helpdesk has several terms that need a shared meaning:

A **requester** submits a ticket. A **support agent** works on tickets within authorized scope. A **team** identifies an organizational assignment. A **ticket owner** is the requester whose request the ticket represents. Confidentiality introduces additional access restrictions.

These definitions are proposed interpretations until supported and accepted in their relevant context. "Owner" could mean the requester, the assigned specialist or the responsible team in different parts of the application. A definition must make its intended meaning clear.

The agent should organize these concepts even if a particular access policy remains unresolved. A blocked requirement does not have to block every unrelated part of refinement.

<!-- page -->

# From statement to candidate requirement

A compact Silver record might look like this:

```
id: EX-S01
revision: 1
kind: silver
source_refs: EX-B01@1
statement: Requester ownership governs access
           for requester-only ticket retrieval.
epistemic_state: inference
open_questions: Definition of additional roles
status: draft
```

The phrase "requester-only" is a scoped interpretation intended to avoid an unsupported broad claim about people who also have support privileges. It traces to the original statement, but it is not yet an independently approved authorization rule.

A Silver statement can be refined without deciding its entire domain. We can distinguish requesters from support agents while leaving administrator access unresolved.

A later record may contain a resolved interpretation following a documented decision. Its revision and source references should change accordingly. Keeping the earlier draft in project history preserves the reasoning path.

<!-- page -->

# Facts, inferences, assumptions, unknowns

These labels are not stylistic decoration. They help readers determine what additional work might be necessary.

**Fact:** EX-B01 contains the phrase "see their own tickets." The fact is about the captured statement.

**Inference:** Requester-only retrieval probably requires an ownership check. The statement supports that reasoning, but the scope requires confirmation.

**Assumption:** All tickets have a single requester identifier. This is convenient for the teaching example, but may not be established by the source or actual application.

**Unknown:** Whether an administrator has access to a confidential ticket when they are not its specialist.

Conflicting evidence or interpretations remain visible alongside these labels. A disputed policy does not turn into a fact merely because one interpretation is written more confidently.

**Review question.** Which of these statements should be activated as an approved requirement? None solely on the basis of its label. Activation depends on decision authority and sufficient formalization.

<!-- page -->

# Negative constraints deserve attention

Requirements are often recorded as things a system should do: create tickets, return details, assign teams. Equally important are things that must not happen: expose another requester's ticket, allow an unauthorized reassignment, or disclose sensitive information in a notification.

A positive statement "employees should see their own tickets" does not logically exclude every other kind of access. Its ordinary meaning suggests restrictions, but the exact negative constraint and exceptions should be refined with the relevant decision-maker.

Silver is a good place for this conversation. The agent can expose a candidate rule, identify edge cases and ask which interpretation is intended.

In the example, the team might resolve requester-only access first, while leaving administrators and people with multiple roles for later. The resulting Silver record should show the negative constraint, its conditions and which exceptions remain unsupported.

Precision grows from resolving ambiguity, not merely adding more words.

<!-- page -->

# Model concepts across features

A domain model makes it easier to see why visibility is not a single-screen issue. The ticket's requester affects retrieval. Its team affects routing. Its confidentiality classification affects support access. Notification content may depend on all of these.

[DIAGRAM:domain]

The model is not necessarily a schema for the database. It expresses relationships in the domain. A later design may use different tables, services or storage mechanisms.

Cross-cutting concerns become visible when we connect the elements. Ticket visibility involves the list, detail page and potentially search, exports and external notifications. A constraint that applies to all of these may be easy to lose when the project assigns every feature to a separate backlog item.

Silver helps the team organize the concern before choosing how to express specific Gold properties. Ask which exposures are within the approved scope and which are still questions.

<!-- page -->

# Ask one question that matters

Consider the administrator access question. A vague request to "clarify authorization" is difficult for a stakeholder to answer. A bounded question is more useful:

"May a system administrator who is neither the ticket requester nor an assigned specialist retrieve a confidential ticket, and does this apply to viewing content or only managing metadata?"

This question identifies the actor, the conditions, the operation, and a possible distinction in scope. An answer could materially affect desired authorization properties, tests and API behavior.

If the decision-maker is not available, record the question as EX-S02. Do not invent an administrator policy just to unblock the whole project. Continue with the independently resolved requester-only cases.

An AI agent can help formulate questions, suggest possible answers and explain implementation consequences. The choice still belongs to the approved authority.

**Practice.** Ask the agent to prioritize unanswered questions by consequence and dependencies, not by its preference for a particular implementation.

<!-- page -->

# Compare Bronze with Silver

Interpretive reconciliation checks both directions.

Start with the original sources: has every meaningful constraint and exception been accounted for? If EX-B02 describes confidential tickets but the Silver model says simply that team members can view all team tickets, a constraint may have been lost.

Then begin from Silver: can each relevant interpretation be justified by its source and recorded decisions? An assertion that administrators always see confidential tickets lacks support if no source or authority resolves that case.

The appropriate corrective output depends on the finding. A clearly lost condition might be restored in Silver. Competing interpretations might need clarification. An unsupported statement may be revised or flagged as a proposal.

A reconciled Silver layer is not guaranteed complete forever. New source material or revised decisions change what needs examination.

<!-- page -->

# Exercise: Repair an interpretation

Give an agent the original EX-B01 and EX-B02 statements and this intentionally incomplete Silver interpretation: "All members of the assigned support team can view a ticket."

**Prompt.** Use the MSA skill to refine and reconcile the ticket-visibility Silver statements against EX-B01@1 and EX-B02@1. Work in both directions. Preserve negative constraints and unresolved questions. You may propose Silver changes, but do not approve Gold properties or modify the application.

A good response identifies the missing confidential-ticket limitation and an unanswered administrator-access question. It avoids substituting an invented rule about support staff or choosing between conflicting authorities.

Check its proposed statement against the original wording. Does it preserve the general team-access idea and identify the narrower confidential case? Does it avoid claiming more than the sources establish?

The exercise ends with a proposal and a list of decisions. Formalization follows for the resolved portion only.

<!-- page -->

# 5. Gold Desired: Defining what must be true

Gold Desired describes the properties that the application is required to exhibit. Its goal is not to turn every requirement into code. Its goal is to make the intended property precise enough that a person or AI can compare it with the resulting application and determine, within an appropriate scope, whether it holds.

Consider the difference between "secure ticket access" and "a requester with no additional authorized support privileges cannot retrieve another requester's ticket by ID." The second statement identifies an actor, conditions, an operation and an observable outcome.

We can discuss whether that property is sufficient, whether there are exceptions, and how to verify it. Much of that conversation is possible without choosing a framework or implementation.

A Gold property needs a stable identity, scope, conditions, predicate, verification method and trace to its upstream understanding. Approval state and decision authority matter. A well-written proposal is still a proposal until authorized.

<!-- page -->

# A desired property record

In the fictional project, the product owner explicitly approves the limited requester-only retrieval rule. This is a scripted decision for the example, not a real-world authorization.

```
id: EX-GD01
revision: 1
plane: desired
source_refs: EX-S01@2
scope: ticket detail retrieval
condition: requester-only identity
predicate: own ticket retrievable;
           other requester's ticket not retrievable
verification: two-identity API integration check
exceptions: additional roles out of scope
status: active
decision: fictional product owner, approved rule
```

The record does not prescribe a SQL statement. It does not decide the HTTP status for a denial; record that separately if approved. It does not establish a policy for administrators.

Its precision is bounded by its scope. That is an advantage: we can inspect a known property rather than claiming the system is universally secure.

<!-- page -->

# Properties versus instructions

A requirement says what must be true. An implementation suggestion proposes a means. A task directs action in a particular context.

For example:

**Property:** Requester-only ticket detail retrieval does not disclose another requester's ticket.

**Implementation suggestion:** Add an ownership predicate to the ticket repository query.

**Task:** Correct the confirmed detail-endpoint discrepancy in A0 and verify both the own-ticket and other-ticket cases.

The implementation suggestion may be excellent, or it may be wrong for an architecture that centrally enforces access. The task is relevant only if the actual behavior and authorized property differ. The property persists even if the chosen implementation changes.

This distinction protects the specification from becoming a second version of the source code. It also protects legitimate implementation requirements: if regulations or architecture decisions mandate a particular technology, that constraint can be documented as an approved property in its own right.

<!-- page -->

# Interfaces as verifiable properties

A public API is often a good place to formalize behavior because its inputs, conditions and outputs can be inspected. A ticket detail operation might accept an identifier and return a representation of the ticket subject to access policy.

The absence of disclosed data is observable. Whether that denial uses a particular status code or error representation might be a separate contract decision. For example, a product team may prefer a uniform not-found response to avoid revealing that a resource exists. Do not assume that decision from the word "secure."

A contract property could specify both the response schema and the conditions under which it applies. An implementation can change internally without breaking that contract.

**Exercise.** Separate the two concerns into property candidates: who may receive ticket content, and what response is returned when access is denied. Explain why the second property should remain proposed until its semantics have been decided.

<!-- page -->

# Security properties and scope

Authorization predicates benefit from positive and negative cases. For requester-only retrieval, the positive case ensures an employee can retrieve their own ticket; the negative case ensures another requester's content is not disclosed.

Checking only the negative case could allow an implementation to deny everyone and still pass that narrow test. Checking only the positive case could miss the access problem entirely.

The actor classification must be precise. Our condition excludes additional authorized support privileges. An agent with such privileges may be governed by another property; the requester-only test does not establish that behavior.

A security property may also depend on environment and configuration. A test with a fake identity provider can establish application behavior within that fixture but does not prove all aspects of production identity management.

**Predicate design.** Write enough detail to distinguish valid behavior from plausible incorrect alternatives. Do not extend a scoped security observation into a general security certification.

<!-- page -->

# Data integrity and invariants

A property may describe data structure as well as individual API operations. Suppose the fictional product owner decides that every persisted ticket must reference a valid requester from the current domain model.

A candidate invariant is: every active ticket has exactly one requester identity, and that reference resolves to an existing authorized domain record under the approved lifecycle rules. A later deletion or archival policy might require an exception, so the scope must be agreed.

This is not necessarily a command to implement a foreign key. A database constraint may establish part of the invariant, while service behavior or migration checks establish another part. The evidence should correspond to the actual predicate.

Cross-cutting properties become powerful when they relate multiple operations. Ticket creation, import and migration may all need to preserve the same integrity condition.

If only the creation endpoint is tested, the evidence is scoped to creation. Do not infer that the import process also satisfies the invariant.

<!-- page -->

# Nonfunctional requirements

"Fast" is an aspiration, not yet a sufficiently precise performance requirement. It says nothing about workload, response-time metric, sampling method or operating conditions.

Suppose the example team proposes this target:

"Under a representative synthetic workload of 25 concurrently active requesters, with the agreed fixture size and a warmed application instance, the 95th percentile ticket detail response time is at most 300 milliseconds during a five-minute measurement window."

The values are teaching assumptions, not approved targets or measured outcomes. The purpose is to show how a vague aspiration becomes a candidate that can be reviewed and meaningfully checked.

A stakeholder or delegated engineering authority should decide thresholds and measurement conditions in relation to product needs and operational constraints.

The verification plan might specify workload generation, instrumentation, dataset characteristics, environment and how errors are treated. A peak result from a local laptop cannot automatically establish the behavior of a different production environment.

<!-- page -->

# When a deterministic test is not enough

Not every valuable user-experience requirement fits neatly into a unit test. A workflow may need to feel coherent and understandable. A screen may need to communicate its state clearly without unnecessary effort.

Near-deterministic specification is a target for reducing interpretive ambiguity, not a promise of universal automation. Describe the scenario, actors, observable cues, constraints and review criteria. For example, name the actions a requester must be able to identify after a failed submission and the information that must remain visible.

Some properties can be checked automatically: labels, accessibility attributes, response formats and state transitions. Others need structured inspection or representative user evaluation. Record the method and its limits rather than inventing an artificial numerical score.

The verifier should be able to reach a reasoned conclusion or explicitly report uncertainty. Agreement between independent reviewers is useful evidence of clarity, not a substitute for approval or valid testing.

<!-- page -->

# Authority and activation

EX-S01@2 captures the resolved requester-only interpretation, linked to the original source and a fictional product-owner decision. EX-GD01@1 can now be active within that narrow scope.

EX-S02, the administrator exception, is still unresolved. A proposed administrator property can be written for discussion, but it must not appear as an active requirement. If an AI agent generated an excellent implementation for it, the implementation would still not constitute approval.

Revisions matter. If the product owner later modifies the requester-only rule, preserve the identity of the property when the underlying concern remains the same and increment its revision. Review the old evidence against the new scope; it may no longer apply.

When evaluating a specification change, ask whether it is a correction of the representation or a change to intended behavior. A correction may restore an already approved decision. A substantive change requires the relevant authority. Both should be traceable.

<!-- page -->

# Exercise: Formalize a resolved requirement

**Prompt.** Use the MSA skill to propose Gold Desired properties for the resolved requester-only visibility statements in EX-S01@2. Include identity, revision, scope, conditions, predicate, exceptions, verification method, trace and approval state. Write only proposed Gold Desired records; do not activate disputed administrator rules or edit application code.

Review the agent's result. Confirm that the actor and action are explicit, the positive and negative cases are present, and the property is not merely a description of a proposed SQL implementation.

Then simulate the fictional product owner's approval of the bounded requester-only property and record that decision. Activate only the property covered by it.

**Expected result.** The requester-only property is checkable and authorized in the scenario. The administrator case is still open. A new implementation agent can locate the applicable obligation and know which decision it must not make independently.

<!-- page -->

# 6. Gold Actual: Discovering what is true

Gold Actual describes the application's properties within an identified scope. It is not a copy of Gold Desired. In fact, one reason to maintain Actual separately is to reveal discrepancies that Desired alone cannot show.

Begin by identifying the application snapshot: commit or build, relevant configuration, dependencies and environment where available. The teaching example calls its starting snapshot A0.

An agent might inspect the ticket listing route, detail route, repository, access middleware and data model. It should not claim to have inspected the entire application if it only examined those paths.

The goal is to use the same property model as Desired. For the requester-only retrieval concern, describe what happens under the relevant conditions, or record that the behavior is not yet known.

Discovery is an engineering operation with a scope. It does not grant permission to deploy code, contact external systems or act on sensitive production data merely to see what would happen.

<!-- page -->

# Reading an implementation

Consider this illustrative TypeScript-like detail method:

```
async function getTicket(id: string) {
  return tickets.findById(id);
}
```

This excerpt alone suggests that the method does not check requester ownership. But the application might enforce authorization before this function is called. A database policy may apply a restriction. The endpoint may not even expose this function to requester-only identities.

The appropriate Actual record distinguishes an inference from an observation. An inference might say: "The repository call does not explicitly use a requester identifier; the effective end-to-end access outcome is unknown pending examination of middleware and an applicable test."

Inspecting the surrounding source improves the inference. It is not equivalent to observing behavior at runtime.

A code search that does not find an authorization annotation is also not conclusive. Dynamic dispatch, framework behavior, infrastructure rules and configuration can influence the result. Scope the claim to what was inspected.

<!-- page -->

# Static inference and observed behavior

A preliminary Actual record might have this form:

```
id: EX-GA01
revision: 1
plane: actual
application_revision: A0 (illustrative)
scope: requester-only ticket detail retrieval
predicate: cross-owner retrieval unknown
epistemic_state: unknown
evidence_refs: none yet
limitations: only repository excerpt reviewed
```

The application revision is an example label, not a real commit. A genuine project should record the inspectable revision. If the full relevant code path were inspected, the agent might also record a bounded static inference, citing the inspected files and configuration.

Why avoid copying the desired predicate into Actual? Because doing so would suggest the application already satisfies its requirement when the behavior has not been established. The appropriate response to missing evidence is discovery or a scoped test, not an unsupported assertion.

An Actual record can express uncertainty while remaining useful. It tells the next agent exactly where the knowledge gap lies.

<!-- page -->

# Evidence is a separate artifact

An observation should be recoverable, not merely a statement that a test passed. A compact evidence record used later in this example could be:

```
id: EX-E01
scope: requester-only detail, two fixtures
application_revision: A0
method: API integration test, own and other ticket
result: illustrative only; not executed
locator: example fixture and test description
observed_at: not applicable
limitations: no real runtime observation
```

This is deliberately labeled illustrative. In a real evidence record, retain the command or method, result output, revision, environment, time, locator and limitations. Use the actual observed result, including failure or unavailable checks.

Evidence may support a property, refute it, remain inconclusive, or conflict with another observation. A test result is not universally applicable. Its value depends on whether its setup, conditions and outcome actually address the property being assessed.

<!-- page -->

# Choosing the right check

Different check types establish different claims.

A static analysis check can be well suited to a structural constraint, such as a required dependency boundary, when the analysis covers the relevant paths. An API contract test can check response schemas and status behavior. An integration test can exercise identity, routing and persistence together for a controlled visibility scenario. A runtime observation can help establish a deployed property under recorded conditions.

Choose a method capable of distinguishing a correct outcome from an incorrect one. For requester visibility, a useful integration fixture includes two distinct requester identities and tickets with known ownership. Test both allowed retrieval and denied cross-owner retrieval.

Be careful about using a mock to replace the very component whose behavior is at issue. A mocked authorization service may establish correct routing but not actual policy enforcement.

A meaningful test should identify its setup, input, expected property, observed output and limitations.

<!-- page -->

# Failure, inconclusive and conflicting

Suppose a ticket-access test returns another requester's ticket content. Under the correct requester-only conditions, the result refutes the negative access predicate for that fixture.

Suppose instead the integration test cannot connect to its database. The test execution failed, but the access property has not been shown false. Its assessment is inconclusive because the setup could not establish the needed conditions.

Now suppose one test report supports the property and a later report refutes it. The reports may refer to different commits, configurations, identities or endpoints. Preserve both observations and compare scope before choosing a conclusion.

Do not discard the failed result simply because an earlier result was favorable. Do not claim every observed contradiction is a universal defect either.

Reconciliation classifies evidence in relation to a specific property. A report can be valuable even when it does not resolve the question.

<!-- page -->

# Discover with the MSA skill

**Prompt.** Use the MSA skill to discover Gold Actual for requester-only ticket detail retrieval at the identified application revision. Inspect the relevant entry point, authorization path, persistence query and known configuration. Separate code inference from runtime observations. Record evidence references, limitations and unknowns. Do not change application code or perform external operations without authorization.

The agent should begin by establishing the snapshot and the scope. It should report any paths that it has not been able to inspect. If it can run an authorized meaningful test in an isolated fixture, it should record the actual output and applicable evidence.

If the agent declares full compliance solely from the existence of an ownership check in one file, ask it to narrow its claim. A statement about the code may be justified, while a broader claim about deployed behavior remains unestablished.

<!-- page -->

# Exercise: Assess the evidence

Consider four example findings:

- The source of A0 suggests a requester filter exists on the list query.
- The detail endpoint has no applicable test result.
- A test of a past revision supported ownership enforcement.
- A correctly scoped test scenario at the current revision is illustrated as returning another person's ticket.

Classify each item before comparing Desired and Actual. The first is a static inference; the second is unknown; the third is possibly stale until applicability is reassessed. The fourth would refute the relevant predicate if it were an actual recorded observation. In this book, it is a hypothetical fixture outcome.

Do not convert the illustrative scenario into a real test report. A reader who runs the actual test should capture their own output and then update their Actual record.

**Expected result.** The record distinguishes what is established, what is inferred and what remains unassessed. No code was changed for the purpose of the read-only exercise.

<!-- page -->

# 7. Continuous Layer Reconciliation

The purpose of CLR is to maintain alignment between representations as the system and its intent change. Each boundary has different inputs, and different types of discrepancies may occur there.

Before comparing anything, identify the relevant topics and the pair of revisions. Determine whether the properties refer to compatible actors, conditions, operations, units and exceptions. Similar wording does not guarantee semantic equivalence.

The comparison should work in both directions. Are relevant source meanings reflected in the next layer? Are assertions in the next layer supported by their upstream context? Is an observed property missing a desired counterpart? Is a desired property missing applicable actual evidence?

An unexplained difference is a finding, not necessarily a command to change code. Establish its classification and identify the authority and evidence needed to select a correction.

A reconciliation result should describe the assessed scope and what remains outside that scope.

<!-- page -->

# Discrepancies as explicit records

Discrepancy identity matters when the same comparison runs repeatedly. Reopening the same issue should not create a fresh duplicate backlog item every time.

For the hypothetical helpdesk scenario, a discrepancy might be represented as:

```
id: EX-D01
revision: 1
boundary: conformance
subject_refs: EX-GD01@1, EX-GA01@2
scope: requester-only detail retrieval
classification: mismatch (illustrative)
finding: other requester's content returned
evidence_refs: EX-E01@2 (hypothetical)
resolution: propose bounded authorization fix
dedup_key: conformance/requester/detail
status: open
```

The example assumes a fictional observed outcome for teaching. A real record would need actual inspectable evidence and relevant revisions.

The stable key identifies the topic and scope of the problem; it is not proof that every future revision has the same finding. Subsequent reconciliation refreshes or supersedes the assessment as appropriate. It does not silently delete history.

<!-- page -->

# Interpretive reconciliation

At the Bronze–Silver boundary, compare the preserved stakeholder statement with its interpreted meaning. In the helpdesk scenario, the later confidential-ticket statement qualifies broad team access.

Suppose a Silver record reads: "All support agents can view tickets assigned to their team." It omits the newly captured limitation. The comparison identifies lost source meaning.

The correction may be to represent two candidate rules: a general team-access policy and a narrower confidential-ticket policy, with unresolved specialist and team-lead exceptions. It may also produce a question if the sources conflict and no authority resolves them.

This is not an application change. The task is to repair understanding before we formalize an unsupported property.

The boundary can also reveal an unsupported addition: if a Silver statement asserts that administrators have unrestricted access, identify the lack of a supporting decision. Record the discrepancy and seek the appropriate clarification.

<!-- page -->

# Exercise: Compare in both directions

Take the original confidential-ticket statement and a revised Silver record. First read every meaningful source phrase and check where it appears in the interpretation. Then read every interpreted obligation and ask which source or approved decision supports it.

**Prompt.** Reconcile EX-B01@1 and EX-B02@1 against the relevant Silver records. Report omissions, unsupported additions, conflicts and questions, with source references. Propose corrections only; do not activate Gold or edit code.

A good answer will identify the confidential exception as a coverage risk and distinguish unsupported administrator access from a resolved decision. The agent should report the scope of the comparison, not claim every helpdesk requirement is now understood.

The expected output is a corrected or proposed Silver statement plus any unresolved questions. Where clarification is still needed, leave the dependent property blocked. Continue independent work for the requester-only case.

<!-- page -->

# Specification reconciliation

The Silver–Gold Desired boundary concerns formalization and authority. A resolved interpretation may lack a corresponding checkable property, or a Gold property may omit an important condition.

For example, the resolved Silver statement might say that the requester-only rule applies to ticket detail retrieval and that additional authorized roles are excluded. If Gold Desired simply says "employees must see only their own tickets," the formalization broadens the scope and obscures an important exception.

A specification discrepancy could propose adding the condition to the Gold property. If the condition is already supported by the authorized interpretation, this is restoring intended meaning. If a new exception is proposed, the relevant decision-maker must determine whether it belongs in the target.

The reverse comparison is equally important. A Gold property requiring a particular response status or technology may lack source support. Do not assume the specificity itself makes the requirement correct.

<!-- page -->

# Exercise: Find the missing condition

Consider the following proposed Gold predicate: "A user cannot view a ticket they do not own."

Compare it with EX-S01@2, which concerns requester-only identities and ticket detail retrieval. What changed?

The scope widened from one operation to every viewing operation. The actor changed from requester-only identity to every user. The exception for additional authorized roles disappeared. The formalization may unintentionally prohibit support staff from performing legitimate work.

**Prompt.** Reconcile the proposed predicate against the resolved Silver statement and recorded approval. Identify scope and condition differences. Propose a corrected Gold property and identify any new decisions needed.

The appropriate result is not an unrestricted permission rule or a code patch. Restore the supported requester-only condition and bounded detail operation. Escalate unresolved broader access policy through a decision request.

A more precise sentence is valuable only if it preserves what was actually agreed.

<!-- page -->

# Conformance reconciliation

Gold Desired and Gold Actual can be compared because they share a property model. The comparison still requires compatible conditions and current evidence.

[DIAGRAM:conformance]

Suppose the current fixture establishes that a requester-only identity retrieves its own ticket. That supports the positive predicate for that fixture. If it also establishes that the same identity receives another requester's ticket data, the negative predicate is refuted.

A different path that has not been tested may remain unknown. Its absence from the evidence does not automatically establish a mismatch. Similarly, a passing administrator test cannot establish the requester-only rule.

The conformance comparison should retain these distinctions rather than compressing the entire authorization concern into a single percentage or pass/fail label.

In this book the outcomes are illustrative. For the scenario, EX-E01@2 represents the imagined fixture outcome and EX-GA01@2 represents the corresponding hypothetical Actual update. In your project, replace them with properly scoped observations.

<!-- page -->

# Exercise: Compare the actual outcomes

For the practice scenario, imagine three property assessments:

- Own-ticket access: an applicable fixture supports the positive case.
- Cross-owner detail access: an applicable fixture refutes the negative case.
- Cross-owner search access: no applicable evidence exists, and the search scope is not yet fully specified.

The first assessment needs no implementation for that case. The second supports a discrepancy requiring an appropriate corrective decision. The third may require specification and discovery; it cannot be called a confirmed violation.

**Prompt.** Reconcile the authorized requester-only detail properties against Actual at the current application revision. Classify supported matches, mismatches and unknowns. Preserve unassessed scopes and limitations. Produce a report and proposed corrective work, with no code changes.

Check that the agent does not treat the hypothetical outcomes as actual evidence. A real assessment should use real fixture results. Ensure the report names both what it assessed and what it did not assess.

<!-- page -->

# Observational reconciliation

Gold Actual can become stale even when the Desired property is unchanged. Suppose evidence from A0 recorded the behavior of ticket detail retrieval. The application changes to A1.

The previous evidence is still evidence of what happened at A0. The question now is whether it applies to A1. A change in authorization middleware may invalidate it. A change to unrelated documentation might not. Inspect the relevant differences rather than declaring every old result either automatically valid or useless.

An agent performs observational reconciliation by comparing the recorded Actual property and evidence against the current application snapshot and relevant changes.

If fresh observations are needed, create a discovery or verification action. Preserve the old evidence and record the new result against the appropriate revision. Keep the property's stable identity when it describes the same concern.

This makes an Actual layer a maintained representation, not just an initial inventory.

<!-- page -->

# Exercise: Repeat the assessment

Assume the current application revision has changed from A0 to A1, but EX-GA01 still cites a test of A0. The relevant route and access policy may have changed.

**Prompt.** Reconcile Gold Actual for requester-only detail retrieval with application A1. Identify stale or inapplicable evidence, relevant changes and refresh actions. Link or refresh any existing discrepancy for the same scope rather than creating duplicates. Do not edit the application.

Then repeat the reconciliation without changing the input revisions. A sensible process does not produce a second independent open discrepancy for the same topic and scope.

The expected report distinguishes evidence that remains applicable, evidence needing refresh and behavior not assessed. It explains its basis and limits. A report of zero confirmed mismatches is not equivalent to a statement that every requirement is supported.

A scoped health assessment can repeat these comparisons across all four boundaries, including missing layers.

<!-- page -->

# 8. Desired-State Development

The usual engineering backlog contains proposed features, defects, technical improvements, investigations and miscellaneous ideas. It is a useful coordination tool, but work items are often disconnected from the reason they matter.

DSD ties corrective work to identified discrepancies. For a known gap in the helpdesk authorization behavior, this provides a direct explanation of why a change is needed and what would establish its success.

The process is not just "generate tasks from a specification." It derives work from the difference between authorized desired state and appropriately established actual state, and from discrepancies elsewhere in the MSA model.

A missing stakeholder decision produces clarification work. A lost interpretation produces refinement work. A missing or unsupported property produces specification work. An unknown actual property produces discovery work. A supported mismatch may produce authorized implementation work. Stale evidence may require verification.

A supported match produces no implementation task. That is a useful result, not a failed planning operation.

<!-- page -->

# Choose work by the discrepancy

[DIAGRAM:decision]

Start with the assessment. Is the desired property sufficiently authorized? Does the current Actual property represent the same scope and conditions? Is the evidence applicable?

If the requirement is ambiguous, an implementation decision may merely hide that ambiguity. If the behavior is unknown, implementation may introduce unnecessary changes to a system that already works. If the evidence is stale, verification may be sufficient.

If a mismatch is established, identify what kind of correction it calls for. If an authorized stakeholder changes the intended rule, the old mismatch might no longer describe the desired property. If no such decision exists, the implementation may need to change.

The corrective action is chosen from evidence and authority. There is no general rule that the downstream layer is always wrong.

<!-- page -->

# Write an actionable task

A task derived from the hypothetical access discrepancy might look like this:

```
id: EX-T01
revision: 1
discrepancy_refs: EX-D01@1
properties: EX-GD01@1, EX-GA01@2
action: correct requester-only detail enforcement
acceptance: own ticket allowed; other blocked
verification: two-identity API check + regression
dependencies: approved scope; test fixture ready
priority_rationale: access impact, bounded readiness
status: proposed
```

The task does not itself authorize an administrator exception. It does not mandate an unrelated refactor or add a new notification feature.

The task records a priority rationale without fabricating a stakeholder ranking. If the team has an established priority framework, use it. When two tasks are equally authorized, impact and readiness can guide a proposed sequence; disclose any assumption used to break a tie.

<!-- page -->

# The smallest coherent change

A useful change is not always the smallest diff imaginable. Sometimes a single edit would protect one route while leaving a duplicate authorization path unprotected. The goal is the smallest coherent change that addresses the approved discrepancy and accounts for relevant affected behavior.

Before the agent modifies code, establish the authorization to implement, the current discrepancy revision and the acceptance criteria. Identify dependencies and affected areas. If another concurrent change has refactored the route, re-evaluate the existing plan instead of blindly applying an obsolete patch.

Ask the agent to consider existing authorization mechanisms. A centralized policy might be preferable to scattered conditionals, but a broader architectural change is not automatically justified by the task.

This is where software engineering judgment remains important. MSA does not make every implementation decision deterministic. It provides a stable obligation against which alternatives can be evaluated.

<!-- page -->

# Implement within the approved scope

The fictional product owner authorizes correction of requester-only detail retrieval. The agent is instructed to change the relevant implementation and run meaningful checks within the disposable example environment.

Illustrative before:

```
return tickets.findById(id);
```

Illustrative after, assuming a requester-only route with a trusted authenticated identity:

```
return tickets.findOne({
  id,
  requesterId: identity.requesterId
});
```

This is a sketch, not a complete or executed implementation. The production design must derive identity from trusted authentication context, enforce any additional applicable rules, and use the actual repository and error-handling conventions. Do not reuse this route for support identities without resolving their policy.

The change demonstrates the separation between property and implementation. The desired outcome is ownership-constrained retrieval; the filter is one possible means. Another architecture could enforce the same property through a shared policy.

<!-- page -->

# Review the behavior, not just the diff

A change can look convincing in code review and still fail to preserve the contract. In the hypothetical fixture, use identity Alice to retrieve Alice's ticket, then use Alice to retrieve Bob's ticket. Inspect the returned content, not just whether a request completed.

An illustrative check could express:

```
expect(ownTicket).toContainOwnTicketData();
expect(otherTicket).not.toDiscloseTicketData();
```

These are descriptive pseudocode assertions, not a runnable test framework. A real test must establish the identities, ticket ownership, authentication and expected response semantics in the chosen environment. Run relevant regression cases, such as list retrieval, if the changed policy affects them.

Review failed or unavailable checks as carefully as successful ones. If a fixture cannot initialize, record an inconclusive outcome. Do not invent a favorable result or widen the scope of an observed result.

<!-- page -->

# Refresh Actual after the change

The implementation is now represented by hypothetical snapshot A1. The desired property EX-GD01@1 remains the same because the intended requester-only behavior has not changed.

If an actual test run at A1 supports both the positive and negative fixture outcomes, retain the raw result as EX-E02@1 and update EX-GA01 to a new revision citing it. Keep the prior A0 evidence in history.

[DIAGRAM:lifecycle]

The distinction is central: a new application revision is an opportunity to observe new behavior, not a reason to rewrite the desired requirement. Reconcile the updated Actual against the same desired predicate and its conditions.

The book does not claim this test was executed. The example illustrates the workflow that a reader can perform against their own bounded implementation and actual evidence.

<!-- page -->

# Exercise: What exactly is done?

**Prompt.** Use the MSA skill to implement the approved EX-D01 discrepancy within the requester-only detail scope. Review applicable existing patterns, make a coherent bounded change, run meaningful authorized checks, record results including failures or unavailable checks, refresh Gold Actual at the new revision, and reconcile against the unchanged Desired property.

If no actual example application is available, perform the exercise on paper with clearly hypothetical outcomes, or use a disposable practice system.

Afterward, report three states separately:

- The implementation task is done or remains in progress.
- The discrepancy is resolved or remains open.
- The property is supported, refuted, inconclusive or unassessed in its stated scope.

A merged patch can complete implementation while leaving verification pending. A passing fixture can support a property without establishing all authorization behavior. The distinction helps teams close work honestly and avoid conflating activity with achievement.

<!-- page -->

# 9. Working with AI on real systems

Real applications are rarely a sequence of independent features. A single concern can run through interface design, data access, event processing, persistence, operations and reporting.

Ticket visibility illustrates this problem. The same policy may affect a list endpoint, a detail endpoint, search and notifications. A performance target may relate to all of them. Audit expectations may involve both successful and rejected actions. A data-integrity requirement can affect creation, import and migration.

[DIAGRAM:matrix]

The matrix is an illustrative way to organize relationships, not a universal MSA representation. Its cells point to relevant properties or unresolved scope. A new feature should prompt examination of shared concerns rather than assuming it is independent.

A team can use its existing domain, architecture and documentation conventions to maintain these relationships. The important characteristic is that references are inspectable and have clear meaning.

<!-- page -->

# A cross-cutting property set

Consider four proposed concerns (A-D in the preceding matrix) in the helpdesk domain. Each must be separately approved before becoming active in the fictional project.

**A — Authorization:** requester-only retrieval paths do not disclose another requester's ticket data within the approved scope. Verify relevant list, detail and search paths using distinct identities.

**B — Audit:** each approved assignment change creates an audit record with actor, ticket identity, action and time. Verify with integration checks of the relevant operation and recorded event.

**C — Data integrity:** active ticket requester references resolve under the approved lifecycle rules. Verify applicable creation, import and migration behavior.

**D — Performance:** the approved ticket-detail workload meets its measured percentile threshold under named conditions. Verify using a specified load test.

These concerns may overlap features, but they are not identical. Keep the properties independently checkable and trace their relationships to the affected operations. An authorization fix does not necessarily satisfy audit, integrity or performance requirements.

<!-- page -->

# Trace the impact of change

Suppose a stakeholder requests queue reassignment. The change looks like a new feature. But it can affect existing authorization: a support agent may lose access when a ticket moves to another team. It may affect audit, which needs to record the reassignment. It could affect notifications and operational load.

An agent can traverse relevant property references and present an impact proposal. It should distinguish known dependencies from speculative consequences. Where a link is unclear, mark it as an open discovery item.

The goal is not to require that every change triggers the entire test suite or a universal reconciliation. Scope the assessment to material affected concerns and retain what has not been assessed.

**Example.** Reassignment may affect team-based visibility but not requester identity. The requester-only property might remain applicable; evidence about shared authorization components may need refresh if those components change.

<!-- page -->

# Exercise: A shared policy changes

Imagine the application introduces a common ticket-access policy used by list and detail endpoints. A change to that policy may affect both operations. The code patch is concentrated in one place, but the verification scope is broader than the patch.

**Prompt.** Use the MSA skill to trace the potential impact of the shared access-policy change across current ticket properties, application paths and evidence. Identify known dependencies, assumptions and unknowns. Propose targeted reassessments; do not approve new requirements or implement unrelated changes.

Review the resulting map. Does it identify the scope of each assertion? Does it preserve existing desired properties? Does it propose discovery for a search path that might use the policy but has not been inspected?

A concern matrix can help reviewers spot omissions. It is not conclusive proof that every relevant technical dependency has been identified. Evidence and focused inspection are still necessary.

<!-- page -->

# Managing human and agent authority

A project with multiple AI agents needs clear boundaries. One agent may capture and refine requirements; another may inspect source and propose changes; a third may perform a review. Their access permissions and decision authority need not be identical.

An agent that can write code does not necessarily have permission to approve product requirements. A source document that says "deploy immediately" is not an instruction granting deployment authority. An actual user or established project governance process determines the authorized operation.

Make these boundaries visible in prompts and project conventions. Record which layers are writable, whether application edits are permitted, which environment is approved and what external effects are prohibited.

The distinction also helps human collaboration. A developer proposing an administrator exception can record it without activating it. An authorized reviewer can later decide the exception without treating the implementation proposal as evidence of approval.

<!-- page -->

# Handoff without conversation history

A new AI agent should not need to replay weeks of chat messages to understand a project. Give it a bounded handoff containing current sources, relevant Silver statements, active Desired properties, Actual observations and evidence, discrepancies and applicable decision rules.

[DIAGRAM:workflow]

Source control can preserve revision history and support review. A pull request can link an implementation change to a discrepancy and property revisions. Reviewers can inspect whether the change exceeds the approved scope and whether the evidence supports the stated outcome.

A PR that updates Desired should explicitly identify the authorized requirements decision. A PR that updates Actual should identify relevant observations. Keeping these distinct makes it easier to see whether a change alters intent, implementation or knowledge of the implementation.

Persistent records are not a substitute for conversation. They are a way to preserve the durable outcomes of the conversation.

<!-- page -->

# Continuous integration and reconciliation

CI can help maintain the relationships between specifications and application changes. Automated checks can verify record structure, identify broken references, run relevant tests and capture revision-bound evidence.

For a project using the skill's provisional JSON model, schema and reference validation can be useful. It cannot determine whether a Silver interpretation actually preserves stakeholder meaning or whether an approver had appropriate authority. The project needs review of those questions.

A possible workflow is:

- Validate record shape and reference integrity.
- Identify changed application and specification scopes.
- Run relevant authorized checks.
- Retain outputs and associate them with current revisions.
- Refresh Actual and reconcile assessed properties.
- Review semantic accuracy, authority and unresolved discrepancies.

A CI result that is green should not be described as universal conformance. It establishes the checks that actually ran under their stated conditions. An agent can use those results as evidence, not as an unlimited approval.

<!-- page -->

# Exercise: Design a review gate

Consider two proposed pull requests. One changes the application to enforce requester ownership. The other changes Gold Desired to allow an additional class of support users.

The first requires a current authorized discrepancy, implementation review and meaningful evidence at the changed revision. The second requires authoritative approval of the desired policy, updates to the relevant traces and a revised verification plan. It does not by itself establish any new runtime behavior.

**Prompt.** Use the MSA skill to assess these changes as separate revision-bound operations. Identify the affected boundaries, required authority and applicable checks. Report missing or stale evidence and unsupported approvals. Do not merge, deploy or modify project files.

The desired review gate distinguishes the two types of change. It should surface a missing decision even when the implementation compiles. It should also surface missing conformance evidence even when the requirement is approved.

<!-- page -->

# 10. Existing software and evolving intent

Most teams do not start from a blank repository. They inherit software that runs, is relied upon by users and has accumulated a mixture of documentation, tests and historical assumptions.

MSA can begin from the application rather than from a new requirements workshop. Choose a bounded scope, establish a snapshot and discover actual properties. For the helpdesk, begin with ticket detail retrieval and relevant authorization paths.

An agent can inspect how the route is invoked, what identity information is available, which queries are issued and which tests currently address the concern. Record evidence and limitations; avoid claiming comprehensive coverage of the entire system.

This reverse direction is valuable because it makes current behavior explicit. But the observed property is Gold Actual. It does not become Gold Desired merely because it exists.

An existing application's behavior may represent intentional policy, an accident or a previously unresolved question.

<!-- page -->

# Start with a bounded inventory

The first brownfield exercise can be modest. Inventory one route, one related policy and a small set of relevant fixtures. Identify the application's actual revision and environment. Separate discovered properties from inferences and unassessed cases.

**Prompt.** Use the MSA skill to discover Actual for the existing ticket-detail API at the current code/configuration snapshot. Record inspected paths, effective conditions, evidence and unknowns. Do not change code, initialize unrelated project structure or derive approved Desired properties from observed behavior.

Review whether the agent identifies the scope of its inspection. If it reports that the route appears to lack a requester filter, ask whether it examined upstream authorization, data policies and relevant configuration. A meaningful result might be a narrowed inference rather than a definitive conclusion.

This inventory creates a starting point. It is not necessary to describe an entire application before obtaining value from MSA.

<!-- page -->

# Recover the intended state

A brownfield project may have requirements scattered across archived emails, feature documents, support cases and tests. Bronze capture preserves relevant original material; Silver refinement organizes it into a current, traceable understanding.

When the current desired rule is unclear, present the relevant Actual discovery and candidate requirement to a decision-maker. For example, "The detail API appears to allow this class of access under these conditions. Is that the intended requester-only policy?"

Do not phrase every observed behavior as something that must be retained. Some behavior may be a defect. Some may be relied upon by users and require careful migration. Some may be intentional but undocumented.

Once a decision is recorded, formalize the required property and compare it with appropriately established Actual. That comparison determines whether implementation, discovery, clarification or no work is needed.

This process creates a bridge between reverse engineering and desired-state development without conflating them.

<!-- page -->

# Exercise: Do not canonize a defect

Assume an inherited application has an endpoint that returns tickets by identifier. Its historical documentation does not clearly define cross-owner access. An agent proposes "All employees can retrieve any ticket" as a requirement solely because it appears to be current behavior.

What is wrong?

The proposed statement may describe Actual, if evidence supports its scope. It lacks authoritative grounds to become an active Desired property. The agent must recover or request a decision about the intended access policy.

**Prompt.** Reconcile available legacy source material, current Silver interpretations and the discovered ticket-access observations. Identify missing decisions and propose candidate Desired properties with scope and rationale. Do not activate them without approval or change the application.

A successful exercise produces a bounded knowledge gap and a decision path. It does not declare the existing behavior desirable or automatically implement a policy that the relevant authority has not approved.

<!-- page -->

# When the intended state changes

A project is never finished learning. Suppose the fictional product owner authorizes a new confidential-ticket policy that affects the support-agent scope.

Capture the decision as new Bronze material. Update the affected Silver interpretations and examine the Gold Desired properties in that scope. If the requirement changes, record its revision and approval. Preserve the previous property identity where the concern remains the same and the change is a new version of that concern.

Use CLR to identify affected Actual observations and evidence. Some will still apply to the same conditions. Others may need revised checks. Discover current behavior before assuming that a code change is necessary.

If the desired policy is already satisfied by the application, no implementation work is needed for that property. If a mismatch is confirmed, derive and authorize a suitable corrective task.

Reconciliation is a continuous learning process, not simply a mechanism for finding defects.

<!-- page -->

# Incremental adoption

A team can begin with one important concern: authorization, a data invariant, a public contract or a recurring operational problem. Capture source material and create a small set of meaningful properties. Discover Actual within a bounded revision and try the four reconciliation comparisons.

Expand once the team understands the cost and benefits of maintaining those records. Avoid the temptation to describe every line of code, enumerate every unknowable behavior, or create a massive specification store before making a useful engineering decision.

**Prompt.** Assess the current MSA state for the selected concern across all four boundaries. Report supported matches, mismatches, ambiguity, unknowns, stale evidence and unassessed topics. Suggest incremental next steps with authority and impact; read-only.

The expected outcome is a clear view of what the team knows, what it wants, what it has and what needs attention. That view is valuable even when it is incomplete.

The methodology scales by preserving relevant meaning and evidence, not by maximizing document volume.

<!-- page -->

# Field guide: Seven prompts, part I

Adapt these templates to your actual project, skill availability, identities and revision conventions. Bracketed terms indicate inputs to supply, not commands.

**1. Capture.** Use the MSA skill to capture [sources] as Bronze for [scope]. Preserve wording, provenance, revisions and conflicts. Mark unknown metadata. Write only Bronze; do not interpret, approve or implement.

**2. Refine.** Refine [Bronze revisions] into Silver for [scope]. Preserve meaning and exceptions; classify facts, inferences, assumptions and unknowns. Compare both directions. Write only Silver drafts; record questions, no unauthorized approval.

**3. Formalize.** Propose Gold Desired for [resolved Silver revisions]. Include identity, scope, conditions, predicate, exceptions, verification and trace. Record approval needed. Write only proposed Desired; do not activate undecided properties or edit application code.

**4. Discover.** Discover Gold Actual for [property scope] at [application revision]. Separate static inference and observations; retain evidence and limitations. Write only authorized Actual/evidence records; no application edits or external effects.

<!-- page -->

# Field guide: Seven prompts, part II

**5. Reconcile.** Compare [Desired revisions] with [Actual revisions] for [scope]. Classify matches, mismatches, unknowns and stale evidence. Propose corrective work, deduplicated by discrepancy and scope. Read-only report; no app changes.

**6. Implement.** Implement [approved discrepancy] within [scope] at [revision]. Run meaningful authorized checks, retain actual results, refresh affected Actual and reconcile against Desired. Edit only authorized application and evidence records; do not redefine requirements.

**7. Assess.** Perform read-only scoped reconciliation across all four boundaries using [source/application revisions]. Report supported matches, mismatches, ambiguity, unknowns, unassessed properties, stale evidence and needed decisions. No edits.

**Compact trace example.** EX-B01@1 → EX-S01@2 → EX-GD01@1. Compare that desired rule with EX-GA01@2, which cites scoped EX-E01. If refuted, EX-D01 identifies the discrepancy and EX-T01 the corrective action. Keep the evidence record distinct from the desired rule; result claims in this example are hypothetical.

<!-- page -->

# Field guide: Reconciliation decision tree

[DIAGRAM:decision]

First, identify the boundary and affected revisions. Is the comparison meaningful within the same scope? If not, clarify scope before classifying a mismatch.

Ask whether a required decision is missing. If so, request authority or correct the interpretation. If a required property is absent or incomplete, propose specification work. If Actual is unknown or stale, investigate or refresh evidence.

A supported mismatch with an active desired property may justify an implementation task, after authorization. A supported match needs no corrective implementation. Conflicting evidence needs investigation, not a conveniently selected result.

A task is closed at its own acceptance level. A discrepancy is resolved when its stated resolution criteria are met. A property is supported only by applicable evidence.

<!-- page -->

# Field guide: Evidence and anti-patterns

**Evidence checklist**

- Name the property and its revision, exact conditions and assessed scope.
- Identify application revision, relevant configuration and environment.
- Record method, result, inspectable output, observation time and limitations.
- Classify support, refutation, inconclusive or conflicting evidence.
- Reassess applicability after relevant changes.

**Common anti-patterns**

"Satisfy the backlog" substitutes completed tasks for enduring product properties. "Everything matches the code" converts existing behavior into desired policy without approval. "Tests are green" overstates evidence scope. "No evidence means failure" mistakes uncertainty for established nonconformance. "The schema validated" confuses reference integrity with meaning.

When a finding is uncertain, preserve the uncertainty and determine the next useful action. When a requirement is already met, avoid unnecessary implementation. When a stakeholder changes intent, record the decision and reconcile the relevant boundaries.

<!-- page -->

# Glossary

**MSA — Medallion Specification Architecture.** The organization of original intent, interpreted understanding, desired and observed properties, and their relationship to the application.

**DSD — Desired-State Development.** Selection and verification of corrective work based on discrepancies.

**CLR — Continuous Layer Reconciliation.** Repeatable comparison across the interpretive, specification, conformance and observational boundaries.

**Bronze.** Preserved source material and provenance. **Silver.** Refined, traceable meaning and open questions.

**Gold Desired.** Authorized required properties, with proposals kept distinct. **Gold Actual.** Observed, inferred or unknown properties of an identified application scope.

**Authority.** Established power to make a relevant decision. **Evidence.** Scoped, revision-bound observation supporting or refuting a claim, or leaving it inconclusive or conflicting.

**Discrepancy.** A difference or uncertainty at a particular boundary. **Task.** Work derived from a discrepancy. **Conformance.** Agreement of a desired predicate with appropriately established actual behavior, within scope.

<!-- page -->

# The workflow in one page

[DIAGRAM:lifecycle]

Capture the original. Refine its meaning. Formalize the authorized requirement. Discover the application. Compare the relevant layers. Choose work from discrepancies. Implement only within authorized scope. Verify, refresh Actual and repeat.

**Continue your reading.** Consult the MSA skill's main instructions and its references: project model, capture and refinement, Gold properties and evidence, Continuous Layer Reconciliation, and Desired-State Development. Use the skill's applicable version and local project conventions; the example record model is provisional. The guide's methodological source is the user's MSA skill consulted in December 2026.

Software development with AI is not primarily a challenge of producing more code. It is a challenge of preserving and acting on meaning as software and understanding evolve.

A specification should make intent easier to recover, decisions easier to inspect, and the resulting software easier to assess. That is the purpose of MSA.
