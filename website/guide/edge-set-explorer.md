---
aside: false
pageClass: conlens-workflow conlens-explorer
---

<script setup>
import EdgeSetExplorer from '../.vitepress/theme/EdgeSetExplorer.vue'
</script>

# Edge set explorer

<EdgeSetExplorer english />

::: details Map collections and sources

This preview uses a prerelease snapshot of [conlens-resources](https://github.com/zh1peng/conlens-resources). The 12 collections provide 74 annotations for DK 68 and Schaefer 100, 200 and 300. The Schaefer node tables also supply the Yeo seven-network labels.

| Resource ID | Maps | Measurements |
| --- | ---: | --- |
| `pet/receptor-react` | 19 | Receptors and transporters. Each study map is scaled to 0–1 before sample-size weighting. |
| `pet/receptor-hansen` | 19 | The same targets, standardized within each study and again after pooling |
| `pet/synaptic-density` | 1 | SV2A binding, a marker of synaptic density |
| `pet/neuroimmune` | 1 | TSPO tracer uptake |
| `pet/epigenetic` | 1 | Class I HDAC binding |
| `gradients/functional-connectivity` | 10 | Functional connectivity gradients 1–10 |
| `microstructure/hcp-s1200` | 2 | Cortical thickness and T1w/T2w ratio |
| `electrophysiology/hcp-meg` | 7 | MEG power in six frequency bands and intrinsic timescale |
| `transcriptomics/gene-expression-pc1` | 1 | First principal component of gene expression |
| `physiology/cerebral-metabolism` | 6 | Cerebral blood flow and volume, oxygen metabolism and glucose metabolism |
| `development/cortical-expansion` | 6 | Developmental and evolutionary expansion and areal scaling |
| `hierarchy/sensory-association-axis` | 1 | Position along the sensory–association axis |

The two Hill maps cover the right hemisphere only. Single-map rules rank only eligible right-hemisphere regions or pairs. Profile comparisons use the four complete maps without imputing left-hemisphere values.

The cortical views use the fsaverage 10k surface. Network nodes sit at the mean surface coordinates of each region. Check the original studies for citation and redistribution terms before reusing the data.
:::
