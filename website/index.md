<img class="conlens-doc-logo" src="/conlens-logo.png" alt="ConLens">

# 连接组富集分析

ConLens 是一个用于脑连接组富集分析的 Python 软件包。它采用 LENS 方法，检验预先定义的一组连接是否集中在全脑连接排序的某一端。

以年龄为例，先逐条计算连接强度与年龄的相关系数，再按相关系数从高到低排列所有连接。用这份排序，就可以检验默认模式网络内部的连接是否集中在前列。这里，每条连接称为一条**边**，该网络内部的全部连接构成一个**边集合**。

## 选择分析方法

首次使用时，可以先[安装 ConLens](/guide/installation)，再用[模拟数据完成一次分析](/guide/quick-start)。示例会生成所需的连接矩阵和表型，无需下载影像数据。

| 已有数据 | 分析方法 |
| --- | --- |
| 每位受试者的连接矩阵和表型 | [按受试者 ID 对齐数据](/guide/data-and-sets)，再[拟合逐边模型](/tutorials/design-and-contrasts) |
| 外部模型的逐边统计量和每次置换的结果 | [导入观测值和置换结果](/tutorials/external-effects)，检验集合富集 |
| 只有完整的逐边统计量表 | [计算富集分数并查看相关连接](/tutorials/edge-statistics) |

也可以根据 [PET 受体分布等脑区注释](/tutorials/map-based-edge-sets)定义边集合。无论采用哪种定义，排序时都应保留全部有效边，避免事先按逐边 P 值筛选。

## 解读富集结果

[富集分数（ES）](/guide/introduction)的正负表示集合偏向排序前端还是后端。ConLens 会列出与富集曲线极值对应的那部分连接（**leading edge**）。可以将这些连接[绘制成网络图](/tutorials/visualization)，也可以通过[受试者重抽样](/tutorials/stability)查看哪些连接反复出现。

要判断富集是否显著，还需要根据研究设计[选择置换方法](/guide/inference)。检验结果适用于整个集合，无法据此断定其中哪一条连接单独显著。校正后 P 值的含义和报告示例见[解读与报告结果](/guide/interpretation)。
