<script setup lang="ts">
definePageMeta({ layout: 'public' })
usePublicSeo('Частые вопросы', 'Кто видит заявки в WorkFlow, как добавить комментарий и что делать после завершения заявки.', '/faq')
</script>

<template>
  <section class="support-page">
    <h1>Частые вопросы</h1>
    <details class="panel"><summary>Кто видит мою заявку?</summary><p>Вы, команда обработки и назначенный исполнитель.</p></details>
    <details class="panel"><summary>Где уточнить детали?</summary><p>Откройте карточку заявки и нажмите «Добавить комментарий».</p></details>
    <details class="panel"><summary>Куда обратиться, если результат требует уточнения?</summary><p>Оставьте комментарий в карточке, чтобы команда увидела переписку и контекст.</p></details>
    <p><a href="/help">Все инструкции</a></p>
  </section>
</template>
