<script setup lang="ts">
import { priorities } from '#shared/utils/requests'
import type { ApiRequest, SessionUser } from '#shared/types/api'

useHead({ title: 'Новая заявка' })
const user = useState<SessionUser | null>('workflow-user')
const title = ref('')
const description = ref('')
const priority = ref<typeof priorities[number]>('Обычный')
const pending = ref(false)
const error = ref(false)
async function createRequest() {
  pending.value = true
  error.value = false
  try {
    const result = await $fetch<ApiRequest>('/api/requests', {
      method: 'POST', body: { title: title.value, description: description.value, priority: priority.value },
    })
    await navigateTo('/requests/' + result.id)
  } catch {
    error.value = true
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <h1>Новая заявка</h1>
  <form v-if="user?.role !== 'Agent'" class="panel login" @submit.prevent="createRequest">
    <label>Название<input v-model.trim="title" required maxlength="160"></label>
    <label>Описание<textarea v-model.trim="description" required maxlength="3000"></textarea></label>
    <label>Приоритет<select v-model="priority"><option v-for="value in priorities" :key="value">{{ value }}</option></select></label>
    <p v-if="error" role="alert">Не удалось создать заявку. Проверьте поля и повторите попытку.</p>
    <button class="button" :disabled="pending">Создать заявку</button>
  </form>
  <p v-else>Для вашей роли создание заявок недоступно.</p>
</template>
