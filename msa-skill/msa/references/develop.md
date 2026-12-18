# Desired-State Development

DSD uses the difference between active desired properties and evidence-backed actual properties to select and verify work. Task lists are derived views of that difference.

## Plan

Read the affected boundary procedure in `reconcile.md`. Confirm the discrepancy is current. Classify the next action as clarification, interpretation, specification, discovery, implementation, or verification. Unknown behavior usually needs discovery before a code-change task. A specification decision needs its authority rather than an implementation workaround.

Find existing work by discrepancy, scope, and corrective action. Update or link it instead of duplicating it. Give a task discrepancy references, affected property revisions, an actionable change, acceptance criteria, verification method, dependencies, and priority rationale. Do not invent stakeholder priority; use established priority, then impact and readiness, and disclose any tie-breaking assumption.

## Implement when requested

Select work with sufficient requirement authority within the user's implementation request. Do not treat “reconcile” or “generate tasks” alone as permission to change application code. Resolve blocking ambiguity before dependent changes; continue independent authorized work. If the application already meets the desired property, verify and update the assessment rather than making an unnecessary change.

Make the smallest coherent implementation change and run checks meaningful to the acceptance criteria and affected behavior. Record actual results, including failed or unavailable checks. Refresh Actual and reconcile the property at the new application revision. Preserve the desired-property identity through the change.

## Close at the appropriate level

Task done, discrepancy resolved, and property supported are distinct states. A merged patch without applicable evidence can complete coding while leaving verification open. A desired-state change can resolve a specification discrepancy without proving an unrelated runtime property. Report remaining gaps explicitly and retain earlier evidence for history.
