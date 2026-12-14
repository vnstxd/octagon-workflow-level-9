<script setup lang="ts">
import type { DirectoryEntry, RequestPage } from '../../../shared/types/api'
useHead({ title: 'Заявки' })
const router = useRouter()
const route = computed(() => router.currentRoute.value)
const search = ref(typeof route.value.query.q === 'string' ? route.value.query.q : '')
const testError = ref('')
const params = computed(() => ({
  q: route.value.query.q,
  status: route.value.query.status,
  priority: route.value.query.priority,
  sort: route.value.query.sort,
  page: route.value.query.page,
  simulate: testError.value || undefined,
}))
const requestFetch = useRequestFetch()
const initial = await useAsyncData('workflow-request-list', () =>
  requestFetch<RequestPage>('/api/requests', { query: params.value, retry: 0 }),
)
const data = shallowRef(initial.data.value)
const status = ref(initial.status.value)
const error = shallowRef<unknown>(initial.error.value)
const httpStatus = computed(() => (error.value as { statusCode?: number } | null)?.statusCode)
let controller: AbortController | undefined
async function refresh() {
  controller?.abort()
  const current = new AbortController()
  controller = current
  status.value = 'pending'
  error.value = null
  try {
    const page = await requestFetch<RequestPage>('/api/requests', { query: params.value, signal: current.signal, retry: 0 })
    if (controller !== current || current.signal.aborted) return
    data.value = page
    status.value = 'success'
  } catch (failure) {
    if (controller !== current || current.signal.aborted) return
    error.value = failure
    status.value = 'error'
  }
}
watch(params, () => { void refresh() })
onBeforeUnmount(() => controller?.abort())
const handleSessionExpiry = useSessionExpiry()
watch(error, failure => { void handleSessionExpiry(failure) })
const user = useState<import('#shared/types/api').SessionUser | null>('workflow-user')
const { data: directories } = await useAsyncData('workflow-directories', async () => {
  const entries = await Promise.all(['users', 'customers', 'categories'].map(path => requestFetch<DirectoryEntry[]>('/api/' + path)))
  return entries
})
const items = computed(() => data.value?.items.map(normalizeRequest) ?? [])
let timer: ReturnType<typeof setTimeout>
function change(key: string, value: string) {
  void router.replace({ query: { ...route.value.query, ...(key === 'page' ? {} : { page: undefined }), [key]: value || undefined } })
}
watch(search, value => {
  clearTimeout(timer)
  if (value !== (route.value.query.q ?? '')) timer = setTimeout(() => change('q', value.trim()), 300)
})
watch(() => route.value.query.q, value => { search.value = typeof value === 'string' ? value : '' })
onBeforeUnmount(() => clearTimeout(timer))
function retry() {
  if (testError.value) testError.value = ''
  else void refresh()
}
</script>
<template>
  <NuxtLink v-if="user?.role !== 'Agent'" class="button" to="/requests/new">Создать заявку</NuxtLink>
  <header class="page-head"><div><h1>Заявки</h1><p>Просмотр и фильтрация обращений команды</p></div></header>
  <div class="filters">
    <label>Поиск<input v-model="search" type="search" placeholder="Название или номер"></label>
    <label>Статус<select :value="String(route.query.status ?? '')" @change="change('status', ($event.target as HTMLSelectElement).value)"><option value="">Все статусы</option><option v-for="value in statuses" :key="value">{{ value }}</option></select></label>
    <label>Приоритет<select :value="String(route.query.priority ?? '')" @change="change('priority', ($event.target as HTMLSelectElement).value)"><option value="">Все приоритеты</option><option v-for="value in priorities" :key="value">{{ value }}</option></select></label>
    <label>Порядок<select :value="String(route.query.sort ?? '')" @change="change('sort', ($event.target as HTMLSelectElement).value)"><option value="">Сначала новые</option><option value="oldest">Сначала старые</option></select></label>
  </div>
  <p v-if="directories" class="directory-count">Пользователи: {{ directories[0]?.length }} · Клиенты: {{ directories[1]?.length }} · Категории: {{ directories[2]?.length }}</p>
  <div v-if="status === 'pending'" class="panel" role="status"><p>Загружаем заявки…</p><div v-for="row in 3" :key="row" class="skeleton" aria-hidden="true" /></div>
  <div v-else-if="error" class="panel" role="alert"><p>{{ httpStatus === 429 ? 'Слишком много запросов. Попробуйте чуть позже.' : 'Сервер временно недоступен.' }}</p><button @click="retry">Повторить</button></div>
  <div v-else-if="!items.length" class="panel" role="status"><p>По выбранным фильтрам заявок нет.</p><NuxtLink to="/requests">Сбросить фильтры</NuxtLink></div>
  <template v-else>
    <RequestList :items="items" />
    <div v-if="data" class="filters pagination" aria-label="Страницы заявок">
      <button :disabled="data.page <= 1" @click="change('page', String(data.page - 1))">Назад</button>
      <span>{{ data.page }} из {{ data.pages }}</span>
      <button :disabled="data.page >= data.pages" @click="change('page', String(data.page + 1))">Далее</button>
    </div>
  </template>
  <details class="pagination"><summary>Проверка ошибок API</summary><div class="filters"><button :disabled="status === 'pending'" @click="testError = '429'">HTTP 429</button><button :disabled="status === 'pending'" @click="testError = '500'">HTTP 500</button></div></details>
</template>



