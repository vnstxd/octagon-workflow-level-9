import { defineStore } from 'pinia'

export const usePreferences = defineStore('workflow-preferences', () => {
  const compact = ref(false)
  function load() {
    try { compact.value = localStorage.getItem('workflow:compact') === 'true' } catch {}
  }
  function toggle() {
    compact.value = !compact.value
    try { localStorage.setItem('workflow:compact', String(compact.value)) } catch {}
  }
  return { compact, load, toggle }
})
