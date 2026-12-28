import { translatorFor, type Language, type Translate } from '@/shared/lib/i18n';
import { nextLoad, trainingStage, type Work } from '@/shared/lib/strength';
import { atDay, raceDays, week } from './calendar';
import { allSport, canRoll, fresh, heelPain, hurtCounting, otherWarmups, programmeSteps, protectedFeet, seated, sore, sportOf, startsOnTwo, towelAllowed } from './programme';
import type { Person, Programme, ProgrammeCopy, ProgrammeSession, SessionId, Weekday } from './types';

function minutes(p: Person, id: SessionId, now: number) {
  const ongoing = p.felt === 'worse' ? { ...p, felt: null, raises: hurtCounting(p) ? 0 : p.raises } : p;
  return Math.max(1, Math.round(programmeSteps(ongoing, id, now).reduce((sum, step) => sum + step.seconds, 0) / 60));
}

export const startsInBed = (p: Person) => heelPain(p) && !p.where.includes('achilles');

export function sessionName(programme: Programme, id: SessionId, language: Language, marks: Person['where'] = []) {
  const p = programme.person;
  const t = translatorFor(language);
  const sport = sportOf(p);
  if (id === 'after_shift' && p.job === 'home') return t('programme.end');
  if (id === 'aching' && marks.length) return marks.map(zone => t(`programme.where.${zone}`)).join(t('home.zoneJoin'));
  if (id === 'aching' && p.where.length) return t(`programme.where.${p.where[0]}`);
  if (id === 'post_run') return t(`programme.after.${sport ?? 'care'}`);
  if (id === 'pre_run_calm' && sport && sport !== 'run') return t('programme.quiet', { name: t(`programme.name.pre_${sport}`) });
  if ((sore(p) || marks.length) && id.startsWith('pre_') && otherWarmups(programme).some(extra => extra === id)) {
    return id === 'pre_run' ? t('programme.name.pre_run_calm') : t('programme.quiet', { name: t(`programme.name.${id}`) });
  }
  return t(`programme.name.${id}`);
}

export function reminderCategory(session: ProgrammeSession) {
  if (session.role === 'before') return session.lead === 15 ? 'run' : session.lead === 20 ? 'gym' : 'game';
  if (session.role === 'break') return 'break';
  return session.id === 'first_steps' ? 'morning' : 'default';
}

export function sessionReminder(programme: Programme, session: ProgrammeSession, language: Language,
  duration = minutes(programme.person, session.id, Date.now())) {
  const t = translatorFor(language);
  const key = reminderCategory(session);
  const title = key === 'default'
    ? t('programme.push.session.default.title', { session: sessionName(programme, session.id, language) })
    : t(`programme.push.session.${key}.title`);
  const text = key === 'default' || duration !== (key === 'gym' || key === 'game' ? 3 : 2)
    ? t('programme.push.session.default.text', { minutes: t('quick.minutes', { count: duration }) })
    : t(`programme.push.session.${key}.text`);
  return { title, text };
}

export function weekdays(days: readonly Weekday[], t: Translate) {
  if (days.length === 7) return t('programme.daily');
  const labels: string[] = [];
  for (let i = 0; i < week.length; i++) {
    if (!days.includes(week[i])) continue;
    const start = i;
    while (i + 1 < week.length && days.includes(week[i + 1])) i++;
    const first = t(`programme.day.${week[start]}`);
    if (i === start + 1) labels.push(first, t(`programme.day.${week[i]}`));
    else labels.push(start === i ? first : `${first}–${t(`programme.day.${week[i]}`)}`);
  }
  return labels.join(', ');
}

function evidence(p: Person, t: Translate) {
  const sport = sportOf(p);
  const studies = {
    run: [p.runGoal === 'back' ? '38724071' : '33156692', '28886865'],
    football: ['40843917', '16476915'], basketball: ['34972488', '16476915'],
    tennis: ['27071014', '28886865'], gym: ['37015016', '28834797'],
    squat: ['PMC4415844', 'PMC10784881'], steady: ['PMC13090714', 'PMC10784881'],
    achilles: ['40011018', 'PMC10784881'], other: ['PMC10784881', 'nhs'],
    care: ['12851352', '25145882'], work: ['24172656', '12851352'], foot: ['PMC10784881', 'flat-feet'],
  } as const;
  const key = p.where.includes('achilles') ? 'achilles' : sore(p) && !heelPain(p) ? 'other'
    : p.job || p.came === 'feet' ? 'work' : heelPain(p) ? 'care'
    : p.gymGoal === 'squat' || p.gymGoal === 'steady' ? p.gymGoal : sport ?? 'foot';
  return studies[key].map(id => ({
    text: t(`programme.study.${id}`),
    url: id === 'flat-feet' ? 'https://www.nhs.uk/conditions/flat-feet/'
      : id === 'nhs' ? 'https://www.dynamichealth.nhs.uk/help-and-advice/foot-or-ankle-pain/plantar-fasciitis/'
      : id.startsWith('PMC') ? `https://pmc.ncbi.nlm.nih.gov/articles/${id}/` : `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
  }));
}

function clock(value: number) {
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
}

function lowerInitial(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

export function loadInFourWeeks(p: Person, perWeek: number, language: Language) {
  const t = translatorFor(language);
  const gym = sportOf(p) === 'gym';
  const light = startsOnTwo(p);
  const history = [];
  let work: Work = { id: gym || p.kit?.includes('step') ? 'heel_raise_step' : 'heel_raise_plain',
    reps: 8, pack: !light && (p.raises ?? 0) > 20 ? 'wear' : 'none' };
  let heavier = false;
  for (let i = 1; i < 4 * perWeek; i++) {
    if (!light || trainingStage(history, 0) > 0) {
      work = nextLoad(work, 'right', 0);
      if (work.pack === 'more') heavier = true;
    }
    history.push({ feedback: 'ok' as const, inSessionPain: null, date: String(i) });
  }
  const key = heavier ? gym ? 'heavyGym' : 'heavy' : work.pack !== 'none' ? gym ? 'gym' : 'pack' : light ? 'single' : 'plain';
  return t(`programme.load.${key}`, { reps: work.reps });
}

function progress(p: Person, id: SessionId, t: Translate, days: number | null, frequency: number, language: Language) {
  if (seated(p)) return id === 'strength_start' ? {
    week1: t(fresh(p) ? 'programme.week1.strength_start.soreRun' : 'programme.week1.seated'),
    week4: protectedFeet(p) ? t('programme.week1.seated') : t('programme.week4.seated'),
  } : null;
  if (id === 'strength_start') return {
    week1: t(fresh(p) ? 'programme.week1.strength_start.soreRun' : 'programme.week1.strength_start.care'),
    week4: towelAllowed(p) ? t('programme.week4.strength_start.care') : t('programme.why.single', { sets: p.where.includes('achilles') ? 2 : 3 }),
  };
  if (id === 'balance') return { week1: t('programme.week1.balance.default'), week4: t('programme.week4.balance.default') };
  if (id === 'foot_balance') return {
    week1: t(p.toe === 'yes' ? 'programme.standing' : 'programme.week1.foot_balance.default'),
    week4: t('programme.week4.foot_balance.default'),
  };
  if (id !== 'strength') return null;
  const gym = sportOf(p) === 'gym';
  const light = startsOnTwo(p);
  const start = light ? t('programme.why.legs', { sets: 3 }) : gym && (p.raises ?? 0) >= 21
    ? t('programme.why.gymWeight', { sets: 3 }) : t((p.raises ?? 0) >= 21
      ? 'programme.week1.strength.tennis' : gym ? 'programme.week1.strength.gym' : 'programme.week1.strength.run');
  const week1 = (days ?? Infinity) < 28 ? start.replaceAll('3×', '2×') : start;
  return { week1, week4: t('programme.week4.raises', { load: loadInFourWeeks(p, frequency, language) }) };
}

export function programmeCopy(programme: Programme, language: Language, now = Date.now(), free = false): ProgrammeCopy {
  const { person: p, sessions } = programme;
  const t = translatorFor(language);
  const sport = sportOf(p);
  const job = p.came === 'feet' || p.job != null;
  const has = (id: SessionId) => sessions.some(s => s.id === id);
  const duration = (id: SessionId) => t('programme.duration', { count: minutes(p, id, now) });
  const race = raceDays(p, now);
  const strength = sessions.find(s => s.role === 'strength');
  const n = Math.min(3, strength?.days?.length || p.strengthDays || (strength?.id === 'strength_start' && p.minutes !== 5 ? 3 : 2)) as 1 | 2 | 3;
  const frequency = t(`programme.frequency.${n}`);
  const lead = sessions.find(s => s.role === 'before' || s.role === 'break' || s.role === 'foot' && !job) ?? sessions[0];
  const name = (id: SessionId) => sessionName(programme, id, language);
  const stamp = (s: ProgrammeSession) => {
    if (!s.days?.length) return '';
    if (s.role === 'morning' && s.at != null && s.days.length === 7) return t('programme.everyMorning', { time: clock(s.at) });
    const days = weekdays(s.days, t);
    if (s.at == null || s.role === 'strength' || s.role === 'balance') return days;
    return t('programme.at', { days, time: clock(s.at) });
  };
  const moment = ({ id, days, fromWeek }: ProgrammeSession) => {
    switch (id) {
      case 'pre_run_calm': return t(`programme.moment.pre_${sport ?? 'run'}`);
      case 'strength': return allSport(p) ? t('programme.afterTraining') : !sport ? frequency :
        t(sport === 'gym' ? 'programme.gymStrength' : sport === 'run' ? 'programme.notRun' : 'programme.notPlay', { frequency });
      case 'strength_start': return fromWeek === 2 ? days ? t('programme.weekTwo') : t('programme.fromTwo', { frequency }) : frequency;
      case 'after_shift': return p.job === 'home' ? t('programme.end') : t('programme.moment.after_shift');
      case 'foot_balance': return t('programme.frequency.3');
      case 'balance': return t('programme.moment.balance', { frequency: t(days?.length === 1 ? 'programme.frequency.1' : 'programme.frequency.2') });
      case 'aching': return t(seated(p) ? 'programme.moment.flare' : 'programme.moment.aching');
      case 'morning': return t('programme.moment.flare');
      case 'post_run': return t(sport === 'run' ? 'programme.afterRun' : sport === 'gym' ? 'programme.afterGym' : 'programme.afterGame');
      default: return t(`programme.moment.${id}`);
    }
  };
  const rows = sessions.map(s => {
    const when = stamp(s);
    const title = t('programme.minutes', { name: name(s.id), minutes: minutes(p, s.id, now) });
    const stamped = when && (s.at != null || !['after', 'evening'].includes(s.role));
    const text = !stamped ? moment(s) : s.role === 'morning' || s.role === 'foot' || s.role === 'evening' || s.id === 'strength_start' && s.fromWeek === 1 ? when
      : t('programme.stamp', { name: when, when: lowerInitial(moment(s)) });
    const detail = s.id === 'strength_start' ? text : stamped ? when : '';
    const growth = progress(p, s.id, t, race, n, language);
    return { id: s.id, title, moment: text.charAt(0).toUpperCase() + text.slice(1),
      week1: growth?.week1 ?? null, week4: (race ?? Infinity) < 28 ? null : growth?.week4 ?? null,
      line: detail ? t('programme.stamp', { name: title, when: detail }) : title };
  });
  const lines = rows.map(row => row.line);
  const why: string[] = [];
  const key = sport === 'run' && sore(p) ? 'soreRun' : sport ?? (job ? 'shift' : sore(p) ? 'care' : 'feet');
  let title = t(`programme.title.${key}`);
  const inBed = startsInBed(p);
  let sub = key === 'care' ? inBed && typeof p.wakeAt === 'number' ? t('programme.sub.care', { time: clock(p.wakeAt), minutes: duration('first_steps'), frequency }) : moment(sessions[0])
    : key === 'run' ? t('programme.sub.run', { frequency }) : t(`programme.sub.${key}`);
  if (key === 'run' && p.runGoal && p.runGoal !== '10k') {
    title = p.runGoal === '5k' ? title.replace('10', '5') : t(`programme.title.${p.runGoal}`);
  }
  if (key === 'run' && !p.runGoal) title = name('pre_run');
  if (sport === 'gym' && p.gymGoal && p.gymGoal !== 'calves') title = t(`programme.gym_goal.${p.gymGoal}`);
  const spot = key === 'care' && !heelPain(p);
  if (spot) {
    const zone = p.where[0];
    const area = zone === 'inner_ankle' ? 'ankle' : zone === 'soleus' ? 'calf' : zone === 'tib_ant' ? 'tibia' : zone;
    if (area !== 'heel' && area !== 'arch') title = t(`programme.spot.${area}`);
  }
  if (allSport(p)) sub = t('programme.sub.after');
  else if (sore(p) && sport) sub = t('programme.sub.soreRun');
  else if (sport && sport !== 'run' && (sport === 'gym' ? n !== 3 || p.gymGoal !== 'calves' || startsOnTwo(p) || seated(p) : !sessions.some(s => s.id === 'balance') && sport !== 'tennis')) {
    sub = t('programme.sub.sport', { frequency });
  }
  if (sessions.length === 1 || job && (!heelPain(p) || p.job === 'home' || minutes(p, 'first_steps', now) !== 2)
    || key === 'feet' && (lead.days?.length !== 3 || n !== 2)) sub = rows[0].moment;
  if (spot) sub = t('programme.sub.soreRun');
  if (p.felt === 'worse') why.push(t(has('at_work') ? 'programme.why.shoesOn' : canRoll(p) ? 'programme.why.worse' : 'programme.why.massage'));
  const tried = p.where.includes('achilles') ? 'heel_raise_seated' : heelPain(p) ? 'fascia_stretch' :
    p.where.includes('toes') || p.where.includes('ball') ? 'big_toe_lift' : 'heel_raise_seated';
  if (p.felt === 'easier' && programmeSteps(p, sessions[0].id, now)[0].exerciseId === tried) why.push(t('programme.why.easier'));
  if (seated(p)) why.push(t(protectedFeet(p) ? 'programme.why.staySeated' : 'programme.why.seated'));
  if (p.firstPain && has('first_steps') && inBed) why.push(t('programme.why.pain', { pain: p.firstPain }));
  if (has('at_work')) why.push(t(p.shiftHours === 'h5' || p.shiftHours === 'h12' ? `programme.why.${p.shiftHours}` :
    p.shiftHours === 'h8' ? 'programme.why.work' : 'programme.why.day'));
  if (has('after_shift') && p.evening) {
    const home = p.job === 'home';
    if (p.evening === 'foot') why.push(t(home ? 'programme.why.home.foot' : p.where.includes('heel') ? 'programme.why.shift' : 'programme.why.shiftFeet'));
    else if (p.evening === 'calves' || p.evening === 'swell') why.push(t(`programme.why.${home ? 'home' : 'shift'}.${p.evening}`));
    else why.push(t(home ? 'programme.why.homeEvening' : 'programme.why.evening'));
  }
  if (strength && p.long) {
    why.push(t(p.long === 'weeks' ? 'programme.why.weeks' : p.long === 'months' ? 'programme.why.fresh' :
      p.long === 'more' ? seated(p) ? 'programme.why.moreSeated' : 'programme.why.more' : heelPain(p) ? 'programme.why.care' : 'programme.why.year'));
  }
  if (strength) {
    if (p.tried.includes('stretching')) why.push(t('programme.why.triedStretch'));
    for (const item of ['insoles', 'shoes', 'rest', 'physio'] as const) {
      if (p.tried.includes(item)) why.push(t(`programme.why.${item}`));
    }
  }
  if (p.hurtsWhen && sore(p) && !sport && !job) why.push(t(`programme.why.${p.hurtsWhen === 'sport' ? 'duringSport' : p.hurtsWhen}`));
  if (race && p.runGoal && strength) why.push(t('programme.weeks', { goal: t(`programme.run_goal.${p.runGoal}`), count: Math.ceil(race / 7) }));
  if (has('balance')) why.push(t(p.sprain === 'once' ? 'programme.why.sprain' : 'programme.why.often'));
  if (!sore(p) && !seated(p) && (sport === 'tennis' || sport === 'basketball' ||
    sport === 'gym' && p.gymGoal === 'calves' && !startsOnTwo(p))) why.push(t(`programme.why.${sport}`));
  if (has('strength') && !seated(p) && (p.gymGoal === 'squat' || p.gymGoal === 'steady')) why.push(t(`programme.why.${p.gymGoal}`));
  if (has('foot_balance')) {
    if (p.flatNow === 'roll') why.push(t(!seated(p) && p.kit?.includes('band') ? 'programme.why.band' : 'programme.why.roll'));
    if (p.flatNow === 'tired') {
      const count = sessions.find(s => s.id === 'foot_balance')?.days?.length ?? 3;
      why.push(t('programme.why.tired', { duration: duration('foot_balance'), frequency: t(`programme.frequency.${count === 1 || count === 2 ? count : 3}`) }));
    }
    if (p.flatNow === 'ache') why.push(t('programme.why.feetAche'));
    if (p.toe && !seated(p)) why.push(t(p.toe === 'yes' ? 'programme.why.toeYes' : p.toe === 'little' ? 'programme.toe' : 'programme.why.toeNo'));
    if (key === 'feet' && strength) why.push(t('programme.flat'));
  }
  if (p.raises != null && p.raises > 0 && !hurtCounting(p) && has('strength') && !seated(p)) {
    const load = t(p.raises < 10 ? 'programme.why.legs' : p.raises > 20 ? sport === 'gym' ? 'programme.why.gymWeight' : 'programme.why.pack' : 'programme.why.single',
      { sets: (race ?? Infinity) < 28 ? 2 : 3 });
    why.push(t('programme.raises', { count: p.raises, load: lowerInitial(load) }));
    lines.push(t('programme.recount', { count: p.raises }));
  }
  if (canRoll(p) && !seated(p) && p.felt !== 'worse') {
    if (has('flare') || has('after_shift')) why.push(t('programme.why.ball'));
    else if (programme.tiles.includes('flare') && sessions.length > 1) why.push(t('programme.why.rollLater'));
  }
  if (p.kit && strength && !seated(p) && sport !== 'gym' && !p.where.includes('achilles')) {
    const step = p.kit.includes('step');
    const line = t(!step ? 'programme.why.floor' :
      strength.id === 'strength_start' || startsOnTwo(p) ? 'programme.why.stepLater' : 'programme.why.step');
    why.splice(step ? Math.min(why.length, 4) : why.length, 0, line);
  }
  if (stamp(lead)) {
    if (lead.role === 'before' && sore(p)) why.push(t('programme.why.calm', { stamp: stamp(lead) }));
    else if (lead.role === 'before' && strength && sport !== 'gym' && !allSport(p)) why.push(t(sport === 'run' ? 'programme.why.run' : 'programme.why.sport', { stamp: stamp(lead) }));
    else why.push(t('programme.stamp', { name: name(lead.id), when: stamp(lead) }));
  }
  if (why.length < 2 && has('foot_balance') && !seated(p)) why.push(t('programme.why.foot'));
  if (why.length < 2) why.push(t('programme.stamp', { name: name(lead.id), when: lowerInitial(moment(lead)) }));
  if (why.length < 2) why.push(t('programme.why.calmStart'));
  const goal = spot ? t('programme.goal.answers') : p.job === 'home' ? t('programme.goal.home')
    : sport === 'run' && (p.runGoal === '5k' || p.runGoal === 'half') ? t(`programme.goal.${p.runGoal}`)
    : t(`programme.goal.${sport === 'run' ? p.runGoal !== '10k' ? 'run' : sore(p) ? 'soreRun' : '10k' : key}`);
  let words = title;
  if (sport === 'run' && race && race > 0) words = t('programme.countdown', { count: race });
  else if (key === 'feet') words = t(!seated(p) && p.toe === 'yes' ? 'programme.standing' : 'programme.sitting');
  else if (key === 'care' && inBed) words = t('programme.morning', {
    minutes: free ? t('programme.duration', { count: 2 }) : duration('first_steps'),
  });
  else if (sport !== 'run' && lead.days && lead.at != null && ['break', 'before'].includes(lead.role)) {
    for (let i = 0; i <= 7; i++) {
      const at = atDay(now, i, lead.at);
      const day = new Date(at).getDay() as Weekday;
      if (!lead.days.includes(day) || at < now) continue;
      const when = t('programme.at', { days: i ? t(`programme.when.${day}`) : t('programme.today'), time: clock(lead.at) });
      words = t(job ? 'programme.break' : sport === 'gym' ? 'programme.gym' : sport === 'tennis' ? 'programme.court' : 'programme.game', { when });
      break;
    }
  }
  return { title, sub, lines, goal, why: why.slice(0, 5), words, sessions: rows, proof: evidence(p, t) };
}
