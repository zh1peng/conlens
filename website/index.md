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

[图解分析流程](/guide/introduction) [运行模拟示例](/guide/quick-start)

</div>

<figure id="workflow" class="workflow-overview">
  <a :href="figure" target="_blank" rel="noopener" aria-label="在新窗口查看 LENS 分析流程原图">
    <img :src="figure" width="5197" height="2980" alt="从左到右依次为个体连接矩阵、设计矩阵和边集合，逐边建模与残差置换，富集评分、显著性检验和连接定位。">
  </a>
  <figcaption>
    <span><strong>LENS 论文图 1</strong>　从连接矩阵到网络富集</span>
    <a :href="figure" target="_blank" rel="noopener">查看原图 ↗</a>
  </figcaption>
</figure>

<div class="workflow-stages">

## [A–C　准备数据](/guide/introduction#inputs)

准备每位受试者的连接矩阵和表型数据。每条脑连接称为一条边。可以将默认模式网络内部的所有边定义为一个集合。

## [1–2　估计逐边效应](/guide/introduction#effects)

对每条边拟合同一个模型，估计它与表型的关联。再按研究设计置换受试者残差，得到零假设下的逐边统计量。

## [3–5　检验富集并定位连接](/guide/introduction#enrichment)

按效应量从大到小排列全部有效边。用置换结果判断集合的富集是否显著，再查看对富集贡献最大的那部分连接（leading edge）。

</div>

## 从已有数据开始

首次使用时，可以先[安装 ConLens](/guide/installation)，再用[模拟数据](/guide/quick-start)练习分析组间差异和年龄关联。示例会生成 120 名受试者的连接矩阵和表型，无需下载影像数据。

| 手头的数据 | 建议从这里开始 |
| --- | --- |
| 每位受试者的连接矩阵和表型 | [按受试者 ID 对齐数据](/guide/data-and-sets)，再[设置设计矩阵和对比](/tutorials/design-and-contrasts) |
| 外部模型的观测结果和置换结果 | [按边 ID 导入置换统计量](/tutorials/external-effects)，检验集合富集 |
| 只有一张完整的逐边统计量表 | [计算描述性富集分数并查看连接](/tutorials/edge-statistics) |

除了按网络分组，还可以根据 [PET 受体分布等脑区注释](/tutorials/map-based-edge-sets)定义边集合。无论如何分组，排序时都要保留全部有效边，避免事先按逐边 P 值筛选。

## 分析完成后

先在[结果表](/guide/results)中核对富集方向和校正后的 P 值，再用[累积曲线和弦图](/tutorials/visualization)查看集合中的连接。若要了解结果对样本选择有多敏感，可以[对受试者进行重抽样](/tutorials/stability)。论文中的表述示例见[解读与报告结果](/guide/interpretation)。
