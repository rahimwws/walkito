// Development only: puts back the day offset `?devDayOffset` / `?advanceDay`
// left (src/shared/lib/dev-clock), before any store reads the time. Imported
// after `store-clock`; a release bundle folds the whole body away.
if (__DEV__) {
  require('./src/shared/lib/dev-clock').restoreDevClock();
}
