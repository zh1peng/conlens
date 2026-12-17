# Importing external permutation results

Use `make_edge_statistics` for the observed edge table and `make_null_edge_statistics`
for a matrix with one edge per row and one permutation per column. For a DataFrame,
set the index to the edge IDs so ConLens can align rows with the observed table.

The [Chinese tutorial](/tutorials/external-effects) includes a paired-design example
and shows how to reuse the same permutations across different edge sets.
