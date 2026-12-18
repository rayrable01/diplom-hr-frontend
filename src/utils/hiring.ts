import type { CandidateStatus } from '@/types/candidateResume';
export const stages: Record<CandidateStatus, string> = {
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
export function tags(value: string) {
  return [
    ...new Set(
      value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];
}
export function money(value: number) {
  return value.toLocaleString('ru-RU') + ' ₽';
}
