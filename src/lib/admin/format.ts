/** "дөнгөж сая", "18 мин өмнө", "2 цагийн өмнө", "өчигдөр", "3 хоногийн өмнө", then the date. */
export function timeAgo(iso: string, now: number): string {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "дөнгөж сая";
  if (minutes < 60) return `${minutes} мин өмнө`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} цагийн өмнө`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "өчигдөр";
  if (days < 7) return `${days} хоногийн өмнө`;
  return shortDate(iso);
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "12/18 14:05" */
export function shortDate(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const WEEKDAYS = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"];

/** "12-р сарын 18, Пүрэв" */
export function longDate(time: number): string {
  const d = new Date(time);
  return `${d.getMonth() + 1}-р сарын ${d.getDate()}, ${WEEKDAYS[d.getDay()]}`;
}

/** Whether two moments fall on the same calendar day. */
export function sameDay(iso: string, now: number): boolean {
  const a = new Date(iso);
  const b = new Date(now);
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** "99112233" → "9911 2233" */
export function spacedPhone(phone: string): string {
  return phone.replace(/^(\d{4})(\d{4})$/, "$1 $2");
}
