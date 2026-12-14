export const statuses = ['Новая', 'В работе', 'Завершена', 'Эскалация'] as const
export const priorities = ['Высокий', 'Обычный', 'Низкий', 'Критический'] as const
const titles = ['Доступ к аналитике', 'Настройка рабочего места', 'Правки главной страницы', 'Отчёт по продажам', 'Обновление каталога', 'Проверка уведомлений', 'Выгрузка документов', 'Подключение нового отдела', 'Исправление поиска', 'Обновление инструкций', 'Подготовка презентации', 'Проверка прав доступа']
export const requests = titles.map((title, index) => ({
  id: 101 + index,
  title,
  status: statuses[index % 3]!,
  priority: priorities[Math.floor(index / 2) % priorities.length]!,
  author: ['Анна Смирнова', 'Илья Волков', 'Мария Петрова'][index % 3]!,
  date: `2026-12-${String(1 + index).padStart(2, '0')}`,
  description: `Заявка на выполнение задачи «${title}». Согласуйте детали с автором и отметьте результат после выполнения.`,
}))
export type WorkRequest = (typeof requests)[number]
export function formatDate(date: string) {
  return new Intl.DateTimeFormat('ru', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date))
}

