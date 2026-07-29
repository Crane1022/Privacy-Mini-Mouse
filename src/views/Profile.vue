<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useSurveyStore } from '../stores/survey'
import { useQuestionsStore } from '../stores/questions'
import { computeCategoryScores, computeOverallScore, getTier } from '../utils/scoring'

const router = useRouter()
const surveyStore = useSurveyStore()
const questionsStore = useQuestionsStore()

onMounted(() => {
  questionsStore.load()
})

const categories = computed(() => questionsStore.categories)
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

const RECOMMENDATIONS = [
  {
    category: 'Immediate action', color: '#DC2626', bg: '#FEF2F2',
    items: [
      { title: 'Enable 2FA on all critical accounts', detail: 'Use an authenticator app (Authy, 1Password) rather than SMS. Start with email and banking — these are highest-impact.' },
      { title: 'Audit app permissions this week', detail: "Go to Settings → Privacy → each permission category. Revoke location, microphone, and camera from apps that don't need them." },
    ],
  },
  {
    category: 'High impact', color: '#D97706', bg: '#FFFBEB',
    items: [
      { title: 'Switch to a password manager', detail: 'Bitwarden (free) or 1Password. Generate unique 20+ character passwords for every site. Takes about 30 minutes to set up.' },
      { title: 'Install uBlock Origin and Privacy Badger', detail: 'These browser extensions block trackers and ads with minimal performance impact. Works in Chrome, Firefox, and Edge.' },
    ],
  },
  {
    category: 'Long-term habits', color: '#059669', bg: '#ECFDF5',
    items: [
      { title: 'Review social media privacy settings quarterly', detail: 'Set a calendar reminder. Platforms frequently reset or change defaults — regular audits take only 5 minutes.' },
      { title: 'Read breach notifications — act on them', detail: 'Sign up for HaveIBeenPwned.com alerts. When breached: rotate the password, check linked accounts, and review recent activity.' },
    ],
  },
]

const catScores = computed(() => computeCategoryScores(categories.value, answers.value))
const total = computed(() => computeOverallScore(catScores.value))
const tier = computed(() => getTier(total.value))

const strongest = computed(() => catScores.value.length ? catScores.value.reduce((a, b) => (a.score > b.score ? a : b)) : null)
const weakest = computed(() => catScores.value.length ? catScores.value.reduce((a, b) => (a.score < b.score ? a : b)) : null)
const percentile = computed(() => (total.value >= 80 ? '10' : total.value >= 60 ? '30' : total.value >= 40 ? '55' : '80'))

const todayLabel = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

const ringScore = ref(0)
onMounted(() => {
  setTimeout(() => { ringScore.value = total.value }, 100)
})
watch(total, val => { ringScore.value = val })

const ringR = 80, ringCx = 100, ringCy = 100
const ringCirc = 2 * Math.PI * ringR
const ringOffset = computed(() => ringCirc - (ringScore.value / 100) * ringCirc)
const ringTier = computed(() => getTier(ringScore.value))

const barWidths = ref([])
onMounted(() => {
  setTimeout(() => { barWidths.value = catScores.value.map(c => c.score) }, 150)
})
watch(catScores, scores => { barWidths.value = scores.map(c => c.score) })
</script>

<template>
  <div style="max-width: 920px; margin: 0 auto; padding: 40px 24px 80px;">
    <!-- Header -->
    <div style="margin-bottom: 40px;">
      <p style="font-size: 13px; color: #94A3B8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px;">
        AI-Generated Privacy Profile
      </p>
      <h1 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 32px; font-weight: 800; color: #1E293B; letter-spacing: -0.7px; margin-bottom: 6px;">
        Your Privacy Report
      </h1>
      <p style="font-size: 15px; color: #64748B;">
        {{ hasAnswers ? 'Based on your survey responses — generated ' : 'Sample report — ' }}{{ todayLabel }}
      </p>
      <div v-if="!hasAnswers" style="display: inline-flex; margin-top: 10px; padding: 6px 14px; border-radius: 8px; background: #FFFBEB; border: 1px solid #FDE68A; color: #92400E; font-size: 13px; font-weight: 500;">
        ⚠ This is a sample profile.
        <button @click="router.push({ name: 'survey' })" style="margin-left: 6px; color: #4F46E5; background: none; border: none; cursor: pointer; font-weight: 600; padding: 0; font-size: 13px;">
          Take the real assessment →
        </button>
      </div>
    </div>

    <div v-if="catScores.length === 0" style="text-align: center; padding: 60px 0; color: #94A3B8;">
      No survey categories are configured yet.
    </div>

    <template v-else>
      <!-- Score + tier -->
      <div style="display: grid; grid-template-columns: auto 1fr; gap: 32px; margin-bottom: 36px; background: white; border-radius: 24px; padding: 36px; border: 1px solid #E0E7FF; box-shadow: 0 4px 24px rgba(0,0,0,0.06); align-items: center;">
        <div style="position: relative; width: 200px; height: 200px; flex-shrink: 0;">
          <svg width="200" height="200" viewBox="0 0 200 200">
            <defs>
              <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#4F46E5" />
                <stop offset="100%" stop-color="#7C3AED" />
              </linearGradient>
            </defs>
            <circle :cx="ringCx" :cy="ringCy" :r="ringR" fill="none" stroke="#E0E7FF" stroke-width="14" />
            <circle
              :cx="ringCx" :cy="ringCy" :r="ringR" fill="none"
              stroke="url(#ringGrad)" stroke-width="14"
              stroke-linecap="round"
              :stroke-dasharray="ringCirc"
              :stroke-dashoffset="ringOffset"
              :transform="`rotate(-90 ${ringCx} ${ringCy})`"
              style="transition: stroke-dashoffset 1.4s cubic-bezier(0.4, 0, 0.2, 1);"
            />
            <text :x="ringCx" :y="ringCy - 8" text-anchor="middle" font-size="38" font-weight="800" fill="#1E293B" font-family="'Plus Jakarta Sans', sans-serif">{{ ringScore }}</text>
            <text :x="ringCx" :y="ringCy + 12" text-anchor="middle" font-size="13" fill="#94A3B8" font-family="Inter, sans-serif">out of 100</text>
            <text :x="ringCx" :y="ringCy + 32" text-anchor="middle" font-size="11" font-weight="600" :fill="ringTier.color" font-family="Inter, sans-serif">{{ ringTier.name }}</text>
          </svg>
        </div>
        <div>
          <div :style="{ display: 'inline-flex', padding: '5px 16px', borderRadius: '20px', background: tier.bg, color: tier.color, fontSize: '14px', fontWeight: 700, marginBottom: '14px' }">
            {{ tier.name }}
          </div>
          <h2 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 26px; font-weight: 800; color: #1E293B; letter-spacing: -0.5px; margin-bottom: 10px;">
            Score: {{ total }}/100
          </h2>
          <p style="font-size: 15px; line-height: 1.65; color: #64748B; max-width: 480px; margin-bottom: 24px;">
            {{ tier.desc }}
          </p>
          <div style="display: flex; gap: 24px; flex-wrap: wrap;">
            <div>
              <p style="font-size: 11px; color: #94A3B8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 3px;">Strongest area</p>
              <p style="font-size: 14px; font-weight: 700; color: #059669;">{{ strongest?.category }}</p>
            </div>
            <div>
              <p style="font-size: 11px; color: #94A3B8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 3px;">Needs most work</p>
              <p style="font-size: 14px; font-weight: 700; color: #DC2626;">{{ weakest?.category }}</p>
            </div>
            <div>
              <p style="font-size: 11px; color: #94A3B8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 3px;">Peer percentile</p>
              <p style="font-size: 14px; font-weight: 700; color: #4F46E5;">Top {{ percentile }}%</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Category scores -->
      <div style="background: white; border-radius: 24px; padding: 32px; border: 1px solid #E0E7FF; box-shadow: 0 2px 12px rgba(0,0,0,0.04); margin-bottom: 28px;">
        <h2 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 800; color: #1E293B; letter-spacing: -0.4px; margin-bottom: 24px;">
          Score by Category
        </h2>
        <div style="display: flex; flex-direction: column; gap: 18px;">
          <div v-for="(cat, i) in catScores" :key="cat.id">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 16px;">{{ cat.icon }}</span>
                <span style="font-size: 14px; font-weight: 600; color: #1E293B;">{{ cat.category }}</span>
              </div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <span :style="{ fontSize: '12px', padding: '2px 10px', borderRadius: '20px', background: cat.bg, color: cat.color, fontWeight: 600 }">{{ cat.label }}</span>
                <span :style="{ fontSize: '14px', fontWeight: 700, color: cat.color, minWidth: '36px', textAlign: 'right' }">{{ cat.score }}%</span>
              </div>
            </div>
            <div style="height: 8px; background: #F1F5F9; border-radius: 99px; overflow: hidden;">
              <div :style="{ height: '100%', width: (barWidths[i] ?? 0) + '%', background: cat.color, borderRadius: '99px', transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)' }"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recommendations -->
      <div style="margin-bottom: 36px;">
        <h2 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 800; color: #1E293B; letter-spacing: -0.4px; margin-bottom: 20px;">
          Your Personalized Action Plan
        </h2>
        <div style="display: flex; flex-direction: column; gap: 20px;">
          <div v-for="group in RECOMMENDATIONS" :key="group.category" style="background: white; border-radius: 20px; border: 1px solid #E0E7FF; overflow: hidden; box-shadow: 0 1px 6px rgba(0,0,0,0.04);">
            <div :style="{ padding: '14px 24px', background: group.bg, borderBottom: '1px solid #E0E7FF', display: 'flex', alignItems: 'center', gap: '10px' }">
              <div :style="{ width: '8px', height: '8px', borderRadius: '50%', background: group.color }"></div>
              <span :style="{ fontSize: '12px', fontWeight: 700, color: group.color, textTransform: 'uppercase', letterSpacing: '0.7px' }">{{ group.category }}</span>
            </div>
            <div style="padding: 8px 0;">
              <div v-for="(item, ii) in group.items" :key="item.title" :style="{ padding: '16px 24px', borderBottom: ii < group.items.length - 1 ? '1px solid #F1F5F9' : 'none' }">
                <h4 style="font-size: 15px; font-weight: 600; color: #1E293B; margin-bottom: 5px;">{{ item.title }}</h4>
                <p style="font-size: 13px; color: #64748B; line-height: 1.6;">{{ item.detail }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
        <button @click="router.push({ name: 'dashboard' })" style="padding: 13px 28px; border-radius: 12px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; font-weight: 700; font-size: 15px; border: none; cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif; box-shadow: 0 4px 20px rgba(79, 70, 229, 0.3);">
          Explore Full Dashboard →
        </button>
        <button @click="router.push({ name: 'survey' })" style="padding: 13px 24px; border-radius: 12px; background: white; color: #64748B; font-weight: 600; font-size: 14px; border: 1.5px solid #E0E7FF; cursor: pointer; font-family: Inter, sans-serif;">
          Retake Assessment
        </button>
      </div>
    </template>
  </div>
</template>