<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, required: true },      // [{ name, You, 'Avg Student': n, ... }]
  series: { type: Array, required: true },     // [{ key, label, color }]
  height: { type: Number, default: 320 },
  maxValue: { type: Number, default: 100 },
})

const width = 640
const padding = { top: 10, right: 10, bottom: 30, left: 34 }
const chartW = computed(() => width - padding.left - padding.right)
const chartH = computed(() => props.height - padding.top - padding.bottom)

const groupWidth = computed(() => chartW.value / props.data.length)
const barWidth = computed(() => (groupWidth.value * 0.7) / props.series.length)

function yFor(value) {
  return padding.top + chartH.value - (value / props.maxValue) * chartH.value
}

const yTicks = [0, 25, 50, 75, 100]
</script>

<template>
  <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" style="max-width: 100%;">
    <!-- gridlines -->
    <g v-for="t in yTicks" :key="'grid' + t">
      <line :x1="padding.left" :x2="width - padding.right" :y1="yFor(t)" :y2="yFor(t)" stroke="#F1F5F9" />
      <text :x="padding.left - 8" :y="yFor(t) + 4" text-anchor="end" font-size="11" fill="#94A3B8" font-family="Inter, sans-serif">{{ t }}</text>
    </g>

    <!-- bars -->
    <g v-for="(group, gi) in data" :key="group.name">
      <g v-for="(s, si) in series" :key="s.key">
        <rect
          :x="padding.left + gi * groupWidth + si * barWidth + groupWidth * 0.15"
          :y="yFor(group[s.key])"
          :width="barWidth * 0.85"
          :height="chartH - (yFor(group[s.key]) - padding.top)"
          :fill="s.color"
          rx="4"
        />
      </g>
      <text
        :x="padding.left + gi * groupWidth + groupWidth / 2"
        :y="height - padding.bottom + 18"
        text-anchor="middle" font-size="12" fill="#64748B" font-family="Inter, sans-serif"
      >{{ group.name }}</text>
    </g>

    <!-- legend -->
    <g v-for="(s, si) in series" :key="'legend' + s.key" :transform="`translate(${padding.left + si * 140}, ${height - 4})`">
      <rect width="10" height="10" :fill="s.color" rx="2" />
      <text x="16" y="9" font-size="12" fill="#64748B" font-family="Inter, sans-serif">{{ s.label }}</text>
    </g>
  </svg>
</template>
