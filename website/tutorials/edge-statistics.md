# Analyze an existing edge ranking

With a single table of edge statistics, you can compute enrichment scores (ES) and locate the leading edges. Include every eligible connection in the prespecified analysis. A table restricted to significant connections changes the ranking and the question it answers.

## Start with an edge table

This example has four nodes and six undirected edges. `node1` and `node2` identify the endpoints. The `statistic` column holds partial correlations between connectivity and age. The `target` set contains the three edges incident on node 0.

```python
import pandas as pd
from conlens import make_edge_statistics, lens_stat, lens_enrich

edges = pd.DataFrame({
    "node1": [0, 0, 0, 1, 1, 2],
    "node2": [1, 2, 3, 2, 3, 3],
    "statistic": [0.61, 0.43, 0.12, -0.08, -0.37, -0.55],
})
edge_sets = {"target": {"0--1", "0--2", "0--3"}}
observed_edges = make_edge_statistics(
    edges, positive_direction="connectivity increases with age",
    statistic_name="partial correlation",
)
observed = lens_stat(observed_edges, edge_sets, store_running_sum=True)
descriptive = lens_enrich(observed, min_size=1, max_size=None)
print(descriptive.metadata["inference_status"])  # descriptive
print(descriptive.to_frame()["q_value"].isna().all())  # True
```

All three members occupy the first three ranks, giving ES = 1. Inspect their IDs with `descriptive.get("target").leading_edge_ids`.

Lowering `min_size` from 5 to 1 admits the small example set. `max_size=None` removes the upper limit. Prespecify both limits for your study.

## Why are the p-values blank?

With only observed statistics, `inference_status` is `descriptive`. The p-value, adjusted p-value and NES are blank because no test has been run.

[Import permutation results](/tutorials/external-effects) if your external model produced them. A single observed table cannot recover the dependence among participants.

## When can I shuffle labels?

`lens_edge_permute` asks how often a set would score this highly if the same statistics were randomly reassigned to edges. This test assumes that edge labels are exchangeable under the null.

```python
from conlens import lens_edge_permute

null_edges = lens_edge_permute(observed_edges, n_permutations=399, random_state=42)
fit = lens_enrich(
    observed, (lens_stat(item, edge_sets) for item in null_edges),
    min_size=1, max_size=None, family_name="edge-label-example",
)
```

Identify edge-label permutation explicitly in your report. It disrupts dependence linked to common nodes, distance and topology and answers a different question from [participant residual permutation](/guide/inference).
