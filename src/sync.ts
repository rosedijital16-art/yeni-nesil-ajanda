import type { AppState } from './store';

const TABLE = 'ajanda_rooms';
export const ROOM_KEY = 'yeni-nesil-ajanda-room';

export type SyncReason = 'config' | 'network' | 'auth' | 'table';
export type PullResult =
  | { ok: true; data: Partial<AppState> | null; updatedAt: string | null }
  | { ok: false; reason: SyncReason };

const env = process.env as Record<string, string | undefined>;

export function getSupabaseConfig(): { url: string; key: string } | null {
  let url = (env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim();
  const key = (env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();
  if (!url || !key) return null;
  url = url.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(url)) return null;
  return { url, key };
}

export const cloudConfigured = () => getSupabaseConfig() !== null;

function headers(key: string): Record<string, string> {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: 'application/json',
  };
}

export async function fetchRoom(code: string): Promise<PullResult> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, reason: 'config' };
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/${TABLE}?room_code=eq.${encodeURIComponent(code)}&select=data,updated_at`,
      { headers: headers(cfg.key) }
    );
    if (res.status === 401 || res.status === 403) return { ok: false, reason: 'auth' };
    if (res.status === 404) return { ok: false, reason: 'table' };
    if (!res.ok) return { ok: false, reason: 'network' };
    const rows = (await res.json()) as { data?: unknown; updated_at?: string }[];
    if (!Array.isArray(rows) || rows.length === 0) return { ok: true, data: null, updatedAt: null };
    return { ok: true, data: (rows[0].data ?? null) as Partial<AppState> | null, updatedAt: rows[0].updated_at ?? null };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

export async function pushRoom(code: string, data: AppState): Promise<PullResult> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, reason: 'config' };
  try {
    const res = await fetch(`${cfg.url}/rest/v1/${TABLE}?on_conflict=room_code`, {
      method: 'POST',
      headers: { ...headers(cfg.key), 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([{ room_code: code, data, updated_at: new Date().toISOString() }]),
    });
    if (res.status === 401 || res.status === 403) return { ok: false, reason: 'auth' };
    if (res.status === 404) return { ok: false, reason: 'table' };
    if (!res.ok) return { ok: false, reason: 'network' };
    return { ok: true, data: null, updatedAt: null };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

const byId = <T extends { id: string }>(a: T[], b: T[]): T[] => {
  const m = new Map<string, T>();
  for (const x of a) m.set(x.id, x);
  for (const x of b) if (!m.has(x.id)) m.set(x.id, x);
  return [...m.values()];
};

export function mergeStates(local: AppState, remote: Partial<AppState>): AppState {
  const water: Record<string, number> = { ...local.water };
  for (const [k, v] of Object.entries(remote.water ?? {})) water[k] = Math.max(water[k] ?? 0, v);
  const symptoms: Record<string, string[]> = { ...local.cycle.symptoms };
  for (const [k, arr] of Object.entries(remote.cycle?.symptoms ?? {})) {
    symptoms[k] = Array.from(new Set([...(symptoms[k] ?? []), ...(arr ?? [])]));
  }
  return {
    tasks: byId(local.tasks, remote.tasks ?? []),
    txs: byId(local.txs, remote.txs ?? []),
    items: byId(local.items, remote.items ?? []),
    habits: byId(local.habits, remote.habits ?? []),
    water,
    waterGoal: Math.max(local.waterGoal, remote.waterGoal ?? 0),
    cycle: {
      periods: Array.from(new Set([...local.cycle.periods, ...(remote.cycle?.periods ?? [])])),
      cycleLength: Math.max(local.cycle.cycleLength, remote.cycle?.cycleLength ?? 0),
      periodLength: Math.max(local.cycle.periodLength, remote.cycle?.periodLength ?? 0),
      symptoms,
    },
  };
}

export function reasonMessage(r: SyncReason): string {
  switch (r) {
    case 'config':
      return 'Supabase ayarları eksik, veriler yalnızca bu cihazda saklanıyor.';
    case 'auth':
      return 'Erişim anahtarı geçersiz, buluta bağlanılamadı.';
    case 'table':
      return 'Oda tablosu bulunamadı, buluta bağlanılamadı.';
    default:
      return 'Bağlantı yok, veriler yalnızca bu cihazda saklanıyor.';
  }
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';

export function generateRoomCode() {
  let letters = '';
  for (let i = 0; i < 4; i++) letters += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  let digits = '';
  for (let i = 0; i < 4; i++) digits += DIGITS[Math.floor(Math.random() * DIGITS.length)];
  return `${letters}-${digits}`;
}

export function normalizeRoomCode(s: string) {
  return s.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12);
}
