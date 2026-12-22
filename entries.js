window.ENTRIES = [
  {
    "id": "currents",
    "title": "复核第 635 股与总电流",
    "en": "Check strand 635 and the total current",
    "path": "python/litz_research/current_audit.py",
    "anchor": "def audit(",
    "tags": [
      "635",
      "640",
      "电流",
      "股号",
      "相位",
      "RMS",
      "phasor",
      "currents",
      "CSV"
    ],
    "evidence": [
      "先安装本项目。按原始股号查实部与虚部，校验原表 SHA-256 和论文的离散度指标。",
      "Install the package. Read the real and imaginary parts by strand ID, verify the archive SHA-256 and check the published spread."
    ],
    "request": [
      "复核第 635 股。分别给出它的幅值、相位、全表的幅值和与复数和，解释两种求和的差异。",
      "Check strand 635, its magnitude and phase. Contrast the sum of magnitudes with the complex total and explain the gap."
    ],
    "expected": [
      "第 635 股约 177.902 mA、35.710°。幅值和约 27.0212 A，复数和约 20 + j0 A。",
      "Strand 635 is about 177.902 mA at 35.710°. Magnitudes sum to 27.0212 A. The phasor sum is about 20 + j0 A."
    ],
    "command": "python -m litz_research.cli currents --strand 635",
    "url": "https://github.com/yuxuan6426/litz-wire-research/blob/main/python/litz_research/current_audit.py#L48",
    "lookup": "python tools/reuse.py show currents"
  },
  {
    "id": "import",
    "title": "用自己的 CSV 检查相量守恒",
    "en": "Check a custom current table",
    "path": "python/litz_research/current_audit.py",
    "anchor": "def read_currents(",
    "tags": [
      "表格",
      "导入",
      "CSV",
      "复数",
      "自定义",
      "real",
      "imaginary"
    ],
    "evidence": [
      "只读取股号与电流实部、虚部，目标电流为正实数 RMS。可选来源列必须一致。",
      "Use strand ID, real and imaginary current and a positive real RMS target. Optional provenance fields must describe one run."
    ],
    "request": [
      "以公开原表为输入演示 CSV 模式，列出必需的列名、单位及如何判断超差。",
      "Use the archived CSV as a sample input. Explain the required headers, units and failure condition."
    ],
    "expected": [
      "相对残差小于 10⁻⁸。外部表只校验电流平衡，使用者负责确认来源。",
      "Relative residual is below 10⁻⁸. CSV mode checks balance only. Verify provenance separately."
    ],
    "command": "python -m litz_research.cli currents --csv manuscript/data/coax640_currents.csv --target-a 20 --strand 1",
    "url": "https://github.com/yuxuan6426/litz-wire-research/blob/main/python/litz_research/current_audit.py#L17",
    "lookup": "python tools/reuse.py show import"
  },
  {
    "id": "power",
    "title": "分开核对导体和回流损耗",
    "en": "Balance bundle and return loss",
    "path": "manuscript/metrics.json",
    "anchor": "\"coax_return_loss\":",
    "tags": [
      "损耗",
      "回流",
      "功率",
      "有限元",
      "power",
      "loss",
      "FEM"
    ],
    "evidence": [
      "在 manuscript/data/data.json 的 cases[2] 中读取同一个有限元工况。",
      "Use one finite-element case from cases[2] in manuscript/data/data.json."
    ],
    "request": [
      "核对束内损耗和回流损耗能否合成输入功率。保留每轴向米单位。",
      "Check the bundle and return losses against the input power, in watts per axial meter."
    ],
    "expected": [
      "6.3172 + 2.19621 ≈ 8.51341 W/轴向米。回流损耗单独列出。",
      "6.3172 + 2.19621 ≈ 8.51341 W per axial meter. Keep return loss separate."
    ],
    "url": "https://github.com/yuxuan6426/litz-wire-research/blob/main/manuscript/metrics.json#L30",
    "lookup": "python tools/reuse.py show power",
    "command": "python tools/reuse.py show power"
  },
  {
    "id": "area",
    "title": "核对等铜面积",
    "en": "Use the right copper area",
    "path": "configs/reference_values.json",
    "anchor": "\"candidate_640x0_1mm_area_mm2\"",
    "tags": [
      "股数",
      "线径",
      "等铜",
      "截面积",
      "640",
      "area",
      "diameter"
    ],
    "evidence": [
      "圆截面名义面积与网格多边形面积有差别。",
      "The nominal circles and the mesh polygons have slightly different areas."
    ],
    "request": [
      "比较 640 股、每股 0.100 mm 与 400 股、每股 0.125 mm 的名义面积，注明与仿真面积的差别。",
      "Compare 640 × 0.100 mm and 400 × 0.125 mm nominal copper areas. Distinguish the meshed area."
    ],
    "expected": [
      "名义值约为 5.02655 和 4.90874 mm²。640 股算例的网格实际值约 5.01848 mm²。",
      "Nominal areas are 5.02655 and 4.90874 mm². The actual 640-strand mesh has about 5.01848 mm²."
    ],
    "url": "https://github.com/yuxuan6426/litz-wire-research/blob/main/configs/reference_values.json#L21",
    "lookup": "python tools/reuse.py show area",
    "command": "python tools/reuse.py show area"
  },
  {
    "id": "calibration",
    "title": "复核 2 mm 圆线的参照值",
    "en": "Check the 2 mm wire reference",
    "path": "configs/reference_values.json",
    "anchor": "\"Q1_P_W_per_m\"",
    "tags": [
      "解析",
      "Bessel",
      "电阻",
      "校准",
      "calibration",
      "reference",
      "Q1"
    ],
    "evidence": [
      "孤立长直圆线，20 A RMS，200 kHz。P = I² Rac。",
      "Isolated long round wire at 20 A RMS and 200 kHz. P = I² Rac."
    ],
    "request": [
      "先查看 Python 解析路线。仅用归档值核对单位和损耗，说明为什么不能直接拿它与 640 股束比较。",
      "Inspect the analytical route. Check units and loss from archived values, then explain the unequal areas."
    ],
    "expected": [
      "20.0162 mΩ/m 对应 8.00648 W/m。截面积约 3.14159 mm²，仅作校准。",
      "20.0162 mΩ/m gives 8.00648 W/m. Area is about 3.14159 mm², for calibration only."
    ],
    "command": "python -m litz_research.cli models analytic --json",
    "url": "https://github.com/yuxuan6426/litz-wire-research/blob/main/configs/reference_values.json#L16",
    "lookup": "python tools/reuse.py show calibration"
  },
  {
    "id": "terminal",
    "title": "共同端电压与股电流",
    "en": "Trace the common-terminal constraint",
    "path": "models/common_terminal/README.md",
    "anchor": "Zi+e=V1",
    "tags": [
      "共端",
      "建模",
      "相量",
      "共模",
      "voltage",
      "terminal",
      "model"
    ],
    "evidence": [
      "查研究目录中的 route/common_terminal，保留总电流与回流条件。",
      "Find route/common_terminal in the native catalog and retain the imposed current and return geometry."
    ],
    "request": [
      "指出电压约束和电流约束，说明为什么每股电流可能不同。",
      "Identify both constraints and explain why strand currents can differ."
    ],
    "expected": [
      "各股共用端电压，总电流为各股复电流之和。",
      "Strands share a terminal voltage and their phasors must add to the imposed current."
    ],
    "command": "python tools/BuildAgentCatalog.py --show route/common_terminal",
    "url": "https://github.com/yuxuan6426/litz-wire-research/blob/main/models/common_terminal/README.md#L7",
    "lookup": "python tools/reuse.py show terminal"
  },
  {
    "id": "retained",
    "title": "辨认求解完成但物理验收未通过的算例",
    "en": "Read a retained diagnostic failure",
    "path": "automation/examples/verification.json",
    "anchor": "failed_retained_phi_gauge",
    "tags": [
      "验收",
      "失败",
      "诊断",
      "diagnostics",
      "aphi",
      "failed"
    ],
    "evidence": [
      "查看已有的 A–φ 诊断记录。",
      "Inspect the saved A–φ diagnostics."
    ],
    "request": [
      "分列运行号、执行状态与物理验收，引用诊断记录，不启动求解器。",
      "Separate the run ID, execution result and physical acceptance in the record. Do not launch a solver."
    ],
    "expected": [
      "rc2_aphi_bound_fields_01 已执行完成，物理验收保留 failed_retained_phi_gauge。",
      "rc2_aphi_bound_fields_01 completed with physical status failed_retained_phi_gauge."
    ],
    "command": "python tools/BuildAgentCatalog.py --show case/aphi-diagnostics",
    "url": "https://github.com/yuxuan6426/litz-wire-research/blob/main/automation/examples/verification.json#L235",
    "lookup": "python tools/reuse.py show retained"
  }
];
