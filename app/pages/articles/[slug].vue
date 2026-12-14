<script setup lang="ts">
import { articles } from '#shared/utils/public-content'

definePageMeta({ layout: 'public', key: route => route.path })
const slug = useRoute().params.slug
const article = articles.find(item => item.slug === slug)
if (!article) throw createError({ statusCode: 404, statusMessage: 'Article not found' })
usePublicSeo(article.title, article.description, '/articles/' + article.slug, 'article')
</script>

<template>
  <article v-if="article" class="support-page">
    <p><a href="/help">← Центр помощи</a></p>
    <h1>{{ article.title }}</h1>
    <p>{{ article.description }}</p>
    <ol class="panel support-steps"><li v-for="step in article.steps" :key="step">{{ step }}</li></ol>
  </article>
</template>
