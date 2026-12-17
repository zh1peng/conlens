# Build edge sets from brain maps

The [edge set explorer](/guide/edge-set-explorer) lets you try 12 collections of regional annotations, from receptor binding to cortical thickness. The map supplies a value for each region. The rule you choose determines which connections enter the set.

Consider dopamine D1 receptors. In the REACT collection, each region’s mean PET binding signal is rescaled by subtracting the smallest regional mean and dividing by the range. A D1 score of zero marks the lowest signal in the atlas. It cannot establish the absence of receptors or tell you the local concentration of dopamine.

In Schaefer 200, the 40th highest D1 score is about 0.709. Selecting the top 20% gives 40 regions. A fixed cutoff of 0.8 gives only 18. Choose a rule that matches your hypothesis before looking at the observed effects.

| Research question | Builder | What gets ranked? |
| --- | --- | --- |
| Do connections associated with symptoms cluster among D1-rich regions? | [`make_node_value_sets`](#node-values) | Regions by binding |
| Do those connections link regions with similar D1 levels, even when both are low? | [`make_node_distance_sets`](#node-distance) | Edges by absolute difference |
| Do their endpoints share a molecular profile across receptors and transporters? | [`make_profile_similarity_sets`](#profile-similarity) | Edges by profile similarity |

**What does 20% mean?** With `fraction=0.20`, the 40 selected regions yield 780 undirected connections among themselves. With `edge_fraction=0.20`, you select 3,980 of the 19,900 eligible edges directly.

## Prepare the maps and eligible edges

### Load atlas-aligned annotations

The example reads the same snapshot as the explorer. To use a local copy of [conlens-resources](https://github.com/zh1peng/conlens-resources), set `source` to the directory containing `registry.json`. To try simulated maps first, follow `advanced_analysis(example)` in the [quick start](/guide/quick-start).

```python
from conlens import load_maps

pet_maps = load_maps(
    "pet/receptor-react",
    atlas="schaefer200-7net",
    source="https://zh1peng.github.io/conlens/maps-v1/",
)
```

The loader checks the manifest, file checksums, node count and order, and map names and order. Inspect the returned `NodeMaps` object before selecting regions.

```python
pet_maps.data       # node_id index × map columns
pet_maps.nodes      # atlas node table in the same order
pet_maps.map_info   # map-level metadata
pet_maps.info       # resource, atlas, checksums, and source provenance
pet_maps.names      # ordered map names
pet_maps["D1"]      # one map as a pandas Series
```

The loader does not rescale map values. It reads the processed values declared by the resource.
If a GitHub branch or tag is used as the source, it is resolved to a commit SHA and recorded in
provenance.

::: details How the REACT maps were prepared
The resource starts with 43 neuromaps records. When the same data appear in both MNI152 and fsaverage space, the pipeline keeps fsaverage. It projects MNI-only maps to fsaverage 10k.

For each of the 37 independent maps, the pipeline clips negative vertex values to zero, averages within parcels and rescales the parcel means to the unit interval for each atlas. For targets with multiple studies, it averages these values with weights proportional to sample size. The resulting 19 receptor and transporter maps retain that scale without further normalization.
:::

### Define the eligible pairs

If any two distinct regions can form an edge, start with every undirected pair.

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

Only the endpoints matter here. The zeros are placeholders. A complete undirected graph without self-connections has $N(N-1)/2$ edges. Schaefer 200 gives 19,900 pairs.

For a restricted analysis, supply your eligible edge table, such as a structural connectome. Every builder selects only from that table. Include `node1`, `node2` and a unique `edge_id` for each row, and check every endpoint against the map index.

## Select regions by value {#node-values}

For each PET target, select the 20% of regions with the highest values and keep every eligible connection between them.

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

Each of the 19 maps defines its own set. Look up the D1 set by name.

```python
pet_top20.names
pet_top20["D1"]
len(pet_top20["D1"])  # 780 in a complete Schaefer 200 universe
```

To narrow the set to the top 10% of regions, change the fraction. This gives 20 regions and 190 pairs in Schaefer 200.

```python
pet_top10 = make_node_value_sets(
    edges,
    pet_maps,
    keep="highest",
    fraction=0.10,
    connect="within",
)
```

### Choose a fraction, count or cutoff

`keep="highest"` selects high values and `keep="lowest"` selects low values. Choose one of the following rules.

| Parameter | Meaning |
| --- | --- |
| `fraction` | Fraction of valid nodes. Count uses ceiling rounding |
| `n_nodes` | Fixed number of nodes |
| `cutoff` | Threshold in map-value units |

With a cutoff, `highest` keeps $x_i\ge c$ and `lowest` keeps $x_i\le c$. Fractional and
fixed-count ties are resolved by atlas map order. Cutoff selection retains every node satisfying the
threshold. `map_names` selects columns, while `name_prefix` can distinguish multiple definitions.

`missing="raise"` rejects missing map values. `missing="omit"` excludes missing nodes from ranking
and node selection, and `fraction` is then based only on valid nodes. It does not remove those nodes
from the eligible edge table. Their incident edges cannot enter a `within` set, but a selected-to-missing
edge can still satisfy `touching` or `between`. Filter the edge universe first if missing nodes must
be removed entirely.

### The meaning of `connect`

Let $S$ denote the selected regions. The endpoint rule determines which pairs qualify.

| Value | Endpoint rule | Interpretation |
| --- | --- | --- |
| `"within"` | Both endpoints are in $S$ | Edges inside selected nodes |
| `"touching"` | At least one endpoint is in $S$ | Every edge incident to selected nodes |
| `"between"` | Exactly one endpoint is in $S$ | Selected-to-unselected edges |

If `A` and `B` are selected from `A, B, C, D`, `within` contains A–B, `between` contains A–C,
A–D, B–C, and B–D, and `touching` contains both groups. C–D is in none of them.

For a complete undirected graph with $N$ regions and $k$ selected regions, count the pairs as follows.

$$
|E_{within}|=\frac{k(k-1)}{2},\quad
|E_{between}|=k(N-k),\quad
|E_{touching}|=\frac{N(N-1)}{2}-\frac{(N-k)(N-k-1)}{2}.
$$

These formulas do not apply unchanged to sparse, directed, or diagonal-inclusive universes. PET
abundance studies commonly use `within` to ask about edges among receptor-rich parcels. Use
`touching` for all edges incident to those parcels and `between` for their outward connections only.

### Check the set size

With `connect="within"`, compare your counts with these values for a complete undirected graph.

| Atlas | Threshold | Selected nodes | Edges per map |
| --- | --- | ---: | ---: |
| DK68 | top 10% / 20% | 7 / 14 | 21 / 91 |
| Schaefer 100 | top 10% / 20% | 10 / 20 | 45 / 190 |
| Schaefer 200 | top 10% / 20% | 20 / 40 | 190 / 780 |
| Schaefer 300 | top 10% / 20% | 30 / 60 | 435 / 1,770 |

Check the counts in the script and use the edge table to recover the region labels.

```python
assert len(pet_maps.names) == 19
assert len(edges) == 19_900
assert pet_top20.info["sets"]["D1"]["selected_nodes"] == 40
assert len(pet_top20["D1"]) == 780

# Compare endpoint columns rather than edge-ID strings across implementations.
d1_endpoints = edges.loc[
    edges["edge_id"].isin(pet_top20["D1"]),
    ["node1", "node2"],
]
```

The last two assertions are specific to this complete, undirected, diagonal-free Schaefer 200
top-20% example. A sparse universe still selects 40 nodes but can contain fewer than 780 edges.

## Compare two regions on one map {#node-distance}

The distance between regions $i$ and $j$ is the absolute difference in their map values.

$$
d_{ij}=|x_i-x_j|.
$$

Keep the 10% of edges with the smallest D1 differences.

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

To find pairs far apart in the ranking, compare percentile ranks and keep the largest gaps.

```python
d1_far = make_node_distance_sets(
    edges,
    pet_maps["D1"],
    keep="farthest",
    edge_fraction=0.10,
    value_scale="rank",
)
```

Use `keep="farthest"` for large differences. Supply exactly one of `edge_fraction` and `cutoff`.
For cutoff selection, `closest` keeps $d_{ij}\le c$ and `farthest` keeps $d_{ij}\ge c$.

`value_scale="raw"` uses map values. `value_scale="rank"` first converts valid node values to
percentile ranks, emphasizing relative order and reducing sensitivity to units and outliers. This
changes the scientific definition and should be chosen a priori. `missing="raise"` rejects missing
values. `missing="omit"` excludes edges incident to them. `name` overrides the default
`<map_name>:<keep>` name.

For example, two regions scoring 0.10 and 0.12 are only 0.02 apart. That edge can qualify even though neither region has high D1 binding. The method ranks pairs directly, so it needs no `connect` argument.

## Compare profiles across maps {#profile-similarity}

Represent node $i$ by $\mathbf{x}_i=(x_{i1},\ldots,x_{im})$, then compare endpoint profiles
for every candidate edge. This example keeps the 5% with the strongest positive correlations.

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

All selected maps jointly define one profile and therefore one edge set. They do not produce one set
per receptor.

| Metric | `most_similar` | `least_similar` |
| --- | --- | --- |
| `"pearson"` | Large correlation. Cutoff keeps $r\ge c$ | Small correlation. $r\le c$ |
| `"cosine"` | Large similarity. $s\ge c$ | Small similarity. $s\le c$ |
| `"euclidean"` | Small distance. $d\le c$ | Large distance. $d\ge c$ |

Supply exactly one of `edge_fraction` and `cutoff`. Pearson and cosine cutoffs must be in [-1, 1].
Euclidean cutoffs must be non-negative. At least two maps and complete values are required.

`map_scaling="zscore"` standardizes each map across nodes before profiles are compared. It gives
each map a standard-deviation scale and can be appropriate for mixed units. `"none"` preserves the
resource scales and is a natural default when the maps were intentionally normalized together.

::: tip What the correlation measures
For one edge, compare the 19 values in one region with the 19 in the other. A high correlation means the same targets tend to be high or low in both regions. Correlating two receptor maps across all regions answers a different question.
:::

Choose the method, direction, threshold or fraction, scaling, and edge universe before inspecting
LENS results. When reporting sensitivity analyses over several definitions, name every definition
clearly and account for the full inferential family.

## Inspect and save the sets

Each builder returns an `EdgeSets` object. Inspect the membership and decision records before saving it.

```python
pet_top20.members   # edge IDs by set
pet_top20.audit     # selection records for each region or pair
pet_top20.info      # settings, sources and checksums
pet_top20.save("pet-top20.edge-sets.json")
```

Once you have [edge statistics](/tutorials/edge-statistics) for the same pairs, pass the sets directly to `lens_stat`.

```python
from conlens import lens_stat

observed = lens_stat(edge_statistics, pet_top20)
```

The node-value audit has one row per node with value, rank, and selection status. Distance and
profile audits have one row per candidate edge with endpoints, distance or metric value, rank, and
selection status. `info` stores construction parameters, map-content hash, tie-breaking rules,
resource provenance, and edge-universe identity. `lens_stat` rejects an `EdgeSets` object built for
an incompatible universe.

`matrix_to_edges` normally creates node-order-based canonical IDs such as `4--38`, while endpoint
labels remain in `node1` and `node2`. Existing custom edge IDs are preserved and tracked alongside
canonical endpoint identity. Use the endpoint columns rather than parsing edge IDs.

## Function signatures

### `load_maps`

```python
load_maps(
    resource, *, atlas,
    source=DEFAULT_MAP_SOURCE, cache_dir=None,
)
```

`resource` and `atlas` are registry IDs. `source` is a local or remote resource repository, and
`cache_dir` overrides the default checksum-keyed cache for remote files. Local reads do not need a
cache.

### `make_node_value_sets`

```python
make_node_value_sets(
    edges, maps, *, map_names=None, keep="highest",
    fraction=None, n_nodes=None, cutoff=None,
    connect="within", missing="raise", name_prefix=None,
)
```

### `make_node_distance_sets`

```python
make_node_distance_sets(
    edges, node_map, *, keep="closest",
    edge_fraction=None, cutoff=None, value_scale="raw",
    missing="raise", name=None,
)
```

### `make_profile_similarity_sets`

```python
make_profile_similarity_sets(
    edges, maps, *, map_names=None, metric="pearson",
    keep="most_similar", edge_fraction=None, cutoff=None,
    map_scaling="none", name=None,
)
```

ConLens rounds fractional counts up. It breaks ties by atlas order for regions and by canonical ID for edges, and records these rules with the set definitions.
