import { defineStore } from 'pinia'

export const useSurveyStore = defineStore('survey', {
  state: () => ({
    answers: {}, // Record<number, number>
  }),

  getters: {
    hasAnswers: state => Object.keys(state.answers).length > 0,
  },

  actions: {
    setAnswers(finalAnswers) {
      this.answers = finalAnswers
    },
  },
})
