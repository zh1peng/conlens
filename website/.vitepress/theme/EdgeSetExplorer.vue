<script setup>
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { withBase } from 'vitepress'
import CorticalSurface from './CorticalSurface.vue'
import * as en from './edgeSets.en.js'
import { explainMap as explainZh, featureLabel as labelZh, methods, networkCode, networks, profileOptions, pythonCode, resources as resourcesZh, selectEdges, selectNetworkEdges } from './edgeSets.js'

const { english } = defineProps({ english: Boolean })
const t = (zh, eng) => english ? eng : zh
const doc = path => withBase((english ? '' : '/zh') + path)
const networkLabel = id => t(networks[id].label, en.networks[id])
const resources = t(resourcesZh, en.resources)
const featureLabel = t(labelZh, en.featureLabel)
const explainMap = t(explainZh, en.explainMap)
const edgeCount = n => t(n + ' 条边', n + (n === 1 ? ' edge' : ' edges'))
const atlases = {
  'schaefer100-7net': 'Schaefer 100',
  'schaefer200-7net': 'Schaefer 200',
  'schaefer300-7net': 'Schaefer 300',
  dk68: 'DK 68',
}
const views = [['left', t('左半球', 'Left')], ['top', t('双侧 · 顶视', 'Both · top view')], ['right', t('右半球', 'Right')]]
const atlas = ref('schaefer200-7net')
const target = ref('D1')
const resource = ref('pet/receptor-react')
const yeo = ref(false)
const first = ref('Default')
const second = ref('Default')
const keep = ref('highest')
const method = computed(() => Object.keys(methods).find(k => keep.value in methods[k].directions))
const percent = ref(20)
const active = ref(-1)
const data = shallowRef(null)
const error = ref(false)
const showCode = ref(false)
const copyState = ref('')
const base = withBase('/maps-v1/')
const maps = computed(() => data.value?.maps[resource.value] ?? {})
const profile = computed(() => profileOptions(resource.value, maps.value))
const complete = computed(() => profile.value.names)
const targets = computed(() => method.value === 'profile' ? complete.value : Object.keys(maps.value))
const labels = computed(() => data.value.networks)
const selected = computed(() => [...new Set([first.value, second.value])])
const colors = computed(() => labels.value.map(id =>
  selected.value.includes(id) ? networks[id].color : [232, 236, 240]))
const values = computed(() => yeo.value ? labels.value : maps.value[target.value])
const isReact = computed(() => resource.value === 'pet/receptor-react')
const byNode = computed(() => method.value === 'values')
const missing = computed(() => values.value.includes(null))
const range = computed(() => {
  if (isReact.value) return [0, 1]
  const finite = values.value.filter(Number.isFinite)
  const lo = Math.min(...finite), hi = Math.max(...finite)
  const extent = Math.max(-lo, hi)
  return lo < 0 ? [-extent, extent] : [lo, hi]
})
const options = computed(() => ({
  atlas: atlas.value, resource: resource.value, target: target.value,
  method: method.value, keep: keep.value, percent: percent.value,
  profile: profile.value, missing: missing.value,
}))
const result = computed(() => yeo.value
  ? selectNetworkEdges(labels.value, first.value, second.value)
  : selectEdges(maps.value, options.value))
const nodeTable = computed(() => base + 'atlases/' + atlas.value + '/nodes.tsv')
const code = computed(() => yeo.value
  ? networkCode(new URL(nodeTable.value, location.origin).href, first.value, second.value)
  : pythonCode(new URL(base, location.origin).href, options.value))
const precision = x => typeof x === 'string' ? networkLabel(x) + t('网络', ' network')
  : x === null ? t('缺失', 'Missing') : Number(x.toPrecision(4))
const explanation = computed(() => {
  if (!yeo.value) return explainMap(resource.value, target.value, keep.value, profile.value)
  const a = networkLabel(first.value)
  const b = networkLabel(second.value)
  if (english) {
    const pair = first.value === second.value ? `within the ${a.toLowerCase()} network` : `between the ${a.toLowerCase()} and ${b.toLowerCase()} networks`
    return {
      meaning: 'Yeo assigns regions to seven networks based on resting-state functional connectivity. Each edge belongs to the pair of networks at its endpoints.',
      question: `Do edges positively associated with symptom scores cluster ${pair}?`,
    }
  }
  const pair = first.value === second.value ? a + '网络内部' : a + '网络与' + b + '网络之间'
  return {
    meaning: 'Yeo 分区根据静息态功能连接模式将皮层划分为七个网络。每条边按两个脑区所属的网络分组。',
    question: `与症状评分正相关的连接，是否集中在${pair}？`,
  }
})
const selection = computed(() => {
  const { validCount, count, edges, boundary } = result.value
  const size = edges.length.toLocaleString('en-US')
  const limit = precision(boundary)
  if (byNode.value) {
    const high = keep.value === 'highest'
    if (english) return `Take the ${high ? 'top' : 'bottom'} ${percent.value}% of ${validCount} regions by ${isReact.value ? 'binding' : 'map value'} (cutoff ≈ ${limit}). All pairs among these ${count} regions give ${size} edges.`
    const score = isReact.value ? '丰度' : '数值'
    return `从 ${validCount} 个脑区中选${score}${high ? '最高' : '最低'}的 ${percent.value}%（${count} 个，第 ${count} 名约为 ${limit}），两两连接得到 ${size} 条边。`
  }
  const total = (validCount * (validCount - 1) / 2).toLocaleString('en-US')
  if (method.value === 'distance') {
    const close = keep.value === 'closest'
    if (english) return `Rank ${total} edges by the absolute difference between their endpoints. Keep the ${percent.value}% with the ${close ? 'smallest' : 'largest'} differences (${size} edges, cutoff ≈ ${limit}).`
    const score = isReact.value ? '丰度' : '数值'
    return `逐条比较两端的${score}相差多少。从 ${total} 条边中取差距最${close ? '小' : '大'}的 ${percent.value}%（${size} 条），入选边两端最${close ? '多' : '少'}相差约 ${limit}。`
  }
  const distance = profile.value.metric === 'euclidean'
  const small = distance === (keep.value === 'most_similar')
  if (english) return `Of ${total} pairs, keep the ${percent.value}% with the ${small ? 'lowest' : 'highest'} ${distance ? 'Euclidean distances' : 'Pearson correlations'} (${size} edges, cutoff ≈ ${limit}).`
  const metric = distance ? '欧氏距离' : ' Pearson 相关系数'
  return `计算 ${total} 条边两端的${metric}，取最${small ? '小' : '大'}的 ${percent.value}%（${size} 条，分界值约为 ${limit}）。`
})
const source = computed(() => base + 'resources/' + resource.value + '/')
const sourceFile = computed(() => resource.value.startsWith('pet/receptor-')
  ? 'input_annotations.csv' : 'source_annotations.csv')

watch(yeo, enabled => {
  const url = new URL(location.href)
  if (enabled) url.searchParams.set('mode', 'yeo')
  else url.searchParams.delete('mode')
  history.replaceState(history.state, '', url)
  if (enabled && atlas.value === 'dk68') atlas.value = 'schaefer200-7net'
})
watch(resource, () => {
  if (method.value === 'profile' && complete.value.length < 2) keep.value = 'highest'
})
watch(targets, names => {
  if (names.length && !names.includes(target.value)) target.value = names[0]
})

onMounted(() => {
  yeo.value = new URLSearchParams(location.search).get('mode') === 'yeo'
  watch(atlas, async (id, _, cleanup) => {
    data.value = null
    error.value = false
    let canceled = false
    cleanup(() => { canceled = true })
    try {
      const mask = new Image()
      mask.src = base + id + '.png'
      const response = await fetch(base + id + '.json')
      if (!response.ok) throw new Error(response.statusText)
      const preview = await response.json()
      await mask.decode()
      if (!canceled) data.value = { ...preview, mask }
    } catch {
      if (!canceled) error.value = true
    }
  }, { immediate: true })
})
watch([atlas, resource, target, keep, percent, yeo, first, second], () => {
  active.value = -1
  copyState.value = ''
})

function pick(i) {
  active.value = i === active.value ? -1 : i
}

function project(view) {
  const centers = data.value.centers
  const visible = i => view === 1 || (view === 0) === (i < centers.length / 2)
  const paths = []
  const nodes = new Set()
  for (const [i, j] of result.value.edges) {
    if (!visible(i) || !visible(j)) continue
    if (active.value >= 0 && active.value !== i && active.value !== j) continue
    paths.push('M' + centers[i][view] + 'L' + centers[j][view])
    nodes.add(i)
    nodes.add(j)
  }
  if (active.value >= 0 && visible(active.value)) nodes.add(active.value)
  return {
    path: paths.join(''), nodes: [...nodes],
    opacity: Math.min(0.65, 6 / Math.sqrt(paths.length || 1)),
  }
}
const graphs = computed(() => views.map((_, i) => project(i)))

async function copyCode() {
  try {
    await navigator.clipboard.writeText(code.value)
    copyState.value = t('已复制', 'Copied')
  } catch {
    showCode.value = true
    copyState.value = t('请手动复制下方代码', 'Select and copy the code below')
  }
}
</script>

<template>
  <div class="explorer">
    <div class="toolbar">
      <div class="modes" role="group" :aria-label="t('边集合类型', 'Edge set type')">
        <button :aria-pressed="!yeo" @click="yeo = false">{{ t('脑区注释', 'Brain maps') }}</button>
        <button :aria-pressed="yeo" @click="yeo = true">{{ t('Yeo 7 网络', 'Yeo 7 networks') }}</button>
      </div>
      <label>{{ t('分区图谱', 'Atlas') }}
        <select v-model="atlas">
          <option v-for="(label, id) in atlases" :key="id" :value="id"
            :disabled="yeo && id === 'dk68'">{{ label }}</option>
        </select>
      </label>
    </div>
    <div v-if="yeo" class="controls pair">
      <label>{{ t('网络 A', 'Network A') }}
        <select v-model="first">
          <option v-for="(net, id) in networks" :key="id" :value="id">{{ networkLabel(id) }} · {{ id }}</option>
        </select>
      </label>
      <label>{{ t('网络 B', 'Network B') }}
        <select v-model="second">
          <option v-for="(net, id) in networks" :key="id" :value="id">{{ networkLabel(id) }} · {{ id }}</option>
        </select>
      </label>
    </div>
    <div v-else class="controls">
      <label>{{ t('注释资源', 'Map collection') }}
        <select v-model="resource">
          <option v-for="(label, id) in resources" :key="id" :value="id">{{ label }}</option>
        </select>
      </label>
      <label>{{ method === 'profile' ? t('仅用于皮层着色', 'Surface color only') : t('脑区注释', 'Annotation') }}
        <select v-model="target">
          <option v-for="id in targets" :key="id" :value="id">{{ featureLabel(id) }}</option>
        </select>
      </label>
      <label>{{ t('选边规则', 'Selection rule') }}
        <select v-model="keep">
          <optgroup v-for="(item, key) in methods" :key="key" :label="t(item.label, en.rules[key])"
            :disabled="key === 'profile' && complete.length < 2">
            <option v-for="(label, id) in item.directions" :key="id" :value="id">
              {{ english ? (isReact ? en.rules[id].replace('values', 'abundance') : en.rules[id]) : isReact ? label.replace('值脑区', '丰度脑区').replace('数值', '丰度') : label }}
            </option>
          </optgroup>
        </select>
      </label>
      <label>{{ byNode ? t('脑区比例', 'Regions') : t('边比例', 'Edges') }}
        <select v-model="percent">
          <option v-for="n in 10" :key="n" :value="5 * n">{{ 5 * n }}%</option>
        </select>
      </label>
    </div>
    <div v-if="error" role="alert">{{ t('无法加载图谱数据，请检查网络后刷新页面。', 'Unable to load the atlas. Check your connection and reload.') }}</div>
    <div v-else-if="!data" role="status">{{ t('正在加载 ', 'Loading ') }}{{ atlases[atlas] }}…</div>
    <template v-else>
      <div class="summary" aria-live="polite">
        <div class="meaning"><span>{{ yeo ? t('网络分区', 'Networks') : method === 'profile' ? t('如何比较', 'Comparison') : t('图中数值', 'Map values') }}</span>{{ explanation.meaning }}</div>
        <div v-if="!yeo" class="meaning"><span>{{ t('如何选边', 'Selection') }}</span>{{ selection }}</div>
        <strong><span>{{ t('研究示例', 'Example') }}</span>{{ explanation.question }}</strong>
        <a v-if="yeo" :href="doc('/guide/data-and-sets#' + t('按网络划分边集合', 'network-sets'))">make_network_pair_sets</a>
        <a v-else :href="doc('/tutorials/map-based-edge-sets#' + methods[method].anchor)">{{ methods[method].api }}</a>
      </div>
      <div class="charts">
        <div v-if="yeo" class="chart-title">
          <b>{{ t('Yeo 7 网络分区', 'Yeo network membership') }}</b>
          <div class="legend">
            <span v-for="id in selected" :key="id">
              <i class="dot" :style="{ background: 'rgb(' + networks[id].color + ')' }"></i>
              {{ networkLabel(id) }} · {{ labels.filter(n => n === id).length }} {{ t('个脑区', 'regions') }}
            </span>
          </div>
        </div>
        <div v-else class="chart-title">
          <b>{{ featureLabel(target) }} {{ t('皮层分布', 'surface map') }}</b>
          <div class="legend">
            <span v-if="missing">{{ t('灰色区域缺失，仅用右半球', 'Right hemisphere only · gray indicates missing data') }}</span>
            <span><i class="outline-key"></i>{{ byNode ? t('入选脑区', 'Selected regions') : t('入选边的端点', 'Selected endpoints') }}</span>
            <span>{{ isReact ? t('相对丰度', 'Relative abundance') : t('注释值', 'Map value') }}　{{ precision(range[0]) }}
              <i class="scale" :class="{ diverging: range[0] < 0 }"></i>
              {{ precision(range[1]) }}</span>
          </div>
        </div>
        <CorticalSurface :english="english" :range="yeo ? null : range" :colors="yeo ? colors : null"
          :mask="data.mask" :ids="data.ids" :values="values" :degree="result.degree"
          :active="active" @pick="pick" />
        <div class="chart-title network">
          <b>{{ result.count }} {{ t('个脑区', 'regions') }} · {{ edgeCount(result.edges.length.toLocaleString('en-US')) }}</b>
          <span>{{ active >= 0 ? t('仅显示当前脑区的连接', 'Connections of the selected region') : t('顶视图包含跨半球连接', 'Top view includes interhemispheric edges') }}</span>
        </div>
        <div class="graphs">
          <div v-for="([name, label], v) in views" :key="name">
            <svg viewBox="0 0 540 396" role="img" :aria-label="label + t('网络投影', ' network projection')">
              <image :href="base + name + '.png'" width="540" height="396" />
              <path :d="graphs[v].path" stroke="#233e56" :stroke-opacity="graphs[v].opacity"
                :stroke-width="active < 0 ? 1.25 : 2" fill="none" />
              <circle v-for="i in graphs[v].nodes" :key="i"
                :cx="data.centers[i][v][0]" :cy="data.centers[i][v][1]"
                :r="active === i ? 8 : result.count > 100 && active < 0 ? 3.8 : 5.3"
                :fill="active === i ? '#157ca2' : yeo ? 'rgb(' + colors[i] + ')' : '#dc372c'" stroke="white" stroke-width="1.4"
                @click="pick(i)">
                <title>{{ data.ids[i] }} · {{ precision(values[i]) }} · {{ edgeCount(result.degree[i]) }}</title>
              </circle>
            </svg>
            {{ label }}
          </div>
        </div>
      </div>

      <div class="inspect">
        <select v-model="active" :aria-label="t('查看单个脑区', 'Inspect a region')">
          <option :value="-1">{{ t('全部脑区', 'All regions') }}</option>
          <option v-for="(id, i) in data.ids" :key="id" :value="i">{{ id }}</option>
        </select>
        <span v-if="active < 0">{{ t('点击脑区查看相关连接。连线表示入选的边，线条深浅不代表连接强度。', 'Select a region to inspect its edges. Lines show membership regardless of connection strength.') }}</span>
        <template v-else>
          <span>{{ precision(values[active]) }} · {{ edgeCount(result.degree[active]) }}</span>
          <button type="button" @click="active = -1">{{ t('显示全部', 'Show all') }}</button>
        </template>
      </div>
      <div class="code-title">
        <button class="toggle" :aria-expanded="showCode" @click="showCode = !showCode">
          {{ showCode ? t('收起 Python 代码', 'Hide Python code') : t('查看 Python 代码', 'View Python code') }} {{ showCode ? '−' : '+' }}
        </button>
        <button type="button" aria-live="polite" @click="copyCode">{{ copyState || t('复制代码', 'Copy code') }}</button>
      </div>
      <div v-if="showCode" class="details">
        <p v-if="english && yeo">Read the network labels from the <a :href="nodeTable" download>atlas node table</a>. ConLens groups edges into seven within-network and 21 between-network sets. <code>edge_ids</code> contains the selected set.</p>
        <p v-else-if="yeo">从<a :href="nodeTable" download>图谱节点表</a>读取每个脑区的网络标签，ConLens 按两端所属网络生成 7 个网络内集合和 21 个网络间集合。<code>edge_ids</code> 对应当前选择。</p>
        <template v-else-if="english">
          <p><code>load_maps</code> reads the annotations used here. <code>edge_ids</code> contains every edge in the selected set.</p>
          <p v-if="method === 'profile'">Profiles use all {{ complete.length }} maps with complete bilateral coverage, {{ profile.scaling === 'zscore' ? 'standardized separately across regions' : 'on their original scales' }}. Changing the surface color leaves the set unchanged.</p>
        </template>
        <template v-else>
          <p><code>load_maps</code> 读取本站的注释表，<code>edge_ids</code> 包含当前集合的全部边。</p>
          <p v-if="method === 'profile'">使用双侧数据完整的 {{ complete.length }} 项注释，{{ profile.scaling === 'zscore' ? '逐列做 z 标准化' : '沿用表中的数值' }}。切换着色项不改变边集合。</p>
        </template>
        <pre><code>{{ code }}</code></pre>
        <p v-if="english"><a :href="doc('/guide/installation')">Install ConLens</a> to run this example. It uses all undirected pairs without self-connections. For your study, replace <code>edges</code> with <a :href="doc('/guide/data-and-sets')">your eligible edge table</a> and check node order and edge IDs.</p>
        <p v-else><a :href="doc('/guide/installation')">安装 ConLens</a> 后即可运行。示例包含所有无向脑区对，不含自连接。分析自己的数据时，请用<a :href="doc('/guide/data-and-sets')">实际候选边表</a>替换 <code>edges</code>，核对脑区顺序和边 ID。</p>
        <div v-if="!yeo">
          <a :href="source + 'README.md'" download>{{ t('处理说明', 'Processing notes') }}</a> ·
          <a :href="source + 'features.tsv'" download>{{ t('注释定义', 'Map definitions') }}</a> ·
          <a :href="source + 'provenance/' + sourceFile" download>{{ t('原始研究清单', 'Source studies') }}</a>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.explorer {
  container-type: inline-size;
  font-size: 14px;
}
.controls, .graphs {
  display: grid;
  grid-template-columns: 1.55fr 1.1fr 1.1fr .58fr;
  gap: 12px;
}
.controls.pair { grid-template-columns: 1fr 1fr; }
.toolbar {
  margin: 18px 0 14px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--vp-c-divider);
}
.toolbar label { display: flex; gap: 10px; align-items: center; }
.toolbar select { width: auto; margin: 0; height: 34px; }
.modes { display: flex; gap: 22px; }
.modes button, .toggle {
  background: transparent;
  border: none;
  padding: 6px 0;
  font-size: 16px;
}
.modes button {
  color: var(--vp-c-text-2);
  padding-bottom: 12px;
  margin-bottom: -9px;
  border-bottom: 3px solid transparent;
  border-radius: 0;
}
.modes button[aria-pressed=true] {
  color: var(--vp-c-brand-1);
  font-weight: 600;
  border-color: currentColor;
}
label {
  color: var(--vp-c-text-2);
  font-weight: 500;
  min-width: 0;
}
select, button {
  color: var(--vp-c-brand-1);
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
  padding: 6px 10px;
  background: var(--vp-c-bg);
  cursor: pointer;
}
select {
  appearance: auto;
  width: 100%;
  font-size: 15px;
  line-height: 1.5;
  height: 40px;
  margin-top: 4px;
  color: var(--vp-c-text-1);
}
select:focus-visible, button:focus-visible { outline: 2px solid var(--vp-c-brand-2); }
.details { color: var(--vp-c-text-2); overflow-wrap: anywhere; }
.toolbar, .summary, .chart-title, .code-title, .inspect {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 14px;
}
.summary {
  padding: 14px 0;
  line-height: 1.65;
}
.meaning { width: 100%; color: var(--vp-c-text-1); }
.summary strong { font-size: 15px; }
.summary span { margin-right: 10px; color: var(--vp-c-brand-1); font-size: 13px; font-weight: 600; }
.summary a { font: 13px var(--vp-font-family-mono); overflow-wrap: anywhere; }
.charts {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: white;
  padding: 16px 20px;
  text-align: center;
  color: #536376;
  font-size: 13px;
}
.chart-title { margin-bottom: 10px; }
.chart-title b { color: #163b5d; font-size: 16px; }
.legend { display: flex; flex-wrap: wrap; gap: 2px 16px; align-items: center; }
.scale, .dot, .outline-key {
  display: inline-block;
  vertical-align: middle;
  margin: 0 5px;
}
.outline-key { border: 2px solid #562219; width: 14px; height: 12px; border-radius: 4px; }
.scale {
  width: 104px;
  height: 9px;
  background: linear-gradient(90deg, #fff7e3, #fed798, #fd9756, #e34a22, #990f08);
  border: 1px solid #0001;
}
.scale.diverging { background: linear-gradient(90deg,#225b9f,#8ec0df,#faf8f1,#ed985e,#ad2a14); }
.network { border-top: 1px solid #e3e8ed; padding-top: 14px; margin-top: 16px; }
.dot { width: 11px; height: 11px; border: 1px solid #0002; border-radius: 50%; }
.graphs { grid-template-columns: repeat(3, 1fr); }
svg { display: block; width: 100%; max-width: 270px; margin: auto; }
circle { cursor: pointer; }
circle:hover { fill: #157ca2; stroke-width: 2.5px; }
.inspect { justify-content: start; margin-top: 12px; color: var(--vp-c-text-2); }
.inspect select { width: 215px; max-width: 100%; margin: 0; font-size: 14px; }
.code-title { margin: 16px 0 10px; padding-top: 14px; border-top: 1px solid var(--vp-c-divider); }
button { font-size: 14px; font-weight: 500; }
button:hover { background: var(--vp-c-brand-soft); }
.modes button:hover { background: transparent; color: var(--vp-c-brand-1); }
pre { padding: 16px 18px; background: var(--vp-code-block-bg); border-radius: 8px; overflow: auto; }
pre code { font-size: 14px; line-height: 1.65; color: var(--vp-c-text-1); }
@container (max-width: 705px) {
  .controls { grid-template-columns: 1.5fr 1fr; gap: 10px; }
  .charts { padding: 12px; }
  .graphs { grid-template-columns: 1fr 1fr; gap: 6px; }
  .graphs > div:nth-child(2) { grid-column: span 2; grid-row: 1; }
  .scale { width: 68px; }
  select { font-size: 14px; padding: 4px; }
}
@container (max-width: 490px) {
  .toolbar { flex-direction: column; align-items: stretch; gap: 14px; border: none; padding: 0; }
  .toolbar select { flex: 1; }
  .modes { border-bottom: 1px solid var(--vp-c-divider); }
  .modes button { margin: 0; padding-bottom: 6px; }
  .controls > label:nth-child(-n+2) { grid-column: span 2; }
}
</style>
