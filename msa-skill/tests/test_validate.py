"""Meaningful integrity checks for the optional artifact-bundle validator."""

import copy
import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "msa" / "scripts" / "validate.py"
module_spec = importlib.util.spec_from_file_location("msa_validate", SCRIPT)
validator = importlib.util.module_from_spec(module_spec)
module_spec.loader.exec_module(validator)


class BundleValidationTests(unittest.TestCase):
    def setUp(self):
        self.bundle = json.loads((ROOT / "msa/assets/example.msa.json").read_text())

    def item(self, ident):
        return next(item for item in self.bundle["artifacts"] if item["id"] == ident)

    def test_example_and_empty_starter_are_structurally_valid(self):
        self.assertEqual(validator.validate_bundle(self.bundle), ([], []))
        starter = json.loads((ROOT / "msa/assets/project.msa.json").read_text())
        self.assertEqual(validator.validate_bundle(starter), ([], []))

    def test_duplicate_ids_are_rejected(self):
        self.bundle["artifacts"].append(copy.deepcopy(self.item("BR-1")))
        self.assertTrue(validator.validate_bundle(self.bundle)[0])

    def test_broken_and_wrong_layer_references_are_rejected(self):
        for target in ("missing", "GD-1"):
            with self.subTest(target=target):
                self.item("SI-1")["source_refs"][0]["id"] = target
                self.assertTrue(validator.validate_bundle(self.bundle)[0])

    def test_revision_pins_distinguish_stale_from_impossible(self):
        self.item("BR-1")["revision"] = 2
        errors, warnings = validator.validate_bundle(self.bundle)
        self.assertFalse(errors)
        self.assertTrue(warnings)
        self.item("SI-1")["source_refs"][0]["revision"] = 3
        self.assertTrue(validator.validate_bundle(self.bundle)[0])

    def test_observed_behavior_cannot_be_promoted_without_authority(self):
        self.item("GD-1")["decision"] = None
        self.assertTrue(validator.validate_bundle(self.bundle)[0])

    def test_actual_fact_requires_evidence_but_unknown_does_not(self):
        self.item("GA-1")["evidence_refs"] = []
        self.assertTrue(validator.validate_bundle(self.bundle)[0])
        self.item("GA-1")["epistemic_state"] = "unknown"
        self.assertFalse(validator.validate_bundle(self.bundle)[0])

    def test_repeated_work_keys_are_rejected_until_closed(self):
        for ident, closed in (("DI-1", "resolved"), ("TA-1", "done")):
            with self.subTest(ident=ident):
                duplicate = copy.deepcopy(self.item(ident))
                duplicate["id"] = ident + "-duplicate"
                self.bundle["artifacts"].append(duplicate)
                self.assertTrue(validator.validate_bundle(self.bundle)[0])
                duplicate["status"] = closed
                self.assertFalse(validator.validate_bundle(self.bundle)[0])

    def test_evidence_from_another_application_revision_warns(self):
        self.bundle["project"]["application_revision"] = "fictional-build-2"
        errors, warnings = validator.validate_bundle(self.bundle)
        self.assertFalse(errors)
        self.assertTrue(warnings)

    def test_invalid_dates_and_missing_required_fields_are_rejected(self):
        for value in ("yesterday", "2026-02-30T13:00:00Z", "2026-01-01T13:00:00"):
            with self.subTest(value=value):
                self.item("EV-1")["observed_at"] = value
                self.assertTrue(validator.validate_bundle(self.bundle)[0])
        self.item("EV-1")["observed_at"] = "2026-01-01T13:00:00Z"
        del self.item("GD-1")["scope"]
        self.assertTrue(validator.validate_bundle(self.bundle)[0])

    def test_cli_rejects_duplicate_json_keys_and_does_not_write(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "invalid.json"
            original = '{"format_version":"0.1","format_version":"0.2"}'
            path.write_text(original)
            result = subprocess.run([sys.executable, str(SCRIPT), str(path)], capture_output=True, text=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("duplicate JSON key", result.stderr)
            self.assertEqual(path.read_text(), original)


if __name__ == "__main__":
    unittest.main()
