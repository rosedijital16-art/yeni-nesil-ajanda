import React from 'react';
import { View, Text, Pressable, StyleSheet, TextInput, Platform, StyleProp, ViewStyle, TextStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { colors, space, radius, type, shadow } from '../theme';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function haptic(kind: 'light' | 'success' = 'light') {
  if (Platform.OS === 'web') return;
  try {
    const p =
      kind === 'success'
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    p.catch(() => {});
  } catch {}
}

type TapProps = {
  onPress?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function Tap({ onPress, onLongPress, style, children, disabled, accessibilityLabel }: TapProps) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [style, pressed && !disabled ? styles.pressed : null]}
    >
      {children}
    </Pressable>
  );
}

export function LargeTitle({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: React.ReactNode }) {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        {eyebrow ? <Text style={type.eyebrow}>{eyebrow}</Text> : null}
        <Text style={type.largeTitle}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Tap onPress={onPress} style={[styles.card, style]}>
        {children}
      </Tap>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionHeader({ title, meta, action, onAction }: { title: string; meta?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.section}>
      <Text style={[type.headline, { flex: 1 }]}>{title}</Text>
      {meta ? <Text style={[type.caption, type.num]}>{meta}</Text> : null}
      {action ? (
        <Tap onPress={onAction} style={styles.sectionAction}>
          <Text style={styles.sectionActionText}>{action}</Text>
        </Tap>
      ) : null}
    </View>
  );
}

type RowProps = {
  icon?: IconName;
  iconColor?: string;
  iconBg?: string;
  leading?: React.ReactNode;
  title: string;
  titleStyle?: StyleProp<TextStyle>;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
  onPress?: () => void;
  first?: boolean;
  last?: boolean;
  chevron?: boolean;
};

export function ListRow({ icon, iconColor = colors.accent, iconBg = colors.accentTint, leading, title, titleStyle, subtitle, right, onPress, first, last, chevron }: RowProps) {
  const hasLead = !!icon || !!leading;
  const content = (
    <>
      {icon ? (
        <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
      ) : leading ? (
        <View style={styles.rowLead}>{leading}</View>
      ) : null}
      <View style={styles.rowText}>
        <Text style={[type.body, titleStyle]} numberOfLines={2}>
          {title}
        </Text>
        {typeof subtitle === 'string' ? (
          <Text style={[type.caption, { marginTop: 2 }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : (
          subtitle ?? null
        )}
      </View>
      {right}
      {chevron ? <Ionicons name="chevron-forward" size={18} color={colors.muted} /> : null}
      {!last ? <View style={[styles.sep, { left: hasLead ? space.lg + 48 : space.lg }]} /> : null}
    </>
  );
  const style = [styles.row, first && styles.rowFirst, last && styles.rowLast];
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [style, pressed && { backgroundColor: colors.fill }]}>
        {content}
      </Pressable>
    );
  }
  return <View style={style}>{content}</View>;
}

export function Button({ label, onPress, variant = 'primary', icon, disabled, style, color }: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary';
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  color?: string;
}) {
  const primary = variant === 'primary';
  const base = color ?? colors.accent;
  const fg = primary ? colors.onAccent : base;
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        { backgroundColor: primary ? base : colors.accentTint },
        !primary && color ? { backgroundColor: colors.roseTint } : null,
        disabled && { opacity: 0.4 },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={20} color={fg} /> : null}
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </Tap>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { key: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.seg}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => {
              haptic();
              onChange(o.key);
            }}
            style={[styles.segItem, on && styles.segOn]}
          >
            <Text style={[styles.segText, on && { color: colors.ink }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({ label, selected, onPress, icon, tone = 'accent' }: { label: string; selected?: boolean; onPress?: () => void; icon?: IconName; tone?: 'accent' | 'rose' }) {
  const c = tone === 'rose' ? colors.rose : colors.accent;
  return (
    <Tap onPress={onPress} style={[styles.chip, selected && { backgroundColor: c }]}>
      {icon ? <Ionicons name={icon} size={16} color={selected ? colors.onAccent : colors.ink} /> : null}
      <Text style={[styles.chipText, selected && { color: colors.onAccent }]}>{label}</Text>
    </Tap>
  );
}

export function EmptyState({ icon, title, text, tone = 'accent', children }: { icon: IconName; title: string; text: string; tone?: 'accent' | 'rose'; children?: React.ReactNode }) {
  const c = tone === 'rose' ? colors.rose : colors.accent;
  const bg = tone === 'rose' ? colors.roseTint : colors.accentTint;
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={28} color={c} />
      </View>
      <Text style={[type.headline, { textAlign: 'center', marginTop: space.lg }]}>{title}</Text>
      <Text style={[type.callout, { textAlign: 'center', marginTop: space.sm }]}>{text}</Text>
      {children}
    </View>
  );
}

export function Field(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput placeholderTextColor={colors.muted} {...props} style={[styles.field, props.style]} />;
}

export function IconButton({ icon, onPress, color = colors.ink, variant = 'plain', size = 22, label, disabled }: {
  icon: IconName;
  onPress?: () => void;
  color?: string;
  variant?: 'plain' | 'tint' | 'filled';
  size?: number;
  label?: string;
  disabled?: boolean;
}) {
  const bg = variant === 'filled' ? colors.accent : variant === 'tint' ? colors.fill : 'transparent';
  return (
    <Tap onPress={onPress} disabled={disabled} accessibilityLabel={label} style={[styles.iconBtn, { backgroundColor: bg }, disabled && { opacity: 0.3 }]}>
      <Ionicons name={icon} size={size} color={variant === 'filled' ? colors.onAccent : color} />
    </Tap>
  );
}

export function InputRow({ value, onChangeText, placeholder, onSubmit }: { value: string; onChangeText: (t: string) => void; placeholder: string; onSubmit: () => void }) {
  return (
    <View style={styles.inputRow}>
      <Field
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        onSubmitEditing={onSubmit}
        returnKeyType="done"
        submitBehavior="submit"
        style={{ flex: 1 }}
      />
      <IconButton icon="add" variant="filled" onPress={onSubmit} label="Ekle" disabled={!value.trim()} />
    </View>
  );
}

export function CheckCircle({ done, color = colors.accent }: { done: boolean; color?: string }) {
  return <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={28} color={done ? color : colors.muted} />;
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.72, transform: [{ scale: 0.98 }] },
  header: { flexDirection: 'row', alignItems: 'flex-end', paddingTop: space.sm, marginBottom: space.xl, gap: space.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.lg, ...shadow },
  section: { flexDirection: 'row', alignItems: 'center', marginTop: space.x3, marginBottom: space.md, gap: space.md, minHeight: 28 },
  sectionAction: { minHeight: 44, justifyContent: 'center', paddingHorizontal: space.xs },
  sectionActionText: { fontSize: 15, fontWeight: '600', color: colors.accent },
  row: { backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, paddingVertical: space.md, minHeight: 60, gap: space.md },
  rowFirst: { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  rowLast: { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
  rowIcon: { width: 36, height: 36, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  rowLead: { width: 36, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1 },
  sep: { position: 'absolute', right: 0, bottom: 0, height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  button: { height: 52, borderRadius: radius.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, paddingHorizontal: space.xl },
  buttonText: { fontSize: 17, fontWeight: '600' },
  seg: { flexDirection: 'row', backgroundColor: colors.fill, borderRadius: radius.sm, padding: space.xs },
  segItem: { flex: 1, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm - 3 },
  segOn: { backgroundColor: colors.surface, ...shadow },
  segText: { fontSize: 15, fontWeight: '600', color: colors.muted },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipText: { fontSize: 15, fontWeight: '500', color: colors.ink },
  empty: { alignItems: 'center', paddingVertical: space.x3, paddingHorizontal: space.xl },
  emptyIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  field: { height: 48, backgroundColor: colors.surface, borderRadius: radius.sm, paddingHorizontal: space.lg, fontSize: 17, color: colors.ink },
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.md },
});
