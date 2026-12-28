import type { ImageSourcePropType } from 'react-native';

import type { TestKind } from '../model/test-day';

type TestPicture = { full: ImageSourcePropType; thumb: ImageSourcePropType; side: 'left' | 'right' | 'both' };

export const TEST_PICTURES: Readonly<Record<TestKind, TestPicture>> = {
  calf: {
    side: 'left',
    full: require('@assets/exercise-guides/retest_calf_raise.webp'),
    thumb: require('@assets/testday/calf-thumb.webp'),
  },
  arch: {
    side: 'both',
    full: require('@assets/exercise-guides/short_foot_double.webp'),
    thumb: require('@assets/testday/arch-thumb.webp'),
  },
  balance: {
    side: 'left',
    full: require('@assets/testday/balance.webp'),
    thumb: require('@assets/testday/balance-thumb.webp'),
  },
};
