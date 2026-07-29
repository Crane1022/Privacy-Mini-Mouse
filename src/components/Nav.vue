<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const currentUser = computed(() => auth.currentUser)
const isAdmin = computed(() => auth.isAdmin)
const firstName = computed(() => currentUser.value?.name.split(' ')[0] ?? '')

function navigate(name) {
  router.push({ name })
}

const showLogoutConfirm = ref(false)

function requestLogout() {
  showLogoutConfirm.value = true
}

function cancelLogout() {
  showLogoutConfirm.value = false
}

function confirmLogout() {
  showLogoutConfirm.value = false
  auth.logout()
  navigate('landing')
}
</script>

<template>
  <nav
    style="position: sticky; top: 0; z-index: 50; background-color: rgba(245, 247, 255, 0.88); backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px); border-bottom: 1px solid rgba(255, 237, 213, 0.8);"
  >
    <div
      style="max-width: 1200px; margin: 0 auto; padding: 0 24px; height: 64px; display: flex; align-items: center; justify-content: space-between;"
    >
      <button
        @click="navigate(isAdmin ? 'admin-dashboard' : 'landing')"
        style="display: flex; align-items: center; gap: 10px; background: none; border: none; cursor: pointer; padding: 0;"
      >
        <div
          style="width: 36px; height: 36px; border-radius: 10px; background: linear-gradient(135deg, #EA580C, #F97316); display: flex; align-items: center; justify-content: center; flex-shrink: 0;"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <span style="font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 700; font-size: 17px; color: #1E293B; letter-spacing: -0.3px;">
          PrivacyMiniMouse
        </span>
        <span v-if="isAdmin" style="margin-left: 4px; padding: 2px 8px; border-radius: 6px; background: #1E293B; color: white; font-size: 10px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase;">Admin</span>
      </button>

      <div style="display: flex; align-items: center; gap: 4px;">
        <template v-if="isAdmin">
          <button
            @click="navigate('admin-dashboard')"
            :style="{
              padding: '7px 14px', borderRadius: '8px',
              background: route.name === 'admin-dashboard' ? '#FFF7ED' : 'transparent',
              color: route.name === 'admin-dashboard' ? '#EA580C' : '#64748B',
              fontWeight: route.name === 'admin-dashboard' ? 600 : 500,
              fontSize: '14px', border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }"
          >
            Results Dashboard
          </button>
          <button
            @click="navigate('admin-questions')"
            :style="{
              padding: '7px 14px', borderRadius: '8px',
              background: route.name === 'admin-questions' ? '#FFF7ED' : 'transparent',
              color: route.name === 'admin-questions' ? '#EA580C' : '#64748B',
              fontWeight: route.name === 'admin-questions' ? 600 : 500,
              fontSize: '14px', border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }"
          >
            Manage Questions
          </button>
          <span style="font-size: 14px; color: #64748B; margin: 0 8px;">Hi, Admin</span>
          <button
            @click="requestLogout"
            style="padding: 7px 14px; border-radius: 8px; background: transparent; color: #64748B; font-weight: 500; font-size: 14px; border: none; cursor: pointer; font-family: Inter, sans-serif;"
          >
            Log Out
          </button>
        </template>

        <template v-else>
          <button
            @click="navigate('landing')"
            :style="{
              padding: '7px 14px', borderRadius: '8px',
              background: route.name === 'landing' ? '#FFF7ED' : 'transparent',
              color: route.name === 'landing' ? '#EA580C' : '#64748B',
              fontWeight: route.name === 'landing' ? 600 : 500,
              fontSize: '14px', border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }"
          >
            Home
          </button>

          <template v-if="currentUser">
            <button
              @click="navigate('profile')"
              :style="{
                padding: '7px 14px', borderRadius: '8px',
                background: route.name === 'profile' ? '#FFF7ED' : 'transparent',
                color: route.name === 'profile' ? '#EA580C' : '#64748B',
                fontWeight: route.name === 'profile' ? 600 : 500,
                fontSize: '14px', border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              }"
            >
              My Profile
            </button>
            <button
              @click="navigate('dashboard')"
              :style="{
                padding: '7px 14px', borderRadius: '8px',
                background: route.name === 'dashboard' ? '#FFF7ED' : 'transparent',
                color: route.name === 'dashboard' ? '#EA580C' : '#64748B',
                fontWeight: route.name === 'dashboard' ? 600 : 500,
                fontSize: '14px', border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              }"
            >
              Dashboard
            </button>
          </template>

          <template v-if="currentUser">
            <span style="font-size: 14px; color: #64748B; margin-right: 4px;">Hi, {{ firstName }}</span>
            <button
              @click="requestLogout"
              style="padding: 7px 14px; border-radius: 8px; background: transparent; color: #64748B; font-weight: 500; font-size: 14px; border: none; cursor: pointer; font-family: Inter, sans-serif;"
            >
              Log Out
            </button>
          </template>
          <button
            v-else
            @click="navigate('login')"
            :style="{
              padding: '7px 14px', borderRadius: '8px',
              background: route.name === 'login' ? '#FFF7ED' : 'transparent',
              color: route.name === 'login' ? '#EA580C' : '#64748B',
              fontWeight: route.name === 'login' ? 600 : 500,
              fontSize: '14px', border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }"
          >
            Log In
          </button>

          <button
            @click="navigate('survey')"
            :style="{
              marginLeft: '8px', padding: '8px 18px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #EA580C 0%, #F97316 100%)',
              color: 'white', fontWeight: 600, fontSize: '14px', border: 'none',
              fontFamily: 'Inter, sans-serif', letterSpacing: '-0.1px',
              boxShadow: '0 2px 12px rgba(234, 88, 12, 0.3)',
              opacity: route.name === 'survey' ? 0.7 : 1,
              cursor: route.name === 'survey' ? 'default' : 'pointer',
            }"
          >
            {{ route.name === 'survey' ? 'Assessment in Progress…' : 'Take Assessment' }}
          </button>
        </template>
      </div>
    </div>
  </nav>

  <div
    v-if="showLogoutConfirm"
    style="position: fixed; inset: 0; z-index: 100; background: rgba(30, 41, 59, 0.45); display: flex; align-items: center; justify-content: center; padding: 24px;"
    @click.self="cancelLogout"
  >
    <div style="width: 100%; max-width: 360px; background: white; border-radius: 20px; padding: 28px 26px; box-shadow: 0 24px 60px rgba(0,0,0,0.25);">
      <h3 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 18px; font-weight: 800; color: #1E293B; margin-bottom: 8px;">
        Log out?
      </h3>
      <p style="font-size: 14px; color: #64748B; line-height: 1.6; margin-bottom: 24px;">
        Are you sure you want to log out?
      </p>
      <div style="display: flex; gap: 10px; justify-content: flex-end;">
        <button
          @click="cancelLogout"
          style="padding: 10px 20px; border-radius: 10px; background: white; border: 1.5px solid #E0E7FF; color: #64748B; font-weight: 600; font-size: 14px; cursor: pointer; font-family: Inter, sans-serif;"
        >
          No
        </button>
        <button
          @click="confirmLogout"
          style="padding: 10px 20px; border-radius: 10px; background: linear-gradient(135deg, #EA580C, #F97316); color: white; font-weight: 700; font-size: 14px; border: none; cursor: pointer; font-family: Inter, sans-serif; box-shadow: 0 4px 16px rgba(234, 88, 12, 0.3);"
        >
          Yes, log out
        </button>
      </div>
    </div>
  </div>
</template>