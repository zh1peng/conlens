# Design matrices and contrasts

A single model can address both group differences and age associations. The **design matrix** specifies the predictors, a **contrast** selects the effect to estimate and the **effect size** determines the ranking.

[Align participants and phenotypes](/guide/data-and-sets) before using the examples below. Each design stands on its own. For a complete runnable analysis, see the [quick start](/guide/quick-start).

## Define multiple contrasts in one model

Consider two patient groups and a common control group. The array `diagnosis` contains `control`, `g1` or `g2`. The arrays `age`, `mean_fd` and `sex` record age, head motion and sex coded as 0 or 1. All follow the order of the connectomes.

```python
from conlens import Contrast, make_design, plot_design

design = make_design(
    groups={
        "control": diagnosis == "control",
        "g1": diagnosis == "g1",
        "g2": diagnosis == "g2",
    },
    continuous={"age": age, "motion": mean_fd},
    indicators={"sex": sex},
)

contrasts = {
    "g1_vs_control": Contrast(
        {"g1": 1, "control": -1}, "hedges_g", "g1 > control"
    ),
    "age": Contrast(
        {"age": 1}, "partial_r", "connectivity increases with age"
    ),
}

plot_design(design, contrasts)
```

The weights in `Contrast` refer to `design.columns`. Unlisted columns have zero weight and remain in the model.

- `g1_vs_control` assigns +1 to `g1` and −1 to `control`. A positive estimate means higher connectivity in group 1 after adjustment for age, motion and sex.
- `age` assigns weight only to age. It measures the association with age conditional on group, motion and sex.

Use `plot_design` to check group membership, column names and contrast signs side by side.

### How `make_design` treats each input

| Argument | Behavior |
| --- | --- |
| `continuous` | Subtracts the sample mean of each column by default. Set `center_continuous=False` to retain raw values. |
| `indicators` | Keeps the original coding without centering. |
| `groups` | Requires exactly one group per participant. Each group gets a column. An intercept is added only when groups are absent. |
| `interactions` | Forms products after any centering of continuous predictors. |
| `matrix` | Uses the supplied matrix as is, without recoding, centering or adding an intercept. |

ConLens uses the same design $\mathbf X$ for every edge and fits the model by ordinary least squares.

$$
\mathbf Y_e = \mathbf X\boldsymbol\beta_e + \boldsymbol\varepsilon_e.
$$

The vector $\mathbf Y_e$ contains connectivity across participants for edge $e$. The contrast $\mathbf c$ selects the linear combination $\mathbf c^\mathsf{T}\boldsymbol\beta_e$.

Column order does not induce sequential orthogonalization. A single singular value decomposition (SVD) supplies coefficients and contrast standard errors. `make_design` rejects designs without full column rank or sufficient residual degrees of freedom. A condition number above $10^8$ triggers a warning to check scaling and collinearity.

## Continuous predictors and partial correlation

Use `effect_size="partial_r"` for the age association. For a one-degree-of-freedom contrast, the partial correlation follows from the full-model t statistic and residual degrees of freedom.

$$
r_{partial,e} = \frac{t_e}{\sqrt{t_e^2 + df_{res}}}.
$$

### Age alone

```python
design = make_design(continuous={"age": age})
contrasts = {
    "age": Contrast(
        {"age": 1},
        effect_size="partial_r",
        positive_direction="connectivity increases with age",
    )
}
```

With an intercept and centered age, the intercept is predicted connectivity at the sample mean age. Centering leaves the slope, t statistic and correlation unchanged.

### Adjust for sex and motion

```python
design = make_design(
    continuous={"age": age, "mean_fd": mean_fd},
    indicators={"sex": sex},
)
contrasts = {
    "age": Contrast(
        {"age": 1},
        effect_size="partial_r",
        positive_direction="connectivity increases with age, adjusted for sex and motion",
    )
}
```

Keep the weights `{"age": 1}`. Adding `sex` and `mean_fd` gives the partial correlation with age conditional on both covariates.

## Group differences and Hedges’ g

Use `effect_size="hedges_g"` for group comparisons. Positive weights must sum to 1 and negative weights to −1. Let $\widehat{\Delta}_e$ be the adjusted difference and $s_{res,e}$ the full-model residual standard deviation. ConLens ranks edges by

$$
g_e = J\frac{\widehat{\Delta}_e}{s_{res,e}},
\qquad
J = 1 - \frac{3}{4df_{res}-1}.
$$

In a multigroup model, every contrast uses the residual standard deviation estimated across all groups, including those with zero contrast weight. The edge table also retains the estimate, standard error, t statistic, residual degrees of freedom and two-sided p-value.

### Compare two groups

This example includes only `g1` and `control`.

```python
design = make_design(
    groups={
        "control": diagnosis == "control",
        "g1": diagnosis == "g1",
    }
)
contrasts = {
    "g1_vs_control": Contrast(
        {"g1": 1, "control": -1},
        effect_size="hedges_g",
        positive_direction="g1 > control",
    )
}
```

### Adjust the group difference for covariates

```python
design = make_design(
    groups={
        "control": diagnosis == "control",
        "g1": diagnosis == "g1",
    },
    continuous={"age": age, "mean_fd": mean_fd},
    indicators={"sex": sex},
)
contrasts = {
    "g1_vs_control": Contrast(
        {"g1": 1, "control": -1},
        effect_size="hedges_g",
        positive_direction="g1 > control, adjusted for age, sex and motion",
    )
}
```

### Compare several groups with a common control

Keep all three groups in the model and define two contrasts. Omit `continuous` and `indicators` for an unadjusted comparison.

```python
design = make_design(
    groups={
        "control": diagnosis == "control",
        "g1": diagnosis == "g1",
        "g2": diagnosis == "g2",
    },
    continuous={"age": age, "mean_fd": mean_fd},
    indicators={"sex": sex},
)
contrasts = {
    "g1_vs_control": Contrast(
        {"g1": 1, "control": -1}, "hedges_g", "g1 > control"
    ),
    "g2_vs_control": Contrast(
        {"g2": 1, "control": -1}, "hedges_g", "g2 > control"
    ),
}
```

## Test the edge sets

Use `lens_glm` with your chosen `design` and `contrasts`. The example assumes you have `connectomes`, `node_labels` and `edge_sets` and can permute residuals within sites. Align `site` with the participants. Omit `exchangeability_blocks` if unrestricted permutation is appropriate.

```python
from conlens import lens_enrich, lens_fl_permute, lens_glm, lens_stat

observed_edges = lens_glm(
    connectomes,
    design=design,
    contrasts=contrasts,
    node_labels=node_labels,
)
observed = lens_stat(observed_edges, edge_sets, store_running_sum=True)

null_edges = lens_fl_permute(
    connectomes,
    design=design,
    contrasts=contrasts,
    node_labels=node_labels,
    directed=False,
    diagonal=False,
    n_permutations=10_000,
    exchangeability_blocks=site,
    random_state=42,
)
null_stats = (lens_stat(item, edge_sets) for item in null_edges)

fit = lens_enrich(
    observed,
    null_stats,
    min_size=5,
    max_size=None,
    family_name="primary-model",
)
```

`lens_fl_permute` fits a separate reduced model for each contrast. `lens_stat` uses identical edges, sets, effect definitions and scoring parameters for every draw and the observed data. The generator scores one permutation at a time, avoiding storage of every edge statistic.

`lens_enrich` applies BH correction jointly to eligible sets across all contrasts in the call. See [Permutation tests](/guide/inference) for assumptions and p-value calculations.
