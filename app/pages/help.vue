<script setup lang="ts">
import { articles } from '#shared/utils/public-content'

definePageMeta({ layout: 'public' })
usePublicSeo('Центр помощи', 'Инструкции WorkFlow по созданию заявки и отслеживанию её статуса.', '/help')
</script>

<template>
  <section class="support-page">
    <h1>Центр помощи</h1>
    <p>Инструкции для работы с заявками.</p>
    <article v-for="article in articles" :key="article.slug" class="panel">
      <h2><a :href="'/articles/' + article.slug">{{ article.title }}</a></h2>
      <p>{{ article.description }}</p>
    </article>
    <p><a href="/faq">Частые вопросы</a></p>
  </section>
</template>
