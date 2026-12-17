# 导入外部置换结果

如果已经用其他软件完成逐边建模和置换，可以把两份结果直接交给 ConLens。下面以配对研究为例，假设外部模型计算了干预后减去干预前的配对 t 统计量，并对每位受试者的差值做了符号翻转。

| 输入 | 每行代表什么 | 需要的列 |
| --- | --- | --- |
| 观测表 `observed_table` | 一条边 | 两个端点 `node1`、`node2` 和有符号的 `statistic`，可另附 `edge_id` |
| 置换表 `null_frame` | 同一组边中的一条边 | `edge_id` 和每次置换的统计量，每次置换占一列 |

观测数据和每次置换都应覆盖同一组边，使用同一种统计量和相同的正方向。协变量、配对关系和重抽样方法由外部模型处理。ConLens 可以核对输入是否对齐，置换方法是否适合研究设计仍需单独判断。

## 计算观测富集分数

准备好[边集合](/zh/guide/data-and-sets)后，用 `make_edge_statistics` 检查边表并记录统计量的含义。本例中，正值表示干预后的连接值高于干预前。

```python
from conlens import make_edge_statistics, lens_stat

observed_edges = make_edge_statistics(
    observed_table,
    positive_direction="post > pre",
    statistic_name="paired t statistic",
)

observed_stats = lens_stat(
    observed_edges,
    edge_sets,
    store_running_sum=True,
)
```

如果已经从 `lens_glm` 的返回值中取出了某个对比的 `EdgeStatistics`，可直接把它传给 `lens_stat`。

## 按边 ID 对齐置换结果

先将 `edge_id` 设为 DataFrame 的行索引。ConLens 会检查是否有重复、缺失或多余的边 ID，再将置换表的行顺序调整为与观测表一致。

```python
from conlens import make_null_edge_statistics, lens_enrich

null_matrix = null_frame.set_index("edge_id")
null_edges = make_null_edge_statistics(
    null_matrix,
    reference=observed_edges,
    permutation_scheme="within-subject sign flip",
)
```

`permutation_scheme` 记录外部模型实际采用的方案。导入时不会重新执行置换。如果知道外部程序的随机种子和分组设置，可以用 `random_state` 和 `exchangeability_blocks_used` 一并记录。

也可传入形状为 `(边数, 置换次数)` 的 NumPy 数组。数组不带边 ID，导入前必须自行核对行顺序。两种输入中的统计量都必须是有限数值。

## 计算置换分数和 P 值

`null_edges` 每次取出一列置换结果。用与观测数据相同的 `edge_sets` 和评分参数计算 ES，再把这些分数传给 `lens_enrich`。

```python
null_stats = (lens_stat(edges, edge_sets) for edges in null_edges)
fit = lens_enrich(
    observed_stats,
    null_stats,
    min_size=5,
    max_size=None,
    family_name="pre-post-network-pairs",
)
```

[模拟示例](/zh/guide/quick-start)中的 `advanced_analysis()` 演示了如何检查对齐。它把内置 Freedman–Lane 置换结果导出，颠倒行顺序后再按 ID 导入。这个操作只改变数据排列，保留原来的零模型。

## 用同一批置换结果分析不同集合

`null_edges` 可以重复遍历。假设已分别按脑网络和结构连接类别定义了 `network_pair_sets` 与 `sc_class_sets`，可以复用同一份置换矩阵。

```python
fit_network_pairs = lens_enrich(
    lens_stat(observed_edges, network_pair_sets),
    (lens_stat(edges, network_pair_sets) for edges in null_edges),
    min_size=5,
    family_name="network-pairs",
)

fit_sc_classes = lens_enrich(
    lens_stat(observed_edges, sc_class_sets),
    (lens_stat(edges, sc_class_sets) for edges in null_edges),
    min_size=5,
    family_name="sc-classes",
)
```

这里的两次调用分别做 BH 校正。如果两组集合计划一起校正，应先合并集合定义，并在同一次调用中检验。

保存置换矩阵前可以先估算内存用量。300 个节点组成的完整无向图去掉自连接后有 44,850 条边，5,000 次置换的 `float64` 矩阵约占 1.67 GiB。如果用内置模型且只分析一次，可让 `lens_fl_permute` 逐次生成统计量。
