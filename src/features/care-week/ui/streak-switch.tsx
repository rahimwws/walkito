import EyeIcon from '@hugeicons/core-free-icons/EyeIcon';

import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { SwitchRow } from '@/shared/ui/dawn';

import { setCareStreakVisible, useCareStreakVisible } from '../model/visibility';

export function CareStreakSwitch() {
  const t = useT();
  const visible = useCareStreakVisible();
  return (
    <SwitchRow
      icon={EyeIcon}
      label={t('careWeek.show')}
      value={visible}
      onChange={(show) => {
        setCareStreakVisible(show);
        if (!show) track('streak_hidden');
      }}
    />
  );
}
