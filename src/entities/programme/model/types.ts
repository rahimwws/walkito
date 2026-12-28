import type { LegZone } from '@/entities/leg-zone/relief';
import type { ProtocolId, ProtocolStep } from '@/entities/protocols/routines';
import type { Language } from '@/shared/lib/i18n';

/** As Date.getDay() and today's timetable: 0 is Sunday. The prototype counts from Monday, convert once at the edge. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Days (at least one) and a clock time, in minutes after midnight. */
export type Slot = { days: readonly Weekday[]; minutes: number };

/** null: never asked. 'varies': asked, and every time is different. */
export type When = Slot | 'varies' | null;

/** What the person told us. Values are the ones in flow.json, so an answer is copied, never translated. */
export type Person = {
  v: 4;
  came: 'pain' | 'flat' | 'feet' | 'run' | 'play' | 'gym' | 'other';
  sport: 'run' | 'football' | 'tennis' | 'basketball' | 'gym' | null;
  /** '' when skipped. */
  name: string;

  /** [] when nothing hurts. */
  where: readonly LegZone[];
  side: 'left' | 'right' | 'both' | null;
  hurtsWhen: 'first_steps' | 'long_day' | 'sport' | 'always' | null;
  /** 0 to 10, the first steps in the morning. Heel and arch only. */
  firstPain: number | null;
  long: 'weeks' | 'months' | 'year' | 'more' | null;
  tried: readonly string[];
  safety: readonly ('calf' | 'pop' | 'diabetes' | 'fall' | 'numb' | 'none')[];
  doctorChecked: boolean;

  runGoal: '5k' | '10k' | 'half' | 'back' | 'fun' | null;
  /** The exact day, YYYY-MM-DD. null: no date yet. */
  raceDate: string | null;
  sprain: 'no' | 'once' | 'often' | null;
  gymGoal: 'calves' | 'squat' | 'steady' | null;
  job: 'cafe' | 'shop' | 'hospital' | 'site' | 'home' | null;
  shiftHours: 'h5' | 'h8' | 'h12' | null;
  evening: 'foot' | 'calves' | 'swell' | 'fine' | null;
  flatNow: 'ache' | 'roll' | 'tired' | 'nothing' | null;

  /** Single-leg raises counted on the spot. null when put off or not asked. */
  raises: number | null;
  toe: 'yes' | 'little' | 'no' | null;
  felt: 'easier' | 'same' | 'worse' | null;

  /** t_run, t_play or t_gym. */
  sportAt: When;
  /** t_shift: the break. */
  shiftAt: When;
  /** t_any: flat feet and "strong feet". */
  anyAt: When;
  wakeAt: number | 'varies' | null;
  strengthDays: 1 | 2 | 3 | null;
  minutes: 2 | 5 | 10 | null;
  /** null: not asked. [] : nothing at home. */
  kit: readonly ('step' | 'ball' | 'band')[] | null;

  /** The two switches on the notification screen. Offers are off until she turns them on. */
  reminders: boolean;
  offers: boolean;
};

export type SessionId = ProtocolId | 'aching';
export type RoutineDone = (id: string, day: number) => boolean;

/** P adds these six to ProtocolId. */
export type NewSetId = 'pre_run_calm' | 'pre_basketball' | 'strength_start' | 'balance' | 'after_shift' | 'foot_balance';

export type ProgrammeSession = {
  id: SessionId;
  role: 'before' | 'after' | 'morning' | 'break' | 'evening' | 'strength' | 'balance' | 'foot' | 'relief';
  /** null: whenever it is needed, or her days vary. */
  days: readonly Weekday[] | null;
  /** The clock time of the moment itself (the run, the game, the break). */
  at: number | null;
  /** Minutes before `at` that the session and its reminder start. */
  lead: number;
  /** After a fresh pain, strength starts in week two. */
  fromWeek: 1 | 2;
};

export type Programme = {
  person: Person;
  /** Hers first. */
  sessions: readonly ProgrammeSession[];
  /** Order of the tiles on Home. */
  tiles: readonly SessionId[];
  /** The one free session: about two minutes out of her first session. */
  free: { id: SessionId; steps: readonly ProtocolStep[] };
  /** Picture for the programme, the price page and Home: a cover id from src/shared/config. */
  scene: string;
};

/** Everything people read about their programme, already in their language and with their days in it. */
export type ProgrammeCopy = {
  /** Price page. */
  title: string;
  sub: string;
  lines: readonly string[];
  /** Goes into «Мы собрали её под {goal}». */
  goal: string;
  /** Programme screen. week1 and week4 are null for sessions that do not grow. */
  sessions: readonly { id: SessionId; title: string; line: string; moment: string; week1: string | null; week4: string | null }[];
  why: readonly string[];
  proof: readonly { text: string; url: string }[];
  /** The line under the greeting on Home. */
  words: string;
};
