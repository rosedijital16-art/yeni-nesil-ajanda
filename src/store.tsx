import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState as RNAppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cloudConfigured, fetchRoom, mergeStates, pushRoom, reasonMessage, ROOM_KEY, type SyncReason } from './sync';

export type Task = { id: string; title: string; date: string; done: boolean };
export type TxType = 'income' | 'expense';
export type Tx = { id: string; type: TxType; amount: number; category: string; note: string; date: string };
export type Item = { id: string; name: string; done: boolean };
export type Habit = { id: string; name: string; log: string[] };
export type Cycle = { periods: string[]; cycleLength: number; periodLength: number; symptoms: Record<string, string[]> };

export type AppState = {
  tasks: Task[];
  txs: Tx[];
  items: Item[];
  habits: Habit[];
  water: Record<string, number>;
  waterGoal: number;
  cycle: Cycle;
};

const initial: AppState = {
  tasks: [],
  txs: [],
  items: [],
  habits: [
    { id: 'h1', name: '10 dakika yürüyüş', log: [] },
    { id: 'h2', name: 'Kitap okuma', log: [] },
    { id: 'h3', name: 'Vitamin', log: [] },
  ],
  water: {},
  waterGoal: 8,
  cycle: { periods: [], cycleLength: 28, periodLength: 5, symptoms: {} },
};

const KEY = 'yeni-nesil-ajanda-v1';

type Ctx = {
  state: AppState;
  update: (fn: (s: AppState) => AppState) => void;
  room: string | null;
  setRoom: (code: string | null) => void;
  syncing: boolean;
  lastSync: number | null;
  syncError: string | null;
  cloudConfigured: boolean;
  refresh: () => void;
};
const StoreContext = createContext<Ctx | null>(null);

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initial);
  const [room, setRoomState] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<number | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const loaded = useRef(false);
  const roomRef = useRef<string | null>(null);
  const suppressPush = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const p = JSON.parse(raw) as Partial<AppState>;
          suppressPush.current = true;
          setState((s) => ({ ...s, ...p, cycle: { ...s.cycle, ...(p.cycle ?? {}) } }));
        }
        const r = await AsyncStorage.getItem(ROOM_KEY);
        if (r) {
          roomRef.current = r;
          setRoomState(r);
        }
      } catch {}
      loaded.current = true;
      if (roomRef.current) pullRef.current(roomRef.current);
    })();
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
    } catch {}
  }, [state]);

  const applyError = useCallback((r: SyncReason | null) => {
    setSyncError(r ? reasonMessage(r) : null);
  }, []);

  const pull = useCallback(
    async (code: string) => {
      setSyncing(true);
      const res = await fetchRoom(code);
      if (roomRef.current !== code) {
        setSyncing(false);
        return;
      }
      if (res.ok) {
        if (res.data) {
          const remote = res.data;
          suppressPush.current = true;
          setState((s) => mergeStates(s, remote));
          setLastSync(Date.now());
          applyError(null);
        } else {
          await pushRoom(code, stateRef.current);
          setLastSync(Date.now());
          applyError(null);
        }
      } else {
        applyError(res.reason);
      }
      setSyncing(false);
    },
    [applyError]
  );
  const pullRef = useRef(pull);
  pullRef.current = pull;

  const push = useCallback(
    async (code: string, data: AppState) => {
      const res = await pushRoom(code, data);
      if (roomRef.current !== code) return;
      if (res.ok) {
        setLastSync(Date.now());
        applyError(null);
      } else {
        applyError(res.reason);
      }
    },
    [applyError]
  );

  useEffect(() => {
    if (!loaded.current || !room) return;
    if (suppressPush.current) {
      suppressPush.current = false;
      return;
    }
    const t = setTimeout(() => push(room, state), 1200);
    return () => clearTimeout(t);
  }, [state, room, loaded.current]);

  useEffect(() => {
    if (!room) return;
    const id = setInterval(() => pullRef.current(room), 30000);
    return () => clearInterval(id);
  }, [room]);

  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (s) => {
      if (s === 'active' && roomRef.current) pullRef.current(roomRef.current);
    });
    return () => sub.remove();
  }, []);

  const setRoom = useCallback((code: string | null) => {
    roomRef.current = code;
    setRoomState(code);
    setLastSync(null);
    setSyncError(null);
    AsyncStorage.setItem(ROOM_KEY, code ?? '').catch(() => {});
    if (code) pullRef.current(code);
  }, []);

  const update = useCallback((fn: (s: AppState) => AppState) => setState(fn), []);

  return (
    <StoreContext.Provider
      value={{ state, update, room, setRoom, syncing, lastSync, syncError, cloudConfigured: cloudConfigured(), refresh: () => room && pullRef.current(room) }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const c = useContext(StoreContext);
  if (c) return c;
  throw new Error('StoreProvider missing');
}
