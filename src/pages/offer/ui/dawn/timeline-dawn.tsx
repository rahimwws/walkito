import CreditCardIcon from '@hugeicons/core-free-icons/CreditCardIcon';
import Infinity01Icon from '@hugeicons/core-free-icons/Infinity01Icon';
import Notification03Icon from '@hugeicons/core-free-icons/Notification03Icon';
import RefreshIcon from '@hugeicons/core-free-icons/RefreshIcon';
import SquareUnlock02Icon from '@hugeicons/core-free-icons/SquareUnlock02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/shared/config';

import { dawnType } from './look';
import type { PaymentStep } from './payment-preview';

const icons = {
  unlock: SquareUnlock02Icon,
  reminder: Notification03Icon,
  card: CreditCardIcon,
  renew: RefreshIcon,
  forever: Infinity01Icon,
};

export function TimelineDawn({ steps }: { steps: readonly PaymentStep[] }) {
  return (
    <View style={styles.card} accessibilityRole="list">
      {steps.map(({ icon, when, text }, index) => {
        const last = index === steps.length - 1;
        const filled = index === 0 || icon === 'reminder';
        return (
          <View key={icon} style={styles.row} accessible>
            <View style={styles.rail} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <View style={[styles.disc, filled && styles.filled]}>
                <HugeiconsIcon icon={icons[icon]} size={19} strokeWidth={2} color={filled ? colors.onAccent : colors.accent} />
              </View>
              {!last && <View style={styles.line} />}
            </View>
            <View style={[styles.copy, !last && styles.gap]}>
              <Text style={styles.when}>{when}</Text>
              <Text style={styles.text}>{text}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 22,
    borderCurve: 'continuous',
    borderColor: colors.separator,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: colors.surface,
  },
  row: { flexDirection: 'row', gap: 12 },
  rail: { alignItems: 'center' },
  disc: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft },
  filled: { backgroundColor: colors.accent },
  line: { flex: 1, width: 2, backgroundColor: colors.separator },
  copy: { flex: 1 },
  gap: { paddingBottom: 12 },
  when: { ...dawnType.bodyStrong, color: colors.text },
  text: { ...dawnType.body, color: colors.text2 },
});
