import ArrowLeft02Icon from '@hugeicons/core-free-icons/ArrowLeft02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { StatusBar } from 'expo-status-bar';
import type { ComponentRef, ReactNode, Ref } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { v3MaxScale, v3Palette, v3Size, v3Space, v3Type } from '@/shared/config';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import { useV3StepMotion } from '../step-transition';

/**
 * The v3 screen scaffold, in three parts that stack:
 *
 *   <V3Screen header={<V3Header onBack={…} backLabel={…} progress={<V3Progress … />} />}>
 *     <V3Body title="…" footer={<V3Button … />}>
 *       …the answers…
 *     </V3Body>
 *   </V3Screen>
 *
 * `V3Screen` is the page: its colour, the top safe area, dark status-bar
 * glyphs, an optional header that holds still, and the room the keyboard
 * takes: the page shortens by it, so a body's actions rise above the keys.
 * (That has to be done here, by the view that fills the window: the
 * keyboard's overlap is worked out from a view's place in its parent, and a
 * body under the header would come up short by the header.) `V3Body` is everything
 * under it: a scrolling body, and the bottom action area as a sibling of the
 * scroll view, never over it. A flow keeps one `V3Screen` up and changes the
 * `V3Body` inside it (`V3StepTransition`); a single page uses both at once.
 */
export type V3ScreenProps = {
  /** Held still above the body: `V3Header`, or nothing for a bare screen. */
  header?: ReactNode;
  children: ReactNode;
  /** The page colour, when a screen is not on the usual one. */
  background?: string;
  style?: StyleProp<ViewStyle>;
};

export function V3Screen({ header, children, background = v3Palette.page, style }: V3ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={0}
      style={[styles.screen, { backgroundColor: background, paddingTop: insets.top }, style]}>
      <StatusBar style="dark" />
      {header}
      <View style={styles.fill}>{children}</View>
    </KeyboardAvoidingView>
  );
}

export type V3HeaderProps = {
  /** Left out, there is no back button and its place is kept. */
  onBack?: () => void;
  /** The back button's name for a screen reader (`t('common.back')`). */
  backLabel: string;
  /** Between the back button and the trailing slot: `V3Progress`. */
  progress?: ReactNode;
  /** At the right: a language badge, a skip. Its place is kept when empty, so
   * the progress bar is centred. */
  trailing?: ReactNode;
};

export function V3Header({ onBack, backLabel, progress, trailing }: V3HeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerSide}>
        {onBack != null && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={backLabel}
            onPress={onBack}
            hitSlop={8}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
            <HugeiconsIcon icon={ArrowLeft02Icon} size={26} color={v3Palette.ink} strokeWidth={2} />
          </Pressable>
        )}
      </View>
      <View style={styles.fill}>{progress}</View>
      <View style={[styles.headerSide, styles.headerTrailing]}>{trailing}</View>
    </View>
  );
}

export type V3BodyProps = {
  /** The question, at the top of the body: it scrolls with the answers. */
  title?: string;
  /** A line under the question. */
  subtitle?: string;
  children?: ReactNode;
  /**
   * The bottom action area: buttons, and anything said beside them. Drawn
   * under the scroll view, not over it, so no answer can be left under a
   * button; the body fades out just above it.
   */
  footer?: ReactNode;
  /** False for a body that fills the screen itself (a map, a wheel): a plain
   * view, with the title above it. */
  scroll?: boolean;
  /** Kept out of session recordings: a question about the body. */
  masked?: boolean;
  /** The scroll view, for a screen that brings something into view itself. */
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  contentStyle?: StyleProp<ViewStyle>;
};

/**
 * The scrolling body and the bottom action area.
 *
 * Built so that the last answer can always be scrolled fully clear of the
 * button, on the smallest phone at the largest text size: the action area is
 * outside the scroll view, the scroll view ends where it begins, and the
 * content has room at its end for the fade. Nothing here is measured, so
 * there is nothing to get wrong on a size nobody tried.
 *
 * Inside a `V3StepTransition` the body, and only the body, moves with the
 * step.
 */
export function V3Body({
  title,
  subtitle,
  children,
  footer,
  scroll = true,
  masked = false,
  scrollRef,
  contentStyle,
}: V3BodyProps) {
  const insets = useSafeAreaInsets();
  const motion = useV3StepMotion();
  const bottom = Math.max(insets.bottom, v3Space.lg);

  const heading = (title != null || subtitle != null) && (
    <View style={styles.heading}>
      {title != null && (
        <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={v3MaxScale.title}>
          {title}
        </Text>
      )}
      {subtitle != null && (
        <Text style={styles.subtitle} maxFontSizeMultiplier={v3MaxScale.body}>
          {subtitle}
        </Text>
      )}
    </View>
  );

  return (
    <View style={styles.fill}>
      <Animated.View style={[styles.fill, motion]} {...(masked ? REPLAY_MASK : { collapsable: false })}>
        {scroll ? (
          <ScrollView
            ref={scrollRef}
            style={styles.fill}
            contentContainerStyle={[styles.content, { paddingBottom: v3Size.fade + (footer == null ? bottom : 0) }, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {heading}
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.fill, styles.fixed, contentStyle]}>
            {heading}
            {children}
          </View>
        )}
        {scroll && <View pointerEvents="none" style={styles.fade} />}
      </Animated.View>
      {footer != null && <View style={[styles.footer, { paddingBottom: bottom }]}>{footer}</View>}
    </View>
  );
}

/** The page colour with no alpha, for the fade's far end. */
const CLEAR = `${v3Palette.page}00`;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  fill: { flex: 1 },
  header: {
    height: v3Size.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.md,
    paddingHorizontal: v3Space.gutter - 8,
    marginBottom: v3Space.sm,
  },
  headerSide: { width: v3Size.target, height: v3Size.target, justifyContent: 'center' },
  headerTrailing: { alignItems: 'flex-end' },
  back: { width: v3Size.target, height: v3Size.target, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.5 },
  content: { flexGrow: 1, paddingHorizontal: v3Space.gutter, paddingTop: v3Space.sm, gap: v3Space.md },
  fixed: { paddingHorizontal: v3Space.gutter, paddingTop: v3Space.sm },
  heading: { gap: v3Space.sm, marginBottom: v3Space.md },
  title: { ...v3Type.title, color: v3Palette.ink },
  subtitle: { ...v3Type.body, color: v3Palette.inkMuted },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: v3Size.fade,
    experimental_backgroundImage: `linear-gradient(to bottom, ${CLEAR} 0%, ${v3Palette.page} 100%)`,
  },
  footer: { paddingHorizontal: v3Space.gutter, paddingTop: v3Space.sm, gap: v3Space.sm },
});
