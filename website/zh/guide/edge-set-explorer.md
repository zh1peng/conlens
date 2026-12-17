---
aside: false
pageClass: conlens-workflow conlens-explorer
---

<script setup>
import EdgeSetExplorer from '../../.vitepress/theme/EdgeSetExplorer.vue'
</script>

# 边集合浏览器

<EdgeSetExplorer />

::: details 注释资源与数据来源

[conlens-resources](https://github.com/zh1peng/conlens-resources) 的预发布快照包含 12 组注释，共 74 项，适用于 DK 68 和 Schaefer 100、200、300 分区。Yeo 7 网络标签来自三种 Schaefer 分区的节点表。

| 资源 ID | 列数 | 注释内容 |
| --- | ---: | --- |
| `pet/receptor-react` | 19 | 受体与转运体相对丰度，研究图分别缩放至 0–1 后加权汇总 |
| `pet/receptor-hansen` | 19 | 同一组受体与转运体，研究图及汇总结果分别做 z 标准化 |
| `pet/synaptic-density` | 1 | 突触密度相关的 SV2A |
| `pet/neuroimmune` | 1 | 神经免疫相关的 TSPO |
| `pet/epigenetic` | 1 | 表观遗传相关的 HDAC |
| `gradients/functional-connectivity` | 10 | 功能连接梯度第 1–10 分量 |
| `microstructure/hcp-s1200` | 2 | 皮层厚度、T1w/T2w 比值 |
| `electrophysiology/hcp-meg` | 7 | 6 个频段的 MEG 功率及内在时间尺度 |
| `transcriptomics/gene-expression-pc1` | 1 | 基因表达第一主成分 |
| `physiology/cerebral-metabolism` | 6 | 来自不同研究的脑血流量、血容量、氧代谢和葡萄糖代谢 |
| `development/cortical-expansion` | 6 | 发育与演化扩张、皮层面积缩放 |
| `hierarchy/sensory-association-axis` | 1 | 感觉皮层到联合皮层的层级轴 |

Hill 的 `hill_devexp` 和 `hill_evoexp` 仅覆盖右半球。按值或差值筛选时，只对右半球有数据的脑区或脑区对计算比例。多项比较使用其余 4 列，不补齐左半球。

皮层图基于 fsaverage 10k 表面，网络节点位于各脑区在皮层表面上的平均坐标。使用或分发前请核对原始研究的引用和许可。

:::
