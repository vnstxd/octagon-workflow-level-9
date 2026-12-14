<script setup lang="ts">
import type { WorkRequest } from '~/utils/requests'
defineProps<{ item: WorkRequest }>()
</script>
<template><article class="request-row">
  <div><small>№{{ item.id }}</small><NuxtLink class="request-title" :to="`/requests/${item.id}`">{{ item.title }}</NuxtLink></div>
  <span class="badge" :data-status="item.status">{{ item.status }}</span><span>{{ item.priority }}</span><time :datetime="item.date">{{ formatDate(item.date) }}</time>
</article></template>
