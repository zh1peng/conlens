# Command line

The `conlens` command reads edge statistics and set definitions and writes JSON. It computes descriptive scores by default. To fit participant models or import a permutation matrix, use the [Python API](/reference/api).

## Input files

- `edges.csv` needs one row per eligible edge and at least three columns, `node1`, `node2` and `statistic`. Preserve the sign of each statistic.
- `sets.json` maps each set name to a list of edge IDs. If the CSV supplies `edge_id`, use the same IDs in both files.

The three edges incident on node 0 in the [edge statistics example](/tutorials/edge-statistics) form this set.

```json
{"target": ["0--1", "0--2", "0--3"]}
```

## Compute descriptive scores

```bash
conlens edges.csv sets.json result.json --positive-direction "connectivity increases with age" --min-size 1
```

`--positive-direction` records how to interpret a positive statistic. This set has three edges, so lower the minimum from 5 to 1. The default `--n-permutations 0` skips permutations. `result.json` contains ES and the leading edge, leaving p and NES blank.

## Permute edge labels

A positive `--n-permutations` enables [edge-label permutation](/guide/inference), randomly reassigning statistics to edges. The null must justify exchanging labels. See [Designs and contrasts](/tutorials/design-and-contrasts) for residual permutation across participants.

The next command assumes at least five edges in each set. Bash accepts the multiline form. In PowerShell remove the trailing backslashes and join the lines.

```bash
conlens edges.csv sets.json result.json \
  --positive-direction "connectivity increases with age" \
  --n-permutations 10000 \
  --random-state 42 \
  --family-name age-network-pairs \
  --min-size 5 \
  --store-running-sum
```

`--store-running-sum` saves the running curve. Run `conlens --help` for the full option list.
