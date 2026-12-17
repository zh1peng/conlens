# Run your first analysis

This example generates an 8 × 8 connectome for each of 120 independent participants, with 60 patients and 60 controls. Each of the two networks, A and B, contains four regions. Together they give 28 undirected connections.

The simulation adds 0.8 to every connection within network A in the patient group. Can LENS recover that difference after adjustment for age? We’ll also test the association with age after adjusting for group. The numbers below come from this simulation and differ from the illustration in the [workflow guide](/guide/introduction).

## Run the example

After [installing ConLens](/guide/installation), run this command from the repository root.

```bash
python -m examples.teaching_workflow
```

The script saves `website/generated/first-analysis.json` and prints the table below. The last digit may vary across numerical libraries.

<<< ../generated/first-analysis.txt

## Compare the two contrasts

Each contrast tests three sets. `A--A` and `B--B` each contain six within-network edges. `A--B` contains the 16 edges between networks. ConLens applies the Benjamini–Hochberg (BH) correction across all six tests. The `q_value` column reports the adjusted p-value.

Compare the two rows for `A--A` at an adjusted threshold of 0.05.

- **Group difference** (`patient_vs_control`). Edges with larger positive patient–control differences rank higher. The six edges within A occupy the first six positions, giving significant positive enrichment (ES = 1.00, adjusted p = 0.031).
- **Age association** (`age`). The same six edges tend toward the bottom of the ranking. The evidence falls short of the threshold (ES = −0.59, adjusted p = 0.245).

The left panels show the [running score](/guide/introduction#enrichment). On the right, a red line marks the observed ES against the [permutation distribution](/guide/introduction#significance). For the group contrast, all 192 positive null scores fall below the observed score. For age, 41 of 205 negative null scores are at least as negative as the observed score.

<img src="/figures/teaching-analysis.png" width="1500" height="1050" alt="Running scores and permutation distributions for network A under the group and age contrasts">

Run `python -m examples.teaching_plot` from the repository root to regenerate the figure.

## Inspect the fit in Python

Start Python in the repository root. Keep `example` and `fit` for the remaining tutorials.

```python
from examples.teaching_workflow import first_analysis

example = first_analysis()
fit = example["fit"]
print(fit["patient_vs_control"].get("A--A").leading_edge_ids)
```

The six IDs identify the set members encountered by the time the running score peaks. These are the **leading edges**. The significance test applies to the set as a whole. See [Read the results](/guide/results) for the other columns.

## Find each step in the code {#workflow-code}

Open `first_analysis` in `examples/teaching_workflow.py` to follow the analysis from inputs to results.

| Workflow | Implementation |
| --- | --- |
| [A–C · Inputs](/guide/introduction#inputs) | `connectomes`, `design` and `contrasts` specify the data and model. `edge_sets` defines the three sets. |
| [1 · Fit each edge](/guide/introduction#effects) | `lens_glm` computes Hedges’ g for group and partial correlation for age. |
| [2 · Permute residuals](/guide/introduction#permutation) | `lens_fl_permute` yields 399 permutations, one at a time. |
| [3 · Score sets](/guide/introduction#enrichment) | `lens_stat` uses the same sets and scoring rule for observed and permuted effects. |
| [4 · Test enrichment](/guide/introduction#significance) | `lens_enrich` compares scores and applies BH correction across the six tests. |
| [5 · Locate connections](/guide/introduction#leading-edge) | Use `leading_edge_ids` from `fit` to [reconstruct the network](/guide/results#leading-network). |

```python
import numpy as np
from conlens import (
    Contrast, lens_enrich, lens_fl_permute, lens_glm, lens_stat,
    make_design, make_network_pair_sets, matrix_to_edges,
)
```

<<< ../../examples/teaching_workflow.py#first-analysis

The script also imports external permutations, builds sets from simulated maps and runs four participant bootstrap replicates. These small counts keep the example fast. For a study, plan the number of draws around [p-value resolution](/guide/inference) and [uncertainty in stability estimates](/tutorials/stability).

## Use your own data

[Match connectomes and phenotypes by participant ID](/guide/data-and-sets), then substitute your atlas labels and network assignments. [Choose a model and contrasts](/tutorials/design-and-contrasts) and check that the study design permits the proposed residual permutations.
