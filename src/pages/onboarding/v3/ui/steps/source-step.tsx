import Facebook01Icon from '@hugeicons/core-free-icons/Facebook01Icon';
import GoogleIcon from '@hugeicons/core-free-icons/GoogleIcon';
import InstagramIcon from '@hugeicons/core-free-icons/InstagramIcon';
import MoreHorizontalCircle01Icon from '@hugeicons/core-free-icons/MoreHorizontalCircle01Icon';
import PlayStoreIcon from '@hugeicons/core-free-icons/PlayStoreIcon';
import TiktokIcon from '@hugeicons/core-free-icons/TiktokIcon';
import UserMultipleIcon from '@hugeicons/core-free-icons/UserMultipleIcon';
import YoutubeIcon from '@hugeicons/core-free-icons/YoutubeIcon';
import AppStoreIcon from '@hugeicons/core-free-icons/AppStoreIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Platform } from 'react-native';

import { colors } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { useScreenReader } from '@/shared/ui/v3/auto-advance';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import { Action, AnswerRow, Link, Question } from '../question';
import type { V3StepProps } from '../step-props';

const GLYPHS = {
  tiktok: TiktokIcon,
  instagram: InstagramIcon,
  facebook: Facebook01Icon,
  youtube: YoutubeIcon,
  friend: UserMultipleIcon,
  app_store: AppStoreIcon,
  play_store: PlayStoreIcon,
  google: GoogleIcon,
  other: MoreHorizontalCircle01Icon,
} as const;

export function SourceStep(page: V3StepProps) {
  const t = useT();
  const reader = useScreenReader();
  const selected = listOf(page.answer);
  const options = V3_QUESTIONS.source.options.filter((option) => !option.platform || option.platform === Platform.OS);
  return (
    <Question
      page={page}
      title={t('onboarding.source.title')}
      trailing={<Link label={t('onboarding.cta.skip')} onPress={() => page.next({ source: [] })} />}
      footer={reader && selected.length ? <Action label={t('onboarding.cta.continue')} onPress={() => page.next()} /> : null}>
      {options.map(({ value, label }) => (
        <AnswerRow
          key={value}
          label={label(t)}
          selected={selected.includes(value)}
          lead={<HugeiconsIcon icon={GLYPHS[value as keyof typeof GLYPHS]} size={30} color={colors.text} strokeWidth={1.7} />}
          onPress={() => (reader ? page.setAnswer([value], 'source') : page.next({ source: [value] }))}
        />
      ))}
    </Question>
  );
}
