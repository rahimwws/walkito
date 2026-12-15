import { useRef, useState } from 'react';
import { Linking, StyleSheet, Text, useWindowDimensions } from 'react-native';

import { stepsFor, v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { StepImage } from '@/shared/ui/step-photos';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Display } from '@/shared/ui/v3/display';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';
import { V3StatCard } from '@/shared/ui/v3/stat-card';

import type { V3StepProps } from '../step-props';

/** The trial the claim rests on: Rathleff et al., Scand J Med Sci Sports 2015. */
const SOURCE_URL = 'https://pubmed.ncbi.nlm.nih.gov/25145882/';

export function ResearchNote({ illustrated = false }: { illustrated?: boolean }) {
  const t = useT();
  const opening = useRef(false);
  const [unavailable, setUnavailable] = useState(false);
  const { width } = useWindowDimensions();
  const pictureWidth = width - 2 * v3Space.gutter;
  const pictureHeight = Math.round(pictureWidth * 0.75);
  const picture = illustrated
    ? stepsFor('heel_raise_hold')?.find((step) => step.role === 'hold' && step.image != null) ?? stepsFor('heel_raise_plain')?.[2]
    : null;

  const open = async () => {
    if (opening.current) return;
    opening.current = true;
    setUnavailable(false);
    try {
      await Linking.openURL(SOURCE_URL);
    } catch {
      setUnavailable(true);
    } finally {
      opening.current = false;
    }
  };

  return (
    <>
      <V3StatCard
        picture={picture?.image != null ? <StepImage step={picture} width={pictureWidth} height={pictureHeight} /> : null}
        pictureHeight={pictureHeight}
        compact
        body={t('planAnswers.study')}
        sourceLink={t('planAnswers.source')}
        onSource={open}
      />
      {unavailable && (
        <Text style={styles.honest} selectable accessibilityRole="alert" maxFontSizeMultiplier={v3MaxScale.body}>
          {t('planAnswers.unavailable')}
        </Text>
      )}
    </>
  );
}

export function ProofResearchStep({ next, busy }: V3StepProps) {
  const t = useT();
  useV3ScreenTint('sky');
  return (
    <V3Body footer={<V3Button label={t('v3.chrome.next')} onPress={() => next()} loading={busy} />} contentStyle={styles.content}>
      <V3Display text={t('planAnswers.why')} />
      <Text style={styles.line} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('planAnswers.noPain')}
      </Text>
      <ResearchNote illustrated />
    </V3Body>
  );
}

const styles = StyleSheet.create({
  content: { gap: v3Space.lg, paddingTop: v3Space.sm },
  line: { ...v3Type.body, color: v3Palette.ink },
  honest: { ...v3Type.caption, color: v3Palette.inkMuted },
});
