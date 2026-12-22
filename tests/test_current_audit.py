"""Source-only checks: no solver or device required."""
import csv
import json
from pathlib import Path
import tempfile
import unittest

from litz_research.cli import _load_parameters
from litz_research.current_audit import audit
from litz_research.tasks import parameters

ROOT = Path(__file__).resolve().parents[1]


class CurrentChecks(unittest.TestCase):
    def test_archived_case(self):
        report = audit(ROOT, strand=635)
        self.assertTrue(report["current_balance_passed"])
        self.assertEqual(report["strands"], 640)
        self.assertAlmostEqual(report["sum_re_a"], 20.0, places=11)
        self.assertAlmostEqual(report["sum_im_a"], 0.0, places=11)
        self.assertAlmostEqual(report["sum_magnitudes_a"], 27.0212137353)
        self.assertAlmostEqual(report["normalized_rms_spread"], 1.85421358279)
        self.assertAlmostEqual(report["strand"]["magnitude_a"], 0.17790165)
        self.assertAlmostEqual(report["strand"]["phase_deg"], 35.710247951)

    def test_custom_rows(self):
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / "test currents.csv"
            with f.open("w", encoding="utf-8-sig", newline="") as stream:
                csv.writer(stream).writerows([
                    ["strand_id", "Re_I_RMS_A", "Im_I_RMS_A"],
                    [93, 3, 4], [2, 3, -4], [3, 0, 0],
                ])
            report = audit(ROOT, f, 6, 93)
            self.assertTrue(report["current_balance_passed"])
            self.assertEqual(report["sum_magnitudes_a"], 10)
            self.assertEqual(report["strand"]["magnitude_a"], 5)
            self.assertIsNone(audit(ROOT, f, 6, 3)["strand"]["phase_deg"])
            self.assertFalse(audit(ROOT, f, 10)["current_balance_passed"])
            with self.assertRaises(ValueError):
                audit(ROOT, f, 6, 5)
            with self.assertRaises(ValueError):
                audit(ROOT, f)
            with self.assertRaises(ValueError):
                audit(ROOT, target=10)

    def test_invalid_rows(self):
        header = "strand_id,Re_I_RMS_A,Im_I_RMS_A,source_run_id"
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / "example.csv"
            for lines in [
                [header], ["strand_id,RMS_A", "1,0"],
                [header, "7,3,4,a", "7,3,-4,a"],
                [header, "7,3,4,a", "8,3,-4,b"],
                [header, "7,NaN,0,a"], [header, "7,1,Inf,a"],
                [header, "7,2,a"], [header, "0,1,2,a"],
                [header, "x,8,2,a"], [header + ",strand_id", "1,2,3,a,1"],
            ]:
                f.write_text(chr(10).join(lines), encoding="utf-8")
                with self.subTest(lines=lines), self.assertRaises(ValueError):
                    audit(ROOT, f, 6)

    def test_parameters_reject_wrong_types_before_planning(self):
        for model, values in (
            ("analytic", []), ("analytic", {"current_RMS_A": True}),
            ("analytic", {"frequency_Hz": "200000"}),
            ("analytic", {"current_RMS_A": 10**800}),
            ("coax", {"strands": True}), ("rt0", {"dimensions": None}),
            ("gpu", {"matrix_size": True}), ("geometry", {"kind": []}),
        ):
            with self.subTest(model=model, values=values), self.assertRaises(ValueError):
                parameters(model, values)
        self.assertEqual(parameters("analytic", {"current_RMS_A": 7})["current_RMS_A"], 7)
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / "input.json"
            for invalid in [None, [], False, ""]:
                f.write_text(json.dumps(invalid), encoding="utf-8")
                with self.assertRaises(ValueError):
                    _load_parameters(f)
