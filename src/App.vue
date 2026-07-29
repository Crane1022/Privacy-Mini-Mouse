<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import Nav from './components/Nav.vue'
import { useAuthStore } from './stores/auth'
import { useQuestionsStore } from './stores/questions'
import { useSubmissionsStore } from './stores/submissions'

const route = useRoute()
const auth = useAuthStore()
const questions = useQuestionsStore()
const submissions = useSubmissionsStore()

onMounted(() => {
  auth.restoreSession()
  questions.load()
  submissions.load()
})

// Diagnostic logging for page transitions. Remove once things are stable.
function onBeforeLeave(el) {
  console.log('[transition] before-leave', route.path, el)
}
function onAfterLeave(el) {
  console.log('[transition] after-leave', route.path, el)
}
function onBeforeEnter(el) {
  console.log('[transition] before-enter', route.path, el)
}
function onAfterEnter(el) {
  console.log('[transition] after-enter', route.path, el)
}
</script>

<template>
  <div style="min-height: 100vh; background-color: #F5F7FF; font-family: Inter, system-ui, sans-serif;">
    <Nav />
    <main>
      <router-view v-slot="{ Component }">
        <transition
          mode="out-in"
          enter-active-class="page-enter"
          leave-active-class="page-exit"
          @before-leave="onBeforeLeave"
          @after-leave="onAfterLeave"
          @before-enter="onBeforeEnter"
          @after-enter="onAfterEnter"
        >
          <component :is="Component" :key="route.path" />
        </transition>
      </router-view>
    </main>
  </div>
</template>