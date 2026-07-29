<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, required: true }, // [{ subject, score, fullMark }]
  color: { type: String, default: '#4F46E5' },
})

const size = 300
const cx = size / 2
const cy = size / 2
const radius = 100

function pointFor(index, value, max) {
  const angle = (Math.PI * 2 * index) / props.data.length - Math.PI / 2
  const r = (value / max) * radius
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)]
}

const gridLevels = [0.25, 0.5, 0.75, 1]

const gridPolygons = computed(() =>
  gridLevels.map(level =>
    props.data
      .map((_, i) => pointFor(i, level * 100, 100).join(','))
      .join(' ')
  )
)

const scorePolygon = computed(() =>
  props.data.map((d, i) => pointFor(i, d.score, d.fullMark || 100).join(',')).join(' ')
)

const axisLines = computed(() =>
  props.data.map((_, i) => pointFor(i, 100, 100))
)

const labelPoints = computed(() =>
  props.data.map((d, i) => {
    const [x, y] = pointFor(i, 118, 100)
    return { x, y, label: d.subject }
  })
)

const dotPoints = computed(() =>
  props.data.map((d, i) => pointFor(i, d.score, d.fullMark || 100))
)
</script>

<template>
  <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`">
    <polygon v-for="(poly, i) in gridPolygons" :key="i" :points="poly" fill="none" stroke="#E0E7FF" stroke-width="1" />
    <line
      v-for="(pt, i) in axisLines" :key="'axis' + i"
      :x1="cx" :y1="cy" :x2="pt[0]" :y2="pt[1]"
      stroke="#E0E7FF" stroke-width="1"
    />
    <polygon :points="scorePolygon" :fill="color" fill-opacity="0.18" :stroke="color" stroke-width="2" />
    <circle v-for="(pt, i) in dotPoints" :key="'dot' + i" :cx="pt[0]" :cy="pt[1]" r="4" :fill="color" />
    <text
      v-for="(lp, i) in labelPoints" :key="'label' + i"
      :x="lp.x" :y="lp.y"
      text-anchor="middle" dominant-baseline="middle"
      font-size="12" fill="#64748B" font-family="Inter, sans-serif"
    >{{ lp.label }}</text>
  </svg>
</template>
