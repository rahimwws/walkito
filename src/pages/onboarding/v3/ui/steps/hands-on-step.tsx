import { Text } from 'react-native';
import { useT } from '@/shared/lib/i18n';
import { MovementCover } from '@/shared/ui/workout';
import { Link, Photo, sheet, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';
import { Result } from './summaries';

export function HandsOnStep(page: V3StepProps) {
  const t = useT();
  return (
    <Photo page={page} title={t('v3.hands.title').replace(/[\[\]]/g, '')} subtitle={t('v3.hands.sub')}
      footer={<WhiteAction label={t('v3.hands.cta')} onPress={() => page.next({ 'hands-on': ['yes'] })} />}
      trailing={<Link label={t('v3.hands.skip')} onPress={() => page.next({ 'hands-on': ['later'] })} />} />
  );
}

export function Invitation({ page, start, skip, side }: { page: V3StepProps; start: () => void; skip: () => void; side: string | null }) {
  const t = useT();
  return (
    <Result page={page} heading={t('sampleCare.stretch')} image={<MovementCover id="fascia_stretch" full />}
      eyebrow={t('v3.move.eyebrow')} title={t(side === 'left' ? 'v3.move.stepLeft' : side === 'right' ? 'v3.move.stepRight' : 'v3.move.stepAny')}
      action={t('v3.move.cta')} onPress={start} secondary={<Link label={t('v3.move.skip')} onPress={skip} />}>
      <Text style={sheet.copy}>{t('v3.move.stepPull')}</Text>
      <Text style={sheet.copy}>{t('sampleCare.caution')}</Text>
    </Result>
  );
}
