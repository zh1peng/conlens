# 用重抽样评估稳定性

假设某个集合在原始样本中显著富集。重新抽取受试者后，有多少次分析仍能观察到同方向的显著富集？哪些连接会反复出现在 leading edge 中？

`lens_bootstrap` 用自助法（bootstrap）从原始样本中有放回地抽取受试者。每次抽样后，函数都会重新拟合逐边模型、执行置换检验、计算富集分数并做 BH 校正。稳定性分析只追踪原始样本中达到显著性阈值的集合。

## 按组抽取受试者

以下示例沿用[首次分析](/zh/guide/quick-start)的数据和模型，在患者组和对照组内分别抽样，保持两组的样本量不变。在仓库根目录启动 Python 即可运行。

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

`set_summary` 按集合汇总，`edge_summary` 列出每条边的入选频率。示例仅重复 4 次，便于快速运行。这个次数不足以可靠判断哪些连接稳定。

`strata` 决定从哪些受试者中抽样，`exchangeability_blocks` 则限制每次拟合时残差可以在哪些受试者之间置换。内置方法按受试者独立或分层抽样。家系或重复测量数据需要按研究设计确定抽样单位，单靠分层无法实现整群抽样。

## 如何区分三种稳定性指标

假设重抽样 1,000 次，某集合有 600 次再次显著且方向与原始结果一致。在这 600 次中，某条边有 420 次进入 leading edge。下表用这组假设数字说明三个指标的区别。

| 指标 | 计算方式 | 示例 |
| --- | --- | --- |
| 集合稳定性 `set_stability` | 同方向显著的次数除以全部抽样次数 | 600 / 1,000 = 60% |
| 条件稳定性 `conditional_stability` | 同方向显著且该边入选的次数除以同方向显著的次数 | 420 / 600 = 70% |
| 全流程稳定性 `full_pipeline_stability` | 同方向显著且该边入选的次数除以全部抽样次数 | 420 / 1,000 = 42% |

如果集合从未在相同方向上再次显著，条件稳定性就没有定义。其余情况下，全流程稳定性等于集合稳定性乘以条件稳定性。

### 怎样判断一条连接是否稳定

ConLens 用 Jeffreys 区间描述有限次重抽样带来的频率估计误差。区间对应当前分析中的入选频率，无法据此推断这条连接在新队列中复现的概率。

判定核心连接（`core`）时，频率区间的下界必须高于 `core_threshold`（默认 0.50）。报告条件核心连接还需要同时满足两个条件。

- 集合在同一方向上再次显著的次数至少达到 `min_same_direction`（默认 30 次）。
- 集合稳定性区间的下界高于 0.50。

可查看 `set_summary` 中的 `conditional_core_reportable` 和 `conditional_status`，确认是否满足要求。

## 核对原始样本的结果

`lens_bootstrap` 会为原始样本单独生成置换种子，再运行一次分析。结果接近显著性阈值时，这次结果可能与之前的 `fit` 略有差异。判断哪些集合被追踪时，请以本次返回的 `observed_reference` 为准。

```python
reference = result.observed_reference
print(reference.to_frame())
reference.save("bootstrap-observed-reference.json")
print(result.metadata["observed_permutation_seed"])
print(result.metadata["bootstrap_permutation_seeds"])
print(reference.metadata["min_size"], reference.metadata["max_size"])
```

`observed_reference` 包含所有集合、边排序、置换分数和分析设置。`metadata` 保存随机种子、种子的派生方式和每次抽到的受试者索引。复算原始样本时，将 `observed_permutation_seed` 传给 `lens_fl_permute` 的 `random_state` 参数。若某次重抽样失败，软件会报错并指出重复编号。

## 区分抽样和置换带来的波动

即使抽到同一组受试者，改变置换种子也可能使校正后的 P 值跨过显著性阈值。可在 `replicate_summary` 中查看 `n_null_tail` 和 `minimum_resolvable_p`，判断每次检验能分辨多小的 P 值。

若要单独考察置换种子的影响，可固定 `metadata["bootstrap_draw_indices"]` 和原始样本的结果，只改变各次重抽样中的置换种子，再用 `summarize_stability` 汇总。比较不同置换次数时，每种设置都要分别计算原始样本和重抽样结果，并分开汇总。
