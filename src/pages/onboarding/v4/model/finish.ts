import { setFootCheckMeasured } from '@/entities/foot-check';
import { setBilateral } from '@/entities/health';
import { setOfferPushes, setReminderEnabled, setWakeMinutes, withholdOfferPushes } from '@/entities/notifications';
import { saveIntake, saveStory, setProfileName } from '@/entities/profile';
import { logPain, planSettings, seedPlanSettings, startProgram, todayDayNumber } from '@/entities/program';
import { savePerson, stopHeld, type Person } from '@/entities/programme';
import { completeOnboarding, markFirstSession } from '@/entities/session';
import { track } from '@/shared/lib/analytics';
import { logAppsFlyerEvent } from '@/shared/lib/appsflyer';
import { kv } from '@/shared/lib/storage';
import { clearProgress } from '../../model/progress';
import { webLeadSeated } from '../../model/web-lead';
import { clearV3Progress } from '../../v3/model/progress';
import { legacyOutcome } from './outcome';
import { progressKey } from './progress';

export function finish(person: Person) {
  const held = stopHeld(person);
  const p = held ? { ...person, reminders: false, offers: false } : person;
  const out = legacyOutcome(p);
  savePerson(p);
  if (!p.offers) withholdOfferPushes();
  setOfferPushes(p.offers);
  saveIntake(out.intake);
  kv.remove('relief/last-how');
  kv.set('relief/last-zones', JSON.stringify(p.where));
  startProgram(out.plan);
  if (out.wake != null) setWakeMinutes(out.wake);
  const settings = seedPlanSettings(out.settings);
  if (!settings.seatedStart)
    void webLeadSeated().then((seated) => {
      if (seated && !planSettings().seatedStart) seedPlanSettings({ seatedStart: true });
    });
  setBilateral(out.bilateral);
  if (out.morning) logPain(todayDayNumber(), out.morning.score, out.morning.zones, Date.now(), 'firstSteps', 'onboarding');
  setFootCheckMeasured(0);
  if (p.name) setProfileName(p.name);
  saveStory(out.story);
  markFirstSession('declined');
  void setReminderEnabled('morning', false);
  void setReminderEnabled('plan', p.reminders);
  track('onboarding_completed', { flow: 'v4', skipped: false });
  logAppsFlyerEvent('af_tutorial_completion', {});
  clearV3Progress();
  clearProgress();
  kv.remove(progressKey);
  completeOnboarding();
}
