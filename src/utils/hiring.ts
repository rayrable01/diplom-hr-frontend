import type { Application } from '@/types/applications';

export const stages: Record<Application['status'], string> = {
  pending: 'Отправлен',
  new: 'Новый',
  reviewing: 'На рассмотрении',
  screening: 'Скрининг',
  interview: 'Интервью',
  scored: 'Оценён',
  offer: 'Оффер',
  accepted: 'Принят',
  rejected: 'Отказ',
};
export function parseSkills(value: string) {
  return [
    ...new Set(
      value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];
}

export function formatSalary(value: number) {
  return value.toLocaleString('ru-RU') + ' ₽';
}

export function formatSalaryRange(min: number | null, max: number | null) {
  if (min === null) return max === null ? 'Зарплата не указана' : 'До ' + formatSalary(max);
  if (max === null) return 'От ' + formatSalary(min);
  return formatSalary(min) + ' – ' + formatSalary(max);
}
