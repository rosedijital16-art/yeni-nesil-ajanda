import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore, uid, Habit } from '../store';
import { colors, space, type } from '../theme';
import { LargeTitle, Card, SectionHeader, InputRow, ListRow, CheckCircle, IconButton, Tap, EmptyState, haptic } from '../components/ui';
import { todayKey, addDays, formatLong } from '../utils';

function streak(h: Habit, t: string) {
  let k = h.log.includes(t) ? t : addDays(t, -1);
  let n = 0;
  while (h.log.includes(k)) {
    n++;
    k = addDays(k, -1);
  }
  return n;
}

export default function RoutineScreen() {
  const insets = useSafeAreaInsets();
  const { state, update } = useStore();
  const t = todayKey();
  const water = state.water[t] ?? 0;
  const [text, setText] = useState('');
  const [editing, setEditing] = useState(false);

  const setWater = (n: number) => {
    haptic();
    update((s) => ({ ...s, water: { ...s.water, [t]: Math.max(0, n) } }));
  };
  const toggle = (id: string) => {
    haptic();
    update((s) => ({ ...s, habits: s.habits.map((h) => (h.id === id ? { ...h, log: h.log.includes(t) ? h.log.filter((x) => x !== t) : [...h.log, t] } : h)) }));
  };
  const add = () => {
    const n = text.trim();
    if (!n) return;
    update((s) => ({ ...s, habits: [...s.habits, { id: uid(), name: n, log: [] }] }));
    setText('');
  };
  const remove = (id: string) => update((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== id) }));
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: insets.top + space.sm, paddingHorizontal: space.xl, paddingBottom: space.x4 }}>
      <LargeTitle eyebrow={formatLong(t)} title="Rutin" />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={type.headline}>Su</Text>
            <Text style={[type.caption, type.num]}>{`${water} / ${state.waterGoal} bardak`}</Text>
          </View>
          <IconButton icon="remove" variant="tint" label="Azalt" onPress={() => setWater(water - 1)} disabled={water === 0} />
          <View style={{ width: space.sm }} />
          <IconButton icon="add" variant="filled" label="Bir bardak ekle" onPress={() => setWater(water + 1)} />
        </View>
        <View style={styles.glasses}>
          {Array.from({ length: state.waterGoal }, (_, i) => (
            <Tap key={i} style={styles.glass} onPress={() => setWater(water === i + 1 ? i : i + 1)} accessibilityLabel={`${i + 1} bardak`}>
              <Ionicons name={i < water ? 'water' : 'water-outline'} size={26} color={i < water ? colors.accent : colors.muted} />
            </Tap>
          ))}
        </View>
      </Card>

      <SectionHeader title="Alışkanlıklar" action={state.habits.length ? (editing ? 'Bitti' : 'Düzenle') : undefined} onAction={() => setEditing(!editing)} />
      <InputRow value={text} onChangeText={setText} placeholder="Yeni alışkanlık ekle" onSubmit={add} />
      {state.habits.length === 0 ? (
        <EmptyState icon="sparkles-outline" title="Henüz alışkanlık yok" text="Her gün yapmak istediğin bir şeyi yukarıya yaz." />
      ) : null}
      {state.habits.map((h, i) => {
        const on = h.log.includes(t);
        const s = streak(h, t);
        return (
          <ListRow
            key={h.id}
            first={i === 0}
            last={i === state.habits.length - 1}
            title={h.name}
            onPress={editing ? undefined : () => toggle(h.id)}
            subtitle={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.xs }}>
                <View style={{ flexDirection: 'row', gap: 4 }}>
                  {last7.map((k) => (
                    <View key={k} style={[styles.dot, h.log.includes(k) && { backgroundColor: colors.accent }]} />
                  ))}
                </View>
                <Text style={[type.caption, type.num]}>{s ? `${s} gün seri` : 'Bugün başla'}</Text>
              </View>
            }
            right={editing ? <IconButton icon="trash-outline" color={colors.danger} size={20} label="Sil" onPress={() => remove(h.id)} /> : <CheckCircle done={on} />}
          />
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  glasses: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.lg },
  glass: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.fill },
});
