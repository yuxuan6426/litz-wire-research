# litz-wire-research · 检索与复用

[English](agent.en.md) · [README](../README.zh-CN.md) · [Pages](https://yuxuan6426.github.io/litz-wire-research/) · [JSON](../agent.json)

缪雨轩，淮南师范学院。数据取自 full_20261005_coax640 的第 3 个工况。交互图由原始复电流重绘，功率取自对应有限元结果。

在仓库根目录运行以下命令。检索只读取任务元数据和选中的文件，不执行示例中的命令。 Python 3.11+

```sh
python tools/reuse.py list
python tools/reuse.py search currents
python tools/reuse.py show currents
```

成功时返回一行 JSON，退出码 0。空搜索结果有效。未知任务或空查询返回 2，文件缺失或来源变化返回 1。错误写入标准错误流。用 `source.path` 和 `source.line` 标注本地出处。

## currents · 复核第 635 股与总电流

复核第 635 股。分别给出它的幅值、相位、全表的幅值和与复数和，解释两种求和的差异。

```sh
python tools/reuse.py show currents
```

先安装本项目。按原始股号查实部与虚部，校验原表 SHA-256 和论文的离散度指标。 [`python/litz_research/current_audit.py`](https://github.com/yuxuan6426/litz-wire-research/blob/main/python/litz_research/current_audit.py#L48)

第 635 股约 177.902 mA、35.710°。幅值和约 27.0212 A，复数和约 20 + j0 A。

在根目录复核

```sh
python -m litz_research.cli currents --strand 635
```


## import · 用自己的 CSV 检查相量守恒

以公开原表为输入演示 CSV 模式，列出必需的列名、单位及如何判断超差。

```sh
python tools/reuse.py show import
```

只读取股号与电流实部、虚部，目标电流为正实数 RMS。可选来源列必须一致。 [`python/litz_research/current_audit.py`](https://github.com/yuxuan6426/litz-wire-research/blob/main/python/litz_research/current_audit.py#L17)

相对残差小于 10⁻⁸。外部表只校验电流平衡，使用者负责确认来源。

在根目录复核

```sh
python -m litz_research.cli currents --csv manuscript/data/coax640_currents.csv --target-a 20 --strand 1
```


## power · 分开核对导体和回流损耗

核对束内损耗和回流损耗能否合成输入功率。保留每轴向米单位。

```sh
python tools/reuse.py show power
```

在 manuscript/data/data.json 的 cases[2] 中读取同一个有限元工况。 [`manuscript/metrics.json`](https://github.com/yuxuan6426/litz-wire-research/blob/main/manuscript/metrics.json#L30)

6.3172 + 2.19621 ≈ 8.51341 W/轴向米。回流损耗单独列出。


## area · 核对等铜面积

比较 640 股、每股 0.100 mm 与 400 股、每股 0.125 mm 的名义面积，注明与仿真面积的差别。

```sh
python tools/reuse.py show area
```

圆截面名义面积与网格多边形面积有差别。 [`configs/reference_values.json`](https://github.com/yuxuan6426/litz-wire-research/blob/main/configs/reference_values.json#L21)

名义值约为 5.02655 和 4.90874 mm²。640 股算例的网格实际值约 5.01848 mm²。


## calibration · 复核 2 mm 圆线的参照值

先查看 Python 解析路线。仅用归档值核对单位和损耗，说明为什么不能直接拿它与 640 股束比较。

```sh
python tools/reuse.py show calibration
```

孤立长直圆线，20 A RMS，200 kHz。P = I² Rac。 [`configs/reference_values.json`](https://github.com/yuxuan6426/litz-wire-research/blob/main/configs/reference_values.json#L16)

20.0162 mΩ/m 对应 8.00648 W/m。截面积约 3.14159 mm²，仅作校准。

在根目录复核

```sh
python -m litz_research.cli models analytic --json
```


## terminal · 共同端电压与股电流

指出电压约束和电流约束，说明为什么每股电流可能不同。

```sh
python tools/reuse.py show terminal
```

查研究目录中的 route/common_terminal，保留总电流与回流条件。 [`models/common_terminal/README.md`](https://github.com/yuxuan6426/litz-wire-research/blob/main/models/common_terminal/README.md#L7)

各股共用端电压，总电流为各股复电流之和。

在根目录复核

```sh
python tools/BuildAgentCatalog.py --show route/common_terminal
```


## retained · 辨认求解完成但物理验收未通过的算例

分列运行号、执行状态与物理验收，引用诊断记录，不启动求解器。

```sh
python tools/reuse.py show retained
```

查看已有的 A–φ 诊断记录。 [`automation/examples/verification.json`](https://github.com/yuxuan6426/litz-wire-research/blob/main/automation/examples/verification.json#L235)

rc2_aphi_bound_fields_01 已执行完成，物理验收保留 failed_retained_phi_gauge。

在根目录复核

```sh
python tools/BuildAgentCatalog.py --show case/aphi-diagnostics
```

## 使用范围与维护

标明原始运行号、来源和物理边界，区分执行状态与物理验收。 二维、轴向无限长直股、共端、同轴回流。实际绞合、端部和温升需要另外建模。单个工况不足以给结构排名。

保留原始字节和记录，使用 tools/BuildAgentCatalog.py 生成并核对研究目录和 llms 文件。

原软件 MIT · 原文、图和数据 CC BY 4.0 · 缪雨轩，淮南师范学院。
