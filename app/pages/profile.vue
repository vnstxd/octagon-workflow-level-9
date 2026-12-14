<script setup lang="ts">
import type { SessionUser } from '#shared/types/api'

useHead({ title: 'Профиль' })
const user = useState<SessionUser | null>('workflow-user')
const error = ref(false)
async function logout() {
  try {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    clearNuxtData()
    await navigateTo('/login')
  } catch {
    error.value = true
  }
}
</script>

<template>
  <h1>Профиль</h1>
  <section v-if="user" class="panel">
    <h2>{{ user.name }}</h2>
    <p>{{ user.email }}</p>
    <p>Роль: {{ user.role }}</p>
    <button class="button" type="button" @click="logout">Выйти</button>
    <p v-if="error" role="alert">Не удалось выйти. Повторите попытку.</p>
  </section>
</template>
