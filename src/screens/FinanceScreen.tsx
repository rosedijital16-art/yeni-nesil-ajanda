import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore, uid, TxType } from '../store';
import { colors, space, radius, type } from '../theme';
import { LargeTitle, Card, Button, EmptyState, SectionHeader, Chip, ListRow, IconButton, Segmented, Field, haptic } from '../components/ui';
import { todayKey, formatShort, formatTL, parseAmount, MONTHS } from '../utils';
import { expenseCategories, incomeCategories, findCategory } from '../data/categories';

export default function FinanceScreen() {
  const insets = useSafeAreaInsets();
  const { state, update } = useStore();
  const t = todayKey();
  const [offset, setOffset] = useState(0);
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<TxType>('expense');
  const [amount, setAmount] = useState('');
  const [cat, setCat] = useState('market');
  const [note, setNote] = useState('');

  const now = new Date();
  const m = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const monthKey = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`;
  const list = state.txs.filter((x) => x.date.startsWith(monthKey)).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const income = list.filter((x) => x.type === 'income').reduce((s, x) => s + x.amount, 0);
  const expense = list.filter((x) => x.type === 'expense').reduce((s, x) => s + x.amount, 0);
  const cats = kind === 'expense' ? expenseCategories : incomeCategories;
  const value = parseAmount(amount);

  const save = () => {
    if (value <= 0) return;
    haptic('success');
    update((s) => ({ ...s, txs: [{ id: uid(), type: kind, amount: value, category: cat, note: note.trim(), date: t }, ...s.txs] }));
    setAmount('');
    setNote('');
    setAdding(false);
    setOffset(0);
  };
  const remove = (id: string) => update((s) => ({ ...s, txs: s.txs.filter((x) => x.id !== id) }));

  const header = (
    <View>
      <LargeTitle eyebrow="Bütçe" title="Finans" right={<IconButton icon={adding ? 'close' : 'add'} variant="filled" label="Kayıt ekle" onPress={() => setAdding(!adding)} />} />
      {adding ? (
        <Card style={{ gap: space.md, marginBottom: space.lg }}>
          <Segmented
            options={[{ key: 'expense', label: 'Gider' }, { key: 'income', label: 'Gelir' }]}
            value={kind}
            onChange={(k) => {
              setKind(k);
              setCat(k === 'expense' ? 'market' : 'maas');
            }}
          />
          <View style={styles.amountRow}>
            <Text style={styles.amountSign}>₺</Text>
            <Field value={amount} onChangeText={setAmount} placeholder="0" keyboardType="decimal-pad" style={styles.amount} />
          </View>
          <View style={styles.wrap}>
            {cats.map((c) => (
              <Chip key={c.key} label={c.label} icon={c.icon} selected={cat === c.key} onPress={() => setCat(c.key)} />
            ))}
          </View>
          <Field value={note} onChangeText={setNote} placeholder="Not (isteğe bağlı)" style={{ backgroundColor: colors.bg }} />
          <Button label="Kaydet" onPress={save} disabled={value <= 0} />
        </Card>
      ) : null}
      <View style={styles.monthRow}>
        <IconButton icon="chevron-back" label="Önceki ay" onPress={() => setOffset(offset - 1)} />
        <Text style={[type.bodyStrong, { flex: 1, textAlign: 'center' }]}>{`${MONTHS[m.getMonth()]} ${m.getFullYear()}`}</Text>
        <IconButton icon="chevron-forward" label="Sonraki ay" disabled={offset >= 0} onPress={() => setOffset(offset + 1)} />
      </View>
      <View style={styles.balance}>
        <Text style={styles.balLabel}>Bakiye</Text>
        <Text style={styles.balValue}>{formatTL(income - expense)}</Text>
        <View style={{ flexDirection: 'row', marginTop: space.lg }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.balLabel}>Gelir</Text>
            <Text style={styles.balSmall}>{formatTL(income)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.balLabel}>Gider</Text>
            <Text style={styles.balSmall}>{formatTL(expense)}</Text>
          </View>
        </View>
      </View>
      <SectionHeader title="Hareketler" meta={list.length ? `${list.length} kayıt` : undefined} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={list}
        keyExtractor={(x) => x.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + space.sm, paddingHorizontal: space.xl, paddingBottom: space.x4 }}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState icon="wallet-outline" title="Bu ay kayıt yok" text="Gelir ve giderlerini ekle, ayın bakiyesini burada gör.">
            {!adding ? <Button label="İlk kaydı ekle" icon="add" style={{ marginTop: space.lg }} onPress={() => setAdding(true)} /> : null}
          </EmptyState>
        }
        renderItem={({ item, index }) => {
          const c = findCategory(item.category);
          return (
            <ListRow
              first={index === 0}
              last={index === list.length - 1}
              icon={c.icon}
              iconColor={item.type === 'income' ? colors.success : colors.accent}
              iconBg={item.type === 'income' ? colors.successTint : colors.accentTint}
              title={c.label}
              subtitle={item.note ? `${item.note} · ${formatShort(item.date)}` : formatShort(item.date)}
              right={
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={[type.bodyStrong, type.num, { color: item.type === 'income' ? colors.success : colors.ink }]}>
                    {formatTL(item.type === 'income' ? item.amount : -item.amount, true)}
                  </Text>
                  <IconButton icon="close" size={18} color={colors.muted} label="Sil" onPress={() => remove(item.id)} />
                </View>
              }
            />
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  amountRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bg, borderRadius: radius.sm, paddingLeft: space.lg },
  amountSign: { fontSize: 28, fontWeight: '700', color: colors.muted },
  amount: { flex: 1, height: 60, fontSize: 28, fontWeight: '700', backgroundColor: 'transparent', fontVariant: ['tabular-nums'] },
  monthRow: { flexDirection: 'row', alignItems: 'center', marginBottom: space.sm },
  balance: { backgroundColor: colors.accent, borderRadius: radius.lg, padding: space.xl },
  balLabel: { fontSize: 15, color: 'rgba(255,255,255,0.78)' },
  balValue: { fontSize: 34, fontWeight: '700', letterSpacing: -0.8, color: colors.onAccent, fontVariant: ['tabular-nums'], marginTop: 2 },
  balSmall: { fontSize: 17, fontWeight: '600', color: colors.onAccent, fontVariant: ['tabular-nums'], marginTop: 2 },
});
