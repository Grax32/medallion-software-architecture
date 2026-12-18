#!/usr/bin/env python3
"""Validate the provisional MSA bundle, without assessing semantic compliance."""

import argparse
from datetime import datetime
import json
import re
import sys
from pathlib import Path

try:
    from jsonschema import Draft202012Validator, FormatChecker
except ImportError:
    raise SystemExit("MSA validation requires jsonschema>=4.18 in your Python environment.")


SCHEMA = Path(__file__).resolve().parents[1] / "assets" / "project.schema.json"
REFERENCE_FIELDS = ("source_refs", "evidence_refs", "subject_refs", "discrepancy_refs")
FORMATS = FormatChecker()


@FORMATS.checks("date-time")
def is_timestamp(value):
    # jsonschema's default date-time checker needs optional format dependencies.
    # Keep timestamp validation deterministic with the documented dependency alone.
    if not isinstance(value, str):
        return True  # The schema's type keyword handles non-strings.
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}[Tt]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:[Zz]|[+-]\d{2}:\d{2})", value):
        return False
    try:
        datetime.fromisoformat(value.upper().replace("Z", "+00:00"))
    except ValueError:
        return False
    return True


def validate_bundle(bundle):
    """Return structural errors and freshness warnings; do not mutate the bundle."""
    schema = json.loads(SCHEMA.read_text(encoding="utf-8"))
    Draft202012Validator.check_schema(schema)
    validator = Draft202012Validator(schema, format_checker=FORMATS)
    errors = []
    warnings = []
    for error in validator.iter_errors(bundle):
        path = "/".join(str(part) for part in error.absolute_path) or "root"
        # oneOf errors include entire records; keep diagnostics useful and bounded.
        if error.validator == "oneOf":
            errors.append(f"{path}: record does not match its artifact schema")
        else:
            errors.append(f"{path}: {error.message}")
    if errors:
        return errors, warnings

    records = {}
    for item in bundle["artifacts"]:
        if item["id"] in records:
            errors.append(f"duplicate artifact id: {item['id']}")
        records[item["id"]] = item
    if errors:
        return errors, warnings

    def layer(item):
        return item.get("plane") if item["kind"] == "specification" else item["kind"]

    boundary_layers = {
        "interpretive": {"bronze", "silver"},
        "specification": {"silver", "desired"},
        "conformance": {"desired", "actual"},
        "observational": {"actual", "evidence"},
    }
    active_keys = set()
    for item in records.values():
        ident = item["id"]
        kind = item["kind"]
        for field in REFERENCE_FIELDS:
            seen = set()
            for ref in item.get(field, []):
                ref_id = ref["id"]
                if ref_id in seen:
                    errors.append(f"{ident}.{field}: duplicate reference to {ref_id}")
                seen.add(ref_id)
                target = records.get(ref_id)
                if target is None:
                    errors.append(f"{ident}.{field}: missing artifact {ref_id}")
                    continue
                if ref_id == ident:
                    errors.append(f"{ident}.{field}: self-reference")
                if ref["revision"] > target["revision"]:
                    errors.append(f"{ident}.{field}: future revision of {ref_id}")
                elif ref["revision"] < target["revision"]:
                    warnings.append(f"{ident}.{field}: stale pin to {ref_id}@{ref['revision']}; current revision is {target['revision']}")
                if target["status"] == "superseded" and item["status"] != "superseded":
                    warnings.append(f"{ident}.{field}: references superseded artifact {ref_id}")
                allowed = None
                if field == "source_refs":
                    allowed = {"bronze"} if kind == "silver" else {"silver"}
                elif field == "evidence_refs":
                    allowed = {"evidence"}
                elif field == "discrepancy_refs":
                    allowed = {"discrepancy"}
                elif field == "subject_refs":
                    allowed = boundary_layers[item["boundary"]]
                if layer(target) not in allowed:
                    errors.append(f"{ident}.{field}: {ref_id} belongs to the wrong layer")

        if kind == "specification":
            if item["plane"] == "desired":
                if not item["source_refs"]:
                    errors.append(f"{ident}: desired property needs Silver provenance")
                if item["evidence_refs"]:
                    errors.append(f"{ident}: attach observations to Actual, not Desired")
                if item["status"] == "active" and not (item["decision"] or "").strip():
                    errors.append(f"{ident}: active desired property needs a decision record")
            else:
                if item["source_refs"]:
                    errors.append(f"{ident}: Actual must be based on evidence, not Silver requirements")
                if item["epistemic_state"] in {"fact", "inference"} and not item["evidence_refs"]:
                    errors.append(f"{ident}: fact or inference about Actual needs evidence")

        if kind == "evidence" and item["status"] == "recorded":
            if item["application_revision"] != bundle["project"]["application_revision"]:
                warnings.append(f"{ident}: evidence is from another application revision; reassess applicability")

        active = (kind == "discrepancy" and item["status"] == "open") or (
            kind == "task" and item["status"] not in {"done", "cancelled"}
        )
        if active:
            key = (kind, item["dedup_key"])
            if key in active_keys:
                errors.append(f"{ident}: duplicate active {kind} key {item['dedup_key']}")
            active_keys.add(key)

    return errors, warnings


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key: {key}")
        result[key] = value
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("bundle", type=Path, help="Project JSON bundle to inspect (read-only)")
    args = parser.parse_args()
    try:
        bundle = json.loads(args.bundle.read_text(encoding="utf-8"), object_pairs_hook=unique_object)
    except (OSError, ValueError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1
    errors, warnings = validate_bundle(bundle)
    for error in errors:
        print(f"ERROR: {error}", file=sys.stderr)
    for warning in warnings:
        print(f"WARNING: {warning}", file=sys.stderr)
    if errors:
        print(f"Invalid bundle: {len(errors)} error(s), {len(warnings)} warning(s).", file=sys.stderr)
        return 1
    print(f"Structure valid: {len(bundle['artifacts'])} artifacts, {len(warnings)} warning(s). Semantic compliance was not assessed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
