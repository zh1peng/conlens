# 设计矩阵与统计对比

同一个模型可以用来研究组间差异，也可以用来研究连接强度与年龄的关系。**设计矩阵**列出模型包含的变量，**统计对比**指定要估计的效应，**效应量**决定用什么数值给边排序。

以下示例分别展示几种常见设计。先[对齐受试者和表型](/zh/guide/data-and-sets)，再选择适合研究问题的例子。若希望直接运行完整流程，可使用[模拟数据示例](/zh/guide/quick-start)。

## 在一个模型中定义多个对比

假设研究中有一个对照组和两个患者组。`diagnosis` 是包含 `control`、`g1`、`g2` 的数组，`age`、`mean_fd` 和 `sex` 分别记录年龄、头动和用 0、1 编码的性别。各数组的顺序与连接矩阵一致。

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

`Contrast` 的权重名称与 `design.columns` 对应。未写出的列权重为零，仍参与拟合。

- `g1_vs_control` 将 `g1` 的权重设为 1，`control` 设为 −1。正值表示调整年龄、头动和性别后，第一组患者的连接值高于对照组。
- `age` 只给年龄列赋权，估计调整组别、头动和性别后连接强度与年龄的关联。

`plot_design` 将设计矩阵和对比权重并排显示，便于检查分组、列名和正负方向。

### `make_design` 如何处理各列

| 参数 | 处理方式 |
| --- | --- |
| `continuous` | 默认对每列减去样本均值。设置 `center_continuous=False` 可保留原值 |
| `indicators` | 保留指示变量的原始编码，不做中心化 |
| `groups` | 每名受试者必须恰好属于一组。每组占一列，不另加截距。未指定分组时自动添加截距 |
| `interactions` | 在处理连续变量的中心化之后构造交互项 |
| `matrix` | 直接使用给定的设计矩阵，不自动中心化、重编码或添加截距 |

ConLens 对每条边使用相同的设计矩阵 $\mathbf X$，用普通最小二乘法拟合模型

$$
\mathbf Y_e = \mathbf X\boldsymbol\beta_e + \boldsymbol\varepsilon_e.
$$

$\mathbf Y_e$ 是所有受试者在第 $e$ 条边上的连接值。对比向量 $\mathbf c$ 指定要估计的线性组合 $\mathbf c^\mathsf{T}\boldsymbol\beta_e$。

模型不会按列的先后顺序做正交化。系数和对比标准误使用同一次奇异值分解（SVD）计算。设计矩阵不满列秩或残差自由度不足时，`make_design` 会报错。条件数超过 $10^8$ 时会发出警告，建议检查变量的量纲和共线性。

## 连续变量与偏相关系数

研究年龄关联时，设置 `effect_size="partial_r"`。对一个自由度的对比，ConLens 根据完整模型的 t 统计量和残差自由度计算每条边的偏相关系数。

$$
r_{partial,e} = \frac{t_e}{\sqrt{t_e^2 + df_{res}}}.
$$

### 只考虑年龄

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

这个模型包含截距和年龄两列。默认中心化后，截距表示平均年龄对应的预测连接值。年龄的斜率、t 值和相关系数保持不变。

### 调整性别与头动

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

对比权重仍是 `{"age": 1}`。加入 `sex` 和 `mean_fd` 后，偏相关系数反映控制这两个变量后的年龄关联。

## 组间差异与 Hedges’ g

比较两组时，设置 `effect_size="hedges_g"`。对比中所有正权重之和须为 1，所有负权重之和须为 −1。记调整后的组间差异为 $\widehat{\Delta}_e$，完整模型的残差标准差为 $s_{res,e}$，则用于排序的效应量为

$$
g_e = J\frac{\widehat{\Delta}_e}{s_{res,e}},
\qquad
J = 1 - \frac{3}{4df_{res}-1}.
$$

在多组研究中，所有对比都使用同一完整模型的残差标准差，其中包括未直接参与该项比较的组。逐边结果还保留对比估计值、标准误、t 值、残差自由度和双侧 P 值。

### 两组直接比较

本例假定样本只有 `g1` 和 `control` 两组。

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

### 两组比较并调整协变量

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

### 多个患者组共用对照组

保留三组受试者，在同一模型中指定两组权重即可。若无需调整协变量，省略 `continuous` 和 `indicators` 两项。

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

## 检验集合富集

选好 `design` 和 `contrasts` 后，用 `lens_glm` 计算观测效应量。下面假设已经准备好 `connectomes`、`node_labels` 和 `edge_sets`，并且研究设计允许在同一站点内置换受试者残差。`site` 是与受试者顺序一致的站点标签。若设计允许在所有受试者之间置换，可省略 `exchangeability_blocks`。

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

`lens_fl_permute` 为每个对比分别拟合约化模型。观测数据与每次置换都通过 `lens_stat` 评分，使用相同的边、集合、效应量和评分参数。这里用生成器逐次计算置换分数，无需保存每条边在每次置换中的统计量。

`lens_enrich` 将本次调用中所有对比下符合大小要求的集合一起做 BH 校正。置换条件和 P 值的计算见[置换与零模型](/zh/guide/inference)。
