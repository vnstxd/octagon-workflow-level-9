<script setup lang="ts">
const route = useRoute()
import type { ApiRequest, SessionUser } from '../../../shared/types/api'
const endpoint = computed(() => '/api/requests/' + encodeURIComponent(String(route.params.id)))
const { data, error, status, refresh } = await useFetch<ApiRequest>(endpoint)
const item = computed(() => data.value ? normalizeRequest(data.value) : null)
if (error.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Request not found' })
useHead(() => ({ title: item.value?.title ?? 'Заявка' }))
const dialog = ref<HTMLDialogElement>()
const draft = ref('')
const escalationReason = ref('')
const submission = ref<{ text: string; key: string }>()
const handleSessionExpiry = useSessionExpiry()
watch(error, failure => { void handleSessionExpiry(failure) })

type Field = 'priority' | 'status' | 'assignee' | 'comment'
const busy = ref(false)
const { message, notify } = useRequestNotification()
const user = useState<SessionUser | null>('workflow-user')
const canManage = computed(() => user.value?.role === 'Admin' || user.value?.role === 'Operator')
const canChangeStatus = computed(() => canManage.value || user.value?.role === 'Agent')
const development = import.meta.dev
const simulate = ref(0)
const undo = ref<{ field: 'priority' | 'status'; value: string }>()
watch(endpoint, () => { undo.value = undefined; notify('') })
const { data: users } = await useFetch<{ id: number; name: string }[]>('/api/users')
async function update(field: Field, value: string, reversing = false) {
  const previous = data.value
  if (busy.value || !previous || (field !== 'comment' && previous[field] === value)) return
  const url = endpoint.value
  notify('')
  busy.value = true
  if (field === 'priority' && priorities.some(priority => priority === value)) {
    data.value = { ...previous, priority: value as typeof previous.priority }
  }
  try {
    const result = await $fetch<ApiRequest>(url, { method: 'PATCH', body: { field, value, reason: field === 'status' && value === 'Эскалация' ? escalationReason.value : undefined, simulate: simulate.value, submissionKey: field === 'comment' ? submission.value?.key : undefined } })
    if (endpoint.value !== url) return
    data.value = result
    if (field === 'priority') {
      undo.value = reversing ? undefined : { field, value: previous[field] }
    }
    if (field === 'comment') {
      submission.value = undefined
      dialog.value?.close()
    }
  } catch (failure) {
    if (endpoint.value !== url) return
    data.value = previous
    if (await handleSessionExpiry(failure)) return
    const code = (failure as { statusCode?: number }).statusCode
    if (code === 409) await refresh()
    notify(code === 409 ? 'Заявка была изменена. Загружены актуальные данные.' : 'Сервер не сохранил изменение. Восстановлено предыдущее значение.')
  } finally {
    busy.value = false
  }
}
function addComment() {
  const text = draft.value.trim()
  if (!text || busy.value) return
  if (submission.value?.text !== text) submission.value = { text, key: crypto.randomUUID() }
  void update('comment', text)
}
</script>
<template>
  <div v-if="status === 'pending'" class="panel" role="status">Загружаем заявку…</div><div v-else-if="error" class="panel" role="alert"><p>Не удалось загрузить заявку.</p><button @click="refresh()">Повторить</button></div><div v-else-if="item">
    <NuxtLink to="/requests">← Все заявки</NuxtLink>
    <header class="page-head"><div><small>Заявка №{{ item.id }}</small><h1>{{ item.title }}</h1></div><span class="badge" :data-status="item.status">{{ item.status }}</span></header>
    <div class="detail">
      <section class="panel"><h2>Описание</h2><p>{{ item.description }}</p><dl><dt v-if="data?.escalationReason">Причина эскалации</dt><dd v-if="data?.escalationReason">{{ data.escalationReason }}</dd><dt>Автор</dt><dd>{{ item.author }}</dd><dt>Приоритет</dt><dd>{{ item.priority }}</dd></dl></section>
      <section class="panel"><h2>История</h2><ol class="timeline"><li><time :datetime="item.date">{{ formatDate(item.date) }}</time> · Заявка создана</li><li v-if="item.status !== 'Новая'">Статус изменён: {{ item.status }}</li></ol></section>
      <section v-if="canChangeStatus" class="panel comments" aria-label="Редактирование заявки">
  <h2>Редактирование</h2>
  <div class="filters">
    <label>Причина эскалации<input v-model.trim="escalationReason" maxlength="1000"></label>
    <label>Статус<select :value="item.status" :disabled="busy" @change="update('status', ($event.target as HTMLSelectElement).value)"><option v-for="value in statuses" :key="value">{{ value }}</option></select></label>
    <label v-if="canManage">Приоритет<select :value="item.priority" :disabled="busy" @change="update('priority', ($event.target as HTMLSelectElement).value)"><option v-for="value in priorities" :key="value">{{ value }}</option></select></label>
    <label v-if="canManage">Исполнитель<select :value="data?.assignee ?? ''" :disabled="busy" @change="update('assignee', ($event.target as HTMLSelectElement).value)"><option value="">Не назначен</option><option v-for="user in users" :key="user.id">{{ user.name }}</option></select></label>
    <button v-if="undo" :disabled="busy" @click="update(undo.field, undo.value, true)">Отменить последнее изменение</button>
  </div>
  <details v-if="development"><summary>Проверка отката</summary><label>Ответ API<select v-model.number="simulate"><option :value="0">Успех</option><option :value="409">409 · Конфликт</option><option :value="500">500 · Ошибка сервера</option></select></label></details>
  <p v-if="message" role="alert">{{ message }}</p>
</section><section class="panel comments"><h2>Комментарии</h2><p>{{ item.author }}: Уточнения можно оставить в этой заявке.</p><p v-for="(message, index) in data?.comments ?? []" :key="index">{{ message }}</p><button @click="draft = ''; dialog?.showModal()">Добавить комментарий</button></section>
    </div>
    <RequestAttachments :key="item.id" :request-id="item.id" />
    <dialog ref="dialog" aria-labelledby="comment-title"><form @submit.prevent="addComment"><h2 id="comment-title">Новый комментарий</h2><p v-if="message" role="alert">{{ message }}</p><label>Текст<textarea v-model="draft" autofocus required maxlength="1000" rows="4" /></label><div class="filters"><button type="button" @click="dialog?.close()">Отмена</button><button class="button" :disabled="busy || !draft.trim()">Добавить</button></div></form></dialog>
  </div>
</template>





