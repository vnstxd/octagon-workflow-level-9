<script setup lang="ts">
import type { WorkRequest } from '~/utils/requests'
defineProps<{ items: WorkRequest[] }>()
</script>
<template><section class="panel list" aria-label="Список заявок">
  <div class="request-row headings" aria-hidden="true"><span>Заявка</span><span>Статус</span><span>Приоритет</span><span>Дата</span></div>
  <RequestCard v-for="item in items" :key="item.id" :item="item" />
</section></template>
