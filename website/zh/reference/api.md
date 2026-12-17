# Python API

有个体连接矩阵时，用 `lens_glm` 估计逐边效应。已有逐边统计量时，用 `make_edge_statistics` 导入。两种输入都可以交给 `lens_stat` 计算富集分数，再由 `lens_enrich` 汇总结果。完整示例见[快速入门](/zh/guide/quick-start)。

## 数据与边集合

| 函数或对象 | 用途 |
| --- | --- |
| `validate_connectome` | 检查单个或多个连接矩阵的形状、数值和对称性 |
| `matrix_to_edges`、`edges_to_matrix` | 在连接矩阵和边表之间转换 |
| `validate_edge_table`、`canonicalize_edges` | 校验边表，按节点顺序统一端点和边 ID |
| `make_network_pair_sets` | 按两端所属网络划分网络内和网络间的边 |
| `make_within_network_sets` | 只保留各网络内部的边集合 |
| `make_hemisphere_sets` | 按两端所属半球分组 |
| `make_custom_edge_sets`、`validate_edge_sets` | 构建或校验自定义集合 |
| `load_maps`、`NodeMaps` | 加载脑区注释并核对图谱与节点顺序 |
| `make_node_value_sets` | 先按注释值选择脑区，再根据端点关系选边 |
| `make_node_distance_sets` | 按两端在单项注释上的差值选边 |
| `make_profile_similarity_sets` | 按两端在多项注释上的相似程度选边 |
| `EdgeSets` | 按集合名称查询边 ID，保存构建参数、数据来源和选择记录 |

[数据准备指南](/zh/guide/data-and-sets)介绍了矩阵、表型和边表的格式。各注释函数的参数、阈值方向和缺失值处理见[按脑区注释定义边集合](/zh/tutorials/map-based-edge-sets)。

## 设计矩阵与逐边模型

| 函数或对象 | 用途 | 返回值 |
| --- | --- | --- |
| `make_design` | 构建设计矩阵，默认对连续变量做中心化 | `DesignMatrix` |
| `Contrast` | 指定对比权重、效应量和正方向 | `Contrast` |
| `plot_design` | 并排显示设计矩阵和对比权重 | 两个 `Axes` 组成的数组 |
| `lens_glm` | 按对比计算逐边效应量 | `dict[str, EdgeStatistics]` |
| `lens_fl_permute` | 逐次生成 Freedman–Lane 残差置换后的逐边统计量 | 迭代器，每次返回各对比的 `EdgeStatistics` |

`Contrast(weights, effect_size, positive_direction)` 的 `effect_size` 只接受 `"partial_r"`（偏相关系数）或 `"hedges_g"`（经模型调整的 Hedges’ g）。公式和示例见[设计矩阵与统计对比](/zh/tutorials/design-and-contrasts)。

`lens_glm` 在返回的边表中用 `estimable=False` 标记[无法估计效应的边](/zh/guide/inference#nonestimable-edges)。`metadata["nonestimable_edge_ids"]` 列出对应的边 ID。`lens_stat` 会拒绝包含这些标记的输入。

## 富集评分与置换检验

| 函数 | 用途 |
| --- | --- |
| `make_edge_statistics` | 检查外部逐边统计量表，记录正方向和统计量名称 |
| `make_null_edge_statistics` | 校验外部置换矩阵，返回可按列重复遍历的 `NullEdgeStatistics` |
| `lens_edge_permute` | 逐次打乱统计量与边标签的对应关系 |
| `lens_stat` | 计算 ES、富集方向和 leading edge |
| `lens_enrich` | 按集合大小筛选，有零分布时计算 NES、经验 P 值和 BH 校正结果 |

```python
observed = lens_stat(
    edge_statistics,
    edge_sets,
    weight=1.0,
    score_type="standard",
    store_running_sum=False,
)

fit = lens_enrich(
    observed,
    null_lens_stats=None,
    min_size=5,
    max_size=None,
    family_name="default",
)
```

- `weight` 是统计量绝对值的权重指数，设为 0 时集合内的边等权。
- `score_type` 可选 `"standard"`、`"positive"` 或 `"negative"`。方向和置换分数的选取规则见[置换与零模型](/zh/guide/inference)。
- `store_running_sum=True` 会保存每个集合的累积曲线。
- `null_lens_stats=None` 只生成描述性结果。要做置换检验，请将每次置换的 `lens_stat` 结果组成迭代器传入。置换次数和种子在生成置换数据时指定。
- `min_size` 和 `max_size` 限制参与检验的有效边数，默认至少 5 条且无上限。`family_name` 为一次调用中共同校正的检验命名。

需要逐步检查计算过程时，可调用 `rank_edges`、`compute_running_sum`、`compute_enrichment_score`、`extract_leading_edges` 和 `adjust_pvalues`。

## 结果对象与连接网络

| 对象或函数 | 内容或用途 |
| --- | --- |
| `EdgeStatistics` | 逐边统计量表、模型信息和正方向 |
| `NullEdgeStatistics` | 外部置换统计量，每次迭代读取一列 |
| `LensStatResult` | 单个对比的边排序及各集合的评分结果 |
| `LensSetResult` | 单个集合的分数、方向、成员、状态和检验结果 |
| `LensResult` | 单个对比的集合结果、边排序和可用的置换分数 |
| `GLMResult` | 按对比名称索引的一组 `LensResult` |
| `build_leading_network` | 提取一个集合的 leading edge，返回 `LeadingNetwork` |
| `compute_node_participation` | 计算节点的度和强度，有向图还区分出入方向 |
| `identify_leading_hubs` | 按阈值或排名选出枢纽节点 |
| `summarize_leading_network` | 汇总节点数、边数、密度和连通分量 |
| `compare_leading_edges` | 比较两份结果中 leading edge 的重叠程度 |
| `compare_lens_results` | 逐集合比较 ES、NES、方向和连接重叠情况 |

`LensResult` 和 `GLMResult` 可用 `to_frame()` 生成[结果表](/zh/guide/results)。用 `save()` 保存为 JSON 后，可通过对应类的 `load()` 载入。`to_dict()` 和 `from_dict()` 用于字典转换，`LeadingNetwork` 还支持 GraphML 文件。

## 重抽样与稳定性

```python
lens_bootstrap(
    connectomes,
    edge_sets,
    design=design,
    contrasts=contrasts,
    n_bootstraps=1000,
    n_permutations=10000,
    strata=None,
    exchangeability_blocks=None,
    random_state=42,
    n_jobs=1,
)
```

`lens_bootstrap` 返回 `dict[str, LensStabilityResult]`，按对比名称索引。`observed_reference` 保存原始样本的完整结果，`metadata` 保存种子与抽样索引。读取未保存原始结果的旧版文件时，`observed_reference` 为 `None`。

若每次重抽样的结果已由外部流程生成并完成校正，可使用 `summarize_stability(observed, bootstrap_results)` 逐次汇总设置一致的 `LensResult`。字段说明见[用重抽样评估稳定性](/zh/tutorials/stability)。

## 绘图

| 函数 | 图形 |
| --- | --- |
| `plot_connectome_heatmap` | 按网络排列的连接矩阵 |
| `plot_lens_heatmap` | 逐边统计量与网络富集组合图 |
| `plot_enrichment_heatmap` | 网络对富集气泡图 |
| `plot_running_sum`、`plot_null_distribution` | 累积曲线、置换分布直方图 |
| `plot_enrichment` | 累积曲线、边排序和置换分布三联图 |
| `plot_circos`、`plot_leading_adjacency` | leading edge 的弦图和邻接矩阵 |
| `plot_node_participation` | 节点参与情况 |
| `plot_stability` | 指定集合的连接稳定性 |

图例和调用示例见[可视化](/zh/tutorials/visualization)。
