<script setup lang="ts">
const props = defineProps<{ requestId: number }>()
const { data, refresh } = await useFetch<{ id: number; name: string }[]>('/api/attachments', {
  query: computed(() => ({ requestId: props.requestId })),
})
const busy = ref(false)
const message = ref('')
async function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || busy.value) return
  input.value = ''
  if (file.size > 1024 * 1024 || !/\.(pdf|png)$/i.test(file.name)) {
    message.value = 'Разрешены PDF и PNG размером до 1 МБ.'
    return
  }
  busy.value = true
  const form = new FormData()
  form.append('file',file)
  try {
    await $fetch('/api/attachments', { method: 'POST', query: { requestId: props.requestId }, body: form })
    await refresh()
    message.value = 'Файл прикреплён.'
  } catch {
    message.value = 'Файл не прикреплён. Проверьте тип, размер и количество вложений.'
  } finally { busy.value = false }
}
</script>
<template>
  <section class="panel comments">
    <h2>Вложения</h2>
    <ul v-if="data?.length"><li v-for="file in data" :key="file.id"><a :href="'/api/attachments/' + file.id">{{ file.name }}</a></li></ul>
    <label>Прикрепить PDF или PNG<input type="file" accept=".pdf,.png" :disabled="busy || (data?.length ?? 0) >= 3" @change="upload"></label>
    <p>До 3 файлов, до 1 МБ каждый.</p>
    <p v-if="message" role="status">{{ message }}</p>
  </section>
</template>
