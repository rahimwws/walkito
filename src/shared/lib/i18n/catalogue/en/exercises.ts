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
  'exercises.strength.question': '{move}: how did it feel?',
  'exercises.strength.amount': '{sets} × {reps}',
  'exercises.strength.perLeg': '{sets} × {reps} per leg',
  'exercises.strength.previous': '{amount}, was {last}',
  'exercises.strength.wear': '{dose} · with a backpack',
  'exercises.strength.more': '{dose} · add weight to your backpack',
  'exercises.strength.next': '{move}: {from} → {to} next time',
  'exercises.strength.backpack': 'With a backpack',
  'exercises.strength.heavier': 'Add weight to your backpack',
  // ── Mobility ─────────────────────────────────────────────────────────────
  'exercises.fasciaStretch.title': 'Plantar stretch',
  'exercises.fasciaStretch.rationale': 'Do the first one before your foot touches the floor.',
  'exercises.fasciaStretch.cue': 'Pull the toes back until you feel the arch, not the calf.',

  'exercises.calfStretchStraight.title': 'Calf stretch',
  'exercises.calfStretchStraight.rationale': 'Keeping your back knee straight stretches the upper calf.',
  'exercises.calfStretchStraight.cue': 'Point your back foot forward. Keep that leg straight and the heel down.',

  'exercises.calfStretchBent.title': 'Soleus stretch',
  'exercises.calfStretchBent.rationale': 'Bending both knees shifts the stretch to the soleus, deep in the calf.',
  'exercises.calfStretchBent.cue': 'Bend both knees a little. Keep both heels flat on the floor.',

  'exercises.ankleRocks.title': 'Ankle rocks at the wall',
  'exercises.ankleRocks.rationale': 'Warm up your ankle without lifting your heel. Stop if you feel a pinch at the front.',
  'exercises.ankleRocks.cue': 'Keep your front heel down and your knee over your second toe.',

  // ── The loaded work ──────────────────────────────────────────────────────
  'exercises.heelRaiseTowel.title': 'Heel raises',
  'exercises.heelRaiseTowel.rationale':
    'The towel lifts your toes to stretch the plantar fascia. Skip if your toes hurt. Stop with 1 or 2 reps to spare. When 12 feel easy, wear a backpack.',
  'exercises.heelRaiseTowel.cue': 'Roll up a towel. Put it under your toes, not the ball of your foot.',

  'exercises.heelRaisePlain.title': 'Single-leg raises',
  'exercises.heelRaisePlain.rationale':
    'Each calf works on its own. Stop with 1 or 2 reps to spare. When 12 feel easy, wear a backpack.',
  'exercises.heelRaisePlain.cue': 'Take 3 seconds to rise, hold for 2, then lower for 3. Use the wall for balance.',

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

  'exercises.toeSpread.title': 'Toe spread and press',
  'exercises.toeSpread.rationale': 'Practice moving your toes separately. Stop if it hurts or you feel a cramp.',
  'exercises.toeSpread.cue': 'Keep your heels and the balls of your feet down. Keep the middle three toes up.',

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
  'exercises.heelRaiseSeated.rationale': 'Sitting lets you work your calves without lifting your body weight.',
  'exercises.heelRaiseSeated.cue': 'Keep your knees over your feet. Lift both heels without curling your toes.',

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
  'exercises.kneeToWall.rationale': 'Practice bending your ankle without lifting your heel.',
  'exercises.kneeToWall.cue': 'Guide your knee over your second toe. If you can’t reach the wall, move closer.',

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
  'exercises.soleMassage.cue': 'Glide your thumbs from heel to ball. Ease off if it hurts.',

  'exercises.pogoHops.title': 'Pogo hops',
  'exercises.pogoHops.rationale': 'Teaches the foot to spring again - only once pain is gone.',
  'exercises.pogoHops.cue': 'Small, quick hops on stiff ankles. Stop if the heel hurts.',

  'exercises.heelRaiseStep.title': 'Heel raise on a step',
  'exercises.heelRaiseStep.rationale':
    'The heel dips lower here. Stick to the floor if the back of your heel hurts or you can’t lower slowly. Stop with 1 or 2 reps to spare. When 12 feel easy, wear a backpack.',
  'exercises.heelRaiseStep.cue': 'Hold the rail. Keep the ball of your foot on the step and the other foot off it.',

  'exercises.bigToePress.title': 'Big toe press',
  'exercises.bigToePress.rationale':
    'Works the muscles that press your big toes down. Skip if you feel unsteady or it hurts under either big toe.',
  'exercises.bigToePress.cue': 'Keep your heels and the balls of your feet down. Don’t curl your toes.',

  'exercises.marchHeelRaise.title': 'High-knee march',
  'exercises.marchHeelRaise.rationale':
    'Warms up your calves and hips. Skip if you’re unsteady or your heel, Achilles or forefoot hurts.',
  'exercises.marchHeelRaise.cue':
    'Pull your toes up as you lift your knee. Keep the standing leg straight. No hopping.',

  'exercises.splitSquat.title': 'Split squat',
  'exercises.splitSquat.rationale':
    'Works your thighs and glutes. Skip if you limp or your heel or the big toe of your back foot hurts. Sore knee? Don’t go as low. Stop if it still hurts.',
  'exercises.splitSquat.cue': 'Keep your front heel down and your knee in line with your toes.',

  'exercises.sideHopHold.title': 'Side hop and hold',
  'exercises.sideHopHold.rationale':
    'Practice landing on one leg after warming up. Skip with pain, swelling, a recent sprain or an unsteady landing.',
  'exercises.sideHopHold.cue': 'Land on the ball of your foot, then lower the heel. Keep your knee over your toes.',

  'exercises.starReach.title': 'Star reach',
  'exercises.starReach.rationale':
    'Trains balance as you reach. Hold on if needed. Skip with pain, swelling, a recent sprain or an ankle that gives way.',
  'exercises.starReach.cue': 'Keep your weight on the standing leg, knee slightly bent and heel down.',

  'exercises.splitStep.title': 'Split step',
  'exercises.splitStep.rationale':
    'Practice a quick start after warming up. Skip on slippery ground, if hops hurt or if your ankle is swollen, unstable or recently sprained.',
  'exercises.splitStep.cue': 'Stay low. Push off as you land, without pausing.',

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
  'exercises.loadNote.backpack': 'When 12 reps feel easy, wear a backpack.',
  'exercises.loadNote.heavier': 'Stop when you could still do one or two more reps.',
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
  'exercises.dose.reps': {
    one: '{count} rep',
    other: '{count} reps',
  },
  'exercises.dose.holds': {
    one: '{count} hold of {seconds}s',
    other: '{count} holds of {seconds}s',
  },
  'exercises.dose.inSets': '{sets} × {amount}',
  'exercises.dose.eachFoot': '{dose} · each foot',
  'exercises.dose.landings': '{sets} × {each} landings each way',
  'exercises.dose.starts': '{sets} × {reps} starts',
  'exercises.dose.starRounds': '{rounds} rounds',
  'exercises.dose.eachLeg': '{dose} · each leg',
  'exercises.dose.eachSide': '{dose} · each side',
  // BEGIN step cues (generated from the photo manifest; see scripts/exercise-photos.mjs)
  'exercises.stepLabel': 'Step {n} of {total}',
  'exercises.calfStretchStraight.step1': 'Face a wall, hands on it.',
  'exercises.calfStretchStraight.step2': 'Step one foot back.',
  'exercises.calfStretchStraight.step3': 'Back leg straight, heel down. Lean in.',
  'exercises.ankleRocks.step1': 'Face a wall. Take a short step forward.',
  'exercises.ankleRocks.step2': 'Rock your front knee toward the wall.',
  'exercises.ankleRocks.step3': 'Rock back and repeat. Then switch feet.',
  'exercises.balancePillow.step1': 'Stand on the pillow, near a wall.',
  'exercises.balancePillow.step2': 'Lift one foot.',
  'exercises.balancePillow.step3': 'Hold still. Let the ankle work.',
  'exercises.bandInversion.step1': 'Ankles crossed. Band round the lower foot and under the top one, ends in your hand.',
  'exercises.bandInversion.step2': 'Turn the lower sole inward.',
  'exercises.bandInversion.step3': 'Sole turned in, knee still. Slowly return.',
  'exercises.bigToeLift.step1': 'Foot flat on the floor.',
  'exercises.bigToeLift.step2': 'Press down, start lifting the big toe.',
  'exercises.bigToeLift.step3': 'Big toe up, other toes flat.',
  'exercises.eyesClosedStand.step1': 'Stand tall, feet together, arms crossed.',
  'exercises.eyesClosedStand.step2': 'Close your eyes. Hold still.',
  'exercises.eyesClosedStand.step3': 'Feet steady. Stay near a wall.',
  'exercises.footRoll.step1': 'Sit tall, ball under the arch.',
  'exercises.footRoll.step2': 'Roll slowly toward the heel.',
  'exercises.footRoll.step3': 'Roll back toward the toes.',
  'exercises.fasciaStretch.step1': 'Cross the foot over your knee.',
  'exercises.fasciaStretch.step2': 'Take hold of the toes.',
  'exercises.fasciaStretch.step3': 'Pull the toes back. Feel the arch.',
  'exercises.heelRaiseDouble.step1': 'Stand with both feet flat.',
  'exercises.heelRaiseDouble.step2': 'Start rising onto your toes.',
  'exercises.heelRaiseDouble.step3': 'Up on the balls of your feet.',
  'exercises.heelRaiseHold.step1': 'Stand tall, feet flat.',
  'exercises.heelRaiseHold.step2': 'Rise up slowly.',
  'exercises.heelRaiseHold.step3': 'Hold at the top. Don’t sink.',
  'exercises.heelRaiseTowel.step1': 'Hand on the wall. Stand on one foot, toes on a rolled towel.',
  'exercises.heelRaiseTowel.step2': 'Keep the ball of your foot on the floor. Rise over 3 seconds.',
  'exercises.heelRaiseTowel.step3': 'Hold for 2 seconds. Lower over 3.',
  'exercises.hipAbduction.step1': 'Lie on your side, legs together.',
  'exercises.hipAbduction.step2': 'Lift the top leg, toes forward.',
  'exercises.hipAbduction.step3': 'Top leg up. Lower slowly.',
  'exercises.pogoHops.step1': 'Stand tall, hands on hips.',
  'exercises.pogoHops.step2': 'Bend the ankles, ready to hop.',
  'exercises.pogoHops.step3': 'Hop lightly off the balls of your feet.',
  'exercises.singleLegHold.step1': 'Stand tall, hands on hips.',
  'exercises.singleLegHold.step2': 'Shift onto one foot.',
  'exercises.singleLegHold.step3': 'Lift the other foot. Hold still.',
  'exercises.stepDown.step1': 'Stand on the step.',
  'exercises.stepDown.step2': 'Lower the other foot toward the floor.',
  'exercises.stepDown.step3': 'Tap the heel down, then return.',
  'exercises.heelDropStraight.step1': 'Rise up on both feet.',
  'exercises.heelDropStraight.step2': 'Shift onto one foot.',
  'exercises.heelDropStraight.step3': 'Lower the heel below the step.',
  'exercises.heelRaisePlain.step1': 'Stand on one foot, hand on the wall.',
  'exercises.heelRaisePlain.step2': 'Raise your heel over 3 seconds.',
  'exercises.heelRaisePlain.step3': 'Hold for 2 seconds. Lower over 3.',
  'exercises.retestCalfRaise.step1': 'One foot, fingertips on the wall.',
  'exercises.retestCalfRaise.step2': 'Rise up.',
  'exercises.retestCalfRaise.step3': 'At the top, heel as high as possible.',
  'exercises.kneeToWall.step1': 'Facing the wall, put one knee down and both hands on the wall.',
  'exercises.kneeToWall.step2': 'Knee travels toward the wall.',
  'exercises.kneeToWall.step3': 'Knee forward, heel stays flat.',
  'exercises.shortFootSeated.step1': 'Foot flat, toes long and relaxed.',
  'exercises.shortFootSeated.step2': 'Start lifting the arch.',
  'exercises.shortFootSeated.step3': 'Dome the arch. Toes stay flat.',
  'exercises.shortFootDouble.step1': 'Stand on both feet, toes long and flat.',
  'exercises.shortFootDouble.step2': 'Start lifting the arch.',
  'exercises.shortFootDouble.step3': 'Arch domed, toes stay flat.',
  'exercises.shortFootSingle.step1': 'Stand on one foot, toes long and flat.',
  'exercises.shortFootSingle.step2': 'Start lifting the arch.',
  'exercises.shortFootSingle.step3': 'Arch domed. Big toe stays down.',
  'exercises.calfStretchBent.step1': 'Hands on the wall, feet close together.',
  'exercises.calfStretchBent.step2': 'Start bending both knees.',
  'exercises.calfStretchBent.step3': 'Knees bent, heels stay down.',
  'exercises.heelRaiseSeated.step1': 'Sit tall, feet flat, hands on knees.',
  'exercises.heelRaiseSeated.step2': 'Lift both heels. Keep your toes long.',
  'exercises.heelRaiseSeated.step3': 'Press up onto the balls of your feet.',
  'exercises.towelScrunch.step1': 'Foot flat on the towel, toes long.',
  'exercises.towelScrunch.step2': 'Start curling your toes.',
  'exercises.towelScrunch.step3': 'Toes curled, towel pulled in.',
  'exercises.soleMassage.step1': 'Foot on your knee, thumbs at the heel.',
  'exercises.soleMassage.step2': 'Press along the arch.',
  'exercises.soleMassage.step3': 'Finish at the ball of the foot.',
  'exercises.tibialisRaise.step1': 'Back against the wall, feet flat.',
  'exercises.tibialisRaise.step2': 'Start lifting your toes.',
  'exercises.tibialisRaise.step3': 'Toes up high. Heels stay down.',
  'exercises.toeSpread.step1': 'Sit with both feet flat. Lift all your toes.',
  'exercises.toeSpread.step2': 'Press your little toes down and out.',
  'exercises.toeSpread.step3': 'Press your big toes down and away from the others. Hold.',
  'exercises.heelToeWalk.step1': 'Land on the heel first.',
  'exercises.heelToeWalk.step2': 'Roll forward through the foot.',
  'exercises.heelToeWalk.step3': 'Foot flat, back heel lifting.',
  'exercises.barefootHome.step1': 'Stand relaxed, feet hip-width apart.',
  'exercises.barefootHome.step2': 'Take a slow step.',
  'exercises.barefootHome.step3': 'Step again, one foot at a time.',
  'exercises.breathingReset.step1': 'Sit tall, hands on your thighs.',
  'exercises.breathingReset.step2': 'Breathe in. Hand on your belly.',
  'exercises.breathingReset.step3': 'Breathe out slowly. Shoulders soft.',
  'exercises.heelRaiseStep.step1': 'Hold the rail. Ball of one foot on the edge, heel below the step.',
  'exercises.heelRaiseStep.step2': 'Rise as high as you can. Keep your knee straight.',
  'exercises.heelRaiseStep.step3': 'Pause at the top. Lower slowly below the step.',
  'exercises.bigToePress.step1': 'Fingertips on the wall. Lean forward from the ankles, heels down.',
  'exercises.bigToePress.step2': 'Press both big toes into the floor without curling them.',
  'exercises.bigToePress.step3': 'Lift the other toes. Keep pressing for 3 seconds, then relax.',
  'exercises.marchHeelRaise.step1': 'Stand tall, feet hip-width apart.',
  'exercises.marchHeelRaise.step2': 'Lift one knee to hip height as you raise the opposite heel.',
  'exercises.marchHeelRaise.step3': 'Step down softly. Switch sides without hopping.',
  'exercises.splitSquat.step1': 'Take a long step back. Keep the back heel up.',
  'exercises.splitSquat.step2': 'Bend both knees. Lower straight down, feet in place.',
  'exercises.splitSquat.step3': 'Stop just before your back knee touches the floor. Push up.',
  'exercises.sideHopHold.step1': 'Balance on one foot beside a line on a non-slip floor.',
  'exercises.sideHopHold.step2': 'Hop sideways across the line onto the other foot.',
  'exercises.sideHopHold.step3': 'Bend your knee. Hold still for 2 seconds, then hop back.',
  'exercises.starReach.step1': 'Stand on one foot. Lift the other just off the floor.',
  'exercises.starReach.step2': 'Tap your toes in front, to the side, then behind.',
  'exercises.starReach.step3': 'Bring your foot back to the middle after each tap.',
  'exercises.splitStep.step1': 'Stand ready with your knees slightly bent.',
  'exercises.splitStep.step2': 'Hop just before your opponent hits. Land wide on the balls of your feet.',
  'exercises.splitStep.step3': 'Push off and step sideways. Return, then switch sides.',
  // END step cues
} as const satisfies Record<string, SourceEntry>;
