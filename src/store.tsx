import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

type Ctx = { state: AppState; update: (fn: (s: AppState) => AppState) => void };
const StoreContext = createContext<Ctx | null>(null);

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initial);
  const loaded = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const p = JSON.parse(raw) as Partial<AppState>;
          setState((s) => ({ ...s, ...p, cycle: { ...s.cycle, ...(p.cycle ?? {}) } }));
        }
      } catch {}
      loaded.current = true;
    })();
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
    } catch {}
  }, [state]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState(fn), []);

  return <StoreContext.Provider value={{ state, update }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const c = useContext(StoreContext);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}
