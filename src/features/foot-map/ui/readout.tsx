import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Location01Icon from '@hugeicons/core-free-icons/Location01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { PAIN_AREA_OF, ZONE_LABEL_KEYS, type LegZone } from '@/entities/leg-zone';
import { GOAL_LABEL, movementPause, type Intake } from '@/entities/profile';
import { fonts } from '@/shared/config';
import { useT, type Key, type Translate } from '@/shared/lib/i18n';
import { Action, mint, out, Sheet } from '@/shared/ui/first-light';
import { sheet, tones } from '@/shared/ui/workout';

import { FootArt, pinFor } from './anatomy';

type Report = { intake: Intake; zones: readonly LegZone[] };
type Card = Report & { onPress: () => void; home?: boolean; multiple?: boolean };

const toes: Record<string, Key> = { yes: 'onboarding.toe.yes', little: 'onboarding.toe.little', no: 'onboarding.toe.no' };
const bunions: Record<string, Key> = {
  no: 'onboarding.bunion.no', yes: 'onboarding.bunion.yes', little: 'onboarding.bunion.little', unsure: 'onboarding.bunion.unsure',
};

export function intakeZones(intake: Intake, fallback: readonly LegZone[]) {
  return intake.painZones?.filter((zone): zone is LegZone => Object.prototype.hasOwnProperty.call(PAIN_AREA_OF, zone)) ?? fallback;
}

function leg(zone: LegZone) {
  return ['achilles', 'calf', 'tibia'].includes(pinFor(zone));
}

export function mapLabel(t: Translate, { intake, zones }: Report) {
  if (!zones.length) return t('firstLight.none');
  const area = zones.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(' · ');
  if (!intake.side) return area;
  return leg(zones[0]) ? t(`firstLight.${intake.side}Leg`, { area }) : t(`firstLight.${intake.side}`, { area });
}

export function description(t: Translate, zone: LegZone | undefined) {
  return t(!zone ? 'firstLight.painless' : zone === 'heel' || zone === 'arch' ? 'firstLight.plantar'
    : leg(zone) ? 'firstLight.leg' : 'firstLight.foot');
}

export function pauseReason(t: Translate, intake: Intake) {
  switch (movementPause(intake)) {
    case 'stop': return t('firstLight.stopped');
    case 'safety': return t('firstLight.symptom');
    case 'high': return t('firstLight.severe', { score: intake.morningPain! });
    default: return null;
  }
}

export function MapCard({ intake, zones, onPress, home, multiple }: Card) {
  const t = useT();
  const reduce = useReducedMotion();
  const area = zones.map((zone) => t(ZONE_LABEL_KEYS[zone])).join(' · ');
  const title = area ? mapLabel(t, { intake, zones }) : t('firstLight.report');
  if (home) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.home, pressed && sheet.press]}>
        <HugeiconsIcon icon={Location01Icon} size={25} color={tones.ink} />
        <View style={s.flex}>
          <Text style={sheet.section}>{t('firstLight.map')}</Text>
          <Text style={sheet.body}>{area || t('firstLight.report')}</Text>
        </View>
        <HugeiconsIcon icon={ArrowRight01Icon} size={22} color={tones.ink} />
      </Pressable>
    );
  }
  const upper = zones[0] && ['calf', 'tibia'].includes(pinFor(zones[0]));
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.map, multiple && s.multiple, pressed && sheet.press]}>
      <View style={[s.image, multiple && s.smaller, upper && s.upper]}>
        <FootArt zones={zones} height={multiple ? 112 : 136} small />
      </View>
      <View style={s.flex}>
        <Animated.Text key={title} entering={reduce ? undefined : FadeInDown.duration(280).easing(out)} style={s.label}>{title}</Animated.Text>
        <Text style={s.caption}>{area && intake.morningPain != null ? t('firstLight.score', { score: intake.morningPain }) : t('firstLight.start')}</Text>
      </View>
      <HugeiconsIcon icon={ArrowRight01Icon} size={21} color="#FFF" />
    </Pressable>
  );
}

export function MapSheet({ intake, zones, goals, onClose }: Report & { goals: readonly string[]; onClose: () => void }) {
  const t = useT();
  const reason = pauseReason(t, intake);
  const toe = intake.toe && toes[intake.toe];
  const bunion = intake.bunion && bunions[intake.bunion];
  const labels = goals.filter((goal) => Object.prototype.hasOwnProperty.call(GOAL_LABEL, goal)).map((goal) => t(GOAL_LABEL[goal]));
  return (
    <Sheet title={t('firstLight.map')} onClose={onClose}>
      <View style={s.summary}>
        <FootArt zones={zones} height={233} />
        <Text style={s.label}>{mapLabel(t, { intake, zones })}</Text>
        {!!zones.length && intake.morningPain != null && <Text style={s.text}>{t('firstLight.score', { score: intake.morningPain })}</Text>}
        {reason && <Text style={s.text}>{reason}</Text>}
        <Text style={[s.text, s.dim]}>{reason ? t('firstLight.advice') : description(t, zones[0])}</Text>
        {!reason && toe && <Text style={s.small}>{t('firstLight.toeResult', { answer: t(toe) })}</Text>}
        {!reason && bunion && <Text style={s.small}>{t('firstLight.bunionResult', { answer: t(bunion) })}</Text>}
        {!!labels.length && <Text style={[s.small, s.mint]}>{labels.join(' · ')}</Text>}
      </View>
      <Action label={t('common.done')} onPress={onClose} />
    </Sheet>
  );
}

const s = StyleSheet.create({
  map: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#242C2C', borderColor: '#3F5250', borderWidth: 1, borderRadius: 18,
    minHeight: 123, overflow: 'hidden', paddingRight: 15, experimental_backgroundImage: 'linear-gradient(110deg, #203632, #242C2C)' },
  home: { flexDirection: 'row', gap: 14, alignItems: 'center', padding: 18, marginTop: 12, borderRadius: 20, backgroundColor: tones.glass },
  multiple: { minHeight: 99 },
  image: { width: 118, height: 121, overflow: 'hidden', justifyContent: 'center' },
  smaller: { height: 97 },
  upper: { transform: [{ translateY: 12 }] },
  label: { ...fonts.medium(21, -0.63), color: '#FCFCFA' },
  caption: { ...fonts.regular(16, -0.3), marginTop: 4, color: '#C7D5D3' },
  text: { ...fonts.regular(17, -0.3), lineHeight: 24, color: '#FCFCFA' },
  small: { ...fonts.regular(15, -0.25), lineHeight: 21, color: '#FCFCFA' },
  dim: { color: '#C3C5C6' },
  mint: { color: mint },
  summary: { gap: 12, paddingBottom: 14 },
  flex: { flex: 1 },
});
