import ArrowLeft02Icon from '@hugeicons/core-free-icons/ArrowLeft02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { StatusBar } from 'expo-status-bar';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { Easing, ReduceMotion, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { v3MaxScale, v3Motion, v3Palette, v3Pastels, v3PastelsDeep, v3Size, v3Space, v3Tint, v3Type, type V3Pastel } from '@/shared/config';
import { mix } from '@/shared/lib/color';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import { useV3StepMotion } from '../step-transition';
import { pushLayer, settleLayers, tintGradient, type TintLayer } from './tint';

/**
 * The v3 screen scaffold, in three parts that stack:
 *
 *   <V3Screen header={<V3Header onBack={…} backLabel={…} progress={<V3Progress … />} />}>
 *     <V3Body title="…" footer={<V3Button … />}>
 *       …the answers…
 *     </V3Body>
 *   </V3Screen>
 *
 * `V3Screen` is the page: its colour, a giving screen's tint, the top safe
 * area, dark status-bar glyphs, an optional header that holds still, and the room the keyboard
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
  /**
   * A giving screen's pastel: its deep shade at the top of the screen, under
   * the status bar and the header, the pastel at `v3Tint.pastelAt` of the
   * height and the page colour from `v3Tint.pageAt` down. An asking screen
   * has none. In a flow, give the tint of the step on screen (the one
   * `V3StepTransition` reports as shown): it then fades in as that step
   * arrives, over the tint or the page that was there.
   */
  tint?: V3Pastel;
  /** The `tint` kept to the bottom of the screen, instead of leaving to the page colour. */
  tintFull?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** A tint asked for: `full` keeps the pastel to the bottom of the screen (the
 * giving screens where the mascot is the hero), instead of fading to the page. */
type TintAsk = { pastel: V3Pastel; full: boolean };

const sameTint = (a: TintAsk | undefined, b: TintAsk | undefined) => a?.pastel === b?.pastel && a?.full === b?.full;

const TintContext = createContext<((tint: TintAsk | undefined) => void) | null>(null);
const HeaderEdgeContext = createContext<string | undefined>(undefined);

/**
 * A step names its own tint from inside: the engine keeps one `V3Screen` up
 * and does not know each step's pastel. The tint follows the step on
 * screen (it is set as the step mounts and dropped as it leaves), and fades
 * in over the last as the `tint` prop does. A `tint` prop wins.
 */
export function useV3ScreenTint(tint: V3Pastel | undefined, fullOrOptions: boolean | { full?: boolean } = false): void {
  const set = useContext(TintContext);
  const full = typeof fullOrOptions === 'boolean' ? fullOrOptions : fullOrOptions.full === true;
  useEffect(() => {
    set?.(tint == null ? undefined : { pastel: tint, full });
    return () => set?.(undefined);
  }, [set, tint, full]);
}

export function V3Screen({ header, children, background = v3Palette.page, tint, tintFull = false, style }: V3ScreenProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [stepTint, setStepTint] = useState<TintAsk | undefined>(undefined);
  const asked = useMemo(() => (tint != null ? { pastel: tint, full: tintFull } : stepTint), [tint, tintFull, stepTint]);
  const headerBottom = insets.top + v3Size.headerHeight + v3Space.sm;
  const edge = asked == null ? background : mix(v3PastelsDeep[asked.pastel], v3Pastels[asked.pastel], headerBottom / (height * v3Tint.pastelAt));
  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={0}
      style={[styles.screen, { backgroundColor: background, paddingTop: insets.top }, style]}>
      <StatusBar style="dark" />
      <Tints tint={asked} page={background} />
      {header}
      <TintContext.Provider value={setStepTint}>
        <HeaderEdgeContext.Provider value={header == null ? undefined : edge}>
          <View style={[styles.fill, header != null && styles.belowHeader]}>{children}</View>
        </HeaderEdgeContext.Provider>
      </TintContext.Provider>
    </KeyboardAvoidingView>
  );
}

const TINT_TIMING = { duration: v3Motion.timing.tint, easing: Easing.linear, reduceMotion: ReduceMotion.Never } as const;

/**
 * The tints of a screen. A tint the screen mounts with is there on the first
 * frame; one that comes later fades in over what was there, and what it
 * covers is dropped once it is in; with no tint asked for, what is there
 * fades to the page. A fade under Reduce Motion too: nothing moves.
 */
function Tints({ tint, page }: { tint: TintAsk | undefined; page: string }) {
  const [layers, setLayers] = useState<TintLayer<TintAsk>[]>(() => (tint != null ? pushLayer([], tint) : []));
  const asked = useRef(tint);
  /** The layers the screen mounted with, which do not fade in. */
  const [first] = useState(() => layers[0]?.id);

  useEffect(() => {
    if (sameTint(tint, asked.current)) return undefined;
    asked.current = tint;
    if (tint != null) {
      setLayers((now) => pushLayer(now, tint));
      return undefined;
    }
    // To the page: the layers fade (`gone`), and are dropped once they have.
    const timer = setTimeout(() => setLayers([]), v3Motion.timing.tint + 50);
    return () => clearTimeout(timer);
  }, [tint]);

  return (
    <>
      {layers.map((layer) => (
        <Tint
          key={layer.id}
          pastel={layer.tint.pastel}
          full={layer.tint.full}
          page={page}
          fadesIn={layer.id !== first}
          gone={tint == null}
          onIn={() => setLayers((now) => settleLayers(now, layer.id))}
        />
      ))}
    </>
  );
}

function Tint({ pastel, full, page, fadesIn, gone, onIn }: { pastel: V3Pastel; full: boolean; page: string; fadesIn: boolean; gone: boolean; onIn: () => void }) {
  // The window's height, not the screen's own: the keyboard shortens the
  // screen, and a tint must not be squeezed by it.
  const { height } = useWindowDimensions();
  const opacity = useSharedValue(fadesIn ? 0 : 1);
  const arrived = useRef(onIn);
  arrived.current = onIn;

  useEffect(() => {
    if (!fadesIn) return undefined;
    opacity.value = withTiming(1, TINT_TIMING);
    const timer = setTimeout(() => arrived.current(), v3Motion.timing.tint + 50);
    return () => clearTimeout(timer);
  }, [fadesIn, opacity]);

  useEffect(() => {
    if (gone) opacity.value = withTiming(0, TINT_TIMING);
  }, [gone, opacity]);

  const shown = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.tint,
        { height, experimental_backgroundImage: tintGradient(v3PastelsDeep[pastel], v3Pastels[pastel], full ? v3Pastels[pastel] : page, v3Tint) },
        shown,
      ]}
    />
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
      <View style={styles.headerTrailing}>{trailing}</View>
    </View>
  );
}

export type V3BodyProps = {
  /** The question, at the top of the body: it scrolls with the answers. */
  title?: string;
  /** A line under the question. */
  subtitle?: string;
  /** The question and its line centred, as the reference screens set them. */
  centered?: boolean;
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
  /** The fade over the bottom of the scroll view. Off on a screen that is one tint to the bottom (its colour is not the page's). */
  fade?: boolean;
  /** The colour the fade leads into, when the screen under it is not the page colour (a tint kept to the bottom). A six-digit hex. */
  fadeTo?: string;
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
  centered = false,
  children,
  footer,
  scroll = true,
  masked = false,
  scrollRef,
  contentStyle,
  fade = true,
  fadeTo,
}: V3BodyProps) {
  const insets = useSafeAreaInsets();
  const motion = useV3StepMotion();
  const bottom = Math.max(insets.bottom, v3Space.lg);
  const edge = useContext(HeaderEdgeContext);
  const scrolled = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrolled.value = Math.min(1, Math.max(0, event.contentOffset.y / v3Space.md));
  });
  const edgeStyle = useAnimatedStyle(() => ({ opacity: scrolled.value }));

  const heading = (title != null || subtitle != null) && (
    <View style={[styles.heading, centered && styles.headingCentered]}>
      {title != null && (
        <Text accessibilityRole="header" style={[styles.title, centered && styles.centeredText]} maxFontSizeMultiplier={v3MaxScale.title}>
          {title}
        </Text>
      )}
      {subtitle != null && (
        <Text style={[styles.subtitle, centered && styles.centeredText]} maxFontSizeMultiplier={v3MaxScale.body}>
          {subtitle}
        </Text>
      )}
    </View>
  );

  return (
    <View style={styles.fill}>
      <Animated.View style={[styles.fill, motion]} {...(masked ? REPLAY_MASK : { collapsable: false })}>
        {scroll ? (
          <Animated.ScrollView
            ref={scrollRef}
            style={styles.fill}
            onScroll={edge != null ? onScroll : undefined}
            contentContainerStyle={[styles.content, { paddingBottom: v3Size.fade + (footer == null ? bottom : 0) }, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {heading}
            {children}
          </Animated.ScrollView>
        ) : (
          <View style={[styles.fill, styles.fixed, contentStyle]}>
            {heading}
            {children}
          </View>
        )}
        {scroll && edge != null && (
          <Animated.View
            pointerEvents="none"
            style={[styles.headerEdge, { experimental_backgroundImage: `linear-gradient(to bottom, ${edge} 0%, ${edge}00 100%)` }, edgeStyle]}
          />
        )}
        {scroll && fade && (
          <View
            pointerEvents="none"
            style={[styles.fade, fadeTo != null && { experimental_backgroundImage: `linear-gradient(to bottom, ${fadeTo}00 0%, ${fadeTo} 100%)` }]}
          />
        )}
      </Animated.View>
      {footer != null && <View style={[styles.footer, { paddingBottom: bottom }]}>{footer}</View>}
    </View>
  );
}

/** The page colour with no alpha, for the fade's far end. */
const CLEAR = `${v3Palette.page}00`;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  tint: { position: 'absolute', left: 0, right: 0, top: 0 },
  fill: { flex: 1 },
  belowHeader: { overflow: 'hidden' },
  headerEdge: { position: 'absolute', top: 0, left: 0, right: 0, height: v3Space.xl },
  header: {
    height: v3Size.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.md,
    paddingHorizontal: v3Space.gutter - 8,
    marginBottom: v3Space.sm,
  },
  headerSide: { width: v3Size.target, height: v3Size.target, justifyContent: 'center' },
  headerTrailing: { minWidth: v3Size.target, height: v3Size.target, justifyContent: 'center', alignItems: 'flex-end' },
  back: { width: v3Size.target, height: v3Size.target, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.5 },
  content: { flexGrow: 1, paddingHorizontal: v3Space.gutter, paddingTop: v3Space.sm, gap: v3Space.md },
  fixed: { paddingHorizontal: v3Space.gutter, paddingTop: v3Space.sm },
  heading: { gap: v3Space.sm, marginBottom: v3Space.md },
  headingCentered: { alignItems: 'center', paddingTop: v3Space.lg },
  centeredText: { textAlign: 'center' },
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
  footer: { paddingHorizontal: v3Space.gutter, paddingTop: v3Space.sm, gap: v3Space.sm, backgroundColor: v3Palette.page },
});
