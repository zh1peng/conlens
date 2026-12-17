# Interpret and report findings

In the [simulated example](/guide/quick-start), the group and age contrasts test the same six connections in network A. The ranking changes with the contrast. Report what determined the ranking, which end the set favored and how strong the evidence was.

## Explain the direction

Start with `positive_direction` in the contrast definition. For patients minus controls, a positive ES places the set toward the end where connectivity is stronger in patients. Reversing the contrast changes the meaning of a positive result.

ES reflects relative positions across the entire ranking. A positively enriched set can contain negative effects. Changes outside the set can alter ES and p even when all member effects stay fixed. Enrichment alone cannot establish the mean effect in the set or significance for individual connections.

## Example results paragraph

The simulation uses an adjusted significance threshold of 0.05.

> After adjusting for age, we ranked all connections by the patient–control difference in descending order. Connections within network A were enriched at the top of the ranking (ES = 1.00, NES = 1.86, permutation p = 0.0052, BH-adjusted p = 0.031). All six connections occupied the first six ranks and formed the leading edge.
>
> After adjusting for group, connections within network A tended toward the negative end of the age association ranking (ES = −0.59, NES = −1.26). The enrichment did not reach significance (permutation p = 0.204, BH-adjusted p = 0.245).

The age result leaves open the possibility of associations at individual connections. For [sets without a test](/guide/results), give the reason for filtering or state that the analysis was descriptive.

## What to include in the methods

- **Participants and sets.** Give sample size, eligibility criteria, atlas, eligible edges and set definitions. Retain de-identified participant and node orders.
- **Model and ranking.** Specify covariates, centering, contrast weights and positive direction. Name the edge statistic, such as partial correlation or model-adjusted Hedges’ g.
- **Enrichment and permutations.** Record score type, weighting, size limits, permutation scheme, blocks, draw count and seed.
- **Multiple comparisons.** List the contrasts and sets in each BH family. Explain how you handled multiple models or thresholds.

## Stability and biological interpretation

[Resampling frequencies](/tutorials/stability) describe how often a result recurs when participants are drawn repeatedly from the current sample. They depend in part on permutations per fit. They cannot estimate the probability of replication in a new cohort directly.

For sets defined from [PET maps](/tutorials/map-based-edge-sets), you might report enrichment among regions with high D1 receptor binding. The association alone cannot establish that D1 receptors caused a change in connectivity. Consider shared edges when interpreting several positive receptor findings.
