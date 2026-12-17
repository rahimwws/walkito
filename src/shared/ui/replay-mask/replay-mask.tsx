import { View, type ViewProps } from 'react-native';

/**
 * Hides what it wraps from PostHog session recordings, and from Shotik.
 *
 * Session replay is on, and the privacy policy promises that nothing showing
 * pain or Apple Health data appears in a recording. Wrap every such screen or
 * element in this.
 *
 * The same three props as the SDK's `PostHogMaskView`, rather than that
 * component itself: importing `posthog-react-native` into a render tree would
 * undo the lazy require in `shared/lib/analytics`, which keeps a build without
 * the native module running. `ph-no-capture` is the documented label the
 * recorder redacts; `collapsable={false}` stops React Native flattening the
 * wrapper away, which would silently take the mask with it.
 */
export const REPLAY_MASK = {
  accessibilityLabel: 'ph-no-capture',
  importantForAccessibility: 'no',
  collapsable: false,
  // Shotik's mask: the SDK reads this prop off the tree, and React Native
  // drops it before the native view. Nothing else changes.
  shotikMask: true,
} as const satisfies ViewProps & { shotikMask: true };

export function ReplayMask({ children, ...props }: ViewProps) {
  return (
    <View {...props} {...REPLAY_MASK}>
      {children}
    </View>
  );
}
