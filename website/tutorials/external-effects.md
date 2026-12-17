# Import external permutation results

ConLens can score observed and permuted edge statistics from another package. Consider a paired study where the external model computes post-intervention minus baseline t statistics and flips the signs of participants’ paired differences under the null.

| Input | One row per | Columns |
| --- | --- | --- |
| `observed_table` | Edge | Endpoints `node1` and `node2`, a signed `statistic` and optionally `edge_id` |
| `null_frame` | Edge in the same set of eligible edges | `edge_id` and one statistic column per permutation |

Use the same edges, statistic and positive direction throughout. The external model handles covariates, pairing and resampling. ConLens checks alignment. The validity of the permutation scheme depends on your design.

## Score the observed data

After [defining edge sets](/guide/data-and-sets), use `make_edge_statistics` to validate the table and document the statistic. A positive value here indicates higher connectivity after intervention.

```python
from conlens import make_edge_statistics, lens_stat

observed_edges = make_edge_statistics(
    observed_table,
    positive_direction="post > pre",
    statistic_name="paired t statistic",
)

observed_stats = lens_stat(
    observed_edges,
    edge_sets,
    store_running_sum=True,
)
```

If you already have an `EdgeStatistics` object for a contrast from `lens_glm`, pass it directly to `lens_stat`.

## Align permutations by edge ID

Set `edge_id` as the DataFrame index. ConLens checks for duplicate, missing and extra IDs, then reorders the rows to match the observed table.

```python
from conlens import make_null_edge_statistics, lens_enrich

null_matrix = null_frame.set_index("edge_id")
null_edges = make_null_edge_statistics(
    null_matrix,
    reference=observed_edges,
    permutation_scheme="within-subject sign flip",
)
```

`permutation_scheme` documents the external procedure. Importing the table does not rerun it. Record the seed and blocking information in `random_state` and `exchangeability_blocks_used` when available.

You can also pass a NumPy array of shape `(edges, permutations)`. Arrays lack IDs, so verify row order yourself. Both input formats require finite statistics.

## Score the permutations and calculate p-values

Each iteration of `null_edges` yields one column. Score it with the same `edge_sets` and settings as the observed data and pass the scores to `lens_enrich`.

```python
null_stats = (lens_stat(edges, edge_sets) for edges in null_edges)
fit = lens_enrich(
    observed_stats,
    null_stats,
    min_size=5,
    max_size=None,
    family_name="pre-post-network-pairs",
)
```

In the [worked example](/guide/quick-start), `advanced_analysis()` exports Freedman–Lane statistics, reverses the rows and imports them by ID. This checks alignment while retaining the original null model.

## Reuse permutations across set definitions

You can iterate over `null_edges` again. For example, use the same permutation matrix for network pairs (`network_pair_sets`) and structural connectivity classes (`sc_class_sets`).

```python
fit_network_pairs = lens_enrich(
    lens_stat(observed_edges, network_pair_sets),
    (lens_stat(edges, network_pair_sets) for edges in null_edges),
    min_size=5,
    family_name="network-pairs",
)

fit_sc_classes = lens_enrich(
    lens_stat(observed_edges, sc_class_sets),
    (lens_stat(edges, sc_class_sets) for edges in null_edges),
    min_size=5,
    family_name="sc-classes",
)
```

These two calls apply separate BH corrections. If both collections belong to a single testing family, combine their definitions and test them together.

Plan storage before saving a matrix. A complete undirected atlas of 300 regions has 44,850 edges without self-connections. Storing 5,000 permutations in `float64` takes about 1.67 GiB. For a single analysis with the built-in model, stream draws with `lens_fl_permute`.
