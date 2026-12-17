# 按脑区注释定义边集合

[边集合浏览器](/zh/guide/edge-set-explorer)提供 PET、功能连接梯度、皮层微结构等 12 组资源。`load_maps` 读取指定资源中与图谱对齐的脑区注释。下面的三个函数用这些注释构建边集合，同一份资源可以配合不同的选边规则。

以多巴胺 D1 受体为例，REACT 资源先把参考 PET 图中小于 0 的信号设为 0，再计算每个脑区的平均结合信号。将各脑区的平均信号减去最小值，再除以最大值与最小值之差，就得到 **D1 相对丰度**。0 表示这张图中的最低水平，不能据此断定脑区没有 D1 受体。

在 Schaefer 200 分区中，按 D1 丰度从高到低排列，第 40 名的丰度约为 0.709。因此，选丰度最高的 20% 会得到 40 个脑区。若直接要求丰度达到 0.8，则只有 18 个脑区入选。

假设要检验与症状评分正相关的连接是否在某类脑区之间富集，可以按研究问题选择构建方法。

| 选边依据 | 研究问题 | 函数 |
| --- | --- | --- |
| 脑区注释值 | 这些连接是否集中在 D1 受体丰富的脑区之间？ | `make_node_value_sets` |
| 单项注释差值 | 这些连接两端的 D1 受体水平是否相近，即使两端的丰度都很低？ | `make_node_distance_sets` |
| 多项注释相似性 | 这些连接两端的脑区，是否有相似的受体与转运体分布模式？ | `make_profile_similarity_sets` |

`fraction` 指选取的**脑区比例**，`edge_fraction` 指选取的**候选边比例**。在 200 个脑区中选出前 20% 的脑区，再取它们之间的全部无向连接，共有 780 条边。若直接选全部 19,900 条候选边的 20%，则有 3,980 条。

## 准备注释数据和候选边

### 读取与图谱对齐的注释

示例使用 Schaefer 200 分区图谱和 `pet/receptor-react` 资源。以下代码假定本地已有资源库。请将 `source` 改为包含 `registry.json` 的目录。

```python
from conlens import load_maps

pet_maps = load_maps(
    "pet/receptor-react",
    atlas="schaefer200-7net",
    source="./conlens-resources",
)
```

如果暂时没有 PET 数据，可先运行[模拟示例](/zh/guide/quick-start)。其中的 `advanced_analysis()` 使用模拟注释，从 8 个节点中选出数值最高的 4 个，再提取它们之间的 6 条边。

`load_maps` 会核对资源清单、文件校验和、图谱节点数、节点顺序以及注释列的名称和顺序。返回的 `NodeMaps` 对象可以按注释名称读取。

```python
pet_maps.data       # 行索引为节点 ID，每列是一项注释
pet_maps.nodes      # 与数据行顺序一致的图谱节点表
pet_maps.map_info   # 各项注释的说明
pet_maps.info       # 资源版本、图谱、校验和及来源
pet_maps.names      # 注释名称列表
pet_maps["D1"]      # 以节点 ID 为索引的 pandas Series
```

::: details 示例中的 PET 注释是如何得到的
`pet/receptor-react` 从 neuromaps 的 43 条注释记录中去除同一数据集的重复空间表示。若同时有 MNI152 和 fsaverage 版本，优先保留 fsaverage。仅有 MNI152 版本的图会投影到 fsaverage 10k 表面。

保留的 37 张研究图在顶点层面将负值截为零，再按脑区取均值。对于每种图谱分辨率，先将每张研究图分别缩放到 [0, 1]，再按各研究报告的样本量加权平均，得到 19 种受体或转运体的注释。汇总后不再缩放。

这些步骤在制作资源时已经完成。`load_maps` 直接读取处理好的数值。使用其他资源时，请查阅相应的数据来源和预处理说明。
:::

### 确定哪些边可以入选

若任意两个不同的脑区都可以相连，可用下面的代码列出所有无向边。零矩阵只用于生成端点和边 ID，其中的零值不参与注释排序。

```python
import numpy as np
from conlens import matrix_to_edges

node_ids = pet_maps.data.index.tolist()
n_nodes = len(node_ids)

edges = matrix_to_edges(
    np.zeros((n_nodes, n_nodes)),
    node_labels=node_ids,
    directed=False,
    diagonal=False,
)
```

如果分析的是稀疏结构连接组，应直接传入预先确定的边表。表中需要 `node1`、`node2` 和唯一的 `edge_id`，每个端点都必须能在注释表的节点索引中找到。三种方法都只从这张表中选边，不会补齐缺少的连接。

## 按脑区注释值选边 {#node-values}

### 选取排名前 20% 的脑区

下面的代码将脑区按每项 PET 注释值从高到低排列，再提取排名前 20% 的脑区之间的连接。

```python
from conlens import make_node_value_sets

pet_top20 = make_node_value_sets(
    edges,
    pet_maps,
    map_names=pet_maps.names,
    keep="highest",
    fraction=0.20,
    connect="within",
)
```

19 项注释会得到 19 个集合。每个集合都有自己的成员列表，不同集合之间可能共享连接。

```python
pet_top20.names
pet_top20["D1"]       # D1 集合中的边 ID
len(pet_top20["D1"])  # 40 个脑区之间有 780 条无向边
```

若只取前 10%，把 `fraction` 改为 `0.10` 即可。省略 `map_names` 时，函数会处理所有注释列。

```python
pet_top10 = make_node_value_sets(
    edges,
    pet_maps,
    keep="highest",
    fraction=0.10,
    connect="within",
)
```

### 按比例、数量或阈值选择脑区

`keep="highest"` 从高值开始选，`keep="lowest"` 从低值开始选。以下三项参数只能指定一项。

| 参数 | 选择规则 | 示例 |
| --- | --- | --- |
| `fraction` | 按注释值有效的脑区数计算比例，数量向上取整 | `fraction=0.20` |
| `n_nodes` | 选取固定数量的脑区 | `n_nodes=40` |
| `cutoff` | 选取达到阈值的所有脑区 | `cutoff=0.75` |

按比例或数量选择时，若分界处有并列值，按图谱中的节点顺序选取。按阈值选择时，`highest` 保留 $x_i\ge c$ 的脑区，`lowest` 保留 $x_i\le c$ 的脑区，所有等于阈值的脑区都会入选。

可用 `map_names=["D1"]` 只分析 D1。比较多个阈值时，设置 `name_prefix="pet-top20"` 可将集合命名为 `pet-top20:D1`，方便区分。

### 用 `connect` 指定端点关系

假设有 A、B、C、D 四个脑区，选中了 A 和 B。此时 A–B 连接两个入选脑区，A–C 只有一个端点入选，C–D 的两个端点都未入选。

| `connect` | 端点规则 | 本例中入选的边 |
| --- | --- | --- |
| `"within"` | 两端都入选 | A–B |
| `"between"` | 恰好一端入选 | A–C、A–D、B–C、B–D |
| `"touching"` | 至少一端入选 | A–B 和上述 4 条边 |

想研究高值脑区内部的连接时，选 `within`。只关心高值脑区与其余脑区之间的连接时，选 `between`。两类连接都要纳入时，选 `touching`。

默认的 `missing="raise"` 会在注释值缺失时报错。改为 `missing="omit"` 后，缺失节点不参与脑区排名，也不计入 `fraction` 的分母，但仍在候选边表中。因此，入选节点与缺失节点之间的边仍可能满足 `touching` 或 `between`。如果需要彻底排除这些边，应预先从候选边表中移除，并在后续分析中使用相同的边表。

### 核对集合大小

对于无自连接的完整无向图，设共有 $N$ 个脑区，选中 $k$ 个。`within` 对应 $k(k-1)/2$ 条边，`between` 对应 $k(N-k)$ 条边，`touching` 的边数是两者之和。

| 图谱 | 全部候选边 | 前 10% 的脑区数 / 内部边数 | 前 20% 的脑区数 / 内部边数 |
| --- | ---: | ---: | ---: |
| DK68 | 2,278 | 7 / 21 | 14 / 91 |
| Schaefer100 | 4,950 | 10 / 45 | 20 / 190 |
| Schaefer200 | 19,900 | 20 / 190 | 40 / 780 |
| Schaefer300 | 44,850 | 30 / 435 | 60 / 1,770 |

在 Schaefer200 示例中，可以用以下代码核对 D1 集合的大小和端点。

```python
assert len(pet_maps.names) == 19
assert len(edges) == 19_900
assert pet_top20.info["sets"]["D1"]["selected_nodes"] == 40
assert len(pet_top20["D1"]) == 780

# 按边 ID 查找实际的脑区对
d1_endpoints = edges.loc[
    edges["edge_id"].isin(pet_top20["D1"]),
    ["node1", "node2"],
]
```

对于稀疏图、有向图或含自连接的图，请以返回的集合成员为准。例如，在稀疏图中，即使选中相同的 40 个脑区，它们之间的边也可能少于 780 条。

## 按一项注释的差值选边 {#node-distance}

对于每条候选边，计算两端脑区注释值之差的绝对值

$$
d_{ij}=|x_i-x_j|.
$$

以下代码按两端 D1 注释值的差距从小到大排列所有边，取前 10%。即使两个脑区的注释值都处于中间水平，只要足够接近，连接它们的边也可能入选。

```python
from conlens import make_node_distance_sets

d1_close = make_node_distance_sets(
    edges,
    pet_maps["D1"],
    keep="closest",
    edge_fraction=0.10,
    value_scale="raw",
    name="D1:closest-10pct",
)
```

如果关注的是两个脑区在注释排序中的相对位置，可先将注释值转换为百分位秩。下面按两端的秩差从大到小选取前 10% 的边。

```python
d1_far = make_node_distance_sets(
    edges,
    pet_maps["D1"],
    keep="farthest",
    edge_fraction=0.10,
    value_scale="rank",
)
```

| 参数 | 选择规则 |
| --- | --- |
| `keep` | `"closest"` 选差值小的边，`"farthest"` 选差值大的边 |
| `edge_fraction` | 按可计算差值的候选边数取比例，数量向上取整 |
| `cutoff` | 与 `edge_fraction` 二选一。`closest` 保留 $d_{ij}\le c$，`farthest` 保留 $d_{ij}\ge c$ |
| `value_scale` | `"raw"` 比较原值，`"rank"` 比较百分位秩 |
| `missing` | `"raise"` 遇到缺失值时报错，`"omit"` 跳过任一端缺失的边 |
| `name` | 指定集合名称，默认由注释名和 `keep` 的值组成，如 `D1:closest` |

这种方法直接按边排序，无需指定 `connect`。原值之差和排名之差对应不同的研究问题，应在查看富集结果前确定使用哪一种。

## 按多项注释的相似性选边 {#profile-similarity}

把每个脑区的多项注释排成一个向量 $\mathbf{x}_i=(x_{i1},\ldots,x_{im})$，就可以比较两个脑区的整体特征。例如，下面用 19 项 PET 注释计算每对脑区之间的 Pearson 相关系数，保留相关系数排名前 5% 的边。

```python
from conlens import make_profile_similarity_sets

pet_profile = make_profile_similarity_sets(
    edges,
    pet_maps,
    map_names=pet_maps.names,
    metric="pearson",
    keep="most_similar",
    edge_fraction=0.05,
    map_scaling="none",
    name="PET-profile:most-similar-5pct",
)
```

这里得到的是一个集合，19 项注释共同决定每条边的相似度。计算时比较的是两个脑区在各项注释上的取值，也就是注释表中的两行。如果比较两列，得到的则是两项注释在全脑的空间相关性。

### 选择度量和方向

`keep="most_similar"` 选最相似的边，`keep="least_similar"` 选差异最大的边。使用相关系数或余弦相似度时，分数越大越相似。使用欧氏距离时，距离越小越相似。

| `metric` | 度量 | `most_similar` 的阈值 | `least_similar` 的阈值 |
| --- | --- | --- | --- |
| `"pearson"` | Pearson 相关系数 | $r\ge c$ | $r\le c$ |
| `"cosine"` | 余弦相似度 | $s\ge c$ | $s\le c$ |
| `"euclidean"` | 欧氏距离 | $d\le c$ | $d\ge c$ |

`edge_fraction` 和 `cutoff` 只能指定一项。相关系数和余弦相似度的阈值范围为 [−1, 1]，欧氏距离的阈值必须非负。至少需要两项注释，且不能有缺失值。

当各项注释的量纲不同时，可用 `map_scaling="zscore"` 先对每一列在脑区间做标准化。默认的 `"none"` 保留输入数据的尺度。按比例选边时，若分界处有并列值，差值法和相似度法都按标准边 ID（`canonical_edge_id`）排序。

## 检查并保存集合

三种方法都返回 `EdgeSets`，可像字典一样按集合名称查询成员。

```python
pet_top20.members   # 集合名称与边 ID 的对应关系
pet_top20.audit     # 每个脑区或每条候选边的选择记录
pet_top20.info      # 构建方法、参数、数据来源及校验信息
pet_top20.save("pet-top20.edge-sets.json")
```

按脑区值选择时，`audit` 为每项注释下的每个脑区记录原值、排名和是否入选。另外两种方法逐边记录端点、差值或相似度、排名和是否入选。

得到同一批边的逐边统计量 `edge_statistics` 后，可直接将集合传给 `lens_stat`。函数会检查边 ID 和端点是否与构建集合时一致。

```python
from conlens import lens_stat

observed = lens_stat(edge_statistics, pet_top20)
```

集合大小限制在 `lens_enrich` 中生效。以含 780 条边的 D1 集合为例，默认 `max_size=None` 不设上限。若设置 `max_size=500`，该集合会标记为 `filtered`，不参加显著性检验。

如果同时分析多项注释或多个阈值，应预先确定哪些集合一起做[多重比较校正](/zh/guide/inference)。解读结果时还要考虑不同集合的重叠，详见[解读与报告结果](/zh/guide/interpretation)。

## 参数速查

### `load_maps`

```python
load_maps(
    resource,
    *,
    atlas,
    source=DEFAULT_MAP_SOURCE,
    cache_dir=None,
)
```

`resource` 是资源 ID，`atlas` 是图谱 ID。`source` 可指向本地目录或兼容的 HTTP(S) 资源库，省略时使用默认远程地址。若地址使用 GitHub 分支或标签，函数会解析并记录具体的提交版本。`cache_dir` 可指定远程文件的缓存目录。

### `make_node_value_sets`

```python
make_node_value_sets(
    edges,
    maps,
    *,
    map_names=None,
    keep="highest",
    fraction=None,
    n_nodes=None,
    cutoff=None,
    connect="within",
    missing="raise",
    name_prefix=None,
)
```

### `make_node_distance_sets`

```python
make_node_distance_sets(
    edges,
    node_map,
    *,
    keep="closest",
    edge_fraction=None,
    cutoff=None,
    value_scale="raw",
    missing="raise",
    name=None,
)
```

### `make_profile_similarity_sets`

```python
make_profile_similarity_sets(
    edges,
    maps,
    *,
    map_names=None,
    metric="pearson",
    keep="most_similar",
    edge_fraction=None,
    cutoff=None,
    map_scaling="none",
    name=None,
)
```
