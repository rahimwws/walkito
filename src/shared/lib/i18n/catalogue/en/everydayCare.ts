import type { SourceEntry } from '../entry';

export const everydayCare = {
  'everydayCare.desk': 'We’ll highlight short routines for mornings and work breaks.',
  'everydayCare.feet': 'The routine for days on your feet will come first.',
  'everydayCare.runner': 'We’ll highlight routines for before and after a run.',
  'everydayCare.newRunner': 'Since you’re new to running, your plan will start gently.',
  'everydayCare.checks': 'Stay seated. Skip any check that feels uncomfortable.',
  'everydayCare.unsure': 'Not sure',
  'everydayCare.skip': 'Skip both checks',
  'everydayCare.skipRest': 'Skip the other check',
  'everydayCare.toeFocus': 'Your strength days may include big toe lifts.',
} as const satisfies Record<string, SourceEntry>;
