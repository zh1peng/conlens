export const resources = {
  'pet/receptor-react': 'PET 受体与转运体 · REACT',
  'pet/receptor-hansen': 'PET 受体与转运体 · Hansen',
  'pet/synaptic-density': 'PET 突触密度 · SV2A',
  'pet/neuroimmune': 'PET 神经免疫 · TSPO',
  'pet/epigenetic': 'PET 表观遗传 · HDAC',
  'gradients/functional-connectivity': '功能连接梯度',
  'microstructure/hcp-s1200': '皮层微结构 · HCP',
  'electrophysiology/hcp-meg': '脑磁图 · HCP MEG',
  'transcriptomics/gene-expression-pc1': '基因表达主成分',
  'physiology/cerebral-metabolism': '脑血流与代谢',
  'development/cortical-expansion': '皮层扩张与面积缩放',
  'hierarchy/sensory-association-axis': '感觉到联合皮层轴',
}

const features = {
  cortical_thickness: '皮层厚度', t1w_t2w_ratio: 'T1w/T2w 比值',
  gene_expression_pc1: '基因表达第一主成分', sensory_association_axis: '感觉到联合皮层轴',
  hill_devexp: '发育扩张 · Hill', hill_evoexp: '演化扩张 · Hill', xu_evoexp: '演化扩张 · Xu',
  reardon_scaling_hcp: '面积缩放 · HCP', reardon_scaling_nih: '面积缩放 · NIH',
  reardon_scaling_pnc: '面积缩放 · PNC',
  meg_delta: 'δ 波功率', meg_theta: 'θ 波功率', meg_alpha: 'α 波功率',
  meg_beta: 'β 波功率', meg_gamma1: '低 γ 波功率', meg_gamma2: '高 γ 波功率',
  meg_timescale: '内在时间尺度',
  raichle_cbf: '脑血流量 · Raichle', raichle_cbv: '脑血容量 · Raichle',
  raichle_cmro2: '脑氧代谢率 · Raichle', raichle_cmrglc: '脑葡萄糖代谢率 · Raichle',
  satterthwaite_meancbf: '平均脑血流量 · Satterthwaite', castrillon_cmrglc: '脑葡萄糖代谢率 · Castrillon',
  sv2a_ucbj: 'SV2A', tspo_pbr28: 'TSPO', hdac_class1_martinostat: 'I 类 HDAC',
}

export function featureLabel(id) {
  if (id.startsWith('fcgradient')) return '功能连接梯度 ' + Number(id.slice(-2))
  return features[id] ?? id
}

const targets = {
  '5-HT1a': '血清素 5-HT1A 受体', '5-HT1b': '血清素 5-HT1B 受体',
  '5-HT2a': '血清素 5-HT2A 受体', '5-HT4': '血清素 5-HT4 受体',
  '5-HT6': '血清素 5-HT6 受体', '5-HTT': '血清素转运体',
  a4b2: '烟碱型乙酰胆碱 α4β2 受体', CB1: '大麻素 CB1 受体',
  D1: '多巴胺 D1 受体', D2: '多巴胺 D2 受体', DAT: '多巴胺转运体',
  GABAa: 'γ-氨基丁酸 A 型受体', H3: '组胺 H3 受体',
  KOR: 'κ 阿片受体', M1: '毒蕈碱型乙酰胆碱 M1 受体',
  mGluR5: '代谢型谷氨酸受体 5', MOR: 'μ 阿片受体',
  NET: '去甲肾上腺素转运体', VAChT: '囊泡乙酰胆碱转运体',
}

const meanings = {
  cortical_thickness: '皮层厚度是从灰白质交界面到皮层外表面的距离，单位为毫米。',
  t1w_t2w_ratio: 'T1w/T2w 是两种 MRI 图像的信号强度之比，可间接反映皮层髓鞘分布。',
  gene_expression_pc1: '第一主成分概括了各脑区基因表达模式中最主要的差异，高分不代表所有基因都表达得更多。',
  sensory_association_axis: '这条轴描述脑区在皮层层级中的位置，低值靠近感觉皮层一端，高值靠近联合皮层一端。',
  hill_devexp: '发育扩张反映从出生到成年，各脑区的皮层表面积增加了多少。',
  evoexp: '演化扩张反映跨物种比较时，人类各脑区的皮层表面积相对扩大的程度。',
  scaling: '面积缩放描述不同个体间，局部脑区的面积随总皮层面积增加而增大的幅度。',
  meg_timescale: '内在时间尺度反映脑磁信号的变化快慢，时间尺度越长，信号在时间上的相关性保持得越久。',
  cbf: '脑血流量表示单位时间内流经一定量脑组织的血液体积。',
  cbv: '脑血容量表示一定量脑组织的血管内含有多少血液。',
  cmro2: '脑氧代谢率反映单位时间内脑组织消耗了多少氧气。',
  cmrglc: '脑葡萄糖代谢率反映单位时间内脑组织消耗了多少葡萄糖。',
  sv2a_ucbj: 'SV2A 是突触小泡上的蛋白，PET 示踪剂与它的结合信号可用于估计突触密度。',
  tspo_pbr28: 'TSPO 是线粒体上的转位蛋白，图中数值表示脑区对靶向 TSPO 的 PET 示踪剂的相对摄取量。',
  hdac_class1_martinostat: 'I 类 HDAC 是参与调控基因表达的组蛋白去乙酰化酶，图中数值反映 PET 示踪剂与这类酶的结合水平。',
}

const measures = {
  sv2a_ucbj: '突触密度估计值', tspo_pbr28: 'TSPO 示踪剂摄取量',
  hdac_class1_martinostat: 'I 类 HDAC 结合信号',
  gene_expression_pc1: '基因表达第一主成分得分',
  sensory_association_axis: '在感觉到联合皮层轴上的位置',
  hill_devexp: '发育期皮层扩张幅度', evoexp: '演化中皮层扩张幅度', scaling: '面积缩放系数',
}

const profiles = {
  'pet/receptor-react': '受体与转运体', 'pet/receptor-hansen': '受体与转运体',
  'microstructure/hcp-s1200': '皮层厚度和 T1w/T2w 比值',
  'gradients/functional-connectivity': '功能连接梯度',
  'electrophysiology/hcp-meg': '脑磁活动', 'physiology/cerebral-metabolism': '血流与代谢',
  'development/cortical-expansion': '皮层扩张与面积缩放',
}

export function explainMap(resource, id, keep, profile) {
  const pet = targets[id]
  const label = featureLabel(id).split(' · ')[0]
  const key = id.split('_')[1]
  const gradient = id.startsWith('fcgradient')
  let meaning
  if (pet) {
    if (resource === 'pet/receptor-react') {
      meaning = `先算每个脑区的${pet} PET 平均结合信号。最低记 0，最高记 1，其余按比例换算，得到相对丰度。`
      if (!['5-HT4', '5-HT6', 'a4b2', 'D1', 'H3', 'KOR', 'M1'].includes(id)) {
        meaning += '各研究分别换算后，按样本量加权平均。'
      }
    } else {
      meaning = `将各脑区的${pet} PET 平均信号减去全皮层均值，再除以标准差。若有多张图，按样本量加权平均后再标准化。`
    }
  } else if (gradient) {
    meaning = `${label} 是根据脑区与全脑的功能连接模式提取的一条轴，数值表示脑区在这条轴上的位置。`
  } else if (id.startsWith('meg_') && id !== 'meg_timescale') {
    meaning = `${label}反映该频段脑磁信号的强弱，功率越高，脑区在这一频段的振荡越强。`
  } else {
    meaning = meanings[id] ?? meanings[key === 'meancbf' ? 'cbf' : key]
  }

  const term = pet ? id + (pet.endsWith('受体') ? ' 受体' : ' 转运体')
    : gradient ? `在${label} 上的位置` : measures[id] ?? measures[key] ?? label
  let pair
  if (keep === 'most_similar' || keep === 'least_similar') {
    const subject = profiles[resource]
    const comparison = keep === 'most_similar' ? '相似' : '差异较大'
    pair = profile.metric === 'euclidean' ? '皮层微结构' + comparison : subject + '整体模式' + comparison
    meaning = profile.metric === 'euclidean'
      ? '把皮层厚度和 T1w/T2w 比值分别标准化，作为每个脑区的两个坐标。两点越近，微结构越相似。'
      : `${profile.scaling === 'zscore' ? '逐项标准化后，' : ''}比较两个脑区的 ${profile.names.length} 项${subject}数据。各项高低变化越一致，Pearson 相关系数越高。`
  } else if (keep === 'highest' || keep === 'lowest') {
    const high = keep === 'highest'
    if (pet) pair = term + (high ? '较丰富' : '较稀少')
    else if (id === 'cortical_thickness') pair = high ? '皮层较厚' : '皮层较薄'
    else if (id === 'meg_timescale') pair = high ? '脑磁信号变化较慢' : '脑磁信号变化较快'
    else if (id === 'sensory_association_axis') pair = high ? '靠近联合皮层一端' : '靠近感觉皮层一端'
    else if (gradient) pair = `位于${label} ${high ? '高' : '低'}值端`
    else pair = term + (high ? '较高' : '较低')
  } else {
    const close = keep === 'closest'
    pair = term + (pet ? '水平' : '') + (close ? '相近' : '差异较大')
  }
  const gap = /^[a-z0-9]/i.test(pair) ? ' ' : ''
  return { meaning, question: `与症状评分正相关的连接，是否集中在${gap}${pair}的脑区之间？` }
}

export const methods = {
  values: {
    label: '脑区注释值', anchor: 'node-values', api: 'make_node_value_sets',
    directions: { highest: '高值脑区之间', lowest: '低值脑区之间' },
  },
  distance: {
    label: '单项注释差值', anchor: 'node-distance', api: 'make_node_distance_sets',
    directions: { closest: '两端数值相近', farthest: '两端数值差异大' },
  },
  profile: {
    label: '多项注释相似性', anchor: 'profile-similarity', api: 'make_profile_similarity_sets',
    directions: { most_similar: '多项注释最相似', least_similar: '多项注释最不相似' },
  },
}

export function profileOptions(resource, maps) {
  const names = Object.keys(maps).filter(name => maps[name].every(Number.isFinite))
  return {
    names,
    metric: names.length === 2 ? 'euclidean' : 'pearson',
    scaling: resource.startsWith('pet/') ? 'none' : 'zscore',
  }
}

function centered(a) {
  const mean = a.reduce((sum, x) => sum + x, 0) / a.length
  return a.map(x => x - mean)
}

function profileScores(maps, { names, scaling, metric }) {
  const columns = names.map(name => {
    if (scaling === 'none') return maps[name]
    const v = centered(maps[name])
    const sd = Math.hypot(...v) / Math.sqrt(v.length)
    return v.map(x => x / sd)
  })
  const rows = columns[0].map((_, i) => columns.map(col => col[i]))
  if (metric === 'euclidean') {
    return (i, j) => -Math.hypot(...rows[i].map((x, k) => x - rows[j][k]))
  }
  const unit = rows.map(row => {
    const v = centered(row)
    const length = Math.hypot(...v)
    return v.map(x => x / length)
  })
  return (i, j) => unit[i].reduce((sum, x, k) => sum + x * unit[j][k], 0)
}

// The web preview uses the complete, undirected, zero-diagonal edge universe.
export function selectEdges(maps, { target, method, keep, percent, profile }) {
  const fraction = percent / 100
  const values = maps[target]
  const valid = values.map((_, i) => i).filter(i => method === 'profile' || Number.isFinite(values[i]))
  const edges = []
  let boundary
  if (method === 'values') {
    const sign = keep === 'highest' ? -1 : 1
    const nodes = valid.sort((i, j) => sign * (values[i] - values[j]))
      .slice(0, Math.ceil(valid.length * fraction))
    boundary = values[nodes.at(-1)]
    nodes.sort((i, j) => i - j)
    nodes.forEach((i, k) => {
      for (let l = k + 1; l < nodes.length; l++) edges.push([i, nodes[l]])
    })
  } else {
    const score = method === 'profile' ? profileScores(maps, profile)
      : (i, j) => Math.abs(values[i] - values[j])
    const sign = keep === 'closest' || keep === 'least_similar' ? 1 : -1
    const candidates = []
    valid.forEach((i, k) => {
      for (let l = k + 1; l < valid.length; l++) {
        const j = valid[l]
        candidates.push({ i, j, score: score(i, j), id: i + '--' + j })
      }
    })
    candidates.sort((a, b) => sign * (a.score - b.score) ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    const chosen = candidates.slice(0, Math.ceil(candidates.length * fraction))
    boundary = chosen.at(-1).score
    if (method === 'profile' && profile.metric === 'euclidean') boundary = -boundary
    for (const { i, j } of chosen) {
      edges.push([i, j])
    }
  }
  return { ...summarize(edges, values.length), validCount: valid.length, boundary }
}

export const networks = {
  Vis: { label: '视觉', color: [120, 18, 134] },
  SomMot: { label: '躯体运动', color: [70, 130, 180] },
  DorsAttn: { label: '背侧注意', color: [0, 118, 14] },
  SalVentAttn: { label: '显著性 / 腹侧注意', color: [196, 58, 250] },
  Limbic: { label: '边缘', color: [220, 248, 164] },
  Cont: { label: '额顶控制', color: [230, 148, 34] },
  Default: { label: '默认模式', color: [205, 62, 78] },
}

export function selectNetworkEdges(labels, a, b) {
  const edges = []
  labels.forEach((label, i) => {
    if (label !== a && label !== b) return
    const other = label === a ? b : a
    for (let j = i + 1; j < labels.length; j++) {
      if (labels[j] === other) edges.push([i, j])
    }
  })
  return summarize(edges, labels.length)
}

function summarize(edges, size) {
  const degree = Array(size).fill(0)
  for (const [i, j] of edges) {
    degree[i]++
    degree[j]++
  }
  return { edges, degree, count: degree.filter(Boolean).length }
}

export function networkCode(url, a, b) {
  return `import numpy as np
import pandas as pd
from conlens import matrix_to_edges, make_network_pair_sets

nodes = pd.read_csv(
    "${url}",
    sep="\\t", index_col="node_id",
)
edges = matrix_to_edges(
    np.zeros((len(nodes), len(nodes))), node_labels=nodes.index.tolist(),
    directed=False, diagonal=False,
)
edge_sets = make_network_pair_sets(edges, nodes["network"])
edge_ids = edge_sets["${[a, b].sort().join('--')}"]
print(len(edge_ids))`
}

export function pythonCode(source, { atlas, resource, target, method, keep, percent, profile, missing }) {
  const fraction = (percent / 100).toFixed(2)
  const make = methods[method].api
  const name = method === 'profile' ? 'profile:' + keep : target
  const omit = missing ? ' missing="omit",' : ''
  let args
  if (method === 'values') {
    args = `edges, maps, map_names=["${target}"],
    keep="${keep}", fraction=${fraction}, connect="within",${omit}`
  } else if (method === 'distance') {
    args = `edges, maps["${target}"], name="${name}",
    keep="${keep}", edge_fraction=${fraction}, value_scale="raw",${omit}`
  } else {
    args = `edges, maps, map_names=maps.data.dropna(axis=1).columns.tolist(),
    metric="${profile.metric}", map_scaling="${profile.scaling}",
    keep="${keep}", edge_fraction=${fraction},`
  }
  return `import numpy as np
from conlens import load_maps, matrix_to_edges, ${make}

maps = load_maps(
    "${resource}", atlas="${atlas}",
    source="${source}",
)
nodes = maps.data.index.tolist()
edges = matrix_to_edges(
    np.zeros((len(nodes), len(nodes))), node_labels=nodes,
    directed=False, diagonal=False,
)
edge_sets = ${make}(
    ${args}
)
edge_ids = edge_sets["${name}"]
print(len(edge_ids))`
}
