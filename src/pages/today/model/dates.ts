import type { Language } from '@/shared/lib/i18n';

export function todayHeading(date: Date, language: Language): string {
  const label = new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
  return language === 'ru' ? label[0].toUpperCase() + label.slice(1) : label;
}

export function scoreDate(date: Date, language: Language): string {
  const label = new Intl.DateTimeFormat(language, { month: language === 'ru' ? 'long' : 'short', day: 'numeric' }).format(date);
  return label.replace(/\s/g, '\u00a0');
}
