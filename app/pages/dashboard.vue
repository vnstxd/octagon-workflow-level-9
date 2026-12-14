<script setup lang="ts">
import type { RequestPage } from '#shared/types/api'

useHead({ title: 'Обзор' })
const { data, error, status, refresh } = await useFetch<RequestPage>('/api/requests', { key: 'workflow-dashboard' })
const { data: notifications } = await useFetch<{ requestId: number; kind: string; date: string }[]>('/api/notifications')
const notificationLabels: Record<string,string> = { assigned: 'Вас назначили исполнителем', escalated: 'Заявка эскалирована', sla: 'До срока SLA осталось меньше часа' }
const recent = computed(() => data.value?.items.slice(0,4).map(normalizeRequest) ?? [])
</script>

<template>
  <header class="page-head"><div><h1>Обзор</h1><p>Рабочее пространство команды</p></div><NuxtLink class="button" to="/requests">Все заявки</NuxtLink></header>
  <p v-if="status === 'pending'" role="status">Загружаем заявки…</p>
  <div v-else-if="error" role="alert">Не удалось загрузить заявки. <button @click="refresh()">Повторить</button></div>
  <template v-else>
    <p>Доступно заявок: {{ data?.total ?? 0 }}</p>
    <section v-if="notifications?.length" class="panel">
      <h2>Уведомления</h2>
      <ul><li v-for="(notification,index) in notifications" :key="index">
        <NuxtLink :to="'/requests/' + notification.requestId">Заявка №{{ notification.requestId }}</NuxtLink> · {{ notificationLabels[notification.kind] }}
      </li></ul>
    </section>
    <h2>Последние заявки</h2>
    <RequestList v-if="recent.length" :items="recent" />
    <p v-else>Заявок пока нет.</p>
  </template>
</template>

