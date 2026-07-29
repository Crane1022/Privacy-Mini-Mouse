<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const mode = ref('user') // 'user' | 'admin'

const email = ref('')
const password = ref('')

const adminUsername = ref('')
const adminPassword = ref('')

const error = computed(() => auth.error)

function switchMode(next) {
  mode.value = next
  auth.clearError()
}

function handleUserSubmit() {
  const ok = auth.login(email.value, password.value)
  if (ok) router.push({ name: 'dashboard' })
}

function handleAdminSubmit() {
  const ok = auth.loginAdmin(adminUsername.value, adminPassword.value)
  if (ok) router.push({ name: 'admin-dashboard' })
}
</script>

<template>
  <div style="max-width: 420px; margin: 0 auto; padding: 64px 24px 80px;">
    <div style="text-align: center; margin-bottom: 32px;">
      <p style="font-size: 13px; color: #94A3B8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px;">
        Welcome back
      </p>
      <h1 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 28px; font-weight: 800; color: #1E293B; letter-spacing: -0.6px;">
        Log in to 
        <br> PrivacyMiniMouse </br>
      </h1>
    </div>

    <!-- Mode toggle -->
    <div style="display: flex; gap: 4px; background: white; padding: 4px; border-radius: 12px; border: 1px solid #FFEDD5; margin-bottom: 20px;">
      <button
        @click="switchMode('user')"
        :style="{
          flex: 1, padding: '9px 0', borderRadius: '9px', border: 'none', cursor: 'pointer',
          background: mode === 'user' ? 'linear-gradient(135deg, #EA580C, #F97316)' : 'transparent',
          color: mode === 'user' ? 'white' : '#64748B',
          fontWeight: mode === 'user' ? 700 : 500, fontSize: '14px', fontFamily: 'Inter, sans-serif',
        }"
      >
        User Login
      </button>
      <button
        @click="switchMode('admin')"
        :style="{
          flex: 1, padding: '9px 0', borderRadius: '9px', border: 'none', cursor: 'pointer',
          background: mode === 'admin' ? 'linear-gradient(135deg, #EA580C, #F97316)' : 'transparent',
          color: mode === 'admin' ? 'white' : '#64748B',
          fontWeight: mode === 'admin' ? 700 : 500, fontSize: '14px', fontFamily: 'Inter, sans-serif',
        }"
      >
        Admin Login
      </button>
    </div>

    <!-- User login form -->
    <form v-if="mode === 'user'" @submit.prevent="handleUserSubmit" style="background: white; border-radius: 20px; padding: 32px 28px; border: 1px solid #FFEDD5; box-shadow: 0 4px 24px rgba(0,0,0,0.06); display: flex; flex-direction: column; gap: 18px;">
      <div v-if="error" style="padding: 10px 14px; border-radius: 10px; background: #FEF2F2; color: #DC2626; font-size: 13px; font-weight: 500;">
        {{ error }}
      </div>

      <label style="display: flex; flex-direction: column; gap: 6px;">
        <span style="font-size: 13px; font-weight: 600; color: #1E293B;">Email</span>
        <input
          v-model="email" type="email" placeholder="you@example.com" required
          style="padding: 11px 14px; border-radius: 10px; border: 1.5px solid #FFEDD5; font-size: 14px; font-family: Inter, sans-serif; outline: none;"
        />
      </label>
      <label style="display: flex; flex-direction: column; gap: 6px;">
        <span style="font-size: 13px; font-weight: 600; color: #1E293B;">Password</span>
        <input
          v-model="password" type="password" placeholder="••••••••" required
          style="padding: 11px 14px; border-radius: 10px; border: 1.5px solid #FFEDD5; font-size: 14px; font-family: Inter, sans-serif; outline: none;"
        />
      </label>

      <button type="submit" style="margin-top: 6px; padding: 13px 0; border-radius: 12px; background: linear-gradient(135deg, #EA580C, #F97316); color: white; font-weight: 700; font-size: 15px; border: none; cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif; box-shadow: 0 4px 20px rgba(234, 88, 12, 0.3);">
        Log In
      </button>
    </form>

    <!-- Admin login form -->
    <form v-else @submit.prevent="handleAdminSubmit" style="background: white; border-radius: 20px; padding: 32px 28px; border: 1px solid #FFEDD5; box-shadow: 0 4px 24px rgba(0,0,0,0.06); display: flex; flex-direction: column; gap: 18px;">
      <div v-if="error" style="padding: 10px 14px; border-radius: 10px; background: #FEF2F2; color: #DC2626; font-size: 13px; font-weight: 500;">
        {{ error }}
      </div>

      <div style="padding: 10px 14px; border-radius: 10px; background: #EFF6FF; color: #2563EB; font-size: 12px; font-weight: 500; line-height: 1.5;">
        Admin access only. Contact your system owner if you don't have credentials.
      </div>

      <label style="display: flex; flex-direction: column; gap: 6px;">
        <span style="font-size: 13px; font-weight: 600; color: #1E293B;">Admin Username</span>
        <input
          v-model="adminUsername" type="text" placeholder="admin01" required autocomplete="username"
          style="padding: 11px 14px; border-radius: 10px; border: 1.5px solid #FFEDD5; font-size: 14px; font-family: Inter, sans-serif; outline: none;"
        />
      </label>
      <label style="display: flex; flex-direction: column; gap: 6px;">
        <span style="font-size: 13px; font-weight: 600; color: #1E293B;">Admin Password</span>
        <input
          v-model="adminPassword" type="password" placeholder="••••••••" required autocomplete="current-password"
          style="padding: 11px 14px; border-radius: 10px; border: 1.5px solid #FFEDD5; font-size: 14px; font-family: Inter, sans-serif; outline: none;"
        />
      </label>

      <button type="submit" style="margin-top: 6px; padding: 13px 0; border-radius: 12px; background: linear-gradient(135deg, #1E293B, #334155); color: white; font-weight: 700; font-size: 15px; border: none; cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif; box-shadow: 0 4px 20px rgba(30, 41, 59, 0.3);">
        Log In as Admin
      </button>
    </form>

    <p v-if="mode === 'user'" style="text-align: center; margin-top: 20px; font-size: 14px; color: #64748B;">
      Don't have an account?
      <button @click="router.push({ name: 'register' })" style="color: #EA580C; background: none; border: none; cursor: pointer; font-weight: 600; font-size: 14px; padding: 0;">
        Register
      </button>
    </p>
  </div>
</template>