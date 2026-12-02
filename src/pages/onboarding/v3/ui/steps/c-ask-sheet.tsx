import type { ReactNode, Ref } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { v3Palette, v3Pastels, v3Size, v3Space, type V3Pastel } from '@/shared/config';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import type { MascotRig, MascotState } from '@/shared/ui/mascot';
import { V3MascotStage, type V3MascotStageHandle } from '@/shared/ui/v3/mascot-stage';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

/** Below this window height (an iPhone SE) the mascot is a little smaller. */
const SHORT_WINDOW = 740;
const SHEET_RADIUS = 32;
/** The mascot's feet reach this far over the sheet's edge, so it stands on it. */
const FEET = 14;

export type CAskSheetProps = {
  /** The chapter's pastel behind the band. */
  pastel?: V3Pastel;
  rig: MascotRig;
  state?: MascotState;
  /** What the mascot asks. */
  line: string;
  stageRef?: Ref<V3MascotStageHandle>;
  /** The bottom action area, when the screen has a button. */
  footer?: ReactNode;
  /** Kept out of session recordings. */
  masked?: boolean;
  /** Floats over the top of the screen, outside the scroll (the toast). */
  overlay?: ReactNode;
  /** The sheet's content. */
  children: ReactNode;
};

/**
 * The asking scaffold of the v3 flow (spec D2): a band of the chapter's tint
 * with the mascot's question in a bubble, and under it the sheet the answers
 * are on. The band, the bubble, the mascot and the sheet are one scroll, the
 * footer is outside it, and the screen's tint (over the header too) is taken
 * from the kit (`useV3ScreenTint`).
 */
export function CAskSheet({ pastel = 'mint', rig, state = 'idle', line, stageRef, footer, masked, overlay, children }: CAskSheetProps) {
  useV3ScreenTint(pastel);
  const { height } = useWindowDimensions();
  const mascot = height < SHORT_WINDOW ? v3Size.mascotAsk - 8 : v3Size.mascotAsk;
  return (
    <View style={styles.fill}>
      <V3Body footer={footer} contentStyle={styles.content}>
        <View style={styles.band}>
          <V3MascotStage
            ref={stageRef}
            rig={rig}
            state={state}
            size={mascot}
            surface={v3Pastels[pastel]}
            line={line}
            bubble="before"
            typed
          />
        </View>
        <View style={styles.sheet} {...(masked === true ? REPLAY_MASK : { collapsable: false })}>
          {children}
        </View>
      </V3Body>
      {overlay != null && overlay !== false && (
        <View pointerEvents="none" style={styles.overlay}>
          {overlay}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 0, paddingTop: 0, gap: 0 },
  band: { paddingHorizontal: v3Space.gutter, paddingTop: v3Space.sm, zIndex: 1 },
  overlay: { position: 'absolute', left: 0, right: 0, top: v3Space.xs, alignItems: 'center', zIndex: 2 },
  sheet: {
    flexGrow: 1,
    marginTop: -FEET,
    paddingTop: v3Space.xl + FEET,
    paddingHorizontal: v3Space.gutter,
    paddingBottom: v3Space.md,
    gap: v3Space.md,
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.page,
  },
});
