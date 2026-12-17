# Assess stability by resampling participants

If a set is enriched in your sample, how often does it pass the same threshold in the same direction when you resample participants? Which connections repeatedly appear in its leading edge?

`lens_bootstrap` draws participants with replacement. Every replicate refits the edge models, runs permutations, scores sets and applies BH correction. The stability analysis tracks sets that passed the threshold in the original sample.

## Sample within groups

This example uses the model and data from the [quick start](/guide/quick-start). Drawing patients and controls separately preserves both group sizes. Start Python in the repository root.

```python
from examples.teaching_workflow import first_analysis
from conlens import lens_bootstrap

example = first_analysis()
stability = lens_bootstrap(
    example["connectomes"], example["edge_sets"],
    **example["model_options"], **example["inference_options"],
    strata=example["diagnosis"], n_bootstraps=4,
    n_permutations=example["n_permutations"], random_state=42,
)
result = stability["patient_vs_control"]
print(result.set_summary)
print(result.edge_summary)
result.save("patient-stability.json")
```

`set_summary` describes each set and `edge_summary` reports edge selection frequencies. Four draws make a fast demonstration but give imprecise stability estimates.

`strata` controls who can be sampled together. `exchangeability_blocks` controls whose residuals may be exchanged during each fit. Built-in resampling draws individuals independently or within strata. For family or repeated measures designs, choose a resampling unit that preserves the dependence. Stratifying alone does not resample entire clusters.

## Choose the right denominator

Suppose a set passes the threshold in the original direction in 600 of 1,000 draws. One connection enters the leading edge in 420 of those 600 draws. The three measures answer different questions.

| Measure | Calculation | Example |
| --- | --- | --- |
| `set_stability` | Same-direction significant draws divided by all draws | 600 / 1,000 = 60% |
| `conditional_stability` | Draws that also select the edge divided by same-direction significant draws | 420 / 600 = 70% |
| `full_pipeline_stability` | Draws meeting both criteria divided by all draws | 420 / 1,000 = 42% |

Conditional stability is undefined if the set never passes in the original direction. Otherwise, full-pipeline stability equals set stability times conditional stability.

### When is an edge considered stable?

Jeffreys intervals quantify the uncertainty due to a finite number of draws. They describe selection frequencies within this analysis. They cannot predict replication in a new cohort.

For `core` status, the lower interval bound must exceed `core_threshold` (default 0.50). Reporting conditional core edges has two further requirements.

- At least `min_same_direction` draws (default 30) must recover significant enrichment in the original direction.
- The lower bound for set stability must exceed 0.50.

Check `conditional_core_reportable` and `conditional_status` in `set_summary`.

## Check the original fit

`lens_bootstrap` generates a separate permutation seed for the original sample and repeats the analysis. Results near the threshold can differ from an earlier `fit`. Use `observed_reference` to identify which sets the bootstrap tracked.

```python
reference = result.observed_reference
print(reference.to_frame())
reference.save("bootstrap-observed-reference.json")
print(result.metadata["observed_permutation_seed"])
print(result.metadata["bootstrap_permutation_seeds"])
print(reference.metadata["min_size"], reference.metadata["max_size"])
```

`observed_reference` retains all sets, ranks, null scores and settings. `metadata` stores seeds, their derivation and participant indices for each draw. Reproduce the original fit by passing `observed_permutation_seed` as `random_state` to `lens_fl_permute`. An error identifies the replicate if a draw fails.

## Separate sampling and permutation variability

Even with identical participants, a new permutation seed can move an adjusted p-value across the threshold. Check `n_null_tail` and `minimum_resolvable_p` in `replicate_summary` for each test’s resolution.

To isolate seed sensitivity, hold `metadata["bootstrap_draw_indices"]` and the observed fit fixed, change only the replicate permutation seeds and call `summarize_stability`. To compare permutation counts, recompute the observed and resampled results at each count and summarize them separately.
