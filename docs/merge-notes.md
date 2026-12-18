# Local consolidation — December 18, 2026

This working tree combines two local folders. Both original folders remain in place. Remote repository changes are deferred.

| Source | Destination | Treatment |
| --- | --- | --- |
| `medallion-software-architecture/book/` | `book/` | Preserved, including existing PDFs |
| `medallion-software-architecture/msa-skill/` | `msa-skill/` | Preserved; this directory was untracked in the source repository |
| `medallion-software-architecture/.git/` | `.git/` | Existing history and remote configuration copied; source HEAD was `2ebf19e` |
| `medallion-software-architecture/LICENSE` | `LICENSE` | Preserved |
| `medallion-software-architecture/README.md` | `docs/merge-sources/software-README.md` | Original retained; root README replaced with a combined entry point |
| `medallion-software-architecture/.gitignore` | `.gitignore` | Preserved and extended for local runtime data and Python caches |
| `medallion-specification-architecture/` | `examples/trouble-desk/` | Application and layered documentation preserved as a self-contained project |
| Application `.github/workflows/ci.yaml` | `.github/workflows/ci.yaml` | Moved to the repository root and adapted to the example's working directory; skill checks added |

The application source folder contained no local `.git` directory, so no second local Git history was available to combine. No merge commit, remote rename, fetch, push, or remote repository change is part of this consolidation. Existing remote configuration remains unchanged.

## Exclusions

Local `.env` credentials, `node_modules/`, `.data/`, `.angular/`, `dist/`, `coverage/`, Python caches, and bytecode were excluded. These remain in the source folders where present. The application's `.env.example`, package lockfile, migrations, and original documentation are retained. Dependencies and generated outputs can be recreated using the documented commands.

## Follow-up work

- Reconcile the application's older Gold/progress model with the skill's distinct Gold Desired and Gold Actual representations. Preserve source wording and requirement identifiers during that work.
- Decide whether the executable ticketing project becomes the book's companion and map their requirements before making that claim.
- Assess the existing manuscript against its Gold Desired specification. The book specification's handoff still describes a pre-manuscript assessment state; a manuscript and PDFs now exist, but their conformance has not been established by this merge.
- Refresh application evidence against the merged revision and retain the existing unverified deployment and launch gates.
- Address the remote repository name and publication after reviewing this local merge.

## Local merge verification

- Compared 80 preserved source/document files against their originals byte for byte. Intentional integration edits are the root README, root ignore rules, and relocated CI workflow; new documentation records the layout and pending reconciliation.
- Passed all 10 skill validator tests, both bundled JSON validations, plugin ZIP generation, and archive integrity inspection.
- Passed application formatting, build, TypeScript checks, all five domain tests, and all 20 PostgreSQL/API integration scenarios from `examples/trouble-desk/`.
- Passed CI YAML/path checks, new documentation link checks, and `git diff --check`.
- Passed `docker compose config -q` after Docker became available. Container image builds, full Compose startup, browser checks, and book rendering were not run during this merge.

For local verification, installed application dependencies were copied from the original folder into the merged example; builds, Python checks, and plugin packaging recreated ignored outputs. These local files are excluded from Git and do not replace the documented clean-install workflow. The integration suite required permission to bind local test ports; it passed when run with that access.
