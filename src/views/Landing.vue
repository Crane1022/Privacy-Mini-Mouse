<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
function navigate(name) {
  router.push({ name })
}

const stats = [
  { value: '14,200+', label: 'Assessments completed' },
  { value: '94%', label: 'AI accuracy rate' },
  { value: '3', label: 'Privacy categories' },
  { value: '< 8 min', label: 'Average completion' },
]

const howItWorks = [
  { step: '01', title: 'Take the Survey', desc: '10 questions about your real habits across 5 privacy domains. Multiple-choice, no essays required.', icon: 'clipboard' },
  { step: '02', title: 'AI Generates Your Profile', desc: 'Our model scores each domain and assigns you a privacy tier with detailed behavioral analysis.', icon: 'sparkles' },
  { step: '03', title: 'Explore Your Dashboard', desc: 'Interactive charts show your scores, peer comparisons, and exactly where to focus your attention.', icon: 'chart' },
]

const features = [
  { icon: 'clipboard', title: 'Smart Survey', desc: '10 targeted questions across password hygiene, social media, app permissions, browsing habits, and privacy literacy.', color: '#4F46E5', bg: '#EEF2FF' },
  { icon: 'sparkles', title: 'AI-Powered Analysis', desc: 'Claude 3 analyzes your responses to generate a personalized privacy profile with tier classification and risk areas.', color: '#7C3AED', bg: '#F5F3FF' },
  { icon: 'chart', title: 'Visual Dashboard', desc: 'Radar charts, peer comparisons, and trend analysis make your privacy behavior instantly understandable.', color: '#2563EB', bg: '#EFF6FF' },
  { icon: 'lightbulb', title: 'Actionable Insights', desc: 'Receive prioritized, specific recommendations to close your most critical privacy gaps right now.', color: '#10B981', bg: '#ECFDF5' },
]

const categories = [
  { label: 'Password Security', score: 72, color: '#4F46E5' },
  { label: 'Social Privacy', score: 58, color: '#7C3AED' },
  { label: 'App Permissions', score: 45, color: '#EF4444' },
  { label: 'Browsing Habits', score: 65, color: '#2563EB' },
  { label: 'Privacy Knowledge', score: 80, color: '#10B981' },
]

const tiers = [
  { name: 'Privacy Novice', range: '0–39', color: '#EF4444', bg: '#FEF2F2' },
  { name: 'Privacy Cautious', range: '40–59', color: '#F59E0B', bg: '#FFFBEB' },
  { name: 'Privacy Aware', range: '60–79', color: '#2563EB', bg: '#EFF6FF' },
  { name: 'Privacy Champion', range: '80–100', color: '#10B981', bg: '#ECFDF5' },
]

// Mini score ring geometry (score 68/100)
const ringScore = 68
const ringR = 52
const ringCx = 64
const ringCy = 64
const ringCirc = 2 * Math.PI * ringR
const ringOffset = ringCirc - (ringScore / 100) * ringCirc
</script>

<template>
  <div style="max-width: 1200px; margin: 0 auto; padding: 0 24px 80px;">
    <!-- Hero -->
    <section style="padding-top: 72px; padding-bottom: 80px; display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: center;">
      <div>
        <div style="display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 20px; background: #ECFDF5; color: #059669; font-size: 13px; font-weight: 600;">
          <span style="width: 7px; height: 7px; border-radius: 50%; background: #10B981; flex-shrink: 0;"></span>
          AI-Powered Privacy Intelligence
        </div>
        <h1 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 52px; font-weight: 800; line-height: 1.1; color: #1E293B; margin-top: 20px; margin-bottom: 22px; letter-spacing: -1.5px;">
          How private is your<br />
          <span style="background: linear-gradient(135deg, #4F46E5, #7C3AED); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
            digital life?
          </span>
        </h1>
        <p style="font-size: 18px; line-height: 1.7; color: #64748B; margin-bottom: 36px; max-width: 460px;">
          Take an 8-minute privacy assessment and receive an AI-generated profile of your online privacy behavior — with a personalized roadmap to improve it.
        </p>
        <div style="display: flex; gap: 12px; align-items: center;">
          <button
            @click="navigate('survey')"
            style="display: flex; align-items: center; gap: 8px; padding: 13px 24px; border-radius: 12px; background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%); color: white; font-weight: 700; font-size: 15px; border: none; cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif; box-shadow: 0 4px 20px rgba(79, 70, 229, 0.35); letter-spacing: -0.2px;"
          >
            Start Free Assessment
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </button>
          <button
            @click="navigate('dashboard')"
            style="padding: 12px 22px; border-radius: 12px; background: white; color: #4F46E5; font-weight: 600; font-size: 15px; border: 1.5px solid #E0E7FF; cursor: pointer; font-family: Inter, sans-serif;"
          >
            View Sample Report
          </button>
        </div>
      </div>

      <!-- Floating preview card -->
      <div style="display: flex; justify-content: center;">
        <div class="float-card" style="width: 320px; background: white; border-radius: 24px; padding: 28px; box-shadow: 0 24px 80px rgba(79, 70, 229, 0.14), 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #E0E7FF;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
            <div>
              <p style="font-size: 12px; font-weight: 600; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.8px;">Privacy Score</p>
              <p style="font-size: 13px; color: #64748B; margin-top: 2px;">Sample Report · Emma T.</p>
            </div>
            <div style="padding: 4px 12px; border-radius: 20px; background: #EFF6FF; color: #2563EB; font-size: 12px; font-weight: 700;">
              Privacy Aware
            </div>
          </div>

          <div style="display: flex; justify-content: center; margin-bottom: 24px;">
            <div style="position: relative; width: 128px; height: 128px;">
              <svg width="128" height="128" viewBox="0 0 128 128">
                <defs>
                  <linearGradient id="heroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#4F46E5" />
                    <stop offset="100%" stop-color="#7C3AED" />
                  </linearGradient>
                </defs>
                <circle :cx="ringCx" :cy="ringCy" :r="ringR" fill="none" stroke="#E0E7FF" stroke-width="10" />
                <circle
                  :cx="ringCx" :cy="ringCy" :r="ringR" fill="none"
                  stroke="url(#heroGrad)" stroke-width="10"
                  stroke-linecap="round"
                  :stroke-dasharray="ringCirc"
                  :stroke-dashoffset="ringOffset"
                  :transform="`rotate(-90 ${ringCx} ${ringCy})`"
                />
                <text :x="ringCx" :y="ringCy - 6" text-anchor="middle" font-size="28" font-weight="800" fill="#1E293B" font-family="'Plus Jakarta Sans', sans-serif">{{ ringScore }}</text>
                <text :x="ringCx" :y="ringCy + 13" text-anchor="middle" font-size="11" fill="#94A3B8" font-family="Inter, sans-serif">/100</text>
              </svg>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div v-for="cat in categories" :key="cat.label">
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                <span style="font-size: 12px; font-weight: 500; color: #64748B;">{{ cat.label }}</span>
                <span :style="{ fontSize: '12px', fontWeight: 700, color: cat.color }">{{ cat.score }}%</span>
              </div>
              <div style="height: 6px; border-radius: 99px; background: #F1F5F9; overflow: hidden;">
                <div :style="{ height: '100%', width: cat.score + '%', borderRadius: '99px', background: cat.color, transition: 'width 1s ease' }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats strip -->
    <section style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 80px;">
      <div v-for="s in stats" :key="s.label" style="background: white; border-radius: 16px; padding: 20px 24px; border: 1px solid #E0E7FF; box-shadow: 0 1px 4px rgba(0,0,0,0.04);">
        <p style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 28px; font-weight: 800; color: #1E293B; letter-spacing: -0.8px;">{{ s.value }}</p>
        <p style="font-size: 13px; color: #94A3B8; margin-top: 4px; font-weight: 500;">{{ s.label }}</p>
      </div>
    </section>

    <!-- How it works -->
    <section style="margin-bottom: 80px;">
      <div style="text-align: center;">
        <div style="display: inline-flex; padding: 4px 14px; border-radius: 20px; background: #EEF2FF; color: #4F46E5; font-size: 12px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 14px;">Process</div>
        <h2 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 34px; font-weight: 800; color: #1E293B; letter-spacing: -0.8px; margin-bottom: 12px;">How it works</h2>
        <p style="font-size: 16px; color: #64748B; max-width: 480px; margin: 0 auto;">Three steps from start to a complete privacy picture.</p>
      </div>
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 40px;">
        <div v-for="item in howItWorks" :key="item.step" style="background: white; border-radius: 20px; padding: 28px 28px 32px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04); position: relative; overflow: hidden;">
          <div style="position: absolute; top: 16px; right: 20px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 48px; font-weight: 800; color: #F5F7FF; line-height: 1; user-select: none;">{{ item.step }}</div>
          <div style="width: 44px; height: 44px; border-radius: 12px; background: #EEF2FF; display: flex; align-items: center; justify-content: center; margin-bottom: 16px;">
            <span style="color: #4F46E5;">
              <svg v-if="item.icon === 'clipboard'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>
              <svg v-else-if="item.icon === 'sparkles'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"/></svg>
              <svg v-else-if="item.icon === 'chart'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            </span>
          </div>
          <h3 style="font-size: 17px; font-weight: 700; color: #1E293B; margin-bottom: 8px; font-family: 'Plus Jakarta Sans', sans-serif;">{{ item.title }}</h3>
          <p style="font-size: 14px; line-height: 1.65; color: #64748B;">{{ item.desc }}</p>
        </div>
      </div>
    </section>

    <!-- Features grid -->
    <section style="margin-bottom: 80px;">
      <div style="text-align: center;">
        <div style="display: inline-flex; padding: 4px 14px; border-radius: 20px; background: #EEF2FF; color: #4F46E5; font-size: 12px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 14px;">Features</div>
        <h2 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 34px; font-weight: 800; color: #1E293B; letter-spacing: -0.8px; margin-bottom: 12px;">Everything in one place</h2>
        <p style="font-size: 16px; color: #64748B; max-width: 480px; margin: 0 auto;">A complete privacy intelligence system built for researchers, students, and curious users.</p>
      </div>
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-top: 40px;">
        <div v-for="f in features" :key="f.title" style="background: white; border-radius: 20px; padding: 28px 32px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04); display: flex; gap: 20px; align-items: flex-start;">
          <div :style="{ width: '48px', height: '48px', borderRadius: '14px', background: f.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }">
            <span :style="{ color: f.color }">
              <svg v-if="f.icon === 'clipboard'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>
              <svg v-else-if="f.icon === 'sparkles'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"/></svg>
              <svg v-else-if="f.icon === 'chart'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
              <svg v-else-if="f.icon === 'lightbulb'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="9" y1="18" x2="15" y2="18"/><line x1="10" y1="22" x2="14" y2="22"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>
            </span>
          </div>
          <div>
            <h3 style="font-size: 16px; font-weight: 700; color: #1E293B; margin-bottom: 6px; font-family: 'Plus Jakarta Sans', sans-serif;">{{ f.title }}</h3>
            <p style="font-size: 14px; line-height: 1.65; color: #64748B;">{{ f.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Privacy tiers -->
    <section style="margin-bottom: 80px;">
      <div style="text-align: center;">
        <div style="display: inline-flex; padding: 4px 14px; border-radius: 20px; background: #EEF2FF; color: #4F46E5; font-size: 12px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 14px;">Classification</div>
        <h2 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 34px; font-weight: 800; color: #1E293B; letter-spacing: -0.8px; margin-bottom: 12px;">Your privacy tier</h2>
        <p style="font-size: 16px; color: #64748B; max-width: 480px; margin: 0 auto;">After completing the assessment, you'll be placed into one of four evidence-based privacy tiers.</p>
      </div>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 40px;">
        <div v-for="t in tiers" :key="t.name" :style="{ background: 'white', borderRadius: '16px', padding: '22px 20px', border: `1.5px solid ${t.color}22`, boxShadow: '0 1px 6px rgba(0,0,0,0.04)', textAlign: 'center' }">
          <div :style="{ display: 'inline-flex', padding: '4px 12px', borderRadius: '20px', background: t.bg, color: t.color, fontSize: '12px', fontWeight: 700, marginBottom: '10px' }">{{ t.name }}</div>
          <p :style="{ fontSize: '22px', fontWeight: 800, color: t.color, fontFamily: `'Plus Jakarta Sans', sans-serif`, letterSpacing: '-0.5px' }">{{ t.range }}</p>
          <p style="font-size: 12px; color: #94A3B8; margin-top: 4px;">Score range</p>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section style="background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%); border-radius: 28px; padding: 56px 64px; text-align: center; box-shadow: 0 24px 60px rgba(79, 70, 229, 0.3);">
      <p style="font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 16px;">Free · Anonymous · Instant results</p>
      <h2 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 38px; font-weight: 800; color: white; letter-spacing: -1px; margin-bottom: 16px; line-height: 1.15;">
        Ready to know your privacy score?
      </h2>
      <p style="font-size: 16px; color: rgba(255,255,255,0.75); margin: 0 auto 32px; max-width: 440px;">
        Join 14,000+ users who've already taken control of their digital privacy.
      </p>
      <button
        @click="navigate('survey')"
        style="padding: 14px 32px; border-radius: 14px; background: white; color: #4F46E5; font-weight: 700; font-size: 16px; border: none; cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif; box-shadow: 0 4px 20px rgba(0,0,0,0.15); letter-spacing: -0.2px;"
      >
        Start Your Assessment →
      </button>
    </section>
  </div>
</template>
