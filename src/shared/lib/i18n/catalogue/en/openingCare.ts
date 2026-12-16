import type { SourceEntry } from '../entry';

export const openingCare = {
  'openingCare.where': 'Where does it hurt?',
  'openingCare.whichSide': 'Which side?',
  'openingCare.none': 'Nothing hurts now',
  'openingCare.pick': 'Tap a number or move the slider.',
  'openingCare.skip': 'I don’t remember',
  'openingCare.unset': 'No rating yet. The slider is at {score}.',
  'openingCare.choose': 'Choose {score} out of 10',
  'openingCare.side': 'Side',
  'openingCare.compare': 'Add a second rating tomorrow to compare the two mornings.',
  'openingCare.later': 'You can rate your first steps another morning.',
  'openingCare.lighter': 'Your plan will start with a lighter load.',
  'openingCare.withoutRating': 'You can make a plan without a pain rating.',
} as const satisfies Record<string, SourceEntry>;
