# 查看结果表与连接网络

[首次分析](/zh/guide/quick-start)中的 `fit` 包含组间差异和年龄关联两个对比。`fit.to_frame()` 将它们合并为一张表，每行对应一个对比下的一个边集合。

```python
from examples.teaching_workflow import first_analysis

example = first_analysis()
fit = example["fit"]
table = fit.to_frame()
print(table[["contrast_name", "set_name", "status", "ES", "NES", "p_value", "q_value"]])
print(fit["age"].metadata["inference_status"])  # complete
```

## 哪些集合参加了检验

先看每行的 `status`，再看该对比的 `metadata["inference_status"]`。前者说明集合能否参与检验，后者说明分析是否使用了零分布。

| `status` | 含义 | 如何处理 |
| --- | --- | --- |
| `ok` | 集合可以评分，大小符合要求 | 查看 `inference_status` |
| `filtered` | 集合太小或太大，未参加检验 | 对照 `warnings` 检查有效边数和大小限制 |
| `invalid` | 无法计算 ES，例如集合为空或包含全部候选边 | 核对集合定义和候选边范围 |

对于 `ok` 的集合，`complete` 表示已完成置换检验，可以将 `q_value` 与预设阈值比较。`descriptive` 表示只计算了描述性结果，P 值、校正后 P 值和 NES 均为空。

例如，下面第一次调用没有提供置换结果。第二次调用把最小集合大小设为 17，而示例中最大的集合只有 16 条边，因此所有集合都被过滤。两种情况下都不能把空白的 `q_value` 写成“未达到显著性阈值”。

```python
from conlens import lens_enrich

descriptive = lens_enrich(example["observed"], **example["inference_options"])
filtered = lens_enrich(example["observed"], min_size=17, max_size=None)
print(descriptive["age"].metadata["inference_status"])  # descriptive
print(descriptive.to_frame()["q_value"].isna().all())  # True
print(filtered.to_frame()["status"].unique())          # ['filtered']
```

## 结果表中的常用字段

| 字段 | 含义 |
| --- | --- |
| `ES`、`NES` | 富集分数及其标准化取值，正负号表示富集方向 |
| `p_value`、`q_value` | 经验 P 值和同一次分析中经 BH 校正的 P 值 |
| `peak_rank` | 累积曲线达到所选极值时的排名 |
| `leading_edge_size` | 属于 leading edge 的边数 |
| `n_null_positive`、`n_null_negative`、`n_null_zero` | 置换 ES 大于零、小于零、等于零的次数 |
| `n_null_tail`、`minimum_resolvable_p` | 实际用于检验的置换次数及可分辨的最小 P 值 |
| `normalization_status` | 标准化是否成功，或 NES 留空的原因 |

在标准模式下，如果累积曲线的正负极值离零同样远，ES = 0，leading edge 为空。此时即使已完成检验，NES 也会留空，P 值为 1。详见[置换与零模型](/zh/guide/inference)。

## 查看 leading edge 中的连接 {#leading-network}

在[流程图第 5 步](/zh/guide/introduction#leading-edge)中，一个显著的网络对可以进一步展开为具体的脑区连接。以组间对比的 `A--A` 为例，`build_leading_network` 从结果中提取 6 条连接及其涉及的 4 个脑区。可分别在 `network.edges` 和 `network.nodes` 中查看。

```python
from conlens import build_leading_network

result = example["fit"]["patient_vs_control"]
network = build_leading_network(result, "A--A")
print(network.edges)
print(network.nodes)
example["fit"].save("conlens-result.json")
```

`save` 保存的是两个对比的完整分析结果。可用 `GLMResult.load("conlens-result.json")` 重新载入。单个对比的 `null_scores` 保留了每次置换中各受检集合的 ES，可用于[绘制零分布](/zh/tutorials/visualization)。

展示网络时，请同时报告集合的检验结果。如果只做了描述性分析，应在图注中说明。有关表述示例，见[解读与报告结果](/zh/guide/interpretation)。
