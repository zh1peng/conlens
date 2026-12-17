# 准备数据与边集合

连接矩阵和表型表需要按同一顺序排列受试者。所有矩阵的行和列也要遵循同一套脑区顺序。即使两个文件的行数相同，第 15 行也可能对应不同的人或脑区。

## 按受试者 ID 对齐

以下示例从三个文件读取数据。文件名和列名可以按实际数据调整。

| 文件 | 内容 |
| --- | --- |
| `manifest.csv` | 每人一行，记录 `subject_id`、矩阵文件路径 `matrix_path`、是否纳入 `included` 和排除原因 `exclusion_reason` |
| `phenotypes.csv` | 受试者 ID 和模型变量，本例使用年龄 `age` 和头动指标 `motion` |
| `atlas_nodes.csv` | 每个脑区一行，按矩阵顺序记录节点 ID（`node_id`）和所属网络（`network`） |

将 `included` 写为 `True` 或 `False`，并为每位排除的受试者填写原因。示例假定每个 `matrix_path` 指向一份 NumPy 数组文件（`.npy`）。

`align_subjects` 先按清单顺序选出纳入分析的受试者，再按 ID 匹配表型、依次载入矩阵。如果 ID 缺失或重复、纳入者缺少表型记录，或矩阵大小与图谱不符，函数会报错。

```python
import numpy as np
import pandas as pd
```

<<< ../../../examples/align_subjects.py#alignment

读取时将 ID 指定为字符串，以保留 `0012` 之类的前导零。用对齐后的 `aligned` 构建设计矩阵，并分别保存最终顺序、排除记录和未使用的表型行。

```python
from conlens import make_design

manifest = pd.read_csv("manifest.csv", dtype={"subject_id": str})
phenotypes = pd.read_csv("phenotypes.csv", dtype={"subject_id": str})
nodes = pd.read_csv("atlas_nodes.csv", dtype={"node_id": str})
node_labels = nodes["node_id"].tolist()
connectomes, aligned, exclusions, unused = align_subjects(manifest, phenotypes, node_labels)
if aligned[["age", "motion"]].isna().any().any():
    raise ValueError("resolve missing model variables before analysis")
design = make_design(continuous={"age": aligned["age"], "motion": aligned["motion"]})
aligned[["subject_id"]].to_csv("analysis-subject-order.csv", index=False)
exclusions.to_csv("analysis-exclusions.csv", index=False)
unused.to_csv("unused-phenotype-rows.csv", index=False)
```

## 核对连接矩阵与边 ID

`lens_glm` 接收形状为 `(受试者数, 节点数, 节点数)` 的数组。无向连接矩阵必须对称，默认不分析对角线。请核对每个矩阵所用的图谱及节点顺序，并区分真实的零值和缺失测量。全零边、恒定边等情况见[无法估计效应的边](/zh/guide/inference#nonestimable-edges)。

下面用平均连接矩阵生成边表，方便按端点定义集合。逐边建模时仍要传入每位受试者的矩阵 `connectomes`。

```python
from conlens import matrix_to_edges

edges = matrix_to_edges(connectomes.mean(axis=0), node_labels)
```

`node1` 和 `node2` 是边的两个端点。默认的 `edge_id` 按节点在图谱中的位置编号，从 0 开始。例如，`0--1` 连接前两个脑区，即使它们的标签是字符串，编号方式也相同。

如果使用自定义 `edge_id`，ConLens 会保留它，并记录它与标准编号 `canonical_edge_id` 的对应关系。比较结果或汇总重抽样结果时，软件还会核对节点顺序、端点、方向和对角线设置。外部置换矩阵通常只带边 ID，导入前请确认每个 ID 在两个文件中指向同一对脑区。

## 按网络划分边集合

用节点表中的 `network` 列建立脑区与网络的对应关系，再按两端所属的网络对连接分组。

在 [Yeo 7 网络浏览器](/zh/guide/edge-set-explorer?mode=yeo)中选择 Schaefer 分区。两次选择同一网络可查看网络内部的连接，选择不同网络可查看二者之间的连接。展开 Python 代码即可获取对应的节点表和边集合。

```python
from conlens import make_network_pair_sets

node_networks = dict(zip(node_labels, nodes["network"], strict=True))
edge_sets = make_network_pair_sets(edges, node_networks)
```

例如，`DMN--DMN` 表示默认模式网络内部的连接，`DMN--FPN` 表示默认模式网络与额顶网络之间的连接。有向连接用 `DMN->FPN` 标明方向，需要在生成边表和构建集合时都指定 `directed=True`。

只分析网络内部连接时可用 `make_within_network_sets`。按半球分组可用 `make_hemisphere_sets`，已有边 ID 列表时可用 `make_custom_edge_sets`。

## 按脑区注释划分边集合

如果每个脑区都有 PET 受体分布等注释，可以选择注释值较高的脑区，再提取它们之间的连接。也可以直接比较一条边两端的注释值。具体示例见[按脑区注释定义边集合](/zh/tutorials/map-based-edge-sets)。

## 保存分析记录

为了能重现分析，请保留去标识化的受试者顺序、排除原因、图谱节点表、纳入的边和集合定义。记录设计矩阵、对比权重、中心化方式、评分参数、集合大小限制，以及哪些检验一起校正。置换和重抽样还需记录分组、次数与随机种子。

结果的 `metadata` 包含软件版本、分析设置和输入数据的哈希值，可用于核对两次运行的输入是否一致。受试者与表型的配对关系仍需对照原始清单确认。从源码安装时，可用 `git rev-parse HEAD` 记录提交版本，并另存本地修改。
