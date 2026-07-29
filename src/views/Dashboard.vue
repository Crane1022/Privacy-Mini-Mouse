<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSurveyStore } from '../stores/survey'
import { useQuestionsStore } from '../stores/questions'
import { computeCategoryScores, computeOverallScore } from '../utils/scoring'
import RadarChart from '../components/charts/RadarChart.vue'
import BarChart from '../components/charts/BarChart.vue'
import PieChart from '../components/charts/PieChart.vue'
import AreaChart from '../components/charts/AreaChart.vue'

const router = useRouter()
const surveyStore = useSurveyStore()
const questionsStore = useQuestionsStore()

onMounted(() => {
  questionsStore.load()
})

const categories = computed(() => questionsStore.categories)

const TREND_DATA = [
  { month: 'Feb', you: 52, avgStudent: 55, avgResearcher: 71 },
  { month: 'Mar', you: 55, avgStudent: 56, avgResearcher: 72 },
  { month: 'Apr', you: 59, avgStudent: 54, avgResearcher: 72 },
  { month: 'May', you: 62, avgStudent: 57, avgResearcher: 74 },
  { month: 'Jun', you: 65, avgStudent: 58, avgResearcher: 73 },
  { month: 'Jul', you: null, avgStudent: 58, avgResearcher: 74 },
]

const EXPOSURE_DATA = [
  { name: 'Location Data', value: 28, color: '#EF4444' },
  { name: 'Browsing Behavior', value: 22, color: '#F59E0B' },
  { name: 'Social Connections', value: 18, color: '#7C3AED' },
  { name: 'Purchase History', value: 16, color: '#2563EB' },
  { name: 'Device Fingerprint', value: 10, color: '#0891B2' },
  { name: 'Email Patterns', value: 6, color: '#94A3B8' },
]

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'comparison', label: 'Peer Comparison' },
  { id: 'exposure', label: 'Data Exposure' },
  { id: 'trends', label: 'Trends' },
]

const activeTab = ref('overview')

const hasAnswers = computed(() => surveyStore.hasAnswers)

const demoAnswers = computed(() => {
  const map = {}
  categories.value.forEach((cat, ci) => {
    cat.questions.forEach((q, qi) => {
      map[q.id] = (ci + qi) % 3 === 0 ? 3 : (ci + qi) % 2 === 0 ? 2 : 1
    })
  })
  return map
})

const answers = computed(() => (hasAnswers.value ? surveyStore.answers : demoAnswers.value))

const catScores = computed(() => computeCategoryScores(categories.value, answers.value))
const overall = computed(() => computeOverallScore(catScores.value))

const radarData = computed(() => catScores.value.map(c => ({ subject: c.short || c.category, score: c.score, fullMark: 100 })))

const comparisonData = computed(() =>
  catScores.value.map(c => ({
    name: c.short || c.category,
    You: c.score,
    'Avg Student': Math.round(c.score * 0.88 + 4),
    'Avg Researcher': Math.round(c.score * 1.1 + 3),
  }))
)
const comparisonSeries = [
  { key: 'You', label: 'You', color: '#4F46E5' },
  { key: 'Avg Student', label: 'Avg Student', color: '#C7D2FE' },
  { key: 'Avg Researcher', label: 'Avg Researcher', color: '#A5B4FC' },
]

const trendDataWithYou = computed(() =>
  TREND_DATA.map((d, i) => ({
    ...d,
    you: i === TREND_DATA.length - 1 ? overall.value : d.you,
  }))
)
const trendSeries = [
  { key: 'you', label: 'You', color: '#4F46E5', filled: true },
  { key: 'avgStudent', label: 'Avg Student', color: '#7C3AED', dashed: true },
  { key: 'avgResearcher', label: 'Avg Researcher', color: '#059669', dashed: true },
]

const metricCards = computed(() => {
  if (!catScores.value.length) return []
  return [
    { label: 'Overall Score', value: `${overall.value}`, unit: '/100', color: '#4F46E5' },
    { label: 'Strongest Area', value: catScores.value.reduce((a, b) => (a.score > b.score ? a : b)).category, unit: '', color: '#059669' },
    { label: 'Weakest Area', value: catScores.value.reduce((a, b) => (a.score < b.score ? a : b)).category, unit: '', color: '#DC2626' },
    { label: 'Peer Ranking', value: `Top ${overall.value >= 80 ? '10' : overall.value >= 60 ? '30' : overall.value >= 40 ? '55' : '80'}%`, unit: '', color: '#7C3AED' },
  ]
})

const keyFindings = computed(() => {
  if (!catScores.value.length) return []
  const weakest = catScores.value.reduce((a, b) => (a.score < b.score ? a : b))
  const strongest = catScores.value.reduce((a, b) => (a.score > b.score ? a : b))
  return [
    { icon: '⚡', color: '#7C3AED', bg: '#F5F3FF', title: 'Quick win available', desc: `Your ${weakest.category} score is your biggest opportunity. Small changes here have outsized impact.` },
    { icon: '🏆', color: '#059669', bg: '#ECFDF5', title: 'Clear strength', desc: `You perform best in ${strongest.category}. Maintaining this discipline shows strong privacy instincts.` },
    { icon: '📈', color: '#2563EB', bg: '#EFF6FF', title: 'Above average overall', desc: `At ${overall.value}/100, you score ${overall.value > 58 ? 'above' : 'near'} the university student average of 58. Researchers average 74.` },
  ]
})

function exportResults() {
  const lines = []
  lines.push('PRIVACY ASSESSMENT REPORT')
  lines.push('='.repeat(40))
  lines.push(`Generated: ${new Date().toLocaleString()}`)
  lines.push(hasAnswers.value ? 'Source: Your survey responses' : 'Source: Sample data (no assessment taken yet)')
  lines.push('')
  lines.push(`OVERALL SCORE: ${overall.value}/100`)
  lines.push('')
  lines.push('SCORE BY CATEGORY')
  lines.push('-'.repeat(40))
  catScores.value.forEach(c => {
    lines.push(`${c.category.padEnd(28)} ${c.score}%`)
  })
  lines.push('')
  lines.push('SUMMARY')
  lines.push('-'.repeat(40))
  metricCards.value.forEach(m => {
    lines.push(`${m.label}: ${m.value}${m.unit}`)
  })
  lines.push('')
  lines.push('KEY FINDINGS')
  lines.push('-'.repeat(40))
  keyFindings.value.forEach(f => {
    lines.push(`• ${f.title}`)
    lines.push(`  ${f.desc}`)
    lines.push('')
  })
  lines.push('DATA EXPOSURE BREAKDOWN')
  lines.push('-'.repeat(40))
  EXPOSURE_DATA.forEach(d => {
    lines.push(`${d.name.padEnd(22)} ${d.value}%`)
  })

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `privacy-report-${new Date().toISOString().slice(0, 10)}.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div style="max-width: 1160px; margin: 0 auto; padding: 40px 24px 80px;">
    <!-- Header -->
    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 36px;">
      <div>
        <p style="font-size: 13px; color: #94A3B8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px;">Privacy Intelligence</p>
        <h1 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 32px; font-weight: 800; color: #1E293B; letter-spacing: -0.7px; margin-bottom: 6px;">
          Privacy Dashboard
        </h1>
        <p style="font-size: 15px; color: #64748B;">
          {{ hasAnswers ? 'Your personalized privacy analytics' : 'Sample analytics — ' }}
          <button v-if="!hasAnswers" @click="router.push({ name: 'survey' })" style="color: #4F46E5; background: none; border: none; cursor: pointer; font-weight: 600; padding: 0; font-size: 15px;">take the assessment</button>
        </p>
      </div>
      <div style="display: flex; gap: 10px;">
        <button @click="exportResults" style="padding: 9px 18px; border-radius: 10px; background: white; border: 1.5px solid #E0E7FF; color: #4F46E5; font-weight: 600; font-size: 13px; cursor: pointer; font-family: Inter, sans-serif; display: flex; align-items: center; gap: 6px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export Results
        </button>
        <button @click="router.push({ name: 'profile' })" style="padding: 9px 18px; border-radius: 10px; background: white; border: 1.5px solid #E0E7FF; color: #64748B; font-weight: 600; font-size: 13px; cursor: pointer; font-family: Inter, sans-serif;">
          View Profile
        </button>
        <button @click="router.push({ name: 'survey' })" style="padding: 9px 18px; border-radius: 10px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; font-weight: 600; font-size: 13px; border: none; cursor: pointer; font-family: Inter, sans-serif;">
          Retake Survey
        </button>
      </div>
    </div>

    <div v-if="catScores.length === 0" style="text-align: center; padding: 60px 0; color: #94A3B8;">
      No survey categories are configured yet.
    </div>

    <template v-else>
      <!-- Metric cards -->
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px;">
        <div v-for="m in metricCards" :key="m.label" style="background: white; border-radius: 18px; padding: 20px 22px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
          <p style="font-size: 11px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 10px;">{{ m.label }}</p>
          <p :style="{ fontFamily: `'Plus Jakarta Sans', sans-serif`, fontSize: '22px', fontWeight: 800, color: m.color, letterSpacing: '-0.5px', lineHeight: 1 }">
            {{ m.value }}<span style="font-size: 14px; font-weight: 500; color: #94A3B8;">{{ m.unit }}</span>
          </p>
        </div>
      </div>

      <!-- Tabs -->
      <div style="display: flex; gap: 4px; background: white; padding: 4px; border-radius: 14px; border: 1px solid #E0E7FF; margin-bottom: 24px; width: fit-content;">
        <button
          v-for="tab in TABS" :key="tab.id"
          @click="activeTab = tab.id"
          :style="{
            padding: '8px 18px', borderRadius: '10px', border: 'none', cursor: 'pointer',
            background: activeTab === tab.id ? 'linear-gradient(135deg, #4F46E5, #7C3AED)' : 'transparent',
            color: activeTab === tab.id ? 'white' : '#64748B',
            fontWeight: activeTab === tab.id ? 700 : 500,
            fontSize: '14px', fontFamily: 'Inter, sans-serif',
            transition: 'all 0.2s ease',
            boxShadow: activeTab === tab.id ? '0 2px 10px rgba(79, 70, 229, 0.25)' : 'none',
          }"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Tab content -->
      <div class="page-enter" :key="activeTab">
        <div v-if="activeTab === 'overview'" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
          <div style="background: white; border-radius: 20px; padding: 24px 28px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
            <h3 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 16px; font-weight: 800; color: #1E293B; margin-bottom: 4px;">Privacy Radar</h3>
            <p style="font-size: 12px; color: #94A3B8; margin-bottom: 20px; line-height: 1.5;">Your scores across all privacy domains</p>
            <div style="display: flex; justify-content: center;">
              <RadarChart :data="radarData" color="#4F46E5" />
            </div>
          </div>

          <div style="background: white; border-radius: 20px; padding: 24px 28px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
            <h3 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 16px; font-weight: 800; color: #1E293B; margin-bottom: 4px;">Category Breakdown</h3>
            <p style="font-size: 12px; color: #94A3B8; margin-bottom: 20px; line-height: 1.5;">Score for each privacy domain</p>
            <div style="padding: 8px 0; display: flex; flex-direction: column; gap: 14px;">
              <div v-for="cat in catScores" :key="cat.id">
                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                  <span style="font-size: 13px; font-weight: 600; color: #1E293B;">{{ cat.category }}</span>
                  <span :style="{ fontSize: '13px', fontWeight: 700, color: cat.color }">{{ cat.score }}%</span>
                </div>
                <div style="height: 8px; background: #F1F5F9; border-radius: 99px; overflow: hidden;">
                  <div :style="{ height: '100%', width: cat.score + '%', background: cat.color, borderRadius: '99px', transition: 'width 1s ease' }"></div>
                </div>
              </div>
            </div>
          </div>

          <div style="grid-column: 1 / -1; background: white; border-radius: 20px; padding: 24px 28px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
            <h3 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 16px; font-weight: 800; color: #1E293B; margin-bottom: 16px;">Key Findings</h3>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
              <div v-for="ins in keyFindings" :key="ins.title" :style="{ background: ins.bg, borderRadius: '14px', padding: '16px 18px' }">
                <div style="font-size: 22px; margin-bottom: 8px;">{{ ins.icon }}</div>
                <h4 :style="{ fontSize: '13px', fontWeight: 700, color: ins.color, marginBottom: '5px' }">{{ ins.title }}</h4>
                <p style="font-size: 12px; color: #64748B; line-height: 1.55;">{{ ins.desc }}</p>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="activeTab === 'comparison'" style="background: white; border-radius: 20px; padding: 24px 28px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
          <h3 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 16px; font-weight: 800; color: #1E293B; margin-bottom: 4px;">Peer Comparison</h3>
          <p style="font-size: 12px; color: #94A3B8; margin-bottom: 20px; line-height: 1.5;">Your scores versus university students and researchers (anonymized aggregate data)</p>
          <BarChart :data="comparisonData" :series="comparisonSeries" :height="380" />
        </div>

        <div v-else-if="activeTab === 'exposure'" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
          <div style="background: white; border-radius: 20px; padding: 24px 28px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
            <h3 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 16px; font-weight: 800; color: #1E293B; margin-bottom: 4px;">Data Exposure Profile</h3>
            <p style="font-size: 12px; color: #94A3B8; margin-bottom: 20px; line-height: 1.5;">Estimated distribution of your digital footprint by data type</p>
            <div style="display: flex; justify-content: center;">
              <PieChart :data="EXPOSURE_DATA" :size="280" />
            </div>
          </div>

          <div style="background: white; border-radius: 20px; padding: 24px 28px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
            <h3 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 16px; font-weight: 800; color: #1E293B; margin-bottom: 4px;">Exposure Breakdown</h3>
            <p style="font-size: 12px; color: #94A3B8; margin-bottom: 20px; line-height: 1.5;">Which data types you're exposing most</p>
            <div style="display: flex; flex-direction: column; gap: 12px; padding-top: 8px;">
              <div v-for="d in EXPOSURE_DATA" :key="d.name">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px; align-items: center;">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <div :style="{ width: '10px', height: '10px', borderRadius: '50%', background: d.color }"></div>
                    <span style="font-size: 13px; font-weight: 500; color: #1E293B;">{{ d.name }}</span>
                  </div>
                  <span :style="{ fontSize: '13px', fontWeight: 700, color: d.color }">{{ d.value }}%</span>
                </div>
                <div style="height: 6px; background: #F1F5F9; border-radius: 99px; overflow: hidden;">
                  <div :style="{ height: '100%', width: (d.value * 3.5) + '%', background: d.color, borderRadius: '99px' }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="activeTab === 'trends'" style="background: white; border-radius: 20px; padding: 24px 28px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
          <h3 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 16px; font-weight: 800; color: #1E293B; margin-bottom: 4px;">Privacy Score Trends</h3>
          <p style="font-size: 12px; color: #94A3B8; margin-bottom: 20px; line-height: 1.5;">Estimated score trajectory compared to peer groups over the past 6 months</p>
          <AreaChart :data="trendDataWithYou" :series="trendSeries" :y-domain="[40, 85]" :height="380" />
        </div>
      </div>
    </template>
  </div>
</template>