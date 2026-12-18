# Gold properties and evidence

## Gold Desired

Read relevant Silver statements, source revisions, and decisions. State each property with a stable identity, scope and conditions, observable predicate, verification method, exceptions when applicable, and upstream traceability. Match precision to available knowledge. An aspiration such as “fast” remains an unresolved decision until a meaningful threshold and measurement conditions exist.

Keep proposals separate from active requirements. Activate only when the user's instruction or established project authority supports the decision. Record who or what authorized it and why. An implementation task or existing behavior supplies no requirements authority. If Silver and Gold disagree, record a specification discrepancy and propose the appropriate correction; do not silently rewrite stakeholder intent.

## Gold Actual

Establish the application snapshot: commit or build, relevant configuration, environment, dependencies, and deployment scope as available. Inspect only what is needed for the requested property. Distinguish properties inferred from static code from properties observed in tests or runtime. Record uncertain or uninspected behavior explicitly. Avoid application operations with external effects merely to discover behavior.

Use the same scope/predicate/verification shape as Desired. Record the observed property as it is, including undocumented behavior and failures. Trace it to evidence and application revisions. An inferred property is permissible if labeled and limited appropriately; it is not runtime verification. A property without evidence remains unknown.

## Evidence and verification

Choose evidence that can establish or refute the actual predicate: static analysis for certain structural constraints, contract tests for interfaces, integration tests for interactions, or runtime observations for deployed behavior. Prefer existing meaningful checks. Record the method or command, inspected revision and environment, observation time, result, inspectable output locator, and limitations. Preserve raw output alongside its interpretation where useful.

A passing unit test does not prove all application behavior. Absence in a code search does not by itself prove a feature is absent. A failed test caused by unavailable infrastructure is inconclusive about the property. Contradictory observations may indicate scope differences; preserve both and investigate. Previously passing evidence becomes stale when relevant inputs change until applicability is reassessed.

Refresh affected Actual properties after application changes, then reconcile against Desired. Do not change Desired to make tests pass. Verification may demonstrate support, contradiction, uncertainty, or stale evidence. Close a discrepancy only when its resolution criteria are met; clarification may close through an authorized decision, while an implementation mismatch needs applicable verification.
