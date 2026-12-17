<script setup>
import { onMounted, ref, watch } from 'vue'

const props = defineProps(['english', 'mask', 'ids', 'values', 'range', 'degree', 'active', 'colors'])
const emit = defineEmits(['pick'])
const labels = props.english ? ['Left lateral', 'Left medial', 'Right medial', 'Right lateral']
  : ['左半球外侧', '左半球内侧', '右半球内侧', '右半球外侧']
const plots = ref(null)
const warm = [[255, 247, 227], [254, 215, 152], [253, 151, 86], [227, 74, 34], [153, 15, 8]]
const diverging = [[34, 91, 159], [142, 192, 223], [250, 248, 241], [237, 152, 94], [173, 42, 20]]
function color(value) {
  if (value === null) return [184, 189, 195]
  const [lo, hi] = props.range
  const scale = lo < 0 ? diverging : warm
  const t = (value - lo) / (hi - lo) * (scale.length - 1)
  const k = Math.min(Math.floor(t), scale.length - 2)
  return scale[k].map((v, c) => v + (scale[k + 1][c] - v) * (t - k))
}

// Each view stores a hemisphere-local label, depth and boundary shade per pixel.
let pixels
function node(offset, view) {
  const label = pixels[offset]
  if (label === 0 || label === 255) return -1
  return label - 1 + (view >= 2 ? props.ids.length / 2 : 0)
}

function draw() {
  const palette = props.values.map((v, i) => i === props.active ? [45, 137, 175]
    : props.colors ? props.colors[i] : color(v))
  plots.value.querySelectorAll('canvas').forEach((canvas, view) => {
    const ctx = canvas.getContext('2d')
    const frame = ctx.createImageData(canvas.width, canvas.height)
    const rgba = frame.data
    for (let i = 0; i < rgba.length; i += 4) {
      const p = i + view * rgba.length
      const index = node(p, view)
      if (index < 0) continue
      const border = pixels[p + 2]
      const outline = props.degree[index] > 0 && border < 255
      const shade = pixels[p + 1] / 255 * (border === 0 ? 0.92 : 1)
      const rgb = outline ? [86, 34, 25] : palette[index]
      rgba[i] = rgb[0] * shade
      rgba[i + 1] = rgb[1] * shade
      rgba[i + 2] = rgb[2] * shade
      rgba[i + 3] = 255
    }
    ctx.putImageData(frame, 0, 0)
  })
}

function point(event, view) {
  const canvas = event.currentTarget
  const box = canvas.getBoundingClientRect()
  const x = Math.floor((event.clientX - box.left) * canvas.width / box.width)
  const y = Math.floor((event.clientY - box.top) * canvas.height / box.height)
  const i = node(4 * ((view * canvas.height + y) * canvas.width + x), view)
  if (event.type === 'click') emit('pick', i)
  else canvas.title = i < 0 ? '' : props.ids[i] + ' · ' + (typeof props.values[i] === 'string' ? props.values[i] : props.values[i]?.toPrecision(5) ?? (props.english ? 'Missing' : '缺失'))
    + (props.english ? (props.degree[i] ? ' · Selected' : ' · Outside set') : (props.degree[i] ? ' · 已入选' : ' · 未入选'))
}

onMounted(() => {
  const canvas = document.createElement('canvas')
  canvas.width = props.mask.width
  canvas.height = props.mask.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(props.mask, 0, 0)
  pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
  draw()
})
watch(() => [props.values, props.degree, props.active], draw)
</script>

<template>
  <div class="surface" ref="plots">
    <div v-for="(label, view) in labels" :key="label">
      <canvas :width="mask.width" :height="mask.height / 4" role="img" :aria-label="label + (english ? ' surface map' : '注释分布')"
        @click="point($event, view)" @pointermove="point($event, view)" />
      {{ label }}
    </div>
  </div>
</template>

<style scoped>
.surface {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}
canvas {
  display: block;
  width: 100%;
  max-width: 228px;
  margin: auto;
  cursor: crosshair;
}
@container (max-width: 650px) {
  .surface { grid-template-columns: repeat(2, 1fr); }
}
</style>
