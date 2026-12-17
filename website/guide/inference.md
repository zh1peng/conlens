# Permutation tests and null models

How often would a score at least as extreme as the observed enrichment score (ES) arise under the null? The answer depends on what you shuffle. Permuting participants’ residuals and permuting edge labels preserve different features of the data.

## Choose a null model

- **Individual connectomes and phenotypes.** Use the built-in Freedman–Lane procedure if the model is appropriate and the residuals are exchangeable under the null.
- **Permutations from another model.** [Import the observed and permuted statistics](/tutorials/external-effects) with the same edges, statistic and direction in every run.
- **One observed table.** Start with [descriptive enrichment](/tutorials/edge-statistics). The table alone cannot recover a participant-level null distribution.

Shuffling edge labels breaks the correspondence between statistics and connections. It can disrupt dependence due to shared nodes, spatial proximity and network topology. Use it for inference only if your null hypothesis justifies exchanging edge labels.

## Freedman–Lane residual permutation

For each contrast, `lens_fl_permute` fits a reduced model under the constraint that the contrast is zero. Permutation $b$ adds the reordered residuals to the reduced-model predictions.

$$
\mathbf Y^{*(b)} = \widehat{\mathbf Y}_0 + \mathbf P_b\widehat{\mathbf E}_0.
$$

Rows represent participants and columns represent edges. Applying one row permutation to all edges preserves their dependence within participants. Contrasts share the permutation but each has its own reduced model. Refit the full model and compute ES for every set.

### Which participants can exchange residuals?

Exchangeability means that the allowed reorderings leave the joint error distribution unchanged under the null. Assess this assumption in light of your design, even after including covariates.

| Design | Implications for permutation |
| --- | --- |
| Independent participants | Shuffle across participants if the model and error assumptions hold. |
| Multiple sites | Align `exchangeability_blocks` with the matrices to restrict shuffling to each site. Exchangeability must still hold within sites. |
| Singleton blocks or a contrast unchanged by every allowed permutation | ConLens raises an error because no informative shuffle is possible. |
| Paired, repeated, family or clustered observations | A single blocking variable cannot express arbitrary nested permutations, whole-block exchanges or sign flips. Consider an external null model tailored to the design. |
| Unequal variances, especially with unequal group sizes | Evaluate the permutation scheme separately. Covariates and within-site restrictions may leave heteroscedasticity unresolved. |

## Non-estimable edges {#nonestimable-edges}

Zero can be a valid measurement. Handle missing or failed measurements separately. Replacing them with zero changes the statistics and the ranking.

Standardized effects are undefined for constant edges, including all-zero edges, and edges the model fits perfectly within numerical precision. `lens_glm` retains the row, sets `estimable=False` and records the ID in `metadata["nonestimable_edge_ids"]`. The zero effect and t statistic and the p-value of 1 are placeholders.

`lens_stat` stops on these flags. The built-in matrix workflow requires all extracted edges to be estimable. For a prespecified subset, an external model can keep the same eligible edges across observed, permuted and resampled analyses. Filtering on observed p-values or reselecting edges in each resample changes the background ranking.

If all member weights in a valid external ranking are zero, ConLens uses equal weights and sets `zero_weight_fallback`. A constant statistic across the entire ranking raises an error.

## Empirical p-values and normalized scores

`score_type` determines which null scores count. In standard mode only scores with the observed sign enter the denominator. Zero scores count toward neither tail.

| Scoring rule | Null scores for p and NES |
| --- | --- |
| `standard`, positive ES | All positive scores |
| `standard`, negative ES | All negative scores |
| `standard`, zero ES | Ambiguous direction, p = 1 and NES unavailable |
| Prespecified `positive` or `negative` | All scores, including zeros |

Let $B_{tail}$ be the number of eligible permutations and $K$ the number at least as extreme as the observation. The empirical p-value and its smallest attainable value are

$$
p = \frac{K+1}{B_{tail}+1}, \qquad
p_{min} = \frac{1}{B_{tail}+1}.
$$

In the [quick start](/guide/quick-start), the group contrast for `A--A` yields 192 positive, 205 negative and two zero scores across 399 permutations. The observed score is positive and exceeds all 192 positive scores. The resulting p-value, 1/193 ≈ 0.00518, is the smallest attainable for this test.

The **normalized enrichment score (NES)** divides ES by the mean absolute value of the eligible null scores. With no matching sign in standard mode, p = 1 and NES is unavailable. A zero denominator also leaves NES undefined. The [results table](/guide/results) reports the counts.

## Multiple comparisons

One call to `lens_enrich` applies BH correction jointly to all tested contrast–set combinations. `family_name` labels that family. Reusing the name across calls does not combine their corrections.

When comparing models, thresholds or set definitions, specify the testing family in advance. Overlapping sets can induce dependence. BH control of the false discovery rate (FDR) depends on the dependence structure among tests.
