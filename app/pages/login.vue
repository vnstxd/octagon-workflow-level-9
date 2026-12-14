<script setup lang="ts">
import type { SessionUser } from '#shared/types/api'

definePageMeta({ layout: 'public' })
useHead({ title: 'Вход' })
useSeoMeta({ robots: 'noindex, nofollow' })
const email = ref('')
const password = ref('')
const error = ref('')
const pending = ref(false)
const ready = ref(false)
onMounted(() => { ready.value = true })
const user = useState<SessionUser | null>('workflow-user', () => null)

async function enter() {
  pending.value = true
  error.value = ''
  try {
    user.value = await $fetch<SessionUser>('/api/auth/login', {
      method: 'POST', body: { email: email.value.trim(), password: password.value },
    })
    await navigateTo('/dashboard')
  } catch (failure) {
    const status = (failure as { statusCode?: number }).statusCode
    error.value = status === 401 ? 'Проверьте почту и пароль.' : 'Не удалось войти. Повторите попытку.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <form class="panel login" @submit.prevent="enter">
    <h1>Вход в WorkFlow</h1>
    <label>Почта<input :disabled="!ready" v-model="email" required type="email" autocomplete="username"></label>
    <label>Пароль<input :disabled="!ready" v-model="password" required type="password" autocomplete="current-password"></label>
    <p v-if="error" role="alert">{{ error }}</p>
    <button class="button" :disabled="!ready || pending">{{ pending ? 'Вход…' : 'Войти' }}</button>
  </form>
</template>


