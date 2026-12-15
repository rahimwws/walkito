import Mic01Icon from '@hugeicons/core-free-icons/Mic01Icon';
import VolumeHighIcon from '@hugeicons/core-free-icons/VolumeHighIcon';

import { useT } from '@/shared/lib/i18n';
import { setSoundPrefs, useSoundPrefs } from '@/shared/lib/sound';

import { Section, SwitchRow } from './dawn-list';

/**
 * The session's sounds. Tempo sounds are the beat a tempo move is done to; the
 * voice counts it out ("up · 2 · 3 · hold"). The player has the same tempo
 * switch in its header, so it can be turned off mid-set without coming here.
 */
export function SoundSettings() {
  const t = useT();
  const sound = useSoundPrefs();

  return (
    <Section>
      <SwitchRow icon={VolumeHighIcon} label={t('settings.sound.tempo')} value={sound.tempo} onChange={(on) => setSoundPrefs({ tempo: on })} />
      <SwitchRow
        icon={Mic01Icon}
        label={t('settings.sound.voice')}
        value={sound.voice}
        disabled={!sound.tempo}
        onChange={(on) => setSoundPrefs({ voice: on })}
      />
    </Section>
  );
}
