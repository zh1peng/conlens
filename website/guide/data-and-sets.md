# Prepare connectomes and edge sets

Check two orderings before fitting a model. Participants must appear in the same order in the connectomes and phenotype table. Regions must appear in the same order on both axes of every matrix. Matching dimensions alone cannot detect a swap.

## Match participants by ID

The example reads three files. Adapt the names and columns to your study.

| File | Required information |
| --- | --- |
| `manifest.csv` | One row per participant with `subject_id`, `matrix_path`, `included` and `exclusion_reason` |
| `phenotypes.csv` | Participant IDs and model variables, here `age` and `motion` |
| `atlas_nodes.csv` | One row per region in matrix order with `node_id` and `network` |

Use `True` or `False` for `included` and record a reason for each exclusion. Each `matrix_path` points to a NumPy array (`.npy`).

`align_subjects` keeps eligible participants in manifest order, joins phenotypes by ID and loads each matrix. It rejects missing or duplicate IDs, missing phenotype records for included participants and matrices with the wrong atlas dimensions.

```python
import numpy as np
import pandas as pd
```

<<< ../../examples/align_subjects.py#alignment

Read IDs as strings to preserve leading zeros in values such as `0012`. Build the design from `aligned` and save the final order, exclusions and unused phenotype rows separately.

```python
from conlens import make_design

manifest = pd.read_csv("manifest.csv", dtype={"subject_id": str})
phenotypes = pd.read_csv("phenotypes.csv", dtype={"subject_id": str})
nodes = pd.read_csv("atlas_nodes.csv", dtype={"node_id": str})
node_labels = nodes["node_id"].tolist()
connectomes, aligned, exclusions, unused = align_subjects(manifest, phenotypes, node_labels)
if aligned[["age", "motion"]].isna().any().any():
    raise ValueError("resolve missing model variables before analysis")
design = make_design(continuous={"age": aligned["age"], "motion": aligned["motion"]})
aligned[["subject_id"]].to_csv("analysis-subject-order.csv", index=False)
exclusions.to_csv("analysis-exclusions.csv", index=False)
unused.to_csv("unused-phenotype-rows.csv", index=False)
```

## Check the matrices and edge IDs

`lens_glm` expects an array of shape `(participants, nodes, nodes)`. Undirected matrices must be symmetric. The diagonal is excluded by default. Verify the atlas and node order, and distinguish measured zeros from missing data. See [Non-estimable edges](/guide/inference#nonestimable-edges) for constant and all-zero edges.

Use the mean matrix to make a table of endpoints for defining sets. Pass the individual matrices in `connectomes` to the model.

```python
from conlens import matrix_to_edges

edges = matrix_to_edges(connectomes.mean(axis=0), node_labels)
```

`node1` and `node2` identify the endpoints. The default `edge_id` uses zero-based positions in the atlas. For example, `0--1` joins the first two regions even when their labels are strings.

ConLens retains custom IDs alongside their `canonical_edge_id` mapping. When comparing results or aggregating resamples, it checks node order, endpoints, direction and diagonal settings. External permutations often carry only edge IDs. Verify that an ID denotes the same pair in both files.

## Group edges by network {#network-sets}

Map each node to its `network` label, then group connections by the networks at their endpoints.

Try a Schaefer atlas in the [Yeo network explorer](/guide/edge-set-explorer?mode=yeo). Choose the same network twice for within-network edges or two different networks for between-network edges. Expand the Python example to download the node table and reproduce the sets.

```python
from conlens import make_network_pair_sets

node_networks = dict(zip(node_labels, nodes["network"], strict=True))
edge_sets = make_network_pair_sets(edges, node_networks)
```

With labels `DMN` and `FPN`, `DMN--DMN` denotes connections within the default mode network and `DMN--FPN` links it to the frontoparietal network. For directed data, set `directed=True` when creating both the table and the sets. The order in `DMN->FPN` then matters.

Use `make_within_network_sets` for within-network connections only, `make_hemisphere_sets` for hemispheres or `make_custom_edge_sets` for lists of edge IDs.

## Group edges by regional annotations

A receptor map can define a set of connections among regions with high binding, or a set whose endpoints have similar binding. See [Build sets from brain maps](/tutorials/map-based-edge-sets) for these and other definitions.

## Keep an analysis record

Save the de-identified participant order, exclusions, atlas table, eligible edges and set definitions. Record the design, contrasts, centering, scoring and set-size rules, and which tests shared a correction. Include exchangeability or resampling groups, draw counts and seeds.

Result `metadata` includes versions, settings and input hashes. Use these to compare runs and check the original manifest to confirm participant matches. For a source installation, record `git rev-parse HEAD` and save any local changes.
