import assets from './assets.json';
import { nativeSide, type Id } from './motion';

type RegisteredStep = {
  image: unknown;
  sha256?: string;
  registrationPending?: boolean;
  cueKey: string;
  drawnSide?: string;
};

export function matchesPilot(id: Id, steps: readonly RegisteredStep[]) {
  const entry = assets[id];
  return !!entry && steps.length === 3 && entry.drawnSide === nativeSide[id] &&
    entry.steps.every((expected, i) => {
      const actual = steps[i];
      return typeof actual?.image === 'number' && !actual.registrationPending &&
        actual.cueKey === expected.cueKey && actual.sha256 === expected.sha256 &&
        actual.drawnSide === entry.drawnSide;
    });
}
