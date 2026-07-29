<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSurveyStore } from '../stores/survey'
import { useQuestionsStore } from '../stores/questions'
import { useSubmissionsStore } from '../stores/submissions'
import { useAuthStore } from '../stores/auth'
import { computeCategoryScores, computeOverallScore, getTier } from '../utils/scoring'

const router = useRouter()
const surveyStore = useSurveyStore()
const questionsStore = useQuestionsStore()
const submissionsStore = useSubmissionsStore()
const auth = useAuthStore()

onMounted(() => {
  questionsStore.load()
})

const categories = computed(() => questionsStore.categories)

const step = ref(0)
const answers = reactive({})
const stepExiting = ref(false)

const currentStep = computed(() => categories.value[step.value] ?? { category: '', color: '#4F46E5', bg: '#EEF2FF', questions: [] })
const totalQuestions = computed(() => categories.value.reduce((n, c) => n + c.questions.length, 0))
const answeredCount = computed(() => Object.keys(answers).length)
const stepAnswered = computed(() => currentStep.value.questions.every(q => answers[q.id] !== undefined))
const progress = computed(() => (totalQuestions.value === 0 ? 0 : (answeredCount.value / totalQuestions.value) * 100))

function questionNumber(catIndex, qIndex) {
  let count = 0
  for (let i = 0; i < catIndex; i++) count += categories.value[i].questions.length
  return count + qIndex + 1
}

function selectOption(questionId, optionIndex) {
  answers[questionId] = 3 - optionIndex
}

function goNext() {
  if (!stepAnswered.value) return
  if (step.value < categories.value.length - 1) {
    stepExiting.value = true
    setTimeout(() => {
      step.value += 1
      stepExiting.value = false
      window.scrollTo({ top: 64, behavior: 'smooth' })
    }, 200)
  } else {
    finish()
  }
}

function goBack() {
  if (step.value > 0) {
    stepExiting.value = true
    setTimeout(() => {
      step.value -= 1
      stepExiting.value = false
    }, 200)
  } else {
    router.push({ name: 'landing' })
  }
}

function finish() {
  const finalAnswers = { ...answers }
  surveyStore.setAnswers(finalAnswers)

  const catScores = computeCategoryScores(categories.value, finalAnswers)
  const overall = computeOverallScore(catScores)
  const tier = getTier(overall)

  submissionsStore.addSubmission({
    userName: auth.currentUser?.name ?? 'Guest',
    userEmail: auth.currentUser?.email ?? 'anonymous',
    answers: finalAnswers,
    categoryScores: catScores.map(c => ({ id: c.id, category: c.category, score: c.score })),
    overallScore: overall,
    tier: tier.name,
  })

  router.push({ name: 'profile' })
}
</script>

<template>
  <div style="max-width: 760px; margin: 0 auto; padding: 32px 24px 80px;">
    <div v-if="categories.length === 0" style="text-align: center; padding: 60px 0; color: #94A3B8;">
      No survey questions are configured yet.
    </div>

    <template v-else>
      <!-- Header -->
      <div style="margin-bottom: 36px;">
        <p style="font-size: 13px; color: #94A3B8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px;">
          Privacy Assessment
        </p>
        <h1 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 28px; font-weight: 800; color: #1E293B; letter-spacing: -0.6px; margin-bottom: 20px;">
          {{ currentStep.category }}
        </h1>

        <!-- Step progress dots -->
        <div style="display: flex; gap: 8px; margin-bottom: 20px; align-items: center; flex-wrap: wrap;">
          <template v-for="(s, i) in categories" :key="s.id">
            <div style="display: flex; align-items: center; gap: 8px;">
              <div
                :style="{
                  width: i === step ? '32px' : '28px', height: '28px',
                  borderRadius: '8px',
                  background: i < step ? '#4F46E5' : i === step ? 'linear-gradient(135deg, #4F46E5, #7C3AED)' : 'white',
                  border: i < step ? 'none' : i === step ? 'none' : '1.5px solid #E0E7FF',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.3s ease',
                  boxShadow: i === step ? '0 2px 12px rgba(79, 70, 229, 0.3)' : 'none',
                }"
              >
                <svg v-if="i < step" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span v-else :style="{ fontSize: '11px', fontWeight: 700, color: i === step ? 'white' : '#94A3B8' }">{{ i + 1 }}</span>
              </div>
              <div
                v-if="i < categories.length - 1"
                :style="{ width: '24px', height: '2px', borderRadius: '1px', background: i < step ? '#4F46E5' : '#E0E7FF', transition: 'background 0.3s ease' }"
              ></div>
            </div>
          </template>
          <span style="margin-left: 8px; font-size: 13px; color: #94A3B8; font-weight: 500;">
            Step {{ step + 1 }} of {{ categories.length }}
          </span>
        </div>

        <!-- Progress bar -->
        <div style="height: 6px; background: #E0E7FF; border-radius: 99px; overflow: hidden;">
          <div :style="{ height: '100%', width: progress + '%', background: 'linear-gradient(90deg, #4F46E5, #7C3AED)', borderRadius: '99px', transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }"></div>
        </div>
        <p style="font-size: 12px; color: #94A3B8; margin-top: 8px;">
          {{ answeredCount }} of {{ totalQuestions }} questions answered
        </p>
      </div>

      <!-- Questions -->
      <div :class="stepExiting ? 'page-exit' : 'page-enter'" style="display: flex; flex-direction: column; gap: 28px;">
        <div v-for="(q, qi) in currentStep.questions" :key="q.id" style="background: white; border-radius: 20px; padding: 28px 28px 24px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
          <div style="display: flex; gap: 12px; align-items: flex-start; margin-bottom: 20px;">
            <div :style="{ width: '28px', height: '28px', borderRadius: '8px', flexShrink: 0, background: currentStep.bg, color: currentStep.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, marginTop: '1px' }">
              {{ questionNumber(step, qi) }}
            </div>
            <h3 style="font-size: 16px; font-weight: 600; color: #1E293B; line-height: 1.4; margin: 0;">
              {{ q.text }}
            </h3>
          </div>

          <div style="display: flex; flex-direction: column; gap: 10px;">
            <button
              v-for="(opt, oi) in q.options"
              :key="oi"
              @click="selectOption(q.id, oi)"
              :style="{
                width: '100%', textAlign: 'left',
                padding: '14px 16px',
                borderRadius: '12px',
                border: answers[q.id] === 3 - oi ? `2px solid ${currentStep.color}` : '1.5px solid #E0E7FF',
                background: answers[q.id] === 3 - oi ? currentStep.bg : 'white',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex', alignItems: 'center', gap: '12px',
              }"
            >
              <div
                :style="{
                  width: '18px', height: '18px', borderRadius: '50%', flexShrink: 0,
                  border: answers[q.id] === 3 - oi ? `5px solid ${currentStep.color}` : '2px solid #CBD5E1',
                  background: 'white',
                  transition: 'all 0.15s ease',
                }"
              ></div>
              <span :style="{ fontSize: '14px', lineHeight: 1.4, color: answers[q.id] === 3 - oi ? '#1E293B' : '#64748B', fontWeight: answers[q.id] === 3 - oi ? 500 : 400 }">
                {{ opt }}
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 36px;">
        <button @click="goBack" style="padding: 11px 22px; border-radius: 10px; background: white; border: 1.5px solid #E0E7FF; color: #64748B; font-weight: 600; font-size: 14px; cursor: pointer; font-family: Inter, sans-serif; display: flex; align-items: center; gap: 8px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          {{ step === 0 ? 'Back to Home' : 'Previous' }}
        </button>

        <div style="display: flex; align-items: center; gap: 12px;">
          <span v-if="!stepAnswered" style="font-size: 13px; color: #94A3B8;">Answer all questions to continue</span>
          <button
            @click="goNext"
            :disabled="!stepAnswered"
            :style="{
              padding: '12px 28px', borderRadius: '10px',
              background: stepAnswered ? 'linear-gradient(135deg, #EA580C, #F97316)' : '#FFEDD5',
              color: stepAnswered ? 'white' : '#94A3B8',
              fontWeight: 700, fontSize: '14px', border: 'none',
              cursor: stepAnswered ? 'pointer' : 'not-allowed',
              fontFamily: 'Inter, sans-serif',
              boxShadow: stepAnswered ? '0 4px 16px rgba(79, 70, 229, 0.3)' : 'none',
              transition: 'all 0.2s ease',
            }"
          >
            {{ step === categories.length - 1 ? 'Generate My Profile →' : 'Next Step →' }}
          </button>
        </div>
      </div>
    </template>
  </div>
</template>