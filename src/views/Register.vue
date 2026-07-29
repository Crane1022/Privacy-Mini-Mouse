<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const name = ref('')
const email = ref('')
const password = ref('')
const confirm = ref('')
const localError = ref(null)

const displayError = computed(() => localError.value || auth.error)

function handleSubmit() {
  if (password.value !== confirm.value) {
    localError.value = 'Passwords do not match.'
    return
  }
  if (password.value.length < 6) {
    localError.value = 'Password must be at least 6 characters.'
    return
  }
  localError.value = null

  const ok = auth.register(name.value, email.value, password.value)
  if (ok) {
    alert('Registration successful!')
    router.push({ name: 'landing' })
  }
}
</script>

<template>
  <div style="max-width: 420px; margin: 0 auto; padding: 64px 24px 80px;">
    <div style="text-align: center; margin-bottom: 32px;">
      <p style="font-size: 13px; color: #94A3B8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px;">
        Get started
      </p>
      <h1 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 28px; font-weight: 800; color: #1E293B; letter-spacing: -0.6px;">
        Create your account
      </h1>
    </div>

    <form @submit.prevent="handleSubmit" style="background: white; border-radius: 20px; padding: 32px 28px; border: 1px solid #FFEDD5; box-shadow: 0 4px 24px rgba(0,0,0,0.06); display: flex; flex-direction: column; gap: 18px;">
      <div v-if="displayError" style="padding: 10px 14px; border-radius: 10px; background: #FEF2F2; color: #DC2626; font-size: 13px; font-weight: 500;">
        {{ displayError }}
      </div>

      <label style="display: flex; flex-direction: column; gap: 6px;">
        <span style="font-size: 13px; font-weight: 600; color: #1E293B;">Name</span>
        <input v-model="name" type="text" placeholder="Jane Doe" required
          style="padding: 11px 14px; border-radius: 10px; border: 1.5px solid #FFEDD5; font-size: 14px; font-family: Inter, sans-serif; outline: none;" />
      </label>
      <label style="display: flex; flex-direction: column; gap: 6px;">
        <span style="font-size: 13px; font-weight: 600; color: #1E293B;">Email</span>
        <input v-model="email" type="email" placeholder="you@example.com" required
          style="padding: 11px 14px; border-radius: 10px; border: 1.5px solid #FFEDD5; font-size: 14px; font-family: Inter, sans-serif; outline: none;" />
      </label>
      <label style="display: flex; flex-direction: column; gap: 6px;">
        <span style="font-size: 13px; font-weight: 600; color: #1E293B;">Password</span>
        <input v-model="password" type="password" placeholder="At least 6 characters" required
          style="padding: 11px 14px; border-radius: 10px; border: 1.5px solid #FFEDD5; font-size: 14px; font-family: Inter, sans-serif; outline: none;" />
      </label>
      <label style="display: flex; flex-direction: column; gap: 6px;">
        <span style="font-size: 13px; font-weight: 600; color: #1E293B;">Confirm Password</span>
        <input v-model="confirm" type="password" placeholder="••••••••" required
          style="padding: 11px 14px; border-radius: 10px; border: 1.5px solid #FFEDD5; font-size: 14px; font-family: Inter, sans-serif; outline: none;" />
      </label>

      <button type="submit" style="margin-top: 6px; padding: 13px 0; border-radius: 12px; background: linear-gradient(135deg, #EA580C, #F97316); color: white; font-weight: 700; font-size: 15px; border: none; cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif; box-shadow: 0 4px 20px rgba(234, 88, 12, 0.3);">
        Create Account
      </button>
    </form>

    <p style="text-align: center; margin-top: 20px; font-size: 14px; color: #64748B;">
      Already have an account?
      <button @click="router.push({ name: 'login' })" style="color: #EA580C; background: none; border: none; cursor: pointer; font-weight: 600; font-size: 14px; padding: 0;">
        Log in
      </button>
    </p>
  </div>
</template>
