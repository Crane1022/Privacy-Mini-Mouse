<!-- AdminQuestions.vue -->
<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { useQuestionsStore } from '../stores/questions'

const questionsStore = useQuestionsStore()
onMounted(() => {
  questionsStore.load()
  if (questionsStore.categories.length === 0) {
    console.warn('[AdminQuestions] Loaded with 0 categories. localStorage "privacyiq_questions":', localStorage.getItem('privacyiq_questions'))
  }
})

const categories = computed(() => questionsStore.categories)

// New category form
const showNewCategory = ref(false)
const newCategory = reactive({ category: '', short: '', icon: '📋', color: '#4F46E5', bg: '#EEF2FF' })

function submitNewCategory() {
  if (!newCategory.category.trim()) return
  questionsStore.addCategory({ ...newCategory })
  newCategory.category = ''
  newCategory.short = ''
  newCategory.icon = '📋'
  newCategory.color = '#4F46E5'
  newCategory.bg = '#EEF2FF'
  showNewCategory.value = false
}

function removeCategory(catId) {
  if (confirm('Delete this category and all its questions?')) {
    questionsStore.deleteCategory(catId)
  }
}

// New question form (per category)
const newQuestionCatId = ref(null)
const newQuestion = reactive({ text: '', options: ['', '', '', ''] })

function openNewQuestion(catId) {
  newQuestionCatId.value = catId
  newQuestion.text = ''
  newQuestion.options = ['', '', '', '']
}

function cancelNewQuestion() {
  newQuestionCatId.value = null
}

function submitNewQuestion(catId) {
  if (!newQuestion.text.trim() || newQuestion.options.some(o => !o.trim())) {
    alert('Please fill in the question text and all 4 options.')
    return
  }
  questionsStore.addQuestion(catId, { text: newQuestion.text, options: [...newQuestion.options] })
  newQuestionCatId.value = null
}

function removeQuestion(catId, qId) {
  if (confirm('Delete this question?')) {
    questionsStore.deleteQuestion(catId, qId)
  }
}

// Inline editing of existing questions
const editingQuestionId = ref(null)
const editDraft = reactive({ text: '', options: ['', '', '', ''] })

function startEdit(q) {
  editingQuestionId.value = q.id
  editDraft.text = q.text
  editDraft.options = [...q.options]
}

function cancelEdit() {
  editingQuestionId.value = null
}

function saveEdit(catId, qId) {
  if (!editDraft.text.trim() || editDraft.options.some(o => !o.trim())) {
    alert('Please fill in the question text and all 4 options.')
    return
  }
  questionsStore.updateQuestion(catId, qId, { text: editDraft.text, options: [...editDraft.options] })
  editingQuestionId.value = null
}

function resetDefaults() {
  if (confirm('Reset all categories and questions back to the default set? This will discard any customizations.')) {
    questionsStore.resetToDefaults()
  }
}
</script>

<template>
  <div class="admin-questions-page">
    <div style="max-width: 900px; margin: 0 auto; padding: 40px 24px 80px;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; flex-wrap: wrap; gap: 16px;">
        <div>
          <p style="font-size: 13px; color: #94A3B8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px;">Admin</p>
          <h1 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 32px; font-weight: 800; color: #1E293B; letter-spacing: -0.7px;">
            Manage Survey Questions
          </h1>
          <p style="font-size: 13px; color: #94A3B8; margin-top: 6px;">Options should be ordered best → worst; the first option always scores highest.</p>
        </div>
        <div style="display: flex; gap: 10px;">
          <button @click="resetDefaults" style="padding: 10px 18px; border-radius: 10px; background: white; border: 1.5px solid #FEE2E2; color: #DC2626; font-weight: 600; font-size: 13px; cursor: pointer; font-family: Inter, sans-serif;">
            Reset to Defaults
          </button>
          <button @click="showNewCategory = !showNewCategory" style="padding: 10px 18px; border-radius: 10px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; font-weight: 600; font-size: 13px; border: none; cursor: pointer; font-family: Inter, sans-serif;">
            + New Category
          </button>
        </div>
      </div>

      <!-- New category form -->
      <div v-if="showNewCategory" style="background: white; border-radius: 18px; padding: 22px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04); margin-bottom: 24px;">
        <h3 style="font-size: 15px; font-weight: 700; color: #1E293B; margin-bottom: 14px;">New Category</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
          <label style="display: flex; flex-direction: column; gap: 6px;">
            <span style="font-size: 12px; font-weight: 600; color: #64748B;">Full name</span>
            <input v-model="newCategory.category" type="text" placeholder="e.g. Email Security" style="padding: 9px 12px; border-radius: 8px; border: 1.5px solid #E0E7FF; font-size: 13px; font-family: Inter, sans-serif; outline: none;" />
          </label>
          <label style="display: flex; flex-direction: column; gap: 6px;">
            <span style="font-size: 12px; font-weight: 600; color: #64748B;">Short label (for charts)</span>
            <input v-model="newCategory.short" type="text" placeholder="e.g. Email" style="padding: 9px 12px; border-radius: 8px; border: 1.5px solid #E0E7FF; font-size: 13px; font-family: Inter, sans-serif; outline: none;" />
          </label>
          <label style="display: flex; flex-direction: column; gap: 6px;">
            <span style="font-size: 12px; font-weight: 600; color: #64748B;">Icon (emoji)</span>
            <input v-model="newCategory.icon" type="text" maxlength="2" style="padding: 9px 12px; border-radius: 8px; border: 1.5px solid #E0E7FF; font-size: 13px; font-family: Inter, sans-serif; outline: none;" />
          </label>
          <label style="display: flex; flex-direction: column; gap: 6px;">
            <span style="font-size: 12px; font-weight: 600; color: #64748B;">Accent color</span>
            <input v-model="newCategory.color" type="color" style="padding: 2px; height: 36px; border-radius: 8px; border: 1.5px solid #E0E7FF; cursor: pointer;" />
          </label>
        </div>
        <div style="display: flex; gap: 10px; justify-content: flex-end;">
          <button @click="showNewCategory = false" style="padding: 9px 18px; border-radius: 9px; background: white; border: 1.5px solid #E0E7FF; color: #64748B; font-weight: 600; font-size: 13px; cursor: pointer; font-family: Inter, sans-serif;">Cancel</button>
          <button @click="submitNewCategory" style="padding: 9px 18px; border-radius: 9px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; font-weight: 700; font-size: 13px; border: none; cursor: pointer; font-family: Inter, sans-serif;">Add Category</button>
        </div>
      </div>

      <div v-if="categories.length === 0" style="text-align: center; padding: 60px 0; color: #94A3B8;">
        <p style="margin-bottom: 16px;">No categories yet. Add one to get started, or restore the built-in defaults.</p>
        <button @click="resetDefaults" style="padding: 9px 18px; border-radius: 9px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; font-weight: 700; font-size: 13px; border: none; cursor: pointer; font-family: Inter, sans-serif;">
          Restore Defaults
        </button>
      </div>

      <!-- Categories -->
      <div style="display: flex; flex-direction: column; gap: 20px;">
        <div v-for="cat in categories" :key="cat.id" style="background: white; border-radius: 20px; border: 1px solid #E0E7FF; box-shadow: 0 1px 8px rgba(0,0,0,0.04); overflow: hidden;">
          <div :style="{ padding: '16px 22px', background: cat.bg, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 18px;">{{ cat.icon }}</span>
              <div>
                <p :style="{ fontSize: '15px', fontWeight: 700, color: cat.color }">{{ cat.category }}</p>
                <p style="font-size: 12px; color: #64748B;">{{ cat.questions.length }} question{{ cat.questions.length === 1 ? '' : 's' }}</p>
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <button @click="openNewQuestion(cat.id)" style="padding: 6px 12px; border-radius: 8px; background: white; border: none; color: #4F46E5; font-weight: 600; font-size: 12px; cursor: pointer; font-family: Inter, sans-serif;">
                + Add Question
              </button>
              <button @click="removeCategory(cat.id)" style="padding: 6px 12px; border-radius: 8px; background: white; border: none; color: #DC2626; font-weight: 600; font-size: 12px; cursor: pointer; font-family: Inter, sans-serif;">
                Delete Category
              </button>
            </div>
          </div>

          <div style="padding: 8px 0;">
            <div v-for="q in cat.questions" :key="q.id" style="padding: 16px 22px; border-bottom: 1px solid #F1F5F9;">
              <div v-if="editingQuestionId === q.id">
                <textarea v-model="editDraft.text" rows="2" style="width: 100%; padding: 8px 10px; border-radius: 8px; border: 1.5px solid #E0E7FF; font-size: 13px; font-family: Inter, sans-serif; outline: none; margin-bottom: 8px; resize: vertical;"></textarea>
                <div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px;">
                  <input v-for="(opt, oi) in editDraft.options" :key="`edit-opt-${q.id}-${oi}`" v-model="editDraft.options[oi]" type="text" :placeholder="`Option ${oi + 1}`"
                    style="padding: 7px 10px; border-radius: 7px; border: 1.5px solid #E0E7FF; font-size: 12px; font-family: Inter, sans-serif; outline: none;" />
                </div>
                <div style="display: flex; gap: 8px;">
                  <button @click="saveEdit(cat.id, q.id)" style="padding: 6px 14px; border-radius: 7px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; font-weight: 700; font-size: 12px; border: none; cursor: pointer; font-family: Inter, sans-serif;">Save</button>
                  <button @click="cancelEdit" style="padding: 6px 14px; border-radius: 7px; background: white; border: 1.5px solid #E0E7FF; color: #64748B; font-weight: 600; font-size: 12px; cursor: pointer; font-family: Inter, sans-serif;">Cancel</button>
                </div>
              </div>

              <div v-else>
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
                  <div style="flex: 1;">
                    <p style="font-size: 14px; font-weight: 600; color: #1E293B; margin-bottom: 6px;">{{ q.text }}</p>
                    <ul style="margin: 0; padding-left: 18px;">
                      <li v-for="(opt, oi) in q.options" :key="`view-opt-${q.id}-${oi}`" style="font-size: 12px; color: #64748B; line-height: 1.6;">{{ opt }}</li>
                    </ul>
                  </div>
                  <div style="display: flex; gap: 6px; flex-shrink: 0;">
                    <button @click="startEdit(q)" style="padding: 5px 10px; border-radius: 7px; background: white; border: 1.5px solid #E0E7FF; color: #4F46E5; font-weight: 600; font-size: 11px; cursor: pointer; font-family: Inter, sans-serif;">Edit</button>
                    <button @click="removeQuestion(cat.id, q.id)" style="padding: 5px 10px; border-radius: 7px; background: white; border: 1.5px solid #FEE2E2; color: #DC2626; font-weight: 600; font-size: 11px; cursor: pointer; font-family: Inter, sans-serif;">Delete</button>
                  </div>
                </div>
              </div>
            </div>

            <!-- New question form -->
            <div v-if="newQuestionCatId === cat.id" style="padding: 16px 22px; background: #F8FAFF;">
              <textarea v-model="newQuestion.text" rows="2" placeholder="Question text…" style="width: 100%; padding: 8px 10px; border-radius: 8px; border: 1.5px solid #E0E7FF; font-size: 13px; font-family: Inter, sans-serif; outline: none; margin-bottom: 8px; resize: vertical;"></textarea>
              <div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px;">
                <input v-for="(opt, oi) in newQuestion.options" :key="`new-opt-${cat.id}-${oi}`" v-model="newQuestion.options[oi]" type="text" :placeholder="`Option ${oi + 1} (best → worst order)`"
                  style="padding: 7px 10px; border-radius: 7px; border: 1.5px solid #E0E7FF; font-size: 12px; font-family: Inter, sans-serif; outline: none;" />
              </div>
              <div style="display: flex; gap: 8px;">
                <button @click="submitNewQuestion(cat.id)" style="padding: 6px 14px; border-radius: 7px; background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; font-weight: 700; font-size: 12px; border: none; cursor: pointer; font-family: Inter, sans-serif;">Add Question</button>
                <button @click="cancelNewQuestion" style="padding: 6px 14px; border-radius: 7px; background: white; border: 1.5px solid #E0E7FF; color: #64748B; font-weight: 600; font-size: 12px; cursor: pointer; font-family: Inter, sans-serif;">Cancel</button>
              </div>
            </div>

            <p v-if="cat.questions.length === 0 && newQuestionCatId !== cat.id" style="padding: 16px 22px; font-size: 13px; color: #94A3B8;">
              No questions in this category yet.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>