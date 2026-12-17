---
aside: false
pageClass: conlens-workflow
---

<script setup>
import WorkflowPanel from '../../.vitepress/theme/WorkflowPanel.vue'
</script>

# 图解 LENS 分析流程

假设一项研究记录了每位受试者的脑连接矩阵和症状评分。调整年龄和性别后，与症状评分正相关的连接是否集中在默认模式网络内？如果存在富集，哪些脑区之间的连接贡献最大？

[分析流程图](/zh/#workflow) 展示了 Leading Edge Networks（LENS）方法的三个阶段。左栏列出[输入数据](#inputs)，中栏展示[逐边建模](#effects)和[残差置换](#permutation)，右栏依次展示[富集评分](#enrichment)、[显著性检验](#significance)和[连接定位](#leading-edge)。

## A–C　准备输入数据 {#inputs}

<div class="workflow-inputs">

<WorkflowPanel panel="A" alt="A，每位受试者各有一张脑区连接矩阵。">

**A　个体连接矩阵**

每张矩阵对应一位受试者，行和列对应脑区。同一位置在所有矩阵中都应代表同一对脑区之间的连接，即同一条**边**。

</WorkflowPanel>

<WorkflowPanel panel="B" alt="B，连接强度为因变量，Var 是研究变量，年龄和性别是协变量。">

**B　设计矩阵与对比**

每行对应一位受试者。连接强度是因变量，`Var` 代表症状评分。对比向量只在评分这一列取 +1，表示检验症状评分的效应，同时调整年龄和性别。

</WorkflowPanel>

<WorkflowPanel panel="C" alt="C，彩色区域标出了不同边集合所包含的脑区对。">

**C　预先定义的边集合**

按 Yeo 7 网络划分，可定义 7 个网络内集合和 21 个网络间集合。本例关注其中一个集合，即默认模式网络内部的全部连接。

</WorkflowPanel>

</div>

先[对齐受试者和脑区顺序](/zh/guide/data-and-sets)，再根据研究假设定义集合。也可以用[脑区注释](/zh/tutorials/map-based-edge-sets)选边。集合的定义应独立于本次观测到的关联强弱。

## 1　估计每条边的效应 {#effects}

<WorkflowPanel panel="1" alt="步骤 1，逐边拟合一般线性模型，得到带正负号的偏相关系数或 Hedges’ g。">

固定一对脑区，取出所有受试者在这条边上的连接值，作为图中的 `Y`。用设计矩阵 `X` 拟合一般线性模型（GLM）。对所有边重复这个过程，得到一张逐边效应矩阵。

本例用**偏相关系数**排序。正值表示调整年龄和性别后，症状评分越高，连接越强。若研究的是患者组和对照组的差异，可以改用经模型调整的 **Hedges’ g**。

[设置设计矩阵和对比](/zh/tutorials/design-and-contrasts)后，调用 `lens_glm` 即可得到每条边的效应量。

</WorkflowPanel>

## 2　在受试者之间置换残差 {#permutation}

<WorkflowPanel panel="2" alt="步骤 2，拟合约化模型，按受试者置换残差，加回拟合值，再拟合完整模型。">

如果症状评分与连接强度无关，仅凭随机波动也可能观察到一组排名靠前的连接。为了判断这种情况有多常见，图中采用 Freedman–Lane 残差置换。

1. 拟合不含症状评分的约化模型，保留年龄和性别的影响，得到拟合值和残差。
2. 按受试者重排残差。每次置换对**所有边使用同一个受试者顺序**，保留不同连接之间的相关性。
3. 将重排后的残差加回拟合值，重新拟合包含症状评分的完整模型，得到一张新的逐边效应矩阵。

`lens_fl_permute` 每次生成一组置换结果。哪些受试者之间允许交换残差，取决于[研究设计和可交换性假设](/zh/guide/inference)。

</WorkflowPanel>

## 3　沿完整排序计算富集分数 {#enrichment}

<WorkflowPanel panel="3" alt="步骤 3，曲线在左侧达到正向峰值。红、蓝短线标出集合成员，阴影从排序起点延伸到峰值。">

`lens_stat` 将所有有效边按效应量从大到小排列。图中下方的红色和蓝色短线分别标出集合内效应为正和为负的边，黑色短线表示集合外的边。

从左向右读图。每遇到一条集合内的边，曲线就上升，默认上升幅度与效应量的绝对值成正比。遇到集合外的边，曲线按固定步长下降，最后回到零。

在标准模式下，曲线离零最远的值就是**富集分数（ES）**。图中红点比最低点离零更远，所以 ES 为正，集合偏向排序前端。右侧的蓝色短线表明，集合中也有与症状评分负相关的连接。

</WorkflowPanel>

集合外的边也会改变曲线。即使目标集合的效应量不变，其他边的排名发生变化，ES 也可能随之改变。因此应保留全部有效边，不能先按逐边 P 值筛选。

## 4　比较观测分数与置换分布 {#significance}

<WorkflowPanel panel="4" alt="步骤 4，观测 ES 为 0.219，标准化后 NES 为 0.642，经验 P 值为 0.832。">

对第 2 步每次置换得到的逐边效应重新排序、评分，就得到这个集合的 ES 零分布。红色竖线标出观测值 **ES = 0.219**。

标准模式下，只比较与观测 ES 同号的置换分数。图中 2,427 个正向置换分数里，有 2,020 个不小于观测值。分子和分母各加 1 后，经验 P 值约为 0.832。用观测 ES 除以正向置换分数的均值 0.341，得到标准化富集分数 NES ≈ 0.642。

**这个集合偏向排序前端，但没有显著富集。** 类似的分数在置换中很常见。

</WorkflowPanel>

`lens_enrich` 会对同一次分析中纳入检验的所有对比和集合进行 Benjamini–Hochberg（BH）校正。判断哪些集合达到预设阈值时，查看[结果表](/zh/guide/results)中的 `q_value`。不同评分模式如何选择置换分数，见[置换与零模型](/zh/guide/inference)。

## 5　找出对富集贡献最大的连接 {#leading-edge}

<WorkflowPanel panel="5" alt="步骤 5，矩阵中的星号标记显著的网络对，右侧弦图展示对富集有贡献的连接。">

左图的每个格子代表一个网络对，星号标出校正后显著的集合。右图用弦连接具体脑区，显示构成 **leading edge** 的连接。这两幅图示意结果的呈现方式，星号不代表第 4 步的示例集合显著。

回看第 3 步，粉色阴影标出了从排序起点到峰值的区间。只有落在这个区间内、同时属于目标集合的连接，才进入该集合的 leading edge。

</WorkflowPanel>

| 标准模式下的曲线 | 富集方向 | leading edge 包含哪些集合成员 |
| --- | --- | --- |
| 最高点离零更远 | 正向 | 从排序起点到首次达到最高点的位置，含该位置 |
| 最低点离零更远 | 负向 | 最后一次达到最低点之后，直到排序末尾 |
| 正负极值离零同样远 | 方向不明确，ES = 0 | 无 |

ConLens 为每个可评分的集合计算 leading edge。解释结果时，先确认哪些集合通过了检验，再用 `build_leading_network` [重建连接网络](/zh/guide/results#leading-network)或[绘制弦图](/zh/tutorials/visualization#circos)。集合显著并不意味着其中每条边都单独显著。

## 用模拟数据走一遍流程

[快速入门](/zh/guide/quick-start)用 8 个脑区、28 条边演示同样的步骤。示例中，网络 A 内部的 6 条边恰好排在组间差异排序的前 6 位，累积曲线连续上升到 1。可以对照第 3、4 步查看曲线和置换分布，也可以[按图中的编号查找对应代码](/zh/guide/quick-start#workflow-code)。

如果已有其他软件算出的逐边效应量和置换结果，可以[直接导入](/zh/tutorials/external-effects)，从第 3 步开始。只有观测统计量时，可先[计算 ES 并查看 leading edge](/zh/tutorials/edge-statistics)。
