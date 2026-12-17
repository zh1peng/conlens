# Python API

Fit participant data with `lens_glm` or import an existing edge table with `make_edge_statistics`. In both workflows, `lens_stat` scores sets and `lens_enrich` assembles the results. See the [quick start](/guide/quick-start) for a complete example.

## Data and edge sets

| Function or object | Purpose |
| --- | --- |
| `validate_connectome` | Check dimensions, values and symmetry for one or more matrices |
| `matrix_to_edges`, `edges_to_matrix` | Convert between a matrix and an edge table |
| `validate_edge_table`, `canonicalize_edges` | Validate rows and standardize endpoints and IDs in node order |
| `make_network_pair_sets` | Group edges by network pair, including within-network sets |
| `make_within_network_sets` | Keep only within-network sets |
| `make_hemisphere_sets` | Group by hemisphere pair |
| `make_custom_edge_sets`, `validate_edge_sets` | Build or check custom sets |
| `load_maps`, `NodeMaps` | Load annotations and verify atlas identity and node order |
| `make_node_value_sets` | Select regions by value, then edges by endpoint membership |
| `make_node_distance_sets` | Select by absolute difference on one map |
| `make_profile_similarity_sets` | Compare the endpoints across multiple maps |
| `EdgeSets` | Look up edge IDs by name and retain settings, provenance and selection records |

Check [input formats](/guide/data-and-sets) or [map selection rules](/tutorials/map-based-edge-sets) for thresholds and missing data.

## Designs and edgewise models

| Function or object | Purpose | Returns |
| --- | --- | --- |
| `make_design` | Build a design, centering continuous predictors by default | `DesignMatrix` |
| `Contrast` | Specify weights, effect size and positive direction | `Contrast` |
| `plot_design` | Show design columns alongside contrast weights | Array of two `Axes` |
| `lens_glm` | Estimate effects for each contrast | `dict[str, EdgeStatistics]` |
| `lens_fl_permute` | Generate Freedman–Lane permutations | Iterator yielding `EdgeStatistics` by contrast |

`Contrast(weights, effect_size, positive_direction)` accepts `"partial_r"` for partial correlation and `"hedges_g"` for adjusted Hedges’ g. See [Designs and contrasts](/tutorials/design-and-contrasts) for formulas.

`lens_glm` flags [non-estimable edges](/guide/inference#nonestimable-edges) with `estimable=False` and lists their IDs in `metadata["nonestimable_edge_ids"]`. `lens_stat` rejects flagged inputs.

## Scoring and inference

| Function | Purpose |
| --- | --- |
| `make_edge_statistics` | Validate external statistics and record their name and direction |
| `make_null_edge_statistics` | Check a permutation matrix and return a reusable `NullEdgeStatistics` iterable |
| `lens_edge_permute` | Shuffle the assignment of statistics to edges |
| `lens_stat` | Compute ES, direction and leading edges |
| `lens_enrich` | Apply size limits and, with null scores, compute NES, empirical p-values and BH correction |

```python
observed = lens_stat(
    edge_statistics,
    edge_sets,
    weight=1.0,
    score_type="standard",
    store_running_sum=False,
)

fit = lens_enrich(
    observed,
    null_lens_stats=None,
    min_size=5,
    max_size=None,
    family_name="default",
)
```

- `weight` is the exponent applied to absolute statistics. Zero gives members equal weight.
- `score_type` accepts `"standard"`, `"positive"` or `"negative"`. See [Permutation tests](/guide/inference) for tail selection.
- `store_running_sum=True` retains the curve for each set.
- `null_lens_stats=None` produces descriptive results. For inference, pass an iterator of `lens_stat` results, one per permutation. Specify the count and seed when generating permutations.
- `min_size` and `max_size` bound eligible edge counts. Defaults are 5 and no upper limit. `family_name` labels the tests corrected together in this call.

For individual steps use `rank_edges`, `compute_running_sum`, `compute_enrichment_score`, `extract_leading_edges` and `adjust_pvalues`.

## Result objects and networks

| Object or function | Contents or purpose |
| --- | --- |
| `EdgeStatistics` | Edge table, model information and direction |
| `NullEdgeStatistics` | External permutation statistics, one column per draw |
| `LensStatResult` | Edge ranking and set scores for one contrast |
| `LensSetResult` | Score, direction, membership, status and test results for one set |
| `LensResult` | Set results, ranks and available null scores for one contrast |
| `GLMResult` | Collection of `LensResult` objects indexed by contrast name |
| `build_leading_network` | Extract a set’s leading edges into a `LeadingNetwork` |
| `compute_node_participation` | Compute degree and strength, separating incoming and outgoing edges for directed data |
| `identify_leading_hubs` | Select hubs by threshold or rank |
| `summarize_leading_network` | Summarize nodes, edges, density and components |
| `compare_leading_edges` | Measure overlap between two leading edges |
| `compare_lens_results` | Compare ES, NES, direction and overlap by set |

For `LensResult` and `GLMResult`, use `to_frame()` for a [results table](/guide/results), `save()` and `load()` for JSON, or `to_dict()` and `from_dict()` for dictionaries. `LeadingNetwork` also supports GraphML.

## Bootstrap stability

```python
lens_bootstrap(
    connectomes,
    edge_sets,
    design=design,
    contrasts=contrasts,
    n_bootstraps=1000,
    n_permutations=10000,
    strata=None,
    exchangeability_blocks=None,
    random_state=42,
    n_jobs=1,
)
```

`lens_bootstrap` returns `dict[str, LensStabilityResult]` keyed by contrast. `observed_reference` holds the complete original fit, and `metadata` retains seeds and draw indices. Older files without the original fit return `None` for `observed_reference`.

For externally fitted and corrected replicates, pass compatible `LensResult` objects to `summarize_stability(observed, bootstrap_results)`. See [Assess stability](/tutorials/stability) for field definitions.

## Plotting

| Function | Plot |
| --- | --- |
| `plot_connectome_heatmap` | Matrix ordered by network |
| `plot_lens_heatmap` | Edge statistics and network enrichment |
| `plot_enrichment_heatmap` | Network-pair bubble plot |
| `plot_running_sum`, `plot_null_distribution` | Running curve and permutation histogram |
| `plot_enrichment` | Running curve, ranked edges and null distribution |
| `plot_circos`, `plot_leading_adjacency` | Chords and adjacency matrix for the leading edge |
| `plot_node_participation` | Node participation |
| `plot_stability` | Edge stability for a selected set |

See the [plot gallery](/tutorials/visualization) for figures and code.
