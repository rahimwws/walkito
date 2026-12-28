import type { ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COVER_PAPER, exerciseCovers, fonts, ROUTINE_STILLS } from '@/shared/config';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { useT } from '@/shared/lib/i18n';
import type { Answers, Frame, Input, Place } from '../model/flow';
import type { words } from '../model/words';
import { aqua, sheet } from '../../v3/ui/question';

export type Page = {
  place: Place;
  frame: Frame;
  a: Answers;
  copy: ReturnType<typeof words>;
  change: (input: Input) => void;
  go: (value: Input['value'], extra?: Input) => void;
  busy: boolean;
};

export function Entry({ onPress }: { onPress: () => void }) {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.entry}>
      <Image source={ROUTINE_STILLS.pre_run} style={s.splash} accessible={false} />
      <View style={s.shade} />
      <Text style={s.wordmark}>{t('splash.wordmark')}</Text>
    </Pressable>
  );
}

export function Screen({
  children,
  footer,
  leading,
  title,
  text,
  large,
}: {
  children?: ReactNode;
  footer?: ReactNode;
  leading?: ReactNode;
  title?: string;
  text?: string;
  large?: boolean;
}) {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const metric = large && title?.match(/^(.+?)\s+(\d{1,2}[ ,]\d{3}(?: шагов| steps)?)$/);
  return (
    <ReplayMask style={[sheet.fill, { paddingTop: top + 56 }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          s.body,
          { paddingTop: height < 720 ? 10 : 22, paddingBottom: footer ? 12 : bottom + 22 },
        ]}
      >
        {leading}
        {title && (
          <Text accessibilityRole="header" style={large ? sheet.display : sheet.title}>
            {metric ? (
              <>
                {metric[1]}
                {'\n'}
                <Text style={s.metric}>{metric[2]}</Text>
              </>
            ) : (
              title
            )}
          </Text>
        )}
        {text && <Text style={large ? s.sub : sheet.hint}>{text}</Text>}
        {children}
      </ScrollView>
      {footer && <View style={[s.footer, { paddingBottom: Math.max(bottom + 2, 14) }]}>{footer}</View>}
    </ReplayMask>
  );
}

export function Art({ scene }: { scene: string }) {
  const { height } = useWindowDimensions();
  return (
    <Image
      accessible={false}
      source={ROUTINE_STILLS[scene] ?? exerciseCovers[scene]}
      style={[s.art, { height: height < 720 ? 178 : Math.min(308, height * 0.35) }]}
      resizeMode={ROUTINE_STILLS[scene] ? 'cover' : 'contain'}
    />
  );
}

export const s = StyleSheet.create({
  entry: {
    flex: 1,
    backgroundColor: '#0E0B15',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '18%',
  },
  splash: { width: '100%', height: '75%' },
  shade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '75%',
    experimental_backgroundImage: 'linear-gradient(180deg, transparent 58%, #0E0B15 100%)',
  },
  wordmark: { ...fonts.bold(37, -1.55), color: '#F5F5F7' },
  metric: { ...fonts.semibold(43, -1.6), lineHeight: 54, color: aqua },
  body: { paddingHorizontal: 16, flexGrow: 1 },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    columnGap: 16,
    rowGap: 4,
  },
  sub: { ...fonts.regular(19, -0.35), color: '#F5F5F7', lineHeight: 26, marginTop: 14 },
  art: { width: '100%', borderRadius: 18, backgroundColor: COVER_PAPER },
  leading: { marginBottom: 22 },
  list: { gap: 5, marginTop: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  well: { backgroundColor: '#302B40', padding: 16, borderRadius: 16, gap: 4 },
  bold: { ...fonts.semibold(19, -0.38), color: '#F5F5F7' },
  note: { ...fonts.regular(17, -0.3), color: '#C9C6D2', lineHeight: 23 },
  dim: { opacity: 0.46 },
  big: { ...fonts.display(64, -2), color: '#F5F5F7', fontVariant: ['tabular-nums'], textAlign: 'center' },
});
