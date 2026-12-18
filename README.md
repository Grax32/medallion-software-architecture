# Medallion Specification Architecture

Medallion Specification Architecture (MSA) maintains traceability between stakeholder intent, interpreted requirements, desired properties, observed properties, and software evidence. Desired-State Development (DSD) derives work from discrepancies; Continuous Layer Reconciliation (CLR) compares the representations as the project evolves.

This repository brings together the MSA skill, a working book, and a runnable ticketing example.

| Location | Contents |
| --- | --- |
| [msa-skill/msa/SKILL.md](msa-skill/msa/SKILL.md) | Reusable MSA instructions and references |
| [msa-skill/](msa-skill/) | Provisional schema, validator, tests, and plugin packaging |
| [book/](book/) | Book blueprint, Gold Desired specification, rough manuscript, PDFs, and renderer |
| [examples/trouble-desk/](examples/trouble-desk/README.md) | Angular/NestJS ticketing application, layered documentation, tests, and deployment configuration |
| [docs/architecture.md](docs/architecture.md) | Shared terminology and deliverable boundaries |
| [docs/merge-notes.md](docs/merge-notes.md) | Provenance, exclusions, and unresolved alignment work |

## Skill checks and packaging

From the repository root, with Python 3.10+ and `jsonschema` 4.18+ installed:

```sh
python3 -m unittest discover -s msa-skill/tests -v
python3 msa-skill/msa/scripts/validate.py msa-skill/msa/assets/example.msa.json
python3 msa-skill/msa/scripts/validate.py msa-skill/msa/assets/project.msa.json
python3 msa-skill/scripts/build_plugin.py
```

The plugin ZIP is generated under `msa-skill/dist/`. Schema validation establishes structural integrity, not semantic agreement or software conformance.

## Run the example

Run the application's npm and Docker commands from its directory:

```sh
cd examples/trouble-desk
cp .env.example .env
npm ci
npm run build
npm run typecheck
npm test
```

Follow the [application README](examples/trouble-desk/README.md) for database setup, Docker, integration checks, browser checks, and deployment limitations. CI uses this same application directory and Docker build context.

## Render the book

The existing renderer requires ReportLab and DejaVu fonts at `/usr/share/fonts/truetype/dejavu`. Run it from the book directory; it regenerates the rough draft PDF:

```sh
cd book
python3 render_book.py
```

The manuscript's helpdesk examples remain illustrative. The executable example has not yet been reconciled with the manuscript or assessed as a conforming implementation of it.
