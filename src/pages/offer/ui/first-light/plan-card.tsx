import Calendar03Icon from '@hugeicons/core-free-icons/Calendar03Icon';
import SquareUnlock02Icon from '@hugeicons/core-free-icons/SquareUnlock02Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts, v3MaxScale } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import type { Receipt } from '../../model/checkout';
import { checkout as c } from './palette';

export function PlanCard({ receipt, checked, busy, onPress }: {
  receipt: Receipt; checked?: boolean; busy: boolean; onPress?: () => void;
}) {
  const { name, option, price, caption, detail } = receipt;
  const selected = checked ?? true;
  return (
    <Pressable accessibilityRole={checked != null ? 'radio' : onPress ? 'button' : 'text'} accessibilityLabel={`${name}. ${option}`}
      accessibilityState={checked != null ? { checked, disabled: busy } : { selected: true }}
      disabled={busy} onPress={onPress}
      style={({ pressed }) => [s.card, selected && s.checked, onPress && pressed && s.pressed]}>
      <View style={[s.ring, selected && s.tick]}>
        {selected && <HugeiconsIcon icon={Tick02Icon} size={16} color={c.onAccent} strokeWidth={2.5} />}
      </View>
      <View style={s.columns}>
        <View style={s.column}>
          <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.name}>{name}</Text>
          <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={[s.detail, selected && s.highlight]}>{detail}</Text>
        </View>
        <View style={[s.column, s.cost]}>
          <Text maxFontSizeMultiplier={v3MaxScale.title} numberOfLines={1} adjustsFontSizeToFit style={s.price}>{price}</Text>
          <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={[s.detail, s.right]}>{caption}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export function ChargeSummary({ receipt }: { receipt: Receipt }) {
  return (
    <View style={s.summary}>
      <View style={s.charge} accessible>
        <HugeiconsIcon icon={SquareUnlock02Icon} size={18} color={c.onAccent} />
        <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.when}>{receipt.today}</Text>
      </View>
      <View style={s.charge} accessible>
        <HugeiconsIcon icon={Calendar03Icon} size={18} color={c.onAccent} />
        <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.when}>{receipt.nextCharge}</Text>
      </View>
    </View>
  );
}

export function GiftCard({ receipt }: { receipt: Receipt }) {
  const t = useT();
  return (
    <View style={s.gift} accessible>
      <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.regular}>{t('paymentCare.regularYear', { price: receipt.price })}</Text>
      <Text maxFontSizeMultiplier={v3MaxScale.display} numberOfLines={1} adjustsFontSizeToFit style={s.amount}>{receipt.due}</Text>
      <Text maxFontSizeMultiplier={v3MaxScale.chrome} style={s.due}>{t('paymentCare.dueNoTrial')}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    minHeight: 83, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 15, paddingVertical: 10,
    backgroundColor: c.white, borderRadius: 18, borderCurve: 'continuous', borderWidth: 1, borderColor: c.divider,
  },
  checked: { backgroundColor: c.white, borderColor: c.accent, borderWidth: 2 },
  pressed: { opacity: 0.65 },
  ring: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: c.ring, justifyContent: 'center', alignItems: 'center' },
  tick: { borderColor: c.accent, backgroundColor: c.accent },
  columns: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 9 },
  column: { maxWidth: '100%', gap: 3 },
  name: { ...fonts.semibold(19, -0.55), color: c.ink },
  detail: { ...fonts.regular(16, -0.3), color: c.secondary },
  highlight: { ...fonts.semibold(16, -0.3), color: c.onAccent },
  cost: { marginLeft: 'auto', gap: 2 },
  right: { textAlign: 'right' },
  price: { ...fonts.bold(26, -0.9), color: c.ink, textAlign: 'right' },
  summary: {
    borderTopWidth: 1, borderColor: c.divider, minHeight: 58, paddingVertical: 12,
    flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-evenly', gap: 10,
  },
  charge: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '100%' },
  when: { ...fonts.medium(16, -0.25), color: c.ink, flexShrink: 1 },
  gift: {
    minHeight: 146, borderWidth: 2, borderColor: c.accent, borderRadius: 23, borderCurve: 'continuous',
    backgroundColor: c.white, padding: 14, justifyContent: 'center', gap: 5,
  },
  regular: { ...fonts.regular(17, -0.35), textAlign: 'center', color: c.secondary, textDecorationLine: 'line-through' },
  amount: { ...fonts.bold(44, -1.6), textAlign: 'center', color: c.ink },
  due: { ...fonts.semibold(17, -0.35), textAlign: 'center', color: c.onAccent },
});
