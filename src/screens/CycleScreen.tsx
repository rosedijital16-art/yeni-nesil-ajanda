import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { useStore } from '../store';
import { colors, space, radius, type } from '../theme';
import { LargeTitle, Card, Button, EmptyState, SectionHeader, Chip, ListRow, IconButton, Tap, haptic } from '../components/ui';
import { todayKey, addDays, diffDays, cycleInfo, dayKind, formatShort, formatLong, fromKey, DAYS_SHORT } from '../utils';
import { symptoms } from '../data/categories';

function DayPicker({ onPick }: { onPick: (k: string) => void }) {
  const t = todayKey();
  const days = Array.from({ length: 45 }, (_, i) => addDays(t, -i));
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, paddingVertical: space.sm }}>
      {days.map((k) => {
        const d = fromKey(k);
        return (
          <Tap key={k} onPress={() => onPick(k)} style={styles.pick}>
            <Text style={type.caption}>{k === t ? 'Bugün' : DAYS_SHORT[d.getDay()]}</Text>
            <Text style={[type.bodyStrong, type.num]}>{d.getDate()}</Text>
          </Tap>
        );
      })}
    </ScrollView>
  );
}

export default function CycleScreen() {
  const insets = useSafeAreaInsets();
  const { state, update } = useStore();
  const c = state.cycle;
  const t = todayKey();
  const info = cycleInfo(c);
  const [picking, setPicking] = useState(false);

  const logStart = (k: string) => {
    haptic('success');
    update((s) => {
      const periods = Array.from(new Set([k, ...s.cycle.periods])).sort((a, b) => (a < b ? 1 : -1));
      const diffs: number[] = [];
      for (let i = 0; i < periods.length - 1 && diffs.length < 6; i++) {
        const d = diffDays(periods[i], periods[i + 1]);
        if (d >= 21 && d <= 45) diffs.push(d);
      }
      const cycleLength = diffs.length ? Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length) : s.cycle.cycleLength;
      return { ...s, cycle: { ...s.cycle, periods, cycleLength } };
    });
    setPicking(false);
  };
  const removeStart = (k: string) => update((s) => ({ ...s, cycle: { ...s.cycle, periods: s.cycle.periods.filter((p) => p !== k) } }));
  const setLen = (f: 'cycleLength' | 'periodLength', d: number, min: number, max: number) =>
    update((s) => ({ ...s, cycle: { ...s.cycle, [f]: Math.min(max, Math.max(min, s.cycle[f] + d)) } }));
  const today = c.symptoms[t] ?? [];
  const toggleSym = (key: string) =>
    update((s) => {
      const cur = s.cycle.symptoms[t] ?? [];
      const next = cur.includes(key) ? cur.filter((x) => x !== key) : [...cur, key];
      return { ...s, cycle: { ...s.cycle, symptoms: { ...s.cycle.symptoms, [t]: next } } };
    });

  const size = 220, stroke = 16, r = (size - stroke) / 2, circ = 2 * Math.PI * r;
  const progress = info ? Math.min(info.day / info.len, 1) : 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + space.sm, paddingHorizontal: space.xl, paddingBottom: space.x4 }}>
      <LargeTitle eyebrow="Regl takibi" title="Döngü" />
      {!info ? (
        <Card>
          <EmptyState icon="flower-outline" tone="rose" title="Döngünü takip etmeye başla" text="Son reglinin başladığı günü seç. Sonraki tarihi ve doğurgan günleri senin için hesaplayalım." />
          <DayPicker onPick={logStart} />
        </Card>
      ) : (
        <>
          <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
            <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
                <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.roseTint} strokeWidth={stroke} fill="none" />
                <Circle
                  cx={size / 2} cy={size / 2} r={r} stroke={colors.rose} strokeWidth={stroke} fill="none" strokeLinecap="round"
                  strokeDasharray={`${circ} ${circ}`} strokeDashoffset={circ * (1 - progress)} transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
              </Svg>
              <Text style={type.caption}>Döngünün</Text>
              <Text style={[type.largeTitle, type.num]}>{info.day}. günü</Text>
              <Text style={[type.callout, { color: colors.rose, fontWeight: '600' }]}>{info.phase}</Text>
            </View>
            <View style={styles.stats}>
              <View style={{ flex: 1 }}>
                <Text style={type.caption}>Sonraki regl</Text>
                <Text style={type.bodyStrong}>{formatShort(info.next)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.caption}>Kalan</Text>
                <Text style={[type.bodyStrong, type.num]}>{info.daysUntil >= 0 ? `${info.daysUntil} gün` : `${-info.daysUntil} gün gecikti`}</Text>
              </View>
            </View>
          </Card>
          <View style={{ gap: space.sm, marginTop: space.lg }}>
            {info.last !== t ? <Button label="Regl bugün başladı" icon="water" color={colors.rose} onPress={() => logStart(t)} /> : null}
            <Button label={picking ? 'Vazgeç' : 'Başka bir gün seç'} variant="secondary" color={colors.rose} onPress={() => setPicking(!picking)} />
            {picking ? <DayPicker onPick={logStart} /> : null}
          </View>

          <SectionHeader title="Önümüzdeki 14 gün" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
            {Array.from({ length: 14 }, (_, i) => addDays(t, i)).map((k) => {
              const kind = dayKind(c, k);
              const d = fromKey(k);
              const bg = kind === 'period' || kind === 'predicted' ? colors.rose : kind === 'ovulation' ? colors.accent : kind === 'fertile' ? colors.accentTint : colors.surface;
              const fg = kind === 'period' || kind === 'predicted' || kind === 'ovulation' ? colors.onAccent : colors.ink;
              return (
                <View key={k} style={{ alignItems: 'center', gap: space.xs }}>
                  <Text style={type.caption}>{DAYS_SHORT[d.getDay()]}</Text>
                  <View style={[styles.day, { backgroundColor: bg }, k === t && styles.today]}>
                    <Text style={[styles.dayText, { color: fg }]}>{d.getDate()}</Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>
          <View style={styles.legend}>
            <Legend color={colors.rose} label="Regl" />
            <Legend color={colors.accentTint} label="Doğurgan" />
            <Legend color={colors.accent} label="Yumurtlama" />
          </View>

          <SectionHeader title="Bugün nasılsın?" />
          <View style={styles.wrap}>
            {symptoms.map((s) => (
              <Chip key={s.key} label={s.label} tone="rose" selected={today.includes(s.key)} onPress={() => toggleSym(s.key)} />
            ))}
          </View>

          <SectionHeader title="Ayarlar" />
          <ListRow first title="Döngü süresi" right={<Stepper value={`${c.cycleLength} gün`} onMinus={() => setLen('cycleLength', -1, 21, 45)} onPlus={() => setLen('cycleLength', 1, 21, 45)} />} />
          <ListRow last title="Regl süresi" right={<Stepper value={`${c.periodLength} gün`} onMinus={() => setLen('periodLength', -1, 2, 10)} onPlus={() => setLen('periodLength', 1, 2, 10)} />} />

          <SectionHeader title="Geçmiş" />
          {c.periods.map((p, i) => (
            <ListRow
              key={p}
              first={i === 0}
              last={i === c.periods.length - 1}
              icon="water-outline"
              iconColor={colors.rose}
              iconBg={colors.roseTint}
              title={formatLong(p)}
              subtitle={c.periods[i + 1] ? `${diffDays(p, c.periods[i + 1])} günlük döngü` : 'İlk kayıt'}
              right={<IconButton icon="trash-outline" color={colors.muted} size={20} label="Sil" onPress={() => removeStart(p)} />}
            />
          ))}
        </>
      )}
      <Text style={[type.caption, { marginTop: space.xxl }]}>Tahminler bilgilendirme amaçlıdır, tıbbi tavsiye ya da doğum kontrolü yerine geçmez.</Text>
    </ScrollView>
  );
}

function Stepper({ value, onMinus, onPlus }: { value: string; onMinus: () => void; onPlus: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <IconButton icon="remove" size={20} label="Azalt" onPress={onMinus} />
      <Text style={[type.bodyStrong, type.num, { minWidth: 64, textAlign: 'center' }]}>{value}</Text>
      <IconButton icon="add" size={20} label="Artır" onPress={onPlus} />
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
      <Text style={type.caption}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pick: { width: 56, height: 64, borderRadius: radius.sm, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', alignSelf: 'stretch', marginTop: space.xl, paddingHorizontal: space.sm },
  day: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 2, borderColor: colors.ink },
  dayText: { fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
  legend: { flexDirection: 'row', gap: space.lg, marginTop: space.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
