# Plot enrichment and networks

This gallery uses 48 simulated regions in six networks, grouped by network pair. It uses 499 edge-label permutations to illustrate plotting. The [quick start](/guide/quick-start) uses a separate two-network simulation.

Run `python -m examples.visualization` from the repository root to recreate all five figures in `website/public/figures/`. The snippets use that script’s names. `result` holds one contrast and `node_networks` maps each region to its network.

## Compare edges with network enrichment

```python
from conlens import plot_lens_heatmap

network_order = ["VIS", "SMN", "DAN", "VAN", "FPN", "DMN"]
plot_lens_heatmap(result, node_networks, network_order=network_order)
```

<img src="/figures/lens-heatmap.png" width="850" height="684" alt="Edge statistics below the diagonal and enrichment by network pair above it">

Each cell below the diagonal represents an edge. Each bubble above it represents a network pair. Find the bubble for the frontoparietal (FPN) and default mode (DMN) networks, then inspect the corresponding block of connections below the diagonal.

Bubble size reflects absolute NES. Red indicates positive enrichment and blue indicates negative enrichment. Filled bubbles meet the adjusted threshold set by `significance_alpha` (default 0.05). This combined plot requires undirected data.

## Inspect the connectivity matrix

```python
from conlens import plot_connectome_heatmap

plot_connectome_heatmap(
    matrix, node_networks, node_labels=labels, network_order=network_order,
)
```

<img src="/figures/connectome-heatmap.png" width="850" height="684" alt="Matrix sorted by network with color strips indicating network membership">

Supply `labels` in the original matrix order. The plot groups regions by network. Undirected matrices show the lower triangle by default. Use `triangle="full"` for both halves.

## Compare network pairs

```python
from conlens import plot_enrichment_heatmap

plot_enrichment_heatmap(result, value="NES", network_order=network_order)
```

<img src="/figures/enrichment-heatmap.png" width="799" height="836" alt="Bubbles show NES by network pair. Filled bubbles meet the significance threshold.">

Set names encode the pair. `A--B` is undirected and `A->B` runs from A to B. Use `annotate=True` to print values on the bubbles or `value="ES"` for descriptive results.

## Trace the score for one set

```python
from conlens import plot_enrichment

plot_enrichment(result, "DMN--FPN")
```

<img src="/figures/enrichment-profile.png" width="2360" height="686" alt="The DMN–FPN set shown on the running curve, ranked statistics and permutation distribution">

On the left, ticks mark set members and shading marks the interval that defines the leading edge. The middle panel shows all statistics in descending order. The red line on the right locates the observed ES in the null distribution.

Use `plot_running_sum` or `plot_null_distribution` for individual panels. The null histogram requires stored permutation scores in `result.null_scores`.

## Draw the leading edge as chords {#circos}

```python
from conlens import build_leading_network, plot_circos

leading = build_leading_network(result, "DMN--FPN")
plot_circos(leading, node_networks, network_order=network_order)
```

<img src="/figures/leading-circos.png" width="756" height="756" alt="Chords connecting DMN and FPN regions in the leading edge">

The outer ring retains all networks. Chords join only the pairs in the leading edge. Red and blue encode positive and negative statistics. A larger absolute statistic produces a thicker, darker chord. Set `show_labels=True` for network names.

Plot functions return Matplotlib `Axes` objects or arrays of axes, so you can adjust titles, fonts and layout.
