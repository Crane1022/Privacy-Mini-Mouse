export function computeCategoryScores(categories, answers) {
  return categories.map(cat => {
    const ids = cat.questions.map(q => q.id)
    if (ids.length === 0) {
      return { ...cat, score: 0, label: 'N/A' }
    }
    const total = ids.reduce((sum, id) => sum + (answers[id] ?? 1), 0)
    const score = Math.round((total / (ids.length * 3)) * 100)
    const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Work'
    return { ...cat, score, label }
  })
}

export function computeOverallScore(catScores) {
  if (!catScores.length) return 0
  return Math.round(catScores.reduce((s, c) => s + c.score, 0) / catScores.length)
}

export function getTier(score) {
  if (score >= 80) {
    return { name: 'Privacy Champion', color: '#059669', bg: '#ECFDF5', desc: 'You demonstrate exceptional privacy hygiene across all dimensions. You are in the top 10% of assessed users.' }
  }
  if (score >= 60) {
    return { name: 'Privacy Aware', color: '#2563EB', bg: '#EFF6FF', desc: 'You have solid privacy habits with a few gaps to address. Targeted improvements will push you to Champion tier.' }
  }
  if (score >= 40) {
    return { name: 'Privacy Cautious', color: '#D97706', bg: '#FFFBEB', desc: 'You have some awareness but several critical gaps leave your data exposed. Focus on the recommendations below.' }
  }
  return { name: 'Privacy Novice', color: '#DC2626', bg: '#FEF2F2', desc: 'Your current habits create significant privacy risks. The personalized plan below will help you improve quickly.' }
}