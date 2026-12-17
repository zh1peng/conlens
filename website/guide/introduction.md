---
aside: false
pageClass: conlens-workflow
---

<script setup>
import WorkflowPanel from '../.vitepress/theme/WorkflowPanel.vue'
</script>

# How LENS works

Suppose you have a connectome and a symptom score for every participant. After adjusting for age and sex, do connections with the strongest positive associations cluster within the default mode network? Which connections contribute most to that pattern?

The [workflow diagram](/#workflow) follows Leading Edge Networks (LENS) from [study inputs](#inputs) through [edgewise modeling](#effects) and [residual permutation](#permutation) to [scoring](#enrichment), [testing](#significance) and [identifying leading edges](#leading-edge).

## A–C · Define the analysis {#inputs}

<div class="workflow-inputs">

<WorkflowPanel panel="A" alt="A stack of participant connectivity matrices.">

**A · Connectomes**

Each matrix represents one participant. Each row and column represents a brain region. A cell must refer to the same pair of regions, or **edge**, in every matrix.

</WorkflowPanel>

<WorkflowPanel panel="B" alt="The study variable and the age and sex covariates form the design matrix.">

**B · Design and contrast**

Each row represents a participant. Connectivity is the outcome. Set the contrast weight for the symptom score (`Var`) to +1 and all others to zero to estimate its association adjusted for age and sex.

</WorkflowPanel>

<WorkflowPanel panel="C" alt="Colored blocks group pairs of regions into edge sets.">

**C · Edge sets**

The seven Yeo networks define seven within-network sets and 21 between-network sets. Here we focus on all connections within the default mode network.

</WorkflowPanel>

</div>

[Align participants and regions](/guide/data-and-sets) before fitting the model. Choose sets independently of the observed effects. [Cortical maps](/tutorials/map-based-edge-sets) offer another way to define them.

## 1 · Estimate an effect for each edge {#effects}

<WorkflowPanel panel="1" alt="Edgewise models yield signed partial correlations or Hedges’ g.">

Choose a pair of regions. Their connection strengths across participants form the response vector `Y`. Fit a general linear model (GLM) using the design matrix `X`. Repeat for every pair to obtain a matrix of effects.

We rank edges by **partial correlation**. A positive value means that participants with higher symptom scores tend to have stronger connectivity after adjustment for age and sex. For a patient–control contrast, use model-adjusted **Hedges’ g**.

[Specify the design and contrast](/tutorials/design-and-contrasts), then call `lens_glm` to estimate these effects.

</WorkflowPanel>

## 2 · Permute residuals across participants {#permutation}

<WorkflowPanel panel="2" alt="Fit the reduced model, permute residuals, add back fitted values and refit the full model.">

Even under the null, several edges within one network may rank highly by chance. The Freedman–Lane procedure estimates how often a pattern like this would arise.

1. Fit a reduced model with age and sex but without symptom score. Save its predictions and residuals.
2. Shuffle the residuals across participants. Use **the same participant order for every edge** in each permutation to preserve dependence among edges.
3. Add the shuffled residuals to the predictions and refit the full model with symptom score. This produces one new matrix of effects.

`lens_fl_permute` yields one permutation at a time. The [study design and exchangeability assumptions](/guide/inference) determine which participants may exchange residuals.

</WorkflowPanel>

## 3 · Follow the running score {#enrichment}

<WorkflowPanel panel="3" alt="The running score reaches a positive peak on the left. Shading extends from the start of the ranking through that peak.">

`lens_stat` sorts all eligible edges from the largest signed effect to the smallest. Red and blue ticks mark positive and negative effects in the set. Black ticks mark other edges.

Read the curve from left to right. Each set member raises the score, by default in proportion to its absolute effect. Each nonmember lowers it by a fixed amount. The curve ends at zero.

In standard mode, the **enrichment score (ES)** is the signed excursion farthest from zero. Here the red peak is farther from zero than the trough. The set favors the top of the ranking even though some members have negative associations, as the blue ticks show.

</WorkflowPanel>

Edges outside the set also shape the curve. Moving them up or down the ranking can change ES even when the effects inside the set stay fixed. Keep the full ranking and avoid filtering by individual edge p-values.

## 4 · Compare the score with its null distribution {#significance}

<WorkflowPanel panel="4" alt="The observed ES of 0.219 corresponds to an NES of 0.642 and an empirical p-value of 0.832.">

Rank and score each permuted effect matrix from step 2. The resulting distribution describes the scores this set would attain under the null. The red line marks the observed **ES of 0.219**.

Standard mode uses null scores with the same sign as the observed ES. Of 2,427 positive scores, 2,020 reach or exceed 0.219. Adding one to each count gives an empirical p-value of about 0.832. Dividing 0.219 by the positive null mean of 0.341 gives a normalized enrichment score (NES) of about 0.642.

**The set favors the top of the ranking, but the evidence for enrichment is weak.** Scores this large are common under permutation.

</WorkflowPanel>

`lens_enrich` applies Benjamini–Hochberg (BH) correction across all tested contrasts and sets in the analysis. Compare `q_value` in the [results table](/guide/results) with your prespecified threshold. See [Permutation tests](/guide/inference) for the reference distribution in each scoring mode.

## 5 · Identify the leading edges {#leading-edge}

<WorkflowPanel panel="5" alt="Stars mark significant network pairs in a matrix. Chords connect the regions that contribute to enrichment.">

The matrix summarizes network pairs. Stars mark sets that pass correction. The chord diagram shows individual connections in a **leading edge**. These panels illustrate how to display results. The example tested in step 4 remains nonsignificant.

Return to the shaded part of the curve in step 3. For this positive score, the leading edge consists of the set members encountered from the start of the ranking through the peak.

</WorkflowPanel>

| Running score in standard mode | Direction | Set members in the leading edge |
| --- | --- | --- |
| Peak farther from zero | Positive | Start through the first maximum, inclusive |
| Trough farther from zero | Negative | After the last minimum through the end |
| Equally distant extremes | Ambiguous, ES = 0 | None |

ConLens computes a leading edge for every scorable set. Check set-level significance before [reconstructing the network](/guide/results#leading-network) or [drawing chords](/tutorials/visualization#circos). A significant set does not establish significance for individual edges.

## Try the workflow

The [quick start](/guide/quick-start) uses eight regions and 28 edges. All six connections within network A occupy the first six ranks for the group contrast, so the running score rises to 1. Compare the curve and null distribution with steps 3 and 4, or [find each step in Python](/guide/quick-start#workflow-code).

Already have edgewise estimates? [Import observed and permuted effects](/tutorials/external-effects) and begin at step 3. With observed effects alone, [compute descriptive scores and leading edges](/tutorials/edge-statistics).
