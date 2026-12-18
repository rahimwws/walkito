import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { ZONE_LABEL_KEYS, type LegZone } from '@/entities/leg-zone';
import { GOAL_LABEL, type Intake } from '@/entities/profile';
import { fonts } from '@/shared/config';
import { useT, type Key, type Translate } from '@/shared/lib/i18n';
import { Action, dim, movementPause, out, Sheet } from '@/features/onboarding-offer';

import { FootArt, pinFor } from './anatomy';

type MapIntake = Intake & { toe?: string; bunion?: string; motionStopped?: boolean };
type Report = { intake: MapIntake; zones: readonly LegZone[] };
type Card = Report & { onPress: () => void; multiple?: boolean };

const toes: Record<string, Key> = { yes: 'onboarding.toe.yes', little: 'onboarding.toe.little', no: 'onboarding.toe.no' };
const bunions: Record<string, Key> = {
  no: 'onboarding.bunion.no', yes: 'onboarding.bunion.yes', little: 'onboarding.bunion.little', unsure: 'onboarding.bunion.unsure',
};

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

export function pauseReason(t: Translate, intake: MapIntake) {
  switch (movementPause(intake)) {
    case 'stop': return t('firstLight.stopped');
    case 'safety': return t('firstLight.symptom');
    case 'high': return t('firstLight.severe', { score: intake.morningPain! });
    default: return null;
  }
}

function compactLabel(t: Translate, report: Report) {
  const { intake, zones } = report;
  if (zones.length === 1 && zones[0] === 'heel' && intake.side) return t(`firstLight.${intake.side}Heel`);
  return mapLabel(t, report);
}

export function MapCard({ intake, zones, onPress, multiple }: Card) {
  const t = useT();
  const reduce = useReducedMotion();
  const title = zones.length ? compactLabel(t, { intake, zones }) : t('firstLight.report');
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.map, multiple && s.multiple, dim({ pressed })]}>
      <View style={s.image}>
        <FootArt zones={zones} height={multiple ? 73 : 78} small mirror={intake.side === 'right'} />
      </View>
      <View style={s.flex}>
        <Animated.Text key={title} entering={reduce ? undefined : FadeInDown.duration(280).easing(out)} style={s.label}>{title}</Animated.Text>
        <Text style={s.caption}>{zones.length && intake.morningPain != null ? t('firstLight.score', { score: intake.morningPain }) : t('firstLight.start')}</Text>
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
  const labels = goals.filter((goal) => Object.prototype.hasOwnProperty.call(GOAL_LABEL, goal));
  const area = compactLabel(t, { intake, zones });
  return (
    <Sheet title={t('firstLight.map')} onClose={onClose}>
      <View style={s.summary}>
        <FootArt zones={zones} height={183} mirror={intake.side === 'right'} />
        <Text style={s.area}>{zones.length && intake.morningPain != null ? t('firstLight.morningValue', { area, score: intake.morningPain }) : area}</Text>
        {reason && <Text style={s.text}>{reason}</Text>}
        {reason && <Text style={s.text}>{t('firstLight.advice')}</Text>}
        {!!(toe || bunion) && <View>
          {!!toe && <Text style={s.text}>{t('firstLight.toeResult', { answer: t(toe) })}</Text>}
          {!!bunion && <Text style={s.text}>{t('firstLight.bunionResult', { answer: t(bunion) })}</Text>}
        </View>}
        {!!labels.length && <View>{labels.map((goal) => <Text key={goal} style={s.text}>{t(GOAL_LABEL[goal])}</Text>)}</View>}
      </View>
      <Action label={t('common.done')} onPress={onClose} />
    </Sheet>
  );
}

const s = StyleSheet.create({
  map: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#302B40', borderRadius: 20,
    minHeight: 104, paddingVertical: 10, paddingRight: 18, gap: 10 },
  multiple: { minHeight: 93 },
  image: { width: 95, justifyContent: 'center' },
  label: { ...fonts.medium(18, -0.45), color: '#F5F5F7' },
  caption: { ...fonts.regular(17, -0.35), marginTop: 5, color: '#C9C5D5' },
  area: { ...fonts.medium(18, -0.4), color: '#201C32', marginTop: 9 },
  text: { ...fonts.regular(17, -0.33), lineHeight: 23, color: '#605C6C' },
  summary: { gap: 17, paddingBottom: 23 },
  flex: { flex: 1 },
});
