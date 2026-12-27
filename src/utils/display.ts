export const number = (value: number) =>
  value.toLocaleString('ru-RU', { maximumFractionDigits: 2 });

export const date = (iso: string) =>
  new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((namePart) => namePart[0])
    .join('')
    .toUpperCase();

export const salary = (min: number, max: number) => {
  if (min && max) return `${number(min)} – ${number(max)} ₽`;
  if (min) return `от ${number(min)} ₽`;

  return max ? `до ${number(max)} ₽` : 'Доход не указан';
};

export const splitList = (value: string) => {
  const values = value
    .split(',')
    .map((valuePart) => valuePart.trim())
    .filter(Boolean);

  return [...new Map(values.map((valuePart) => [valuePart.toLowerCase(), valuePart])).values()];
};

export const formText = (form: FormData, key: string) => {
  return String(form.get(key) ?? '').trim();
};

const plural = new Intl.PluralRules('ru-RU');

export const experience = (years: number) => {
  const form = plural.select(years);

  return `Опыт от ${number(years)} ${form === 'one' || form === 'other' ? 'года' : 'лет'}`;
};
