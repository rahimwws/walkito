import type { ComponentRef, ReactNode, Ref } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { v3Palette, v3Size, v3Space, type V3Pastel } from '@/shared/config';
import { V3MascotStage, type V3MascotPose, type V3MascotStageHandle } from '@/shared/ui/v3/mascot-stage';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

/** Phones this short (the iPhone SE) get the smaller mascot (spec D9). */
const SHORT_SCREEN = 740;
const SMALL_MASCOT = 108;
const SHEET_RADIUS = 32;
/** How far the mascot's box hangs over the sheet's top edge: it stands on it. */
const STANDS = 8;

export type V3AskProps = V3MascotPose & {
  /** The chapter's pastel: the tint behind the band. */
  tint: V3Pastel;
  /** The question, as the mascot asks it. */
  line: string;
  /** The stage's handle, for `react` (the answer beat) and `play`. */
  stage?: Ref<V3MascotStageHandle>;
  /** The answers, on the sheet. */
  children?: ReactNode;
  /** The bottom bar (buttons and links); outside the scroll view. */
  footer?: ReactNode;
  /** About her body: kept out of session recordings. */
  masked?: boolean;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  /** The sheet's own padding and gaps. */
  sheetStyle?: StyleProp<ViewStyle>;
};

/**
 * The scaffold of every question (spec D2, "Ask"): the chapter's tint with
 * the mascot asking in a speech bubble, a page-coloured sheet with the
 * answers rising over it, and the bottom bar pinned under a body that
 * scrolls. The mascot is small (a hero is for a giving screen) and stands on
 * the sheet's top edge; a longer question pushes the sheet down.
 *
 * Inside a flow it asks its screen for the tint (`useV3ScreenTint`), so the
 * header and the band share one gradient and it changes with the step.
 */
export function V3Ask({ tint, line, stage, children, footer, masked, scrollRef, sheetStyle, rig, state, intensity, ache, mirrored }: V3AskProps) {
  useV3ScreenTint(tint);
  const { height } = useWindowDimensions();
  const size = height < SHORT_SCREEN ? SMALL_MASCOT : v3Size.mascotAsk;
  return (
    <V3Body masked={masked} scrollRef={scrollRef} contentStyle={styles.content} footer={footer}>
      <View style={styles.band}>
        <V3MascotStage
          ref={stage}
          bubble="before"
          rig={rig}
          state={state}
          intensity={intensity}
          ache={ache}
          mirrored={mirrored}
          size={size}
          surface={v3Palette.page}
          line={line}
          style={styles.stage}
        />
      </View>
      <View style={[styles.sheet, sheetStyle]}>{children}</View>
    </V3Body>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 0, paddingTop: 0, gap: 0 },
  band: { paddingHorizontal: v3Space.gutter, paddingTop: v3Space.xs, zIndex: 1, marginBottom: -STANDS },
  stage: { alignItems: 'flex-start' },
  sheet: {
    flexGrow: 1,
    paddingHorizontal: v3Space.gutter,
    paddingTop: v3Space.xl + STANDS,
    gap: v3Space.md,
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.page,
  },
});
