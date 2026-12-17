# 命令行工具

`conlens` 读取逐边统计量和边集合，将结果保存为 JSON。默认只计算描述性富集结果。需要拟合受试者模型或导入外部置换矩阵时，请使用 [Python API](/zh/reference/api)。

## 输入文件

- `edges.csv` 每行一条边，至少包含 `node1`、`node2` 和 `statistic` 三列。请保留分析范围内的全部边和统计量的正负号。
- `sets.json` 用集合名称作键，值为边 ID 列表。若在 CSV 中指定了 `edge_id`，两个文件须使用相同的 ID。

例如，[逐边统计量教程](/zh/tutorials/edge-statistics)中与节点 0 相连的 3 条边可写成以下集合。

```json
{"target": ["0--1", "0--2", "0--3"]}
```

## 计算描述性结果

```bash
conlens edges.csv sets.json result.json --positive-direction "connectivity increases with age" --min-size 1
```

`--positive-direction` 用于说明统计量为正时的含义。本例的集合只有 3 条边，因此将最小集合大小从默认的 5 调为 1。默认 `--n-permutations 0` 不做置换，`result.json` 中包含 ES 和 leading edge，P 值和 NES 留空。

## 执行边标签置换

将 `--n-permutations` 设为正数会启用[边标签置换](/zh/guide/inference)。它打乱统计量与边的对应关系，要求零假设下边标签可交换。若研究设计要求在受试者之间置换残差，请参阅[逐边建模与置换](/zh/tutorials/design-and-contrasts)。

以下命令适用于每个待检验集合至少有 5 条边的分析。Bash 可直接使用多行写法，在 PowerShell 中请去掉行末的反斜杠并合并为一行。

```bash
conlens edges.csv sets.json result.json \
  --positive-direction "connectivity increases with age" \
  --n-permutations 10000 \
  --random-state 42 \
  --family-name age-network-pairs \
  --min-size 5 \
  --store-running-sum
```

`--store-running-sum` 会保存累积曲线。运行 `conlens --help` 可查看全部选项。
