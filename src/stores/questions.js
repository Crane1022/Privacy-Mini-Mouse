import { defineStore } from 'pinia'

const STORAGE_KEY = 'privacyiq_questions'
const INIT_FLAG_KEY = 'privacyiq_questions_initialized'

// Safely parse whatever is in localStorage. If it's missing, corrupted,
// not an array, or an empty array from a value that was never actually
// initialized, this returns null so the caller falls back to defaults
// instead of silently showing an empty list.
function readStoredCategories() {
  const raw = localStorage.getItem(STORAGE_KEY)
  const wasInitialized = localStorage.getItem(INIT_FLAG_KEY) === 'true'

  if (!raw) return null

  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch (err) {
    console.warn('[questions store] Corrupted data in localStorage, resetting to defaults.', err)
    return null
  }

  if (!Array.isArray(parsed)) {
    console.warn('[questions store] Stored questions were not an array, resetting to defaults.')
    return null
  }

  // An empty array is only trusted if we know it was the result of a
  // deliberate action (e.g. deleting every category) rather than a
  // storage value that never got populated in the first place.
  if (parsed.length === 0 && !wasInitialized) {
    return null
  }

  return parsed
}

function defaultCategories() {
  return [
    {
      id: 'cat-password', category: 'Password & Authentication', short: 'Passwords',
      icon: '🔐', color: '#EA580C', bg: '#FFF7ED',
      questions: [
        {
          id: 'q-pw-1', text: 'How do you manage your passwords?',
          options: [
            'I use a password manager with unique, randomly generated passwords for every account',
            'I use unique passwords for each account and remember them myself',
            'I reuse passwords across some sites to make them easier to remember',
            'I use the same password (or minor variations) for most of my accounts',
          ],
        },
        {
          id: 'q-pw-2', text: 'Do you use two-factor authentication (2FA)?',
          options: [
            'Yes — enabled on all important accounts (email, banking, social media)',
            'Yes — on some accounts like banking and email',
            "I've heard of it but only use it when forced",
            "No, I don't use 2FA on any accounts",
          ],
        },
      ],
    },
    {
      id: 'cat-social', category: 'Social Media & Sharing', short: 'Social',
      icon: '📱', color: '#7C3AED', bg: '#F5F3FF',
      questions: [
        {
          id: 'q-soc-1', text: 'How do you handle your social media privacy settings?',
          options: [
            'I review and tighten my settings every few months',
            'I configured them once when I joined but rarely revisit',
            'I use whatever the default settings are',
            "My profiles are set to fully public — I haven't checked",
          ],
        },
        {
          id: 'q-soc-2', text: 'What information do you openly share on your public profiles?',
          options: [
            'Only a first name or username and general region',
            'Name, city, and general interests',
            'Name, photos, workplace, and detailed interests',
            'Full name, current location, workplace, phone, and personal details',
          ],
        },
      ],
    },
    {
      id: 'cat-apps', category: 'App Permissions', short: 'Apps',
      icon: '📲', color: '#2563EB', bg: '#EFF6FF',
      questions: [
        {
          id: 'q-app-1', text: 'How do you handle app permission requests?',
          options: [
            "I review each permission carefully and deny anything that doesn't make sense for the app",
            'I grant permissions that seem necessary for the core functionality',
            'I usually tap "Allow All" to get past the prompts quickly',
            'I always allow everything — I never read the permission prompts',
          ],
        },
        {
          id: 'q-app-2', text: 'How often do you audit app permissions on your devices?',
          options: [
            'Every few months — I revoke permissions from apps I no longer use',
            'Occasionally when I think about it or notice something odd',
            'Rarely — maybe once or twice ever',
            "Never — I don't know how to review permissions",
          ],
        },
      ],
    },
    {
      id: 'cat-browsing', category: 'Browsing Habits & Tools', short: 'Browsing',
      icon: '🌐', color: '#0891B2', bg: '#ECFEFF',
      questions: [
        {
          id: 'q-brw-1', text: 'Which privacy tools do you regularly use when browsing?',
          options: [
            'VPN, privacy-focused browser (Brave/Firefox), ad blocker, and tracker blocker',
            'Ad blocker and/or a privacy browser mode (DuckDuckGo, etc.)',
            'Incognito/private mode occasionally',
            'None — I browse normally without any privacy tools',
          ],
        },
        {
          id: 'q-brw-2', text: 'How do you handle cookie consent banners?',
          options: [
            'I always reject non-essential cookies and use a tracker blocker',
            'I reject optional cookies when the option is clearly presented',
            'I click "Accept All" to dismiss the banner as fast as possible',
            "I've never thought about it — I just click whatever makes it go away",
          ],
        },
      ],
    },
    {
      id: 'cat-knowledge', category: 'Privacy Knowledge', short: 'Knowledge',
      icon: '📚', color: '#059669', bg: '#ECFDF5',
      questions: [
        {
          id: 'q-know-1', text: 'How familiar are you with major data privacy laws?',
          options: [
            'Very familiar with GDPR, CCPA, PIPEDA, and what rights they give me',
            'I know the basics of GDPR or CCPA — I have rights to my data',
            "I've heard the acronyms but don't know the details",
            "I'm not aware of any data privacy laws",
          ],
        },
        {
          id: 'q-know-2', text: 'How do you respond when a service you use announces a data breach?',
          options: [
            'Change my password immediately, check for unauthorized activity, enable 2FA, and review exposed data',
            'Change my password for that service',
            'Monitor for suspicious activity but take no immediate action',
            'I usually ignore breach notifications',
          ],
        },
      ],
    },
  ]
}

let uid = 0
function nextId(prefix) {
  uid += 1
  return `${prefix}-${Date.now()}-${uid}`
}

export const useQuestionsStore = defineStore('questions', {
  state: () => ({
    categories: [],
    loaded: false,
  }),

  actions: {
    load() {
      if (this.loaded) return
      const stored = readStoredCategories()
      this.categories = stored ?? defaultCategories()
      this.loaded = true
      if (!stored) this.persist()
    },

    persist() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.categories))
      localStorage.setItem(INIT_FLAG_KEY, 'true')
    },

    addCategory({ category, short, icon, color, bg }) {
      this.categories.push({
        id: nextId('cat'),
        category, short: short || category, icon: icon || '📋',
        color: color || '#4F46E5', bg: bg || '#EEF2FF',
        questions: [],
      })
      this.persist()
    },

    updateCategory(catId, patch) {
      const cat = this.categories.find(c => c.id === catId)
      if (cat) Object.assign(cat, patch)
      this.persist()
    },

    deleteCategory(catId) {
      this.categories = this.categories.filter(c => c.id !== catId)
      this.persist()
    },

    addQuestion(catId, { text, options }) {
      const cat = this.categories.find(c => c.id === catId)
      if (!cat) return
      cat.questions.push({ id: nextId('q'), text, options })
      this.persist()
    },

    updateQuestion(catId, qId, patch) {
      const cat = this.categories.find(c => c.id === catId)
      const q = cat?.questions.find(item => item.id === qId)
      if (q) Object.assign(q, patch)
      this.persist()
    },

    deleteQuestion(catId, qId) {
      const cat = this.categories.find(c => c.id === catId)
      if (!cat) return
      cat.questions = cat.questions.filter(q => q.id !== qId)
      this.persist()
    },

    resetToDefaults() {
      this.categories = defaultCategories()
      this.persist()
    },
  },
})