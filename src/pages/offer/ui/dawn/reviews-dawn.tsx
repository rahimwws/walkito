import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/shared/config';
import { useT, type Key } from '@/shared/lib/i18n';

import { dawnStyles, dawnType } from './look';

/** The App Store's reviews of Walkito, word for word, under the names they were posted with. */
const REVIEWS: readonly { author: string; text: Key }[] = [
  { author: 'м осташисигта', text: 'story.reviews.great' },
  { author: 'AhmetAZ', text: 'story.reviews.ahmetaz' },
  { author: 'Kolodi', text: 'story.reviews.kolodi' },
];

/** The reviewers' stars are drawn in the one fixed gold: the rating belongs to them, not to the theme. */
const STAR = '#E8A400';

function Star() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path d="M12 2.4l2.95 5.98 6.6.96-4.78 4.65 1.13 6.57L12 17.46l-5.9 3.1 1.13-6.57-4.78-4.65 6.6-.96L12 2.4z" fill={STAR} stroke={STAR} strokeWidth={1.2} strokeLinejoin="round" />
    </Svg>
  );
}

export function ReviewsDawn() {
  const t = useT();
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && (
        <ScrollView
          horizontal
          pagingEnabled
          accessibilityLabel={t('story.reviews.title')}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={({ nativeEvent }) => setPage(Math.round(nativeEvent.contentOffset.x / width))}>
          {REVIEWS.map((review) => (
            <View key={review.author} style={[styles.review, { width }]}>
              <View accessible accessibilityLabel={t('story.reviews.stars')} style={styles.stars}>
                {[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}
              </View>
              <Text style={[dawnStyles.body, styles.quote]}>{t(review.text)}</Text>
              <Text style={styles.author}>{review.author + ' · ' + t('story.reviews.from')}</Text>
            </View>
          ))}
        </ScrollView>
      )}
      <View style={styles.pagination} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {REVIEWS.map((review, i) => <View key={review.author} style={[styles.dot, page === i && styles.active]} />)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  review: { gap: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  quote: { textAlign: 'center' },
  stars: { flexDirection: 'row', gap: 3 },
  author: { ...dawnType.body, color: colors.text2, textAlign: 'center' },
  pagination: { marginTop: 12, gap: 6, flexDirection: 'row', justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.separator },
  active: { backgroundColor: colors.text },
});
