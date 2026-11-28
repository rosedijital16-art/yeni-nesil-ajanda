import type { IconName } from '../components/ui';

export type Category = { key: string; label: string; icon: IconName };

export const expenseCategories: Category[] = [
  { key: 'market', label: 'Market', icon: 'cart-outline' },
  { key: 'fatura', label: 'Fatura', icon: 'receipt-outline' },
  { key: 'kira', label: 'Kira', icon: 'home-outline' },
  { key: 'ulasim', label: 'Ulaşım', icon: 'bus-outline' },
  { key: 'yemek', label: 'Yemek', icon: 'restaurant-outline' },
  { key: 'saglik', label: 'Sağlık', icon: 'medkit-outline' },
  { key: 'giyim', label: 'Giyim', icon: 'shirt-outline' },
  { key: 'eglence', label: 'Eğlence', icon: 'film-outline' },
  { key: 'diger', label: 'Diğer', icon: 'ellipsis-horizontal' },
];

export const incomeCategories: Category[] = [
  { key: 'maas', label: 'Maaş', icon: 'wallet-outline' },
  { key: 'ek', label: 'Ek gelir', icon: 'trending-up-outline' },
  { key: 'hediye', label: 'Hediye', icon: 'gift-outline' },
  { key: 'diger-gelir', label: 'Diğer', icon: 'ellipsis-horizontal' },
];

export function findCategory(key: string): Category {
  return [...expenseCategories, ...incomeCategories].find((c) => c.key === key) ?? { key, label: 'Diğer', icon: 'ellipsis-horizontal' };
}

export const quickItems = ['Süt', 'Ekmek', 'Yumurta', 'Peynir', 'Domates', 'Meyve', 'Su', 'Deterjan'];

export const symptoms = [
  { key: 'kramp', label: 'Kramp' },
  { key: 'bas', label: 'Baş ağrısı' },
  { key: 'yorgun', label: 'Yorgunluk' },
  { key: 'siskinlik', label: 'Şişkinlik' },
  { key: 'akne', label: 'Akne' },
  { key: 'ruh', label: 'Ruh hali değişimi' },
  { key: 'istah', label: 'İştah artışı' },
];
