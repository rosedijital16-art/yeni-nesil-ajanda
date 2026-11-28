import React, { useState } from 'react';
import { View, FlatList, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore, uid } from '../store';
import { colors, space } from '../theme';
import { LargeTitle, SectionHeader, InputRow, ListRow, CheckCircle, EmptyState, Chip, IconButton, haptic } from '../components/ui';
import { quickItems } from '../data/categories';

export default function MarketScreen() {
  const insets = useSafeAreaInsets();
  const { state, update } = useStore();
  const [text, setText] = useState('');
  const todo = state.items.filter((i) => !i.done);
  const done = state.items.filter((i) => i.done);

  const add = (name: string) => {
    const n = name.trim();
    if (!n) return;
    haptic();
    update((s) => ({ ...s, items: [{ id: uid(), name: n, done: false }, ...s.items] }));
    setText('');
  };
  const toggle = (id: string) => {
    haptic();
    update((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) }));
  };
  const remove = (id: string) => update((s) => ({ ...s, items: s.items.filter((i) => i.id !== id) }));
  const clear = () => update((s) => ({ ...s, items: s.items.filter((i) => !i.done) }));

  const row = (item: { id: string; name: string; done: boolean }, i: number, len: number) => (
    <ListRow
      key={item.id}
      first={i === 0}
      last={i === len - 1}
      leading={<CheckCircle done={item.done} color={colors.success} />}
      onPress={() => toggle(item.id)}
      title={item.name}
      titleStyle={item.done ? { color: colors.muted, textDecorationLine: 'line-through' } : null}
      right={<IconButton icon="close" size={20} color={colors.muted} label="Sil" onPress={() => remove(item.id)} />}
    />
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={todo}
        keyExtractor={(x) => x.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + space.sm, paddingHorizontal: space.xl, paddingBottom: space.x4 }}
        ListHeaderComponent={
          <View>
            <LargeTitle eyebrow="Alışveriş listesi" title="Market" />
            <InputRow value={text} onChangeText={setText} placeholder="Ürün ekle, örn. 2 kg elma" onSubmit={() => add(text)} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }} style={{ marginHorizontal: -space.xl }}>
              <View style={{ width: space.md }} />
              {quickItems.map((q) => (
                <Chip key={q} label={q} icon="add" onPress={() => add(q)} />
              ))}
              <View style={{ width: space.md }} />
            </ScrollView>
            <SectionHeader title="Alınacaklar" meta={todo.length ? `${todo.length} ürün` : undefined} />
          </View>
        }
        ListEmptyComponent={<EmptyState icon="cart-outline" title="Liste boş" text="Yukarıdan ürün yaz ya da hızlı ekleme çiplerine dokun." />}
        renderItem={({ item, index }) => row(item, index, todo.length)}
        ListFooterComponent={
          done.length ? (
            <View>
              <SectionHeader title="Sepette" action="Temizle" onAction={clear} />
              {done.map((d, i) => row(d, i, done.length))}
            </View>
          ) : undefined
        }
      />
    </View>
  );
}
