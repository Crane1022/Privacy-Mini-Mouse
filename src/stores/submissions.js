import { defineStore } from 'pinia'

const STORAGE_KEY = 'privacyiq_submissions'

let uid = 0
function nextId() {
  uid += 1
  return `sub-${Date.now()}-${uid}`
}

export const useSubmissionsStore = defineStore('submissions', {
  state: () => ({
    submissions: [],
    loaded: false,
  }),

  actions: {
    load() {
      if (this.loaded) return
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        try {
          this.submissions = JSON.parse(saved)
        } catch (err) {
          console.warn('[submissions store] Corrupted data, resetting.', err)
          this.submissions = []
        }
      } else {
        this.submissions = []
      }
      this.loaded = true
    },

    persist() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.submissions))
    },

    addSubmission(record) {
      this.submissions.unshift({
        id: nextId(),
        completedAt: new Date().toISOString(),
        ...record,
      })
      this.persist()
    },

    deleteSubmission(id) {
      this.submissions = this.submissions.filter(s => s.id !== id)
      this.persist()
    },

    clearAll() {
      this.submissions = []
      this.persist()
    },
  },
})