import React, { useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, space, radius, type, shadow } from '../theme';
import { Tap, Field, Button, IconButton, haptic } from './ui';
import { generateRoomCode, normalizeRoomCode } from '../sync';
import { useStore } from '../store';

function fmtTime(ts: number) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function RoomModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { room, setRoom, syncing, lastSync, syncError, cloudConfigured, refresh } = useStore();
  const [text, setText] = useState('');

  useEffect(() => {
    if (visible) setText('');
  }, [visible]);

  const join = (code: string) => {
    const c = normalizeRoomCode(code);
    if (!c) return;
    haptic();
    setRoom(c);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Tap style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Kapat">
          <View />
        </Tap>
        <View style={styles.sheet}>
          <View style={styles.sheetHead}>
            <Text style={type.headline}>Ortak Oda</Text>
            <IconButton icon="close" onPress={onClose} label="Kapat" />
          </View>
          <Text style={[type.callout, { marginTop: space.xs }]}>
            Eşinle aynı oda kodunu girdiğinizde görevler, harcamalar, market listesi, su takibi ve döngü verisi iki cihaz arasında eşitlenir. Kodu olan herkes odaya katılabilir.
          </Text>

          {!cloudConfigured ? (
            <View style={[styles.note, { backgroundColor: colors.roseTint }]}>
              <Ionicons name="cloud-offline-outline" size={18} color={colors.rose} />
              <Text style={[type.caption, styles.noteText]}>
                Bulut eşitleme ayarlı değil — veriler yalnızca bu cihazda saklanıyor.
              </Text>
            </View>
          ) : room ? (
            <View style={[styles.note, { backgroundColor: colors.accentTint }]}>
              <Ionicons name={syncing ? 'sync' : syncError ? 'alert-circle-outline' : 'cloud-done-outline'} size={18} color={syncError ? colors.danger : colors.accent} />
              <Text style={[type.caption, styles.noteText, syncError ? { color: colors.danger } : null]}>
                {syncing ? 'Eşitleniyor…' : syncError ? syncError : lastSync ? `Son eşitleme ${fmtTime(lastSync)} · Oda ${room}` : 'Eşitleme başlıyor…'}
              </Text>
            </View>
          ) : null}

          {room ? (
            <View style={styles.currentRow}>
              <View style={[styles.codeBadge, shadow]}>
                <Text style={type.eyebrow}>Mevcut oda kodu</Text>
                <Text style={[type.title, type.num, { letterSpacing: 2 }]}>{room}</Text>
              </View>
              <Button label="Yenile" variant="secondary" icon="refresh" onPress={refresh} style={{ flex: 1 }} />
            </View>
          ) : null}

          <Text style={[type.eyebrow, { marginTop: space.lg }]}>Odaya katıl</Text>
          <View style={styles.joinRow}>
            <Field
              value={text}
              onChangeText={(t) => setText(normalizeRoomCode(t))}
              placeholder="Oda kodu (örn. ABCD-1234)"
              autoCapitalize="characters"
              autoCorrect={false}
              onSubmitEditing={() => join(text)}
              returnKeyType="done"
              style={{ flex: 1 }}
            />
            <IconButton icon="arrow-forward" variant="filled" onPress={() => join(text)} label="Katıl" disabled={!text.trim()} />
          </View>
          <Button label="Yeni kod oluştur ve katıl" variant="secondary" icon="add" onPress={() => join(generateRoomCode())} style={{ marginTop: space.md }} />
          {room ? (
            <Button
              label="Odadan çık"
              variant="secondary"
              color={colors.rose}
              icon="exit-outline"
              onPress={() => {
                haptic();
                setRoom(null);
                onClose();
              }}
              style={{ marginTop: space.md }}
            />
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(31,26,43,0.45)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl },
  sheet: { width: '100%', maxWidth: 420, backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.xxl, ...shadow },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  note: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.sm, marginTop: space.lg },
  noteText: { flex: 1, color: colors.ink },
  currentRow: { flexDirection: 'row', alignItems: 'stretch', gap: space.md, marginTop: space.lg },
  codeBadge: { backgroundColor: colors.fill, borderRadius: radius.sm, paddingHorizontal: space.lg, paddingVertical: space.md, gap: 2, justifyContent: 'center' },
  joinRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.md },
});
