import { StyleSheet, Text } from 'react-native';

import { v3MaxScale, v3Palette, v3Space, v3Type } from '@/shared/config';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Display } from '@/shared/ui/v3/display';
import { V3Body } from '@/shared/ui/v3/screen';

export type InfoStubProps = {
  /** A whole sentence, its lit part in [square brackets] (`V3Display`). */
  title: string;
  sub?: string;
  cta: string;
  onNext: () => void;
  /** A quieter way out under the button. */
  skip?: string;
  onSkip?: () => void;
  busy?: boolean;
  masked?: boolean;
};

/**
 * A placeholder body for a screen that gives something back: a headline, a
 * line, a button. Enough for the whole path to run end to end; the screen's
 * own file replaces it with the real layout.
 */
export function InfoStub({ title, sub, cta, onNext, skip, onSkip, busy, masked }: InfoStubProps) {
  return (
    <V3Body
      masked={masked}
      contentStyle={styles.content}
      footer={
        <>
          <V3Button label={cta} onPress={onNext} loading={busy} />
          {skip != null && onSkip != null && <V3Button label={skip} variant="ghost" onPress={onSkip} />}
        </>
      }>
      <V3Display text={title} />
      {sub != null && (
        <Text style={styles.sub} maxFontSizeMultiplier={v3MaxScale.body}>
          {sub}
        </Text>
      )}
    </V3Body>
  );
}

const styles = StyleSheet.create({
  content: { gap: v3Space.lg, paddingTop: v3Space.xl },
  sub: { ...v3Type.body, color: v3Palette.inkMuted },
});
