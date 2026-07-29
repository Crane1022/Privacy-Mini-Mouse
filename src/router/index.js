import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

import Landing from '../views/Landing.vue'
import Survey from '../views/Survey.vue'
import Profile from '../views/Profile.vue'
import Dashboard from '../views/Dashboard.vue'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import AdminDashboard from '../views/AdminDashboard.vue'
import AdminQuestions from '../views/AdminQuestions.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    { path: '/', name: 'landing', component: Landing },
    { path: '/survey', name: 'survey', component: Survey },
    { path: '/profile', name: 'profile', component: Profile },
    { path: '/dashboard', name: 'dashboard', component: Dashboard },
    { path: '/login', name: 'login', component: Login },
    { path: '/register', name: 'register', component: Register },
    { path: '/admin-dashboard', name: 'admin-dashboard', component: AdminDashboard, meta: { requiresAdmin: true } },
    { path: '/admin-questions', name: 'admin-questions', component: AdminQuestions, meta: { requiresAdmin: true } },
  ],
})

router.beforeEach(to => {
  if (to.meta.requiresAdmin) {
    const auth = useAuthStore()
    if (!auth.isAdmin) {
      return { name: 'login' }
    }
  }
  return true
})

export default router