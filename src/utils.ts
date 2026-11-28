import type { Cycle } from './store';

export const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const DAYS_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

export function toKey(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
export function fromKey(k: string) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export const todayKey = () => toKey(new Date());
export function addDays(k: string, n: number) {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return toKey(d);
}
/** a - b in days */
export function diffDays(a: string, b: string) {
  return Math.round((fromKey(a).getTime() - fromKey(b).getTime()) / 86400000);
}
export function formatLong(k: string) {
  const d = fromKey(k);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${DAYS[d.getDay()]}`;
}
export function formatShort(k: string) {
  const d = fromKey(k);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function formatTL(n: number, sign = false) {
  const abs = Math.abs(n);
  const [i, d] = abs.toFixed(2).split('.');
  const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const body = d === '00' ? int : `${int},${d}`;
  const pre = n < 0 ? '-' : sign && n > 0 ? '+' : '';
  return `${pre}₺${body}`;
}
export function parseAmount(s: string) {
  let t = s.replace(/\s|₺/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(t);
  return isFinite(n) ? n : 0;
}

export function cycleInfo(c: Cycle, t = todayKey()) {
  if (!c.periods.length) return null;
  const last = c.periods[0];
  const len = c.cycleLength;
  const day = diffDays(t, last) + 1;
  const next = addDays(last, len);
  const daysUntil = diffDays(next, t);
  const ovulation = addDays(next, -14);
  const fertileStart = addDays(ovulation, -5);
  const fertileEnd = addDays(ovulation, 1);
  let phase: string;
  if (day <= c.periodLength) phase = 'Regl dönemi';
  else if (daysUntil < 0) phase = 'Regl gecikti';
  else if (diffDays(t, fertileStart) >= 0 && diffDays(fertileEnd, t) >= 0) phase = t === ovulation ? 'Tahmini yumurtlama' : 'Doğurgan pencere';
  else if (diffDays(t, ovulation) < 0) phase = 'Foliküler evre';
  else phase = 'Luteal evre';
  return { last, day, next, daysUntil, ovulation, phase, len };
}

export type DayKind = 'period' | 'predicted' | 'fertile' | 'ovulation' | null;
export function dayKind(c: Cycle, k: string): DayKind {
  if (!c.periods.length) return null;
  for (const p of c.periods) {
    const d = diffDays(k, p);
    if (d >= 0 && d < c.periodLength) return 'period';
  }
  const last = c.periods[0];
  for (let n = 1; n <= 2; n++) {
    const start = addDays(last, c.cycleLength * n);
    const d = diffDays(k, start);
    if (d >= 0 && d < c.periodLength) return 'predicted';
    const ov = addDays(start, -14);
    if (k === ov) return 'ovulation';
    const dd = diffDays(k, ov);
    if (dd >= -5 && dd <= 1) return 'fertile';
  }
  return null;
}
