---
aside: false
pageClass: conlens-home
---

<script setup>
import { withBase } from 'vitepress'

const figure = withBase('/figures/lens-workflow.png')
</script>

<img class="conlens-doc-logo" src="/conlens-logo.png" width="1254" height="1254" alt="ConLens">

# Enrichment analysis for brain connectomes

<div class="home-intro">

ConLens ranks brain connections by their association with a phenotype. Its Leading Edge Networks (LENS) method tests whether a predefined set of connections clusters near the top or bottom of the ranking and identifies the connections that drive enrichment.

[How LENS works](/guide/introduction) [Run the example](/guide/quick-start)

</div>

<figure id="workflow" class="workflow-overview">
  <a :href="figure" target="_blank" rel="noopener" aria-label="Open the full LENS workflow in a new tab">
    <img :src="figure" width="840" height="482" alt="LENS takes connectomes, a design matrix and edge sets, fits edgewise models, permutes residuals, tests enrichment and identifies leading edges.">
  </a>
  <figcaption>
    The LENS workflow · <a :href="figure" target="_blank" rel="noopener">View full size ↗</a>
  </figcaption>
</figure>

<div class="workflow-stages">

[A–C · Prepare the data](/guide/introduction#inputs)
Match each connectome to its participant’s phenotype and define the sets of connections to test.

[1–2 · Estimate effects](/guide/introduction#effects)
Fit a model for each connection. Permute residuals to estimate the effects expected under the null.

[3–5 · Test for enrichment](/guide/introduction#enrichment)
Rank all eligible edges, test each set and trace its enrichment score back to individual connections.

</div>

## Choose a starting point

New to ConLens? [Install the Python package](/guide/installation) and [analyze a simulated cohort](/guide/quick-start). The example generates data for 120 participants so you can compare a group difference with an age association without downloading any scans.

| Available data | Where to begin |
| --- | --- |
| A connectome and phenotype for each participant | [Match participant IDs](/guide/data-and-sets), then [specify a model and contrasts](/tutorials/design-and-contrasts) |
| Observed and permuted statistics from another model | [Align the permutations by edge ID](/tutorials/external-effects) and test for enrichment |
| One complete table of observed edge statistics | [Compute descriptive scores and inspect the leading edges](/tutorials/edge-statistics) |

Use the [edge set explorer](/guide/edge-set-explorer) to see which connections a [brain map](/tutorials/map-based-edge-sets) or a [pair of Yeo networks](/guide/edge-set-explorer?mode=yeo) selects. Copy the Python code to reproduce the set. Keep all eligible edges in the ranking, including those with large individual p-values.

## Make sense of a result

Check the direction of enrichment and the adjusted p-value in the [results table](/guide/results). [Running-score curves and chord diagrams](/tutorials/visualization) show which connections contribute. You can also [resample participants](/tutorials/stability) to assess stability and use the [reporting guide](/guide/interpretation) to describe your findings.
