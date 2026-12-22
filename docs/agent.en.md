# litz-wire-research · Lookup and reuse

[简体中文](agent.md) · [README](../README.md) · [Pages](https://yuxuan6426.github.io/litz-wire-research/?lang=en) · [JSON](../agent.json)

Miao Yuxuan, Huainan Normal University. Case 3 of full_20261005_coax640 supplies the current table and field results. The interactive figure redraws the archived values.

Run these from the repository root. Lookup reads task metadata and the selected file. It does not run the example commands. Python 3.11+

```sh
python tools/reuse.py list
python tools/reuse.py search currents
python tools/reuse.py show currents
```

Read one JSON object on success (exit 0). Empty search results are valid. Invalid input or unknown IDs return 2. Missing or stale sources return 1. Errors go to stderr. Cite `source.path` and `source.line` from your checkout.

## currents · Check strand 635 and the total current

Check strand 635, its magnitude and phase. Contrast the sum of magnitudes with the complex total and explain the gap.

```sh
python tools/reuse.py show currents
```

Install the package. Read the real and imaginary parts by strand ID, verify the archive SHA-256 and check the published spread. [`python/litz_research/current_audit.py`](https://github.com/yuxuan6426/litz-wire-research/blob/main/python/litz_research/current_audit.py#L48)

Strand 635 is about 177.902 mA at 35.710°. Magnitudes sum to 27.0212 A. The phasor sum is about 20 + j0 A.

Verify at the root

```sh
python -m litz_research.cli currents --strand 635
```


## import · Check a custom current table

Use the archived CSV as a sample input. Explain the required headers, units and failure condition.

```sh
python tools/reuse.py show import
```

Use strand ID, real and imaginary current and a positive real RMS target. Optional provenance fields must describe one run. [`python/litz_research/current_audit.py`](https://github.com/yuxuan6426/litz-wire-research/blob/main/python/litz_research/current_audit.py#L17)

Relative residual is below 10⁻⁸. CSV mode checks balance only. Verify provenance separately.

Verify at the root

```sh
python -m litz_research.cli currents --csv manuscript/data/coax640_currents.csv --target-a 20 --strand 1
```


## power · Balance bundle and return loss

Check the bundle and return losses against the input power, in watts per axial meter.

```sh
python tools/reuse.py show power
```

Use one finite-element case from cases[2] in manuscript/data/data.json. [`manuscript/metrics.json`](https://github.com/yuxuan6426/litz-wire-research/blob/main/manuscript/metrics.json#L30)

6.3172 + 2.19621 ≈ 8.51341 W per axial meter. Keep return loss separate.


## area · Use the right copper area

Compare 640 × 0.100 mm and 400 × 0.125 mm nominal copper areas. Distinguish the meshed area.

```sh
python tools/reuse.py show area
```

The nominal circles and the mesh polygons have slightly different areas. [`configs/reference_values.json`](https://github.com/yuxuan6426/litz-wire-research/blob/main/configs/reference_values.json#L21)

Nominal areas are 5.02655 and 4.90874 mm². The actual 640-strand mesh has about 5.01848 mm².


## calibration · Check the 2 mm wire reference

Inspect the analytical route. Check units and loss from archived values, then explain the unequal areas.

```sh
python tools/reuse.py show calibration
```

Isolated long round wire at 20 A RMS and 200 kHz. P = I² Rac. [`configs/reference_values.json`](https://github.com/yuxuan6426/litz-wire-research/blob/main/configs/reference_values.json#L16)

20.0162 mΩ/m gives 8.00648 W/m. Area is about 3.14159 mm², for calibration only.

Verify at the root

```sh
python -m litz_research.cli models analytic --json
```


## terminal · Trace the common-terminal constraint

Identify both constraints and explain why strand currents can differ.

```sh
python tools/reuse.py show terminal
```

Find route/common_terminal in the native catalog and retain the imposed current and return geometry. [`models/common_terminal/README.md`](https://github.com/yuxuan6426/litz-wire-research/blob/main/models/common_terminal/README.md#L7)

Strands share a terminal voltage and their phasors must add to the imposed current.

Verify at the root

```sh
python tools/BuildAgentCatalog.py --show route/common_terminal
```


## retained · Read a retained diagnostic failure

Separate the run ID, execution result and physical acceptance in the record. Do not launch a solver.

```sh
python tools/reuse.py show retained
```

Inspect the saved A–φ diagnostics. [`automation/examples/verification.json`](https://github.com/yuxuan6426/litz-wire-research/blob/main/automation/examples/verification.json#L235)

rc2_aphi_bound_fields_01 completed with physical status failed_retained_phi_gauge.

Verify at the root

```sh
python tools/BuildAgentCatalog.py --show case/aphi-diagnostics
```

## Scope and maintenance

Report the run ID, source and physical assumptions. Separate execution status from physical acceptance. 2D straight strands, infinite axial length, common terminals and coaxial return. Transposition, ends and thermal behavior need separate models. One case cannot rank designs.

Preserve the raw bytes of research records. Regenerate the research catalog and llms files with tools/BuildAgentCatalog.py and verify with --check.

Software MIT · Original text, figures and data CC BY 4.0 · Miao Yuxuan, Huainan Normal University.
