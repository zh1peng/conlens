---
aside: false
pageClass: conlens-home
---

<script setup>
import { withBase } from 'vitepress'

const figure = withBase('/figures/lens-workflow.png')
</script>

<img class="conlens-doc-logo" src="/conlens-logo.png" width="1254" height="1254" alt="ConLens">

# 连接组富集分析

<div class="home-intro">

ConLens 是一个用于脑连接组分析的 Python 软件包。它采用 LENS 方法，检验预先定义的一组连接是否集中在全脑排序的前端或后端，并找出对富集贡献最大的连接。

[图解分析流程](/zh/guide/introduction) [运行模拟示例](/zh/guide/quick-start)

</div>

<figure id="workflow" class="workflow-overview">
  <a :href="figure" target="_blank" rel="noopener" aria-label="在新窗口查看 LENS 分析流程原图">
    <img :src="figure" width="840" height="482" alt="从左到右依次为个体连接矩阵、设计矩阵和边集合，逐边建模与残差置换，富集评分、显著性检验和连接定位。">
  </a>
  <figcaption>
    LENS 分析流程图　<a :href="figure" target="_blank" rel="noopener">查看大图 ↗</a>
  </figcaption>
</figure>

<div class="workflow-stages">

[A–C　准备数据](/zh/guide/introduction#inputs)
将每位受试者的连接矩阵与表型数据对齐，预先定义要检验的边集合。

[1–2　估计逐边效应](/zh/guide/introduction#effects)
估计每条连接与表型的关联，再通过残差置换得到零假设下的逐边效应。

[3–5　检验富集并定位连接](/zh/guide/introduction#enrichment)
按效应量排列所有有效边，检验富集是否显著，并找出贡献最大的连接。

</div>

## 从已有数据开始

首次使用时，可以先[安装 ConLens](/zh/guide/installation)，再用[模拟数据](/zh/guide/quick-start)练习分析组间差异和年龄关联。示例会生成 120 名受试者的连接矩阵和表型，无需下载影像数据。

| 手头的数据 | 建议从这里开始 |
| --- | --- |
| 每位受试者的连接矩阵和表型 | [按受试者 ID 对齐数据](/zh/guide/data-and-sets)，再[设置设计矩阵和对比](/zh/tutorials/design-and-contrasts) |
| 外部模型的观测结果和置换结果 | [按边 ID 导入置换统计量](/zh/tutorials/external-effects)，检验集合富集 |
| 只有一张完整的逐边统计量表 | [计算描述性富集分数并查看连接](/zh/tutorials/edge-statistics) |

在[边集合浏览器](/zh/guide/edge-set-explorer)中，可以按[脑区注释](/zh/tutorials/map-based-edge-sets)或 [Yeo 7 网络](/zh/guide/edge-set-explorer?mode=yeo)选择连接，查看皮层分布和连接网络，并复制生成边集合的 Python 代码。无论如何分组，排序时都要保留全部有效边，避免事先按逐边 P 值筛选。

## 分析完成后

先在[结果表](/zh/guide/results)中核对富集方向和校正后的 P 值，再用[累积曲线和弦图](/zh/tutorials/visualization)查看集合中的连接。若要了解结果对样本选择有多敏感，可以[对受试者进行重抽样](/zh/tutorials/stability)。论文中的表述示例见[解读与报告结果](/zh/guide/interpretation)。
