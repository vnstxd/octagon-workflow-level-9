export const nextStatus = {
  'Новая': 'В работе',
  'В работе': 'Завершена',
  'Завершена': 'В работе',
  'Эскалация': 'В работе',
} as const

export function canTransition(current: keyof typeof nextStatus, target: keyof typeof nextStatus) {
  return current === target || nextStatus[current] === target
}
