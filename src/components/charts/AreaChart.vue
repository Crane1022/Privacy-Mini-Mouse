<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, required: true },   // [{ month, you, avgStudent, avgResearcher }]
  series: { type: Array, required: true },  // [{ key, label, color, dashed, filled }]
  yDomain: { type: Array, default: () => [0, 100] },
  height: { type: Number, default: 340 },
})

const width = 640
const padding = { top: 10, right: 10, bottom: 46, left: 34 }
const chartW = computed(() => width - padding.left - padding.right)
const chartH = computed(() => props.height - padding.top - padding.bottom)

function xFor(i) {
  return padding.left + (i / (props.data.length - 1)) * chartW.value
}
function yFor(value) {
  const [min, max] = props.yDomain
  return padding.top + chartH.value - ((value - min) / (max - min)) * chartH.value
}

function linePath(key) {
  const pts = props.data
    .map((d, i) => (d[key] == null ? null : [xFor(i), yFor(d[key])]))
    .filter(Boolean)
  return pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0] + ' ' + p[1]).join(' ')
}

function areaPath(key) {
  const pts = props.data
    .map((d, i) => (d[key] == null ? null : [xFor(i), yFor(d[key])]))
    .filter(Boolean)
  if (!pts.length) return ''
  const baseline = yFor(props.yDomain[0])
  const top = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0] + ' ' + p[1]).join(' ')
  const last = pts[pts.length - 1]
  const first = pts[0]
  return `${top} L ${last[0]} ${baseline} L ${first[0]} ${baseline} Z`
}

const yTicks = computed(() => {
  const [min, max] = props.yDomain
  const step = (max - min) / 4
  return [0, 1, 2, 3, 4].map(i => Math.round(min + step * i))
})
</script>

<template>
  <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" style="max-width: 100%;">
    <g v-for="t in yTicks" :key="'grid' + t">
      <line :x1="padding.left" :x2="width - padding.right" :y1="yFor(t)" :y2="yFor(t)" stroke="#F1F5F9" />
      <text :x="padding.left - 8" :y="yFor(t) + 4" text-anchor="end" font-size="11" fill="#94A3B8" font-family="Inter, sans-serif">{{ t }}</text>
    </g>

    <template v-for="s in series" :key="s.key">
      <path v-if="s.filled" :d="areaPath(s.key)" :fill="s.color" fill-opacity="0.15" stroke="none" />
      <path
        :d="linePath(s.key)"
        fill="none"
        :stroke="s.color"
        :stroke-width="s.filled ? 2.5 : 1.5"
        :stroke-dasharray="s.dashed ? '5 4' : undefined"
      />
      <template v-if="s.filled">
        <circle
          v-for="(d, i) in data" :key="'dot' + s.key + i"
          v-show="d[s.key] != null"
          :cx="xFor(i)" :cy="yFor(d[s.key] ?? 0)" r="4" :fill="s.color"
        />
      </template>
    </template>

    <text
      v-for="(d, i) in data" :key="'x' + i"
      :x="xFor(i)" :y="height - padding.bottom + 18"
      text-anchor="middle" font-size="12" fill="#64748B" font-family="Inter, sans-serif"
    >{{ d.month }}</text>

    <g v-for="(s, si) in series" :key="'legend' + s.key" :transform="`translate(${padding.left + si * 150}, ${height - 12})`">
      <rect width="10" height="10" :fill="s.color" rx="2" />
      <text x="16" y="9" font-size="12" fill="#64748B" font-family="Inter, sans-serif">{{ s.label }}</text>
    </g>
  </svg>
</template>
