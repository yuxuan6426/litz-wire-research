# Litz Wire Research

[简体中文](README.zh-CN.md) · [Product tour](https://yuxuan6426.github.io/litz-wire-research/?lang=en) · [Source lookup](docs/agent.en.md) · [Agent](AGENTS.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/reuse/cover-en-dark.svg">
  <img src="docs/reuse/cover-en-light.svg" width="100%" alt="Trace the current in each strand · 200 kHz  ·  640 × 0.100 mm  ·  20 A RMS">
</picture>

## How 640 strand currents add up to 20 A

Adding the 640 current magnitudes in the 200 kHz model gives 27.02 A. Adding their complex values recovers the 20 A port current. Inspect individual rows, check power and run the same balance test on your own table.

### Check strand 635

Use a separate Python 3.11+ environment at the checkout root. This verifies the table identity and sums the currents without launching Wolfram or Ansys.

```sh
python -m pip install -e .
python -m litz_research.cli currents --strand 635
```

Your own UTF-8 CSV needs `strand_id`, `Re_I_RMS_A` and `Im_I_RMS_A`. Replace 20 with the RMS terminal current in amperes, using the port as the zero-phase reference.

```sh
python -m litz_research.cli currents --csv sample.csv --target-a 20
```

[Explore and download the data](https://yuxuan6426.github.io/litz-wire-research/?lang=en#viewer) · [Research catalog](docs/agent-catalog.md)

## Ask an agent

> Use a checkout of https://github.com/yuxuan6426/litz-wire-research. Read AGENTS.md, preserve local changes and run `python tools/reuse.py show currents` at the root. Check strand 635, its magnitude and phase. Contrast the sum of magnitudes with the complex total and explain the gap. Cite the command and source lines. Identify anything unverified. Report the run ID, source and physical assumptions. Separate execution status from physical acceptance.

Local lookup requires Python 3.11+ and works offline.

```sh
python tools/reuse.py list
python tools/reuse.py show currents
```

Strand 635 is about 177.902 mA at 35.710°. Magnitudes sum to 27.0212 A. The phasor sum is about 20 + j0 A. [Inspect source](https://github.com/yuxuan6426/litz-wire-research/blob/main/python/litz_research/current_audit.py#L48)

[agent.json](agent.json) · [llms.txt](llms.txt) · [llms-full.txt](llms-full.txt) · [Tasks and checks](docs/agent.en.md)

[Manuscripts and downloads](publications/ONLINE.md) · [v1.0.0 source release](https://github.com/yuxuan6426/litz-wire-research/releases/tag/v1.0.0) · [Public distribution record](docs/open-source-readiness.md) · [Convergence and next steps](docs/convergence-next-steps.md)

![Litz](publications/assets/overview/en/project.png)

**Miao Yuxuan · Huainan Normal University**

A reproducible scientific modeling workflow driven by Codex or another MCP-compatible agent, with Litz-wire loss as a complete research case.

[English](README.md) · [简体中文](README.zh-CN.md) · [Automation](automation/README.md) · [Publications](publications/README.md) · [Sources and acknowledgments](references/README.md)

![System connections](publications/assets/overview/en/connections.svg)

Read the [complete report, automation methods paper and physics paper](publications/README.md): six bilingual LaTeX masters and their generated Markdown readings.

## Start with your task

The [2026-10-28 current-device acceptance report](docs/integration-acceptance.zh-CN.md) collects runtime, research skill, upstream contribution, manuscript and retention evidence.

| I want to | Start here |
| --- | --- |
| Read the research and manuscripts | [Bilingual LaTeX and Markdown](publications/README.md) |
| Run a modeling task with an agent | [Connections and workflows](automation/README.md) |
| Let an agent find models, cases and evidence | [Catalog guide](docs/agent-catalog.md) · [llms.txt](llms.txt) |
| Restore a route's research data | [Selective download and verification](docs/datasets.md) |
| Change the source and contribute | [Contributing](CONTRIBUTING.md) · [Development and tests](docs/development.md) |

Use the [research skills](automation/skills/README.md) for literature discovery, full-text acquisition, reuse assessment and executable handoff. Rebuild the accepted Windows runtime with [Conda locks](automation/environments/README.md); existing prefixes are preserved.

## From a question to evidence

Ask the agent to construct a model, run it, inspect conservation and diagnose a failed check. The project supplies research workflows, fixed MCP connections, deterministic runners and complete tool/solver records. Start with the Wolfram calibration or the native seven-strand Maxwell example.

- [Connect Codex](automation/harnesses/codex/README.md) · [Other MCP clients](automation/harnesses/generic/README.md)
- [Complete automation examples](automation/examples/README.md) · [Architecture and extension](docs/automation-architecture.md)
- [Reproduce](automation/workflows/reproduce/README.md) · [Extend a model](automation/workflows/extend-model/README.md) · [Compare solvers](automation/workflows/compare-solvers/README.md) · [Diagnose](automation/workflows/diagnose/README.md)

Example task: “Use Wolfram and Maxwell to model seven insulated copper strands at 200 kHz and 20 A RMS with a controlled coaxial return. Solve their common terminal voltage and complex currents, check power, and report the mesh limitations.”

[Actual execution and acceptance / 实际执行与验收](automation/examples/verification.json) · [Replay / 复现入口](automation/examples/README.md)

## What the Litz case establishes

At 200 kHz and 20 A RMS, the 2 mm isolated round-wire calibration gives 20.0162 mΩ/m internal AC resistance and 8.00648 W/m Joule loss. Common terminal voltage does not force equal complex strand currents. Finite-length longitudinal PEEC supports model-specific loss and sensitivity comparisons; field, geometry and end-region models retain their own validation ranges.

Explore the analytical profile, 640-strand currents and PEEC sensitivity in the publications. Each figure connects to its source data, model and acceptance evidence.

![Round-wire radial current](publications/assets/en/q1_profile.png)

![Common-terminal strand currents](publications/assets/en/coax640_currents.png)

![PEEC sensitivity](publications/assets/en/peec_sensitivity.png)

## Run a first result

Use Python 3.11+ in a fresh environment and choose a unique run ID. Keep the historical Conda inventories for isolated reproduction.

```bash
python -m pip install -e .
python -m litz_research.cli automation doctor
python -m litz_research.cli run analytic --case tutorial --run-id analytic_example_01 --dry-run
python -m litz_research.cli run analytic --case tutorial --run-id analytic_example_01
```

Read outputs/analytic_example_01/results.json. Scientific execution uses SI, exp(+jωt) and RMS. Q1 is a calibration case with 6.3662 A/mm²; final Q2 design requires at least 5 mm² nominal copper.

## Choose a model and continue the research

| Route | Research entry |
| --- | --- |
| Bessel calibration | [analytic](models/analytic/README.md) |
| 2D field calibration | [fem2](models/fem2/README.md) |
| Common-terminal currents | [common_terminal](models/common_terminal/README.md) |
| Geometry and transposition | [geometry](models/geometry/README.md) |
| Longitudinal PEEC | [peec](models/peec/README.md) |
| RT0 volume model | [rt0](models/rt0/README.md) |
| A–φ diagnostics | [aphi](models/aphi/README.md) |

Each route includes bilingual text tutorials, editable parameters, CLI commands, source and checks. Continue from a small verified case toward mesh, boundary and length studies. Real transposition, finite terminal fields and experiments remain research directions defined by the preserved diagnostics.

## Read, cite and reuse

[Publications](publications/README.md) · [Datasets](docs/datasets.md) · [Citation guide](docs/citation-guide.md) · [Acknowledgments](ACKNOWLEDGMENTS.md) · [Licenses](LICENSES/README.md)

Original software uses MIT; original text, figures and data use CC BY 4.0. Upstream software retains its own license. Wolfram and Ansys are external licensed applications.

## From models to research conclusions

Each of the seven routes retains its degrees of freedom, excitation, boundaries and acceptance records. Select a model suited to the question, then extend and check it through the research workflows.

![Models](publications/assets/overview/en/model-hierarchy.svg)

![Research loop](publications/assets/overview/en/research-loop.svg)

![Cross-solver comparison](publications/assets/overview/en/cross-solver.svg)

![Research sketch](publications/assets/overview/en/research-sketch.png)

[Publication delivery and verification](publications/DELIVERY.md)
