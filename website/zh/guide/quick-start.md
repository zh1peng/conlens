# 从模拟数据开始

本例模拟了 120 名相互独立的受试者，患者组和对照组各 60 人。每人有一张 8 × 8 的连接矩阵。网络 A 和 B 各有 4 个脑区，共有 28 条无向连接。

生成模拟数据时，脚本将患者组网络 A 内部的每条连接值增加了 0.8。下面按 [LENS 分析流程](/zh/guide/introduction)分别考察调整年龄后的组间差异和调整组别后的年龄关联。示例中的数字来自这次模拟，与流程图中的示意数值不同。

## 运行示例

[安装 ConLens](/zh/guide/installation) 后，在仓库根目录运行以下命令。

```bash
python -m examples.teaching_workflow
```

脚本将结果写入 `website/generated/first-analysis.json`，并在终端显示下表。不同版本的数值计算库可能使末位数字略有差异。

<<< ../../generated/first-analysis.txt

## 比较组间差异与年龄关联

每个对比都检验 3 个集合。`A--A` 和 `B--B` 分别包含各网络内部的 6 条边，`A--B` 包含两个网络之间的 16 条边。6 项检验一起做 Benjamini–Hochberg（BH）校正，校正后的 P 值记为 `q_value`。

以校正后 P ≤ 0.05 为显著性阈值，比较表中 `A--A` 对应的两行。

- 按**组间差异**（`patient_vs_control`）排序时，患者组相对对照组的连接值越高，排名越靠前。网络 A 内部的 6 条边恰好排在前 6 位，该集合呈显著正向富集（ES = 1.00，校正后 P = 0.031）。
- 按**年龄关联**（`age`）排序时，同一组边偏向排序后端，富集未达到显著性阈值（ES = −0.59，校正后 P = 0.245）。

下图左侧是[第 3 步的累积曲线](/zh/guide/introduction#enrichment)，右侧是[第 4 步的置换分布](/zh/guide/introduction#significance)。红色竖线标出观测 ES。上排是组间差异，192 个正向置换分数都低于观测值。下排是年龄关联，205 个负向置换分数中有 41 个小于或等于观测值。

<img src="/figures/teaching-analysis.png" width="1500" height="1050" alt="网络 A 内部连接在组间和年龄对比中的累积曲线及置换分布">

在仓库根目录运行 `python -m examples.teaching_plot` 即可生成这张图。

## 在 Python 中查看结果

后续教程会用到 `example` 和 `fit`。在仓库根目录启动 Python，运行以下代码即可得到这两个对象。

```python
from examples.teaching_workflow import first_analysis

example = first_analysis()
fit = example["fit"]
print(fit["patient_vs_control"].get("A--A").leading_edge_ids)
```

输出的 6 个 ID 对应曲线达到最高点时已经遇到的集合成员（leading edge）。这里的显著性结论只适用于集合整体。各列的含义见[查看结果表与连接网络](/zh/guide/results)。

## 对照流程图阅读代码 {#workflow-code}

在 `examples/teaching_workflow.py` 的 `first_analysis` 函数中，可以按下表找到每一步对应的代码。

| 流程图 | 本例中的操作 |
| --- | --- |
| [A–C　输入](/zh/guide/introduction#inputs) | 用 `connectomes`、`design` 和 `contrasts` 指定数据和模型，用 `edge_sets` 定义 3 个集合 |
| [1　逐边建模](/zh/guide/introduction#effects) | `lens_glm` 分别计算组间差异的 Hedges’ g 和年龄关联的偏相关系数 |
| [2　残差置换](/zh/guide/introduction#permutation) | `lens_fl_permute` 逐次生成 399 组置换结果 |
| [3　富集评分](/zh/guide/introduction#enrichment) | `lens_stat` 对观测结果和每次置换使用相同的集合及评分规则 |
| [4　富集检验](/zh/guide/introduction#significance) | `lens_enrich` 比较观测 ES 和置换分数，对 6 项检验一起做 BH 校正 |
| [5　连接定位](/zh/guide/introduction#leading-edge) | 从 `fit` 中读取 `leading_edge_ids`，用这些连接[重建网络](/zh/guide/results#leading-network) |

```python
import numpy as np
from conlens import (
    Contrast, lens_enrich, lens_fl_permute, lens_glm, lens_stat,
    make_design, make_network_pair_sets, matrix_to_edges,
)
```

<<< ../../../examples/teaching_workflow.py#first-analysis

完整脚本还演示了如何导入外部置换结果、根据模拟注释构建集合，以及进行 4 次受试者重抽样。置换和重抽样次数仅供演示。正式分析应考虑所需的 [P 值精度](/zh/guide/inference)和[稳定性估计的不确定性](/zh/tutorials/stability)。

## 换用自己的数据

先[按受试者 ID 对齐连接矩阵与表型](/zh/guide/data-and-sets)，再替换示例中的脑区标签和网络归属。根据研究问题[设置模型和统计对比](/zh/tutorials/design-and-contrasts)，并确认研究设计允许对受试者残差进行置换。
