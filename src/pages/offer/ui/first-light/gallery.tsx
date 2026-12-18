import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInRight, ZoomIn, useReducedMotion } from 'react-native-reanimated';

import { SessionPreview } from '@/features/relief-session/preview';
import { PROTOCOLS_BY_ID, type Protocol } from '@/entities/protocols';
import { fonts, ROUTINE_STILLS } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { dim, out } from '@/shared/ui/first-light';

const situations = ['first_steps', 'at_work', 'pre_run', 'post_run'] as const;
type Situation = typeof situations[number];
const zoom = ZoomIn.withInitialValues({ transform: [{ scale: 1.075 }] }).duration(2600).easing(out);

export function Gallery({ first, discount, paused, disabled }: {
  first: Situation; discount: boolean; paused: boolean; disabled: boolean;
}) {
  const t = useT();
  const reduce = useReducedMotion();
  const [preview, setPreview] = useState<Protocol | null>(null);
  const { width, height } = useWindowDimensions();
  const card = Math.min(width / 2, 280);
  const strip = Math.max(165, Math.min(248, height - 596));
  if (discount) {
    return (
      <View style={{ height: strip + 37, overflow: 'hidden' }}>
        <Animated.Image entering={reduce ? undefined : zoom} style={s.photo} accessible={false}
          source={ROUTINE_STILLS[first === 'pre_run' ? 'post_run' : 'pre_run']} />
      </View>
    );
  }
  return (
    <>
      <ScrollView horizontal snapToInterval={card} decelerationRate="fast" showsHorizontalScrollIndicator={false}
        style={{ height: strip, flexGrow: 0 }}>
        {[first, ...situations.filter((id) => id !== first)].map((id, index) => {
          const protocol = PROTOCOLS_BY_ID[id];
          const title = t(protocol.titleKey);
          const staticCard = paused || !protocol.steps.length;
          return (
            <Animated.View key={id} style={[s.frame, { width: card }]}
              entering={reduce ? undefined : FadeInRight.withInitialValues({ opacity: 0.4, transform: [{ translateX: 37 }] })
                .delay(index * 60).duration(460).easing(out)}>
              <Pressable accessibilityRole={staticCard ? 'image' : 'button'} accessibilityLabel={title}
                disabled={disabled || staticCard} onPress={() => setPreview(protocol)} style={({ pressed }) => [s.card, dim({ pressed })]}>
                <Animated.Image accessible={false} source={ROUTINE_STILLS[id]} style={s.photo} entering={reduce ? undefined : zoom} />
                <View pointerEvents="none" style={s.shade} />
                <View style={s.row}>
                  <Text style={s.caption} maxFontSizeMultiplier={1.7}>{title}</Text>
                  {!staticCard && <HugeiconsIcon icon={ArrowRight01Icon} size={15} color="#FFF" strokeWidth={2} />}
                </View>
              </Pressable>
            </Animated.View>
          );
        })}
      </ScrollView>
      {preview && !paused && <SessionPreview title={t(preview.titleKey)} steps={preview.steps} minutes={preview.minutes} position={preview.position} onClose={() => setPreview(null)} />}
    </>
  );
}

const s = StyleSheet.create({
  frame: { overflow: 'hidden', backgroundColor: '#282A2C' },
  photo: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  shade: { ...StyleSheet.absoluteFill, experimental_backgroundImage: 'linear-gradient(180deg, transparent 38%, #111111D0 94%)' },
  card: { flex: 1, justifyContent: 'flex-end' },
  row: { flexDirection: 'row', gap: 4, alignItems: 'center', marginHorizontal: 12, marginBottom: 46 },
  caption: { ...fonts.semibold(12, 0.6), flexShrink: 1, textTransform: 'uppercase', color: '#FFF' },
});
