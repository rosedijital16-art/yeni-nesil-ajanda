import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore, uid } from '../store';
import { colors, space, type, radius } from '../theme';
import { LargeTitle, SectionHeader, InputRow, ListRow, CheckCircle, EmptyState, Card, IconButton, Tap, haptic, IconName } from '../components/ui';
import RoomModal from '../components/RoomModal';
import { todayKey, formatLong, formatShort, cycleInfo, formatTL } from '../utils';

function fmtTime(ts: number) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const nav = useNavigation<any>();
  const { state, update, room, syncing, lastSync } = useStore();
  const [roomOpen, setRoomOpen] = useState(false);
  const t = todayKey();
  const [text, setText] = useState('');
  const tasks = useMemo(
    () => state.tasks.filter((x) => x.date === t || (x.date < t && !x.done)).sort((a, b) => Number(a.done) - Number(b.done)),
    [state.tasks, t]
  );
  const ci = cycleInfo(state.cycle);
  const month = t.slice(0, 7);
  const balance = state.txs.filter((x) => x.date.startsWith(month)).reduce((s, x) => s + (x.type === 'income' ? x.amount : -x.amount), 0);
  const toBuy = state.items.filter((i) => !i.done).length;
  const water = state.water[t] ?? 0;
  const done = tasks.filter((x) => x.done).length;

  const add = () => {
    const title = text.trim();
    if (!title) return;
    haptic();
    update((s) => ({ ...s, tasks: [{ id: uid(), title, date: t, done: false }, ...s.tasks] }));
    setText('');
  };
  const toggle = (id: string) => {
    haptic();
    update((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) }));
  };
  const remove = (id: string) => update((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== id) }));

  const tiles: { key: string; icon: IconName; rose?: boolean; value: string; caption: string; tab: string }[] = [
    {
      key: 'c', icon: 'flower-outline', rose: true, tab: 'Döngü',
      value: ci ? `${ci.day}. gün` : 'Başla',
      caption: ci ? (ci.daysUntil > 0 ? `Regle ${ci.daysUntil} gün` : ci.daysUntil === 0 ? 'Regl bugün bekleniyor' : `${-ci.daysUntil} gün gecikti`) : 'Regl takibini kur',
    },
    { key: 'f', icon: 'wallet-outline', tab: 'Finans', value: formatTL(balance), caption: 'Bu ayın bakiyesi' },
    { key: 'm', icon: 'cart-outline', tab: 'Market', value: String(toBuy), caption: 'Ürün alınacak' },
    { key: 'w', icon: 'water-outline', tab: 'Rutin', value: `${water}/${state.waterGoal}`, caption: 'Bardak su' },
  ];

  const header = (
    <View>
      <LargeTitle
        eyebrow={formatLong(t)}
        title="Bugün"
        right={
          <Tap onPress={() => setRoomOpen(true)} accessibilityLabel="Ortak oda" style={styles.roomBtn}>
            <Ionicons name="people" size={18} color={colors.accent} />
            <Text style={styles.roomBtnText}>Ortak Oda</Text>
          </Tap>
        }
      />
      <Tap onPress={() => setRoomOpen(true)} accessibilityLabel="Ortak oda ayarları" style={styles.roomBanner}>
        <View style={styles.roomBannerLeft}>
          <View style={[styles.roomBannerIcon, { backgroundColor: room ? colors.accentTint : colors.fill }]}>
            <Ionicons name={room ? 'cloud-done' : 'people'} size={20} color={room ? colors.accent : colors.muted} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: colors.ink }]}>
              {room ? `Ortak Oda: ${room}` : 'Ortak Oda (Cihazlar Arası Eşitleme)'}
            </Text>
            <Text style={[type.caption, { color: colors.muted, marginTop: 2 }]}>
              {room ? (syncing ? 'Eşitleniyor…' : lastSync ? `Bağlı · Son eşitleme ${fmtTime(lastSync)}` : 'Buluta bağlı') : 'Eşinle ortak kullanmak için oda kodu gir veya yeni oluştur'}
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </Tap>
      <View style={styles.grid}>
        {tiles.map((x) => (
          <Card key={x.key} style={styles.tile} onPress={() => nav.navigate(x.tab)}>
            <View style={[styles.tileIcon, { backgroundColor: x.rose ? colors.roseTint : colors.accentTint }]}>
              <Ionicons name={x.icon} size={20} color={x.rose ? colors.rose : colors.accent} />
            </View>
            <Text style={[type.headline, type.num, { marginTop: space.md }]} numberOfLines={1}>{x.value}</Text>
            <Text style={[type.caption, { marginTop: 2 }]} numberOfLines={1}>{x.caption}</Text>
          </Card>
        ))}
      </View>
      <SectionHeader title="Yapılacaklar" meta={tasks.length ? `${done}/${tasks.length}` : undefined} />
      <InputRow value={text} onChangeText={setText} placeholder="Yeni görev ekle" onSubmit={add} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={tasks}
        keyExtractor={(x) => x.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: insets.top + space.sm + (Platform.OS === 'web' ? 44 : 0),
          paddingHorizontal: space.xl,
          paddingBottom: space.x4,
        }}
        ListHeaderComponent={header}
        ListEmptyComponent={<EmptyState icon="checkbox-outline" title="Bugün için plan yok" text="Yukarıya bir görev yaz ve ekle tuşuna bas." />}
        renderItem={({ item, index }) => (
          <ListRow
            first={index === 0}
            last={index === tasks.length - 1}
            leading={<CheckCircle done={item.done} />}
            onPress={() => toggle(item.id)}
            title={item.title}
            titleStyle={item.done ? { color: colors.muted, textDecorationLine: 'line-through' } : null}
            subtitle={item.date < t ? `Gecikmiş · ${formatShort(item.date)}` : undefined}
            right={<IconButton icon="close" color={colors.muted} size={20} label="Sil" onPress={() => remove(item.id)} />}
          />
        )}
      />
      <RoomModal visible={roomOpen} onClose={() => setRoomOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: { flexBasis: '46%', flexGrow: 1 },
  tileIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  roomBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.accentTint, borderRadius: radius.pill, paddingHorizontal: 14, minHeight: 44, marginBottom: 4 },
  roomBtnText: { fontSize: 15, fontWeight: '600', color: colors.accent },
  roomBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: space.md,
    marginBottom: space.lg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  roomBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: space.md, flex: 1 },
  roomBannerIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
