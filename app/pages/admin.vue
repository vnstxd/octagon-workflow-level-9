<script setup lang="ts">
import type { SessionUser } from '#shared/types/api'

const user = useState<SessionUser | null>('workflow-user')
if (user.value?.role !== 'Admin') throw createError({ statusCode: 403 })
useHead({ title: 'SLA и аналитика' })
const { data, error } = await useFetch('/api/admin/sla')
const pending = ref(false)
const message = ref('')
async function save() {
  if (!data.value || pending.value) return
  pending.value = true
  message.value = ''
  try {
    data.value = await $fetch('/api/admin/sla', { method: 'PUT', body: data.value.settings })
    message.value = 'Настройки сохранены.'
  } catch {
    message.value = 'Не удалось сохранить настройки.'
  } finally { pending.value = false }
}
</script>

<template>
  <h1>SLA и аналитика</h1>
  <p v-if="error" role="alert">Не удалось загрузить показатели.</p>
  <template v-if="data">
    <form class="panel" @submit.prevent="save">
      <h2>Сроки для новых заявок, часы</h2>
      <div class="filters">
        <label>Critical<input v-model.number="data.settings.critical" type="number" min="1" max="8760" required></label>
        <label>High<input v-model.number="data.settings.high" type="number" min="1" max="8760" required></label>
        <label>Normal<input v-model.number="data.settings.normal" type="number" min="1" max="8760" required></label>
        <label>Low<input v-model.number="data.settings.low" type="number" min="1" max="8760" required></label>
      </div>
      <button class="button" :disabled="pending">Сохранить</button>
      <p v-if="message" role="status">{{ message }}</p>
    </form>
    <section class="panel"><h2>Сроки</h2><p>Просрочено: {{ data.deadlines.overdue }} · Менее часа: {{ data.deadlines.dueSoon }}</p></section>
    <section class="panel"><h2>Заявки по статусам</h2><ul><li v-for="item in data.status" :key="item.label">{{ item.label }}: {{ item.count }}</li></ul></section>
    <section class="panel"><h2>Активные заявки по исполнителям</h2><ul><li v-for="item in data.agents" :key="item.label">{{ item.label }}: {{ item.count }}</li></ul></section>
  </template>
</template>
