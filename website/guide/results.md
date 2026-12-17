# Read the results

In the [quick start](/guide/quick-start), `fit` contains a group contrast and an age contrast. `fit.to_frame()` returns one row per edge set for each contrast.

```python
from examples.teaching_workflow import first_analysis

example = first_analysis()
fit = example["fit"]
table = fit.to_frame()
print(table[["contrast_name", "set_name", "status", "ES", "NES", "p_value", "q_value"]])
print(fit["age"].metadata["inference_status"])  # complete
```

## Which sets were tested?

Read each row’s `status` alongside `metadata["inference_status"]` for the contrast. The first records eligibility and the second tells you whether the analysis used a null distribution.

| `status` | Meaning | Next check |
| --- | --- | --- |
| `ok` | Scorable and within the size limits | Read `inference_status` |
| `filtered` | Too small or too large to test | Check `warnings`, eligible edge counts and size limits |
| `invalid` | ES undefined, for example an empty set or one covering all edges | Review membership and the eligible edge table |

For an `ok` set, `complete` means you can compare `q_value` with the planned threshold. A `descriptive` analysis leaves p, adjusted p and NES blank.

The first call below omits permutations. The second sets a minimum size of 17 when the largest set contains 16 edges, filtering every set. Neither case warrants reporting a blank `q_value` as a nonsignificant finding.

```python
from conlens import lens_enrich

descriptive = lens_enrich(example["observed"], **example["inference_options"])
filtered = lens_enrich(example["observed"], min_size=17, max_size=None)
print(descriptive["age"].metadata["inference_status"])  # descriptive
print(descriptive.to_frame()["q_value"].isna().all())  # True
print(filtered.to_frame()["status"].unique())          # ['filtered']
```

## Key columns

| Field | Interpretation |
| --- | --- |
| `ES`, `NES` | Enrichment score and normalized score. The sign indicates direction. |
| `p_value`, `q_value` | Empirical p-value and BH-adjusted p-value within this run |
| `peak_rank` | Position of the selected extreme on the running curve |
| `leading_edge_size` | Number of edges contributing to the leading edge |
| `n_null_positive`, `n_null_negative`, `n_null_zero` | Counts of positive, negative and zero null scores |
| `n_null_tail`, `minimum_resolvable_p` | Permutations used in the test and the smallest attainable p-value |
| `normalization_status` | Whether normalization succeeded or why NES is missing |

If the two extremes lie equally far from zero in standard mode, ES = 0 and the leading edge is empty. Even with a completed test, NES stays blank and p = 1. See [Permutation tests](/guide/inference).

## Inspect the leading network {#leading-network}

[Step 5 of the workflow](/guide/introduction#leading-edge) expands a network pair into its contributing connections. For `A--A` in the group contrast, `build_leading_network` returns six connections among four regions. Inspect them in `network.edges` and `network.nodes`.

```python
from conlens import build_leading_network

result = example["fit"]["patient_vs_control"]
network = build_leading_network(result, "A--A")
print(network.edges)
print(network.nodes)
example["fit"].save("conlens-result.json")
```

`save` writes both contrasts. Reload the full analysis with `GLMResult.load("conlens-result.json")`. Each contrast’s `null_scores` holds the ES of every tested set for each permutation, ready to [plot the null distribution](/tutorials/visualization).

Report the set-level result alongside the network. Label descriptive analyses in the caption. See [Interpret and report findings](/guide/interpretation) for examples.
