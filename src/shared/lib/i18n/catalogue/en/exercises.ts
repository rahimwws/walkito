/**
 * The exercise catalogue — every name, reason and cue the program can say.
 *
 * The copy that used to live inside `entities/program/model/exercises.ts`. That
 * file now holds the *keys*, and the text is resolved where it is rendered, so
 * the catalogue is the only place any of it is written.
 *
 * Three fields per exercise, and they do different jobs:
 *
 * - **`title`** is a label on a row and in the player. Short enough to survive
 *   one line at 24pt.
 * - **`rationale`** is why this is in the session. Shown on arrival and read
 *   aloud by VoiceOver with the title.
 * - **`cue`** is an instruction the user follows *with their body, while their
 *   foot hurts*. It is the one string in this app where ambiguity is a safety
 *   problem rather than a style problem, so a translation may restructure the
 *   sentence freely as long as the physical instruction survives intact.
 *
 * Anatomy is written with the standard clinical term in each language —
 * plantar fascia, soleus, tibialis posterior — never transliterated and never
 * paraphrased into something a physiotherapist would not recognise.
 *
 * The dose templates at the bottom are whole labels rather than the pieces
 * `prescription.ts` used to concatenate. "3 × 30s" plus " · both feet" is fine
 * in English and falls apart the moment a language wants the qualifier
 * somewhere else in the phrase.
 */

import type { SourceEntry } from '../entry';

export const EXERCISES_EN = {
  // ── Mobility ─────────────────────────────────────────────────────────────
  'exercises.fasciaStretch.title': 'Plantar stretch',
  'exercises.fasciaStretch.rationale': 'Do the first one before your foot touches the floor.',
  'exercises.fasciaStretch.cue': 'Pull the toes back until you feel the arch, not the calf.',

  'exercises.calfStretchStraight.title': 'Calf stretch',
  'exercises.calfStretchStraight.rationale': 'A looser calf takes some strain off the heel.',
  'exercises.calfStretchStraight.cue': 'Back leg straight, heel down, hips forward.',

  'exercises.calfStretchBent.title': 'Soleus stretch',
  'exercises.calfStretchBent.rationale': 'The deeper calf muscle only lets go with the knee bent.',
  'exercises.calfStretchBent.cue': 'Bend both knees a little. Keep the back heel flat on the floor.',

  'exercises.ankleRocks.title': 'Ankle rocks',
  'exercises.ankleRocks.rationale': 'An ankle that bends lets the heel stay down.',
  'exercises.ankleRocks.cue': 'Knee travels over the toes, heel stays on the floor.',

  // ── The loaded work ──────────────────────────────────────────────────────
  'exercises.heelRaiseTowel.title': 'Heel raises',
  'exercises.heelRaiseTowel.rationale': 'In one trial, slow heavy raises eased pain sooner than stretching alone.',
  'exercises.heelRaiseTowel.cue': 'Towel under the toes. Without it you’re just training calves.',

  'exercises.heelRaisePlain.title': 'Single-leg raises',
  'exercises.heelRaisePlain.rationale': 'The simple version that keeps the strength you have built.',
  'exercises.heelRaisePlain.cue': 'Three seconds up, three down. Speed is what makes it useless.',

  // ── Intrinsic foot work ──────────────────────────────────────────────────
  'exercises.shortFootSeated.title': 'Short foot',
  'exercises.shortFootSeated.rationale': 'The muscle that holds your arch sits inside your foot.',
  'exercises.shortFootSeated.cue': 'Don’t curl the toes. Pull the ball of the foot toward the heel.',

  'exercises.shortFootDouble.title': 'Short foot, standing',
  'exercises.shortFootDouble.rationale': 'Same muscle, now holding your weight.',
  'exercises.shortFootDouble.cue': 'Toes stay flat and long. Only the arch lifts.',

  'exercises.shortFootSingle.title': 'Short foot, one leg',
  'exercises.shortFootSingle.rationale': 'One foot at a time is where the weak side shows.',
  'exercises.shortFootSingle.cue': 'Keep the big toe down. If it lifts, the arch is cheating.',

  'exercises.toeSpread.title': 'Toe spread',
  'exercises.toeSpread.rationale': 'Toes that can spread share the load with the arch.',
  'exercises.toeSpread.cue': 'Spread your toes apart along the floor, then press the big toe and little toe down.',

  'exercises.bandInversion.title': 'Band turn-in',
  'exercises.bandInversion.rationale':
    'Turning the foot in trains the muscle that runs under the arch.',
  'exercises.bandInversion.cue': 'Move the foot, not the leg. The knee stays still.',

  'exercises.hipAbduction.title': 'Side-lying leg raise',
  'exercises.hipAbduction.rationale': 'A steadier hip makes standing on one leg easier.',
  'exercises.hipAbduction.cue': 'Lie on your side. Lift the top leg up and slightly back, toes facing forward.',

  // ── Balance ──────────────────────────────────────────────────────────────
  'exercises.singleLegHold.title': 'Single-leg hold',
  'exercises.singleLegHold.rationale': 'Standing on one leg is the test your foot fails first.',
  'exercises.singleLegHold.cue': 'Look at one spot. Let the foot wobble - it’s meant to.',

  'exercises.eyesClosedStand.title': 'Eyes-closed stand',
  'exercises.eyesClosedStand.rationale': 'With the eyes shut, the foot has to do the balancing.',
  'exercises.eyesClosedStand.cue': 'Stand near a wall. Reaching for it is fine.',

  'exercises.heelToeWalk.title': 'Heel-to-toe walk',
  'exercises.heelToeWalk.rationale':
    'Walking heel to toe is the arch loading and unloading in order.',
  'exercises.heelToeWalk.cue': 'Heel lands first, then roll. Slow enough to stop mid-step.',

  // ── What closes a session ────────────────────────────────────────────────
  'exercises.footRoll.title': 'Foot roll',
  'exercises.footRoll.rationale': 'A few minutes of rolling can ease the sole for a while.',
  'exercises.footRoll.cue': 'Slow and firm. If you’re wincing, ease off.',

  'exercises.barefootHome.title': 'Barefoot at home',
  'exercises.barefootHome.rationale': 'Hours barefoot are hours the foot spends working.',
  'exercises.barefootHome.cue': 'Indoors only, on flat floors, built up slowly. Not while the heel hurts.',

  'exercises.breathingReset.title': 'Breathing reset',
  'exercises.breathingReset.rationale': 'A minute of slow breathing ends the session properly.',
  'exercises.breathingReset.cue': 'Out for longer than in. That’s the whole thing.',

  // ── The weekly plan's additions ──────────────────────────────────────────
  'exercises.heelRaiseDouble.title': 'Double-leg heel raises',
  'exercises.heelRaiseDouble.rationale': 'Both feet share the load while the calf wakes up.',
  'exercises.heelRaiseDouble.cue': 'Rise straight up over the big toes, then lower slowly.',

  'exercises.heelRaiseSeated.title': 'Seated heel raises',
  'exercises.heelRaiseSeated.rationale': 'Calf work with almost no load on the heel.',
  'exercises.heelRaiseSeated.cue': 'Press up through the balls of the feet. Hands on the knees add resistance.',

  'exercises.heelRaiseHold.title': 'Heel raise hold',
  'exercises.heelRaiseHold.rationale': 'Holding at the top loads the tendon without the bounce.',
  'exercises.heelRaiseHold.cue': 'Rise, then stay still at the top - don’t sink back down.',

  'exercises.bigToeLift.title': 'Big toe lift',
  'exercises.bigToeLift.rationale': 'Teaches the big toe to move on its own.',
  'exercises.bigToeLift.cue': 'Lift only the big toe. The other four stay flat on the floor.',

  'exercises.towelScrunch.title': 'Towel scrunch',
  'exercises.towelScrunch.rationale': 'Works the toes’ grip. The short foot does more for the arch itself.',
  'exercises.towelScrunch.cue': 'Pull the towel in with your toes. The heel stays down.',

  'exercises.kneeToWall.title': 'Knee to wall',
  'exercises.kneeToWall.rationale': 'Frees the ankle so the heel doesn’t take the strain.',
  'exercises.kneeToWall.cue': 'Heel stays flat. Drive the knee forward over the second toe.',

  'exercises.balancePillow.title': 'Balance on a pillow',
  'exercises.balancePillow.rationale': 'A soft surface makes the ankle work on every wobble.',
  'exercises.balancePillow.cue': 'Stand next to a wall. Soft knee, eyes straight ahead.',

  'exercises.heelDropStraight.title': 'Heel drops',
  'exercises.heelDropStraight.rationale': 'Lowering slowly is what rebuilds the calf and Achilles.',
  'exercises.heelDropStraight.cue': 'Up on both feet, down slowly on one. Let the heel sink below the step.',

  'exercises.tibialisRaise.title': 'Toe raises',
  'exercises.tibialisRaise.rationale': 'Strengthens the shin muscle that steadies every step.',
  'exercises.tibialisRaise.cue': 'Back against the wall. Lift the toes, keep the heels down.',

  'exercises.stepDown.title': 'Step down',
  'exercises.stepDown.rationale': 'Controls the knee so the foot isn’t landing alone.',
  'exercises.stepDown.cue': 'Knee tracks over the toes. Tap the heel down - don’t drop.',

  'exercises.soleMassage.title': 'Sole massage',
  'exercises.soleMassage.rationale': 'Can ease a sore sole after a long day.',
  'exercises.soleMassage.cue': 'Firm thumb strokes from heel to toes. Ease off anything sharp.',

  'exercises.pogoHops.title': 'Pogo hops',
  'exercises.pogoHops.rationale': 'Teaches the foot to spring again - only once pain is gone.',
  'exercises.pogoHops.cue': 'Small, quick hops on stiff ankles. Stop if the heel hurts.',

  // ── The morning stretch ──────────────────────────────────────────────────
  // Said twice — in the check-in and in the notification that fires at wake
  // time — and it has to be the same sentence in both, or the user has to work
  // out which version is right.
  'exercises.morningStretch.copy':
    'Before you stand up: pull your toes back, 10 seconds, 10 times.',

  // ── Load notes ───────────────────────────────────────────────────────────
  // Said once, on the first Strength day of a block whose heel-raise load
  // actually changed. Named for what they ask rather than for the block, so
  // renumbering the plan cannot leave a key pointing at the wrong instruction.
  'exercises.loadNote.backpack': 'Add a backpack. Heavy enough that the last rep is the last rep.',
  'exercises.loadNote.heavier': 'Add more. Eight reps should be all you have.',
  'exercises.loadNote.towelOff': 'Towel off. Bodyweight. This is the version you keep doing.',

  // ── Categories ───────────────────────────────────────────────────────────
  // What kind of effort a row asks for. A label, never a rating — Recovery is
  // not a lesser Fitness.
  'exercises.category.fitness': 'Fitness',
  'exercises.category.mobility': 'Mobility',
  'exercises.category.recovery': 'Recovery',
  'exercises.category.habit': 'Habit',

  // ── Dose ─────────────────────────────────────────────────────────────────
  // Whole labels, because the pieces do not travel. `bothFeet` takes the dose
  // it qualifies as a placeholder rather than being appended to it: English
  // puts the qualifier last, and a language that puts it first has nowhere to
  // put it if all it receives is a suffix.
  'exercises.dose.setsReps': '{sets} × {reps}',
  'exercises.dose.setsHold': '{sets} × {seconds}s',
  'exercises.dose.hold': '{seconds}s',
  'exercises.dose.holdMinutes': '{minutes} min',
  'exercises.dose.sets': { one: '{count} set', other: '{count} sets' },
  'exercises.dose.bothFeet': '{dose} · both feet',
  // BEGIN step cues (generated from the photo manifest; see scripts/exercise-photos.mjs)
  'exercises.stepLabel': 'Step {n} of {total}',
  'exercises.calfStretchStraight.step1': 'Face a wall, hands on it.',
  'exercises.calfStretchStraight.step2': 'Back leg straight, heel down. Lean in.',
  'exercises.calfStretchBent.step1': 'Hands on the wall, feet close together.',
  'exercises.calfStretchBent.step2': 'Bend both knees. Heels stay down.',
  'exercises.ankleRocks.step1': 'Stand in a split stance, hand on knee.',
  'exercises.ankleRocks.step2': 'Knee glides over the toes, heel stays down.',
  'exercises.balancePillow.step1': 'Stand on the pillow, near a wall.',
  'exercises.balancePillow.step2': 'Lift one foot. Hold still.',
  'exercises.bandInversion.step1': 'Sit with the band looped round both feet.',
  'exercises.bandInversion.step2': 'Turn the soles toward each other.',
  'exercises.bigToeLift.step1': 'Foot flat on the floor.',
  'exercises.bigToeLift.step2': 'Lift only the big toe.',
  'exercises.eyesClosedStand.step1': 'Stand tall, feet together, arms crossed.',
  'exercises.eyesClosedStand.step2': 'Close your eyes. Hold still.',
  'exercises.footRoll.step1': 'Sit tall, ball under the arch.',
  'exercises.footRoll.step2': 'Roll slowly heel to toe.',
  'exercises.heelRaiseDouble.step1': 'Stand with both feet flat.',
  'exercises.heelRaiseDouble.step2': 'Rise onto the balls of your feet.',
  'exercises.heelRaiseHold.step1': 'Stand tall, feet flat.',
  'exercises.heelRaiseHold.step2': 'Rise up and hold at the top.',
  'exercises.heelRaiseTowel.step1': 'Toes on a rolled towel, heel down.',
  'exercises.heelRaiseTowel.step2': 'Lift the heel high. Lower slowly.',
  'exercises.hipAbduction.step1': 'Lie on your side, legs together.',
  'exercises.hipAbduction.step2': 'Lift the top leg. Lower slowly.',
  'exercises.kneeToWall.step1': 'Kneel facing the wall, front foot flat.',
  'exercises.kneeToWall.step2': 'Drive the knee toward the wall, heel down.',
  'exercises.pogoHops.step1': 'Stand tall, hands on hips.',
  'exercises.pogoHops.step2': 'Hop lightly off the balls of your feet.',
  'exercises.singleLegHold.step1': 'Stand tall, hands on hips.',
  'exercises.singleLegHold.step2': 'Lift one foot. Hold still.',
  'exercises.stepDown.step1': 'Stand on the step.',
  'exercises.stepDown.step2': 'Lower the other heel to the floor, slowly.',
  'exercises.fasciaStretch.step1': 'Cross the foot over your knee.',
  'exercises.fasciaStretch.step2': 'Pull the toes back.',
  'exercises.shortFootSeated.step1': 'Foot flat, toes long and relaxed.',
  'exercises.shortFootSeated.step2': 'Lift the arch. Toes stay flat.',
  'exercises.shortFootDouble.step1': 'Stand on both feet, toes long and flat.',
  'exercises.shortFootDouble.step2': 'Lift the arch. Toes stay flat.',
  'exercises.shortFootSingle.step1': 'Stand on one foot, toes long and flat.',
  'exercises.shortFootSingle.step2': 'Lift the arch. Big toe stays down.',
  'exercises.heelRaiseSeated.step1': 'Sit tall, feet flat, hands on knees.',
  'exercises.heelRaiseSeated.step2': 'Press up onto the balls of your feet.',
  'exercises.towelScrunch.step1': 'Foot flat on the towel, toes long.',
  'exercises.towelScrunch.step2': 'Curl your toes to pull the towel in.',
  'exercises.soleMassage.step1': 'Foot on your knee, thumbs at the heel.',
  'exercises.soleMassage.step2': 'Press along the arch toward the toes.',
  'exercises.tibialisRaise.step1': 'Back against the wall, feet flat.',
  'exercises.tibialisRaise.step2': 'Lift your toes. Heels stay down.',
  'exercises.toeSpread.step1': 'Foot flat, toes together.',
  'exercises.toeSpread.step2': 'Spread your toes wide apart.',
  'exercises.heelToeWalk.step1': 'Land on the heel first.',
  'exercises.heelToeWalk.step2': 'Roll through to the toes.',
  'exercises.barefootHome.step1': 'Stand relaxed, feet hip-width apart.',
  'exercises.barefootHome.step2': 'Walk slowly, one step at a time.',
  'exercises.breathingReset.step1': 'Sit tall, one hand on your belly.',
  'exercises.breathingReset.step2': 'Breathe out slowly. Shoulders soft.',
  // END step cues
} as const satisfies Record<string, SourceEntry>;
