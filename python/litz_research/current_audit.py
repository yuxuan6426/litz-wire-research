"""Read-only complex-current balance for archived or user-supplied RMS data."""
from __future__ import annotations

import csv
import hashlib
import io
import math
from pathlib import Path

from .common import read

ARCHIVE = Path("manuscript/data/coax640_currents.csv")
COLUMNS = ("strand_id", "Re_I_RMS_A", "Im_I_RMS_A")
TOLERANCE = 1e-8


def read_currents(blob: bytes) -> dict[int, complex]:
    """Use real and imaginary components. Refuse mixed cases or ambiguous IDs."""
    table = csv.DictReader(io.StringIO(blob.decode("utf-8-sig"), newline=""), strict=True)
    header = table.fieldnames or []
    if len(header) != len(set(header)) or not set(COLUMNS).issubset(header):
        raise ValueError("Expected unique headers including " + ", ".join(COLUMNS))
    values = {}
    identity = None
    for row in table:
        line = table.line_num
        if None in row or any(v is None for v in row.values()):
            raise ValueError(f"Unexpected column count on line {line}")
        case = (row.get("source_run_id"), row.get("source_model"))
        if identity is not None and identity != case:
            raise ValueError(f"Mixed source runs or models on line {line}")
        identity = case
        try:
            number = int(row[COLUMNS[0]])
            current = complex(float(row[COLUMNS[1]]), float(row[COLUMNS[2]]))
        except ValueError as error:
            raise ValueError(f"Invalid strand ID or current on line {line}") from error
        if number <= 0 or number in values:
            raise ValueError(f"Expected a positive, unique strand ID on line {line}")
        if not math.isfinite(abs(current)):
            raise ValueError(f"Non-finite current on line {line}")
        values[number] = current
    if not values:
        raise ValueError("No current records")
    return values


def audit(root: Path, file: Path | None = None, target: float | None = None,
          strand: int | None = None) -> dict:
    """Compare the phasor sum to a positive, real RMS terminal current."""
    archived = file is None
    if archived:
        if target is not None and target != 20.0:
            raise ValueError("The archived case uses 20 A. Supply --csv for your own case.")
        file, target = root / ARCHIVE, 20.0
    if target is None or not math.isfinite(target) or target <= 0:
        raise ValueError("Supply a finite positive --target-a in RMS amperes.")
    blob = file.read_bytes()
    digest = hashlib.sha256(blob).hexdigest()
    if archived:
        metric = read(root / "manuscript/metrics.json")["coax_spread"]
        if metric["source"] != ARCHIVE.as_posix() or digest != metric["source_sha256"]:
            raise ValueError("Archive identity differs from manuscript/metrics.json")
    try:
        currents = read_currents(blob)
        n = len(currents)
        if archived and set(currents) != set(range(1, 641)):
            raise ValueError("Expected all 640 archived strand IDs.")
        if strand is not None and strand not in currents:
            raise ValueError("Selected strand is absent from the data.")
        total = complex(math.fsum(v.real for v in currents.values()),
                        math.fsum(v.imag for v in currents.values()))
        summed_magnitudes = math.fsum(abs(v) for v in currents.values())
        residual = abs(total - target) / target
        spread = math.sqrt(math.fsum(abs(v / target * n - 1)**2
                                    for v in currents.values()) / n)
    except (csv.Error, OverflowError) as error:
        raise ValueError("Invalid CSV or numeric range") from error
    if not all(math.isfinite(v) for v in (residual, spread, summed_magnitudes)):
        raise ValueError("Numeric range exceeded")
    if archived and not math.isclose(spread, metric["value"], rel_tol=1e-10):
        raise ValueError("Spread differs from the manuscript metric.")
    answer = {
        "source": ARCHIVE.as_posix() if archived else "user_csv",
        "source_sha256": digest,
        "strands": n,
        "target_rms_a": target,
        "sum_re_a": total.real, "sum_im_a": total.imag,
        "sum_magnitudes_a": summed_magnitudes,
        "normalized_rms_spread": spread,
        "relative_residual": residual,
        "relative_tolerance": TOLERANCE,
        "current_balance_passed": residual <= TOLERANCE,
        "scope": "RMS phasor sum only. No field solve, loss ranking or design acceptance.",
    }
    if strand is not None:
        value = currents[strand]
        answer["strand"] = {"strand_id": strand, "re_a": value.real, "im_a": value.imag,
                            "magnitude_a": abs(value),
                            "phase_deg": math.degrees(math.atan2(value.imag, value.real))
                            if value else None}
    return answer
