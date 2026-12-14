export function useRequestNotification() {
  const message = ref('')
  function notify(text: string) {
    message.value = text
  }
  return { message: readonly(message), notify }
}
