/** player strings (count-in, post-session feedback). Filled per domain; see `./core.ts` for the rules. */

import type { SourceEntry } from '../entry';

export const PLAYER_EN = {
  // ── The count-in ──────────────────────────────────────────────────────────
  // Three words over a number the size of the screen, read by somebody getting
  // a foot into position with the phone against a wall. The eyebrow says which
  // kind of start this is: the first move of a sitting, or the one after.
  'player.countIn.getReady': 'Get ready',
  'player.coach.roll': 'Roll slowly toward the heel, then back toward the toes.',
  'player.coach.replay': 'Show the movement again',
  'player.side.foot.left': 'Left foot',
  'player.side.foot.right': 'Right foot',
  'player.side.leg.left': 'Left leg',
  'player.side.leg.right': 'Right leg',
  'player.side.support.left': 'Stand on left',
  'player.side.support.right': 'Stand on right',
  'player.coach.eachFoot': 'Each foot',
  'player.coach.switch': 'Switch sides',
  'player.coach.replayShort': 'Replay',
  'player.countIn.nextUp': 'Next up',
  // Where the three would be, for the instant between one and the clock.
  'player.countIn.go': 'Go',
  'player.countIn.tapToStart': 'Tap to start now',

  // ── How hard was that ─────────────────────────────────────────────────────
  // Asked once, at the end, and optional. The purpose line is there because an
  // unexplained question reads as a survey; this one changes the next session.
  'player.feedback.question': 'Could you have done 2 more good reps?',
  'player.feedback.purpose': 'Your answer tunes the next sessions.',
  'player.feedback.easy': 'Yes, easily',
  'player.feedback.right': 'About right',
  'player.feedback.hard': 'No',
  'player.feedback.hurt': 'It hurt',
  'player.feedback.adjusts': 'Got it. The plan adjusts.',
  // "Adjusts" would be untrue for the one answer that asks it not to.
  'player.feedback.keeps': 'Got it. The plan keeps this pace.',

  // ── "It hurt", after the session ──────────────────────────────────────────
  // The same scale as the mid-session question, with the outcomes said for a
  // session that is already over: nothing here can end it or carry it on.
  'player.afterPain.lowHint':
    'Noted. A little soreness after this work is normal. If it’s still there tomorrow morning, the check-in eases the plan.',
  'player.afterPain.highHint':
    'That’s more than this work should cause. Your next session starts one step back.',
  'player.afterPain.save': 'Save',
  'player.cantDo.button': 'Can’t do this',
  'player.cantDo.title': 'What’s in the way?',
  'player.cantDo.blurb': 'We’ll swap it now and leave it out of your plan.',
  'player.cantDo.noStep': 'No step',
  'player.cantDo.noBand': 'No band',
  'player.cantDo.noTowel': 'No towel',
  'player.cantDo.noPillow': 'No pillow',
  'player.cantDo.noBall': 'No ball',
  'player.cantDo.hurts': 'It hurts',
  'player.cantDo.swapped': 'Swapped for {name}.',
  'player.cantDo.skipped': 'Nothing fits here today, so this one is skipped.',
  /** Skip, the transport button after Pause: on to the next move, for today
   * only, with no question. The move stays in the plan. */
  'player.skip.hint': 'Skips this exercise for today. It stays in your plan.',
  'player.skip.note': 'Skipped for today. It stays in your plan.',
  'player.load.backpack': 'Add a backpack with about 5-10% of your body weight. If 12 slow reps feel easy, add a little more.',
  'player.painRule.title': 'How much pain is OK?',
  'player.painRule.body': '0–3 is fine. 4–5 is OK if it settles by next morning. 6 or more — stop.',
  'player.painRule.ok': 'Got it',
  'player.painRule.a11y': 'How much pain is OK',
  'player.dayOne.title': 'Two easy moves',
  'player.dayOne.body': 'Take a seat and go slowly. The rule below keeps it safe.',
  'player.dayOne.begin': 'Begin',
  'player.close.finish': 'Finish',
  'player.tempo.on': 'Sound on',
  'player.tempo.off': 'Sound off',
  /** The round ⋯ button at the top right of the player, read by VoiceOver. */
  'player.more.a11y': 'More options',
  'player.voice.replay': 'Play the instruction again',

  // ── The player's own chrome ───────────────────────────────────────────────
  // The second line of the centred header title, under "Day 1". Both halves
  // arrive already counted (`session.minutes`, `session.moveCount`).
  'player.header.meta': '{minutes} · {moves}',
  // The switch on the demonstration: the clip of the motion, or the drawing
  // of the position to hold. One at a time, never both on the screen.
  'player.media.video': 'Movement',
  'player.media.pose': 'Pose',
  // The one button under the readout. It is an action in every state: pause
  // the move, pick it up again, or close a session that is over.
  'player.cta.pause': 'Pause',
  'player.cta.resume': 'Resume',
  'player.cta.done': 'Done',
  // The line under the move's name while a set of a planned dose runs: which
  // rep of which set. Whole lines per language; "Set 1 of 1" is left out for
  // one-set moves. `plain` is also the pill over the clock for plain reps.
  'player.line.plainSet': 'Rep {rep} of {reps} · Set {set} of {sets}',
  'player.line.plain': 'Rep {rep} of {reps}',
  'player.line.set': 'Set {set} of {sets}',
  'player.unit.reps': { one: 'rep', other: 'reps' },
  // Letting go between two holds inside a set.
  'player.phase.relax': 'Relax',
  // The small button beside Pause during a set: this set is done now.
  'player.cta.setDone': 'Done',
  // The rest between sets and the change of foot, each a screen of its own
  // with a ring that empties. "Start now" skips the few seconds left of a
  // change of foot.
  'player.break.rest': 'Rest',
  'player.break.restNext': 'Next: set {set} of {sets}',
  'player.break.switchLeft': 'Switch to your left foot',
  'player.break.switchRight': 'Switch to your right foot',
  'player.break.skipRest': 'Skip rest',
  'player.break.ready': 'Start now',

  // ── Redesign v1.1: session detail, exercise sheet, player controls ──
  'player.detail.title': '{day} · {minutes}',
  'player.detail.chipSeated': 'In a chair',
  'player.detail.chipStanding': 'Standing',
  'player.detail.chipFloor': 'Lying down',
  'player.detail.chipMixed': 'Sitting and standing',
  'player.detail.chipNoEquipment': 'No equipment',
  'player.detail.whyTitle': 'Why today',
  'player.detail.start': 'Start · {minutes}',
  'player.detail.eachFoot': 'each foot',
  'player.detail.reps': { one: '{count} time', other: '{count} times' },
  'player.detail.setsReps': '{sets} × {reps} times',
  'player.detail.seconds': { one: '{count} s', other: '{count} s' },
  'player.detail.rowHint': 'Shows how to do it',
  'player.sheet.stepsTitle': 'How to do it',
  'player.sheet.cantDoTitle': 'What gets in the way?',
  'player.sheet.saved': 'Got it. Your plan will leave this move out.',
  'player.close.title': 'Pause or end?',
  'player.close.body': 'Pause keeps your place for next time.',
  'player.close.keepGoing': 'Keep going',
  'player.close.pause': 'Pause and leave',
  'player.close.end': 'End session',
  'player.close.a11y': 'Close the session',
  'player.next': 'Next: {name}',
  'player.cta.back': 'Back',
  'player.cta.skip': 'Skip',
  'player.cta.backA11y': 'Previous move',
  'player.cta.skipA11y': 'Skip this move',
  'player.a11y.move': '{name}. {time}. Next: {next}.',
  'player.a11y.moveLast': '{name}. {time}. Last move.',
  // ── Redesign v1.1 (BitePal): the player's timer card and the detail's columns ──
  'player.card.lastMove': 'Last move',
  'player.nextA11y': 'Next: {name}',
} as const satisfies Record<string, SourceEntry>;
