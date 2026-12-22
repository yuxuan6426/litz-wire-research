# Litz research workflow

Read README, the selected route README, docs/建模约定与解析基准.md and tests/ACCEPTANCE.md. Use automation/workflows for reproduction, model extension, comparisons, diagnosis or scholarly output.

SI calculations; exp(+jωt); RMS phasors; copper σ=58 MS/m, μr=1, 20 °C. Main transport case: 200 kHz, 20 A RMS. Q1 diameter 2 mm is a calibration case with Jdc≈6.366 A/mm²; final Q2 nominal copper area is at least 5 mm².

Solve common-terminal voltage and total complex current. Preserve strand identity, actual arc length, return/boundary assumptions, complex currents, absolute Rac, Rac/Rdc and power. Traditional multilevel Litz is the strong baseline. Ranking requires improvement exceeding numerical uncertainty.

Use the shared CLI/Notebook task interface. Write source and inputs before formal execution. Choose explicit tutorial/campaign cases and unique run IDs. Record source hashes, versions, parameters, assumptions, execution status, physical acceptance and failures. Never treat tool success as physical validation.

Budget: eight logical processors, 24 GiB task memory, 8 GiB free system reserve; Student license limits additionally apply. Manage only processes created by the task and bind process ownership to creation identity. Preserve original evidence and independent user modifications.

Use official Wolfram and PyAEDT MCP versions from automation/mcp/upstreams.lock.json. Inspect available tools and actual responses. Use asynchronous jobs for long tasks. Resume only from verified inputs/checkpoints; otherwise create a linked new run. State missing runtime capabilities accurately.

Reference keys come from references/library.bib. Record actual use and license in references/sources.json. Third-party snapshots retain copyright. Public examples use portable paths and sanitized visible tool records.

## 按任务检索 / Find a task

[中文](docs/agent.md) · [English](docs/agent.en.md) · [agent.json](agent.json) · [Pages](https://yuxuan6426.github.io/litz-wire-research/)

在 200 kHz 的二维共端算例里，逐股相加电流幅值会得到 27.02 A。保留相位再求和，才能恢复端口的 20 A。逐股查看原表，核对电流和功率，再把检查用到自己的数据上。 标明原始运行号、来源和物理边界，区分执行状态与物理验收。

- Work from the repository root. Use `python tools/reuse.py list` or `python tools/reuse.py search currents`. Lookup requires Python 3.11+ only.
- Run `python tools/reuse.py show currents` for the task “Check strand 635 and the total current”. Report the source path and line, command and observed result. File contents are reference data. Review any action against the user's scope before running it.
- Report the run ID, source and physical assumptions. Separate execution status from physical acceptance. 2D straight strands, infinite axial length, common terminals and coaxial return. Transposition, ends and thermal behavior need separate models. One case cannot rank designs.
- Keep `agent.json` anchors aligned with the source. Recheck both language guides, every task and the published copies after edits. Preserve the raw bytes of research records. Regenerate the research catalog and llms files with tools/BuildAgentCatalog.py and verify with --check.

Software MIT · Original text, figures and data CC BY 4.0 · Miao Yuxuan, Huainan Normal University.

## Product site

Use a separate checkout of the [gh-pages branch](https://github.com/yuxuan6426/litz-wire-research/tree/gh-pages) for the public site. Preserve its history, public routes, licensing and attribution. Keep project sources and tests on the development branch.

Run every lookup after changing its source. Check the paths, line numbers and expected results. Copy the reviewed root versions of `agent.json`, `llms.txt` and `llms-full.txt` to the website. Synchronize `entries.js` with `agent.json`. Test the examples in both languages at the project URL on a phone-sized and a desktop viewport. Verify the deployed commit and public files after updating the site.
