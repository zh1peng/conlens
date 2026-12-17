# 分析已有的逐边统计量

如果手头只有逐边分析的结果表，可以直接计算富集分数（ES）并找出 leading edge。表中应包含预先确定的全部有效连接。只保留显著连接会改变排序，无法据此分析原来的边集合。

## 从一张边表开始

下面的表有 4 个节点和 6 条无向边。`node1` 和 `node2` 记录端点，`statistic` 是连接强度与年龄的偏相关系数。`target` 包含与节点 0 相连的 3 条边。

```python
import pandas as pd
from conlens import make_edge_statistics, lens_stat, lens_enrich

edges = pd.DataFrame({
    "node1": [0, 0, 0, 1, 1, 2],
    "node2": [1, 2, 3, 2, 3, 3],
    "statistic": [0.61, 0.43, 0.12, -0.08, -0.37, -0.55],
})
edge_sets = {"target": {"0--1", "0--2", "0--3"}}
observed_edges = make_edge_statistics(
    edges, positive_direction="connectivity increases with age",
    statistic_name="partial correlation",
)
observed = lens_stat(observed_edges, edge_sets, store_running_sum=True)
descriptive = lens_enrich(observed, min_size=1, max_size=None)
print(descriptive.metadata["inference_status"])  # descriptive
print(descriptive.to_frame()["q_value"].isna().all())  # True
```

`target` 的 3 条边恰好排在前 3 位，因此 ES = 1。可以用 `descriptive.get("target").leading_edge_ids` 查看对应的边 ID。

本例把 `min_size` 从默认的 5 改为 1，使这个小集合能够参加分析。`max_size=None` 表示不设上限。正式分析时应事先确定集合大小范围。

## 为什么没有 P 值

上面的调用只提供了观测统计量，`inference_status` 为 `descriptive`。P 值、校正后 P 值和 NES 留空，表示尚未检验显著性。

如果有外部模型生成的置换统计量，可以[导入置换结果](/zh/tutorials/external-effects)。一张观测统计量表无法还原受试者之间的依赖关系。

## 何时可以置换边标签

如果研究问题是“把这些统计量随机分配给各条边，这个集合还会出现同样强的富集吗”，可以在边标签可交换的前提下使用 `lens_edge_permute`。

```python
from conlens import lens_edge_permute

null_edges = lens_edge_permute(observed_edges, n_permutations=399, random_state=42)
fit = lens_enrich(
    observed, (lens_stat(item, edge_sets) for item in null_edges),
    min_size=1, max_size=None, family_name="edge-label-example",
)
```

报告时应明确注明使用了边标签置换。它会打乱共享节点、空间位置和拓扑结构所对应的关联，不能用来代替[受试者残差置换](/zh/guide/inference)。
