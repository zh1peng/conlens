# 可视化

本页使用 48 个脑区、6 个网络的模拟数据。示例按网络对划分边集合，用 499 次边标签置换演示绘图。[首次分析](/zh/guide/quick-start)使用的是另一组数据，只有网络 A 和 B。

在仓库根目录运行 `python -m examples.visualization` 可以重新生成本页的 5 张图，文件保存在 `website/public/figures/`。下文沿用该脚本的变量名，`result` 是单个对比的结果，`node_networks` 记录每个脑区所属的网络。

## 对照逐边统计量与网络富集

```python
from conlens import plot_lens_heatmap

network_order = ["VIS", "SMN", "DAN", "VAN", "FPN", "DMN"]
plot_lens_heatmap(result, node_networks, network_order=network_order)
```

<img src="/figures/lens-heatmap.png" width="850" height="684" alt="下三角显示逐边统计量，上三角显示网络对的富集分数">

下三角的每个色块对应一条边，上三角的每个气泡对应一对网络。可以先在上三角找到额顶网络（FPN）和默认模式网络（DMN）之间的气泡，再看下三角中对应的连接分布。

气泡越大，标准化富集分数（NES）的绝对值越大。红色表示正向富集，蓝色表示负向富集。实心气泡表示校正后 P 值达到 `significance_alpha` 设定的阈值（默认 0.05）。这张组合图只适用于无向连接。

## 查看连接矩阵

```python
from conlens import plot_connectome_heatmap

plot_connectome_heatmap(
    matrix, node_networks, node_labels=labels, network_order=network_order,
)
```

<img src="/figures/connectome-heatmap.png" width="850" height="684" alt="按网络重排的连接矩阵，顶部和左侧色带标明脑区所属网络">

`labels` 给出矩阵中各脑区的原始顺序。绘图时，函数按所属网络将脑区排在一起。无向矩阵默认只显示下三角，设置 `triangle="full"` 可显示整个矩阵。

## 比较网络对的富集程度

```python
from conlens import plot_enrichment_heatmap

plot_enrichment_heatmap(result, value="NES", network_order=network_order)
```

<img src="/figures/enrichment-heatmap.png" width="799" height="836" alt="各网络对的 NES 气泡图，实心表示达到显著性阈值">

函数根据集合名称识别网络对。`A--B` 表示无向连接，`A->B` 表示从 A 到 B 的有向连接。设置 `annotate=True` 可以在气泡上标出数值。若只有描述性结果，可改用 `value="ES"`。

## 查看单个集合的富集曲线和零分布

```python
from conlens import plot_enrichment

plot_enrichment(result, "DMN--FPN")
```

<img src="/figures/enrichment-profile.png" width="2360" height="686" alt="DMN 与 FPN 之间的连接在累积曲线、逐边排序和置换分布中的位置">

左图中的短竖线标出了集合成员在排序中的位置，阴影标出确定 leading edge 的区间。中图按从大到小的顺序显示所有边的统计量。右图将观测 ES（红线）与置换分布进行比较。

只需其中一张图时，可以单独调用 `plot_running_sum` 或 `plot_null_distribution`。绘制零分布需要结果中保存有置换分数（`result.null_scores`）。

## 用弦图查看 leading edge {#circos}

```python
from conlens import build_leading_network, plot_circos

leading = build_leading_network(result, "DMN--FPN")
plot_circos(leading, node_networks, network_order=network_order)
```

<img src="/figures/leading-circos.png" width="756" height="756" alt="弦图中连接 DMN 和 FPN 的线条表示该集合的 leading edge">

外圈保留全部网络，内部的弦只连接 leading edge 中的脑区对。红线表示逐边统计量为正，蓝线表示为负。统计量的绝对值越大，线条越粗、颜色越深。设置 `show_labels=True` 可显示网络名称。

绘图函数返回 Matplotlib 的 `Axes` 对象或对象数组，可以继续调整标题、字体和版式。
