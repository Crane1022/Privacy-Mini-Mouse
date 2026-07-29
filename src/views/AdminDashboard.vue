<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSubmissionsStore } from '../stores/submissions'

const submissionsStore = useSubmissionsStore()
onMounted(() => submissionsStore.load())

const submissions = computed(() => submissionsStore.submissions)
const search = ref('')
const selected = ref(null)

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return submissions.value
  return submissions.value.filter(s =>
    s.userName.toLowerCase().includes(q) || s.userEmail.toLowerCase().includes(q)
  )
})

const totalSubmissions = computed(() => submissions.value.length)
const avgScore = computed(() => {
  if (!submissions.value.length) return 0
  return Math.round(submissions.value.reduce((sum, s) => sum + s.overallScore, 0) / submissions.value.length)
})
const uniqueUsers = computed(() => new Set(submissions.value.map(s => s.userEmail)).size)

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function viewDetail(sub) {
  selected.value = sub
}

function closeDetail() {
  selected.value = null
}

function removeSubmission(id) {
  if (confirm('Delete this submission? This cannot be undone.')) {
    submissionsStore.deleteSubmission(id)
    if (selected.value?.id === id) selected.value = null
  }
}

function exportCsv() {
  const catNames = [...new Set(submissions.value.flatMap(s => s.categoryScores.map(c => c.category)))]
  const header = ['Name', 'Email', 'Completed At', 'Overall Score', 'Tier', ...catNames]
  const rows = submissions.value.map(s => {
    const catMap = Object.fromEntries(s.categoryScores.map(c => [c.category, c.score]))
    return [
      s.userName, s.userEmail, formatDate(s.completedAt), s.overallScore, s.tier,
      ...catNames.map(name => catMap[name] ?? ''),
    ]
  })
  const csv = [header, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `privacy-survey-results-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function exportJson() {
  const blob = new Blob([JSON.stringify(submissions.value, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `privacy-survey-results-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
</script>

<template>
   <div class="admin-dashboard-page">
    <div style="max-width: 1160px; margin: 0 auto; padding: 40px 24px 80px;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; flex-wrap: wrap; gap: 16px;">
        <div>
          <p style="font-size: 13px; color: #94A3B8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px;">Admin</p>
          <h1 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 32px; font-weight: 800; color: #1E293B; letter-spacing: -0.7px;">
            User Results Dashboard
          </h1>
        </div>
        <div style="display: flex; gap: 10px;">
          <button @click="exportCsv" style="padding: 10px 18px; border-radius: 10px; background: white; border: 1.5px solid #E0E7FF; color: #4F46E5; font-weight: 600; font-size: 13px; cursor: pointer; font-family: Inter, sans-serif;">
            Export CSV
          </button>
          <button @click="exportJson" style="padding: 10px 18px; border-radius: 10px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; font-weight: 600; font-size: 13px; border: none; cursor: pointer; font-family: Inter, sans-serif;">
            Export JSON
          </button>
        </div>
      </div>

      <!-- Summary cards -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 28px;">
        <div style="background: white; border-radius: 18px; padding: 20px 22px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
          <p style="font-size: 11px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 10px;">Total Submissions</p>
          <p style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 24px; font-weight: 800; color: #4F46E5;">{{ totalSubmissions }}</p>
        </div>
        <div style="background: white; border-radius: 18px; padding: 20px 22px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
          <p style="font-size: 11px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 10px;">Unique Users</p>
          <p style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 24px; font-weight: 800; color: #7C3AED;">{{ uniqueUsers }}</p>
        </div>
        <div style="background: white; border-radius: 18px; padding: 20px 22px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04);">
          <p style="font-size: 11px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 10px;">Average Score</p>
          <p style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 24px; font-weight: 800; color: #059669;">{{ avgScore }}/100</p>
        </div>
      </div>

      <!-- Search -->
      <input
        v-model="search"
        type="text"
        placeholder="Search by name or email…"
        style="width: 100%; max-width: 320px; padding: 10px 14px; border-radius: 10px; border: 1.5px solid #E0E7FF; font-size: 14px; font-family: Inter, sans-serif; outline: none; margin-bottom: 20px; background: white;"
      />

      <!-- Table -->
      <div style="background: white; border-radius: 20px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04); overflow: hidden;">
        <div v-if="filtered.length === 0" style="padding: 48px 24px; text-align: center; color: #94A3B8; font-size: 14px;">
          No submissions {{ search ? 'match your search' : 'yet' }}.
        </div>
        <table v-else style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #F8FAFF; border-bottom: 1px solid #E0E7FF;">
              <th style="text-align: left; padding: 12px 20px; font-size: 12px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.5px;">User</th>
              <th style="text-align: left; padding: 12px 20px; font-size: 12px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.5px;">Completed</th>
              <th style="text-align: left; padding: 12px 20px; font-size: 12px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.5px;">Score</th>
              <th style="text-align: left; padding: 12px 20px; font-size: 12px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.5px;">Tier</th>
              <th style="text-align: right; padding: 12px 20px; font-size: 12px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.5px;">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="sub in filtered" :key="sub.id" style="border-bottom: 1px solid #F1F5F9;">
              <td style="padding: 14px 20px;">
                <p style="font-size: 14px; font-weight: 600; color: #1E293B;">{{ sub.userName }}</p>
                <p style="font-size: 12px; color: #94A3B8;">{{ sub.userEmail }}</p>
              </td>
              <td style="padding: 14px 20px; font-size: 13px; color: #64748B;">{{ formatDate(sub.completedAt) }}</td>
              <td style="padding: 14px 20px; font-size: 14px; font-weight: 700; color: #4F46E5;">{{ sub.overallScore }}/100</td>
              <td style="padding: 14px 20px;">
                <span style="font-size: 12px; padding: 3px 10px; border-radius: 20px; background: #EEF2FF; color: #4F46E5; font-weight: 600;">{{ sub.tier }}</span>
              </td>
              <td style="padding: 14px 20px; text-align: right; white-space: nowrap;">
                <button @click="viewDetail(sub)" style="padding: 6px 12px; border-radius: 8px; background: white; border: 1.5px solid #E0E7FF; color: #4F46E5; font-weight: 600; font-size: 12px; cursor: pointer; font-family: Inter, sans-serif; margin-right: 6px;">
                  View
                </button>
                <button @click="removeSubmission(sub.id)" style="padding: 6px 12px; border-radius: 8px; background: white; border: 1.5px solid #FEE2E2; color: #DC2626; font-weight: 600; font-size: 12px; cursor: pointer; font-family: Inter, sans-serif;">
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Detail modal -->
    <div
      v-if="selected"
      style="position: fixed; inset: 0; z-index: 100; background: rgba(30, 41, 59, 0.45); display: flex; align-items: center; justify-content: center; padding: 24px;"
      @click.self="closeDetail"
    >
      <div style="width: 100%; max-width: 480px; max-height: 80vh; overflow-y: auto; background: white; border-radius: 20px; padding: 28px 26px; box-shadow: 0 24px 60px rgba(0,0,0,0.25);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px;">
          <div>
            <h3 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 800; color: #1E293B; margin-bottom: 4px;">
              {{ selected.userName }}
            </h3>
            <p style="font-size: 13px; color: #94A3B8;">{{ selected.userEmail }} · {{ formatDate(selected.completedAt) }}</p>
          </div>
          <button @click="closeDetail" style="background: none; border: none; cursor: pointer; color: #94A3B8; padding: 4px;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div style="display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 14px; background: #EEF2FF; margin-bottom: 20px;">
          <p style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 26px; font-weight: 800; color: #4F46E5;">{{ selected.overallScore }}</p>
          <div>
            <p style="font-size: 13px; font-weight: 700; color: #1E293B;">{{ selected.tier }}</p>
            <p style="font-size: 12px; color: #64748B;">Overall score out of 100</p>
          </div>
        </div>

        <p style="font-size: 12px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 12px;">Category Scores</p>
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <div v-for="c in selected.categoryScores" :key="c.id">
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="font-size: 13px; font-weight: 500; color: #1E293B;">{{ c.category }}</span>
              <span style="font-size: 13px; font-weight: 700; color: #4F46E5;">{{ c.score }}%</span>
            </div>
            <div style="height: 6px; background: #F1F5F9; border-radius: 99px; overflow: hidden;">
              <div :style="{ height: '100%', width: c.score + '%', background: '#4F46E5', borderRadius: '99px' }"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>