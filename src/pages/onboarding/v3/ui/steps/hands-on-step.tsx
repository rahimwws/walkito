import { useT } from '@/shared/lib/i18n';
import { Link, Photo, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';

export function HandsOnStep(page: V3StepProps) {
  const t = useT();
  return (
    <Photo page={page} title={t('v3.hands.title').replace(/[\[\]]/g, '')} subtitle={t('v3.hands.sub')}
      footer={<WhiteAction label={t('v3.hands.cta')} onPress={() => page.next({ 'hands-on': ['yes'] })} />}
      trailing={<Link label={t('v3.hands.skip')} onPress={() => page.next({ 'hands-on': ['later'] })} />} />
  );
}
