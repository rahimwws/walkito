/**
 * Every event the app sends, and what each one carries.
 *
 * A closed map rather than free strings, for the same reason the i18n catalogue
 * is typed: a misspelt event name does not fail, it just starts a second, empty
 * series in PostHog, and a funnel built on the right spelling quietly loses
 * every user who went through the wrong one. Here a typo is a `tsc` error.
 *
 * **No health data, ever.** Pain scores, pain zones, retest measurements,
 * HealthKit readings, age, weight, shoe size — none of it leaves the device
 * through this file. Apple rejects apps that pass health data to analytics, and
 * the funnel does not need it: that somebody checked in is the signal, not what
 * they reported. An event that wants a number from the pain log is the wrong
 * event.
 *
 * Purchases are reported here from the client for the funnel, but the revenue
 * of record is RevenueCat's: its PostHog integration sends renewals, refunds and
 * cancellations server-side, including the ones that happen with the app
 * closed. Never sum `purchase_completed` into a revenue figure.
 */

/** Which notification a tap was on, by the `kind` it carries. `other` for a
 * kind this build does not know. */
export type NotificationOpenType =
  | 'trial-ending'
  | 'next-day'
  | 'day-one'
  | 'first-step'
  | 'plan-notification'
  | 'steps-check'
  | 'on-feet-check'
  | 'offer-winback'
  | 'program-expiry'
  | 'referral-redeemed'
  | 'other';

/** Where the notification permission was asked from: the onboarding's notify
 * step, the free trial's reminder, the Day 1 done screen, or Settings. */
export type NotificationPlacement = 'onboarding' | 'trial_reminder' | 'day1_done' | 'settings' | 'first_session' | 'finish';

/** What brought the app to the front. */
export type AppSource = 'icon' | 'notification' | 'widget' | 'deeplink';

/** The after-session check-in's four answers: "Easy", "About right", "Hard",
 * "It hurt". */
export type SessionFeel = 'easy' | 'right' | 'hard' | 'hurt';

/** Where somebody says they heard about the app. Asked once, in onboarding. */
export type AcquisitionSource =
  | 'tiktok'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'friend'
  | 'app_store'
  | 'play_store'
  | 'google'
  | 'other';

/** Which plan a paywall or purchase event is about: the annual, monthly and
 * lifetime plans on sale, the weekly one Android still sells, and the 3-month
 * pass (`pass`, one payment for 90 days, sold only on the limited offer and in
 * the cancel flow). The first monthly plan is not sold. */
export type PlanTier = 'annual' | 'monthly' | 'weekly' | 'lifetime' | 'pass';

/** Where the 3-month pass is sold: the third card of the limited offer (the
 * comeback stage of the offer screen, and the review account's "Special
 * offers" sheet), or the answer to "It doesn't fit my budget" in the cancel
 * flow, at the retention price. Also the Superwall placement each registers. */
export type PassPlacement = 'limited_offer' | 'cancel_budget';

/**
 * The person property `notifications_permission`: whether this phone lets
 * Walkito notify, as the system says it now. `undetermined` is never asked
 * (or asked and closed without an answer, which iOS keeps as never asked).
 * Set by `entities/notifications` and nowhere else.
 */
export type NotificationsPermission = 'granted' | 'denied' | 'undetermined';

/** Why somebody is leaving, as the cancel flow's five answers put it. The
 * answer's id, never anything they wrote: there is no free text. */
export type CancelReason = 'budget' | 'better' | 'pause' | 'notHelping' | 'noTime';

/**
 * What the cancel flow put in the place of cancelling. The two that touch the
 * price (`pass`, the 3-month pass at the retention price, and `free_month`)
 * are the retention offers; the rest change the plan, open a store page or
 * reach a person. The "when to see a doctor" check is deliberately not one of
 * them: that somebody looked for it says something about their body.
 *
 * `next_year` (the yearly plan's next year at 40% off) and `yearly` (the
 * switch to the yearly plan) were the budget answer's offers before the pass
 * took their place; they are no longer sent.
 */
export type CancelOffer =
  | 'pass'
  | 'free_month'
  | 'pause'
  | 'lighter'
  | 'short_sessions'
  | 'reminder'
  | 'review'
  | 'write';

export type AnalyticsEvents = {
  programme_exit_answered: { answer: 'try' | 'tell' | 'later' };
  programme_checkout_answered: { answer: 'price' | 'subscription' | 'charge' | 'try' | 'other' | 'dismissed' };
  programme_discount: { source: 'price' | 'done' | 'card' | 'push'; action: 'shown' | 'declined' | 'purchased' | 'cancelled' | 'trial' };
  free_session_started: Record<string, never>;
  free_session_finished: Record<string, never>;
  free_session_stopped: Record<string, never>;
  discount_notification_scheduled: Record<string, never>;
  discount_notification_opened: Record<string, never>;
  // ── Onboarding ───────────────────────────────────────────────────────────
  /** The first screen of the flow appeared. The top of every funnel. `flow`
   * is the arm (`@/shared/lib/onboarding-arm`): the classic flow or v3. Every
   * event also carries it as the super property `onboarding_flow`. */
  onboarding_started: { flow: OnboardingFlow };
  /** The flow opened on the question it was left on, with the answers kept:
   * a return after the process was dropped, not a second start. */
  onboarding_resumed: { step: string; index: number; flow?: OnboardingFlow };
  /** A step appeared. `step` is its stable key from `STEPS`, never its title. */
  onboarding_step_viewed: { step: string; index: number; act: number; kind?: string; of?: number; layout?: 'grouped'; flow?: OnboardingFlow };
  /** v3: she took her shoe off for the two checks, or said she could not right now. Not health data. */
  onboarding_hands_on: { accepted: boolean };
  /** v3: how the first move ended: finished, ended early, or skipped, with the holds she did. */
  onboarding_first_move: { outcome: 'done' | 'ended_early' | 'skipped'; holds: number };
  /** Only for the few answers that segment a funnel without describing a body. */
  onboarding_answered: { step: 'source' | 'goal' | 'sport' | 'runner' | 'role' | 'came' | 'run_goal' | 'gym_goal' | 'job' | 'loader'; answer: string; flow?: OnboardingFlow };
  /** A reaction to an answer appeared — a full screen or a line said back.
   * Only the reactions whose key says nothing about a body: the name, who
   * they are, the habit and the kit. A reaction's key names the answer that
   * chose it, so one about where it hurts, how long, the safety check or what
   * was tried is never sent; `reactionAnalyticsId` in `pages/onboarding`
   * decides, and this type refuses anything it would not pass. */
  onboarding_reaction_viewed: {
    reaction: 'name' | `role_${string}` | `habit_${string}` | `equipment_${string}`;
    full: boolean;
  };
  /** The Foot Check: that this person is in it, then that they did it.
   * Never the result — an arch, a heel or a balance time is about a body.
   * `flow` is the check they got: `self_check`, the two seated questions.
   * Events without it are 1.0.13's sensor flow; an update over the air keeps
   * the app version, so only this tells the two apart. `balance` is false
   * from `self_check` on: one leg moved to the first test, on day 2. */
  mini_test_assigned: { variant: 'test' | 'control'; flow: 'self_check' };
  mini_test_completed: { balance: boolean; flow: 'self_check' };
  /** One of the Foot Check's questions was answered: which check, never
   * the answer (which heel, whether an arch appeared). */
  foot_check_answered: { check: 'ankle' | 'toe' };
  /** "Skip it" on the heel question: on to the toe with nothing answered. */
  foot_check_skipped: { at: 'ankle' };
  /** The first week's deck: a card came to the front, by a swipe or by itself
   * (`auto`). Its place in the deck, never the move: the deck is always three
   * cards, so a place says nothing, while which moves fill it follows the
   * pain answers. */
  first_week_move_viewed: { index: number; auto: boolean };
  /** A card's step photographs opened large. */
  first_week_expanded: { index: number };
  /** The deck's last card was reached, by a swipe or by itself. */
  first_week_deck_completed: { auto: boolean };
  /** "Already have an account?" on the intro. */
  sign_in_opened: { from: 'intro' | 'setup' };
  acquisition_source_selected: { source: AcquisitionSource };
  /** `created`: an emailed code made the anonymous account this person's own,
   * rather than signing in to one the address already had. */
  sign_in_completed: { method: 'apple' | 'google' | 'email'; status: 'signed-in' | 'unavailable'; created?: boolean };
  /** `stage` says whether the provider's own sheet or our server refused — a
   * server failure means that provider on Supabase needs looking at. `code`:
   * sending or checking an emailed code. */
  sign_in_failed: {
    method: 'apple' | 'google' | 'email';
    stage?: 'provider' | 'server' | 'code';
    failure?: 'user' | 'offline' | 'server';
  };
  /** An emailed code went out. `existing`: on the save screen, the address
   * already had an account, so the code signs in to it (always false from the
   * intro, where every code signs in). */
  sign_in_code_sent: { resend: boolean; existing: boolean };
  /** The onboarding's Live Activity went up on the Lock Screen, after the first answer. */
  onboarding_activity_started: Record<string, never>;
  /** Left the flow — by finishing it, or by the header's Skip. */
  onboarding_completed: { skipped: boolean; plan_weeks?: number; flow?: OnboardingFlow };

  // ── Paywall ──────────────────────────────────────────────────────────────
  /** `after_session`: the view that carries on from the first session done
   * before it ("Day 1 done"), rather than the one that opens cold. */
  paywall_viewed: {
    offering: string;
    boosted: boolean;
    after_session: boolean;
    wall: boolean;
    /** The plan chosen as the page opened, and the lineup that chose it
     * (`paywall_default_plan`: `monthly_trial`, `yearly`, `first_year_2999`,
     * or `comeback`). */
    default_plan?: PlanTier;
    variant?: string;
    /** Where it opened: `onboarding` (the end of the onboarding),
     * `after_day1` (once, over Home after Day 1), or `locked` (a tap on
     * something locked, over Home). */
    placement?: PaywallPlacement;
  };
  /** Step 1 is the classic introduction; Checkout opens directly on step 2. */
  paywall_step_viewed: { step: 1 | 2 | 3; story: 'trial' | 'plan' };
  /** The plans, once the store had answered. `trial` is whether the annual
   * they showed started with a free trial for this customer, which the
   * offering's name alone does not say. Once per view. */
  paywall_plans_shown: {
    offering: string;
    trial: boolean;
    default_plan?: PlanTier;
    variant?: string;
    /** RevenueCat's own offering identifier the plans came from (`v2`, or a
     * by-name offering). */
    rc_offering?: string;
    /** Each card, first to last, with the store's own price string. */
    plans_shown?: PlanShown[];
    placement?: PaywallPlacement;
    /** The default plan's currency, for a breakdown without unpacking. */
    currency?: string;
  };
  /** A plan chosen. `default`: the one chosen as the page opened, logged
   * once per view as the plans show, so the default is never missing from
   * the series. */
  paywall_plan_selected: { plan: PlanTier; default?: boolean; variant?: string };
  /** The plans' main button, before the store is asked: a tap that dies in
   * StoreKit still counts here, where `purchase_started` may not. */
  paywall_cta_tapped: { offering: string; plan: PlanTier };
  /** "Have a code?" under the plans. */
  paywall_code_opened: Record<string, never>;
  paywall_dismissed: { offering: string };
  purchase_started: PurchaseProps;
  purchase_completed: PurchaseProps;
  /** "You're in", shown once after a purchase or a restore on our paywalls. */
  purchase_welcome_viewed: Record<string, never>;
  /** Its "Start today's session". */
  purchase_welcome_started: Record<string, never>;
  /** The store's sheet was closed. `store_result` is `cancelled`. */
  purchase_cancelled: PurchaseProps & { store_result: StoreResult };
  /** Waiting on Ask to Buy or a bank's confirmation. Not a failure; if it
   * goes through, RevenueCat reports the purchase server-side.
   * `store_result` is `pending`. */
  purchase_pending: PurchaseProps & { store_result: StoreResult };
  /** `reason` is RevenueCat's error code, `readable` its name for it and
   * `underlying` the store's own message under it. `store_result` sorts the
   * code: `not_eligible` for an offer the store would not give this Apple
   * ID, `not_allowed` for purchases switched off on the phone, `failed` for
   * everything else. */
  purchase_failed: PurchaseProps & { store_result: StoreResult; reason: string; readable?: string; underlying?: string };
  /** A purchase that was started and never answered (the app closed under
   * the store's sheet), said at the next launch. */
  purchase_unresolved: PurchaseProps;
  /** The answer to "What stopped you?", asked once after the store's sheet
   * was closed without buying. `dismissed`: the question was closed
   * unanswered. */
  purchase_cancel_reason: {
    reason: 'subscription' | 'price' | 'charge' | 'try' | 'password' | 'ask' | 'other' | 'dismissed';
    plan: PlanTier;
    offering: string;
  };
  /** After "It costs too much": the paywall chose and brought into view a
   * cheaper way in it was already showing (the monthly's lower first month,
   * or the lifetime). Nothing new was offered. */
  paywall_cancel_reminded: { plan: PlanTier };
  /** Both ankles were measured by the phone, in Progress (`onboarding` is
   * 1.0.13's sensor flow). That it happened and where, never the degrees:
   * they stay on the phone. */
  ankle_measured: { place: 'onboarding' | 'progress' };
  restore_completed: { status: 'restored' | 'nothing-found' | 'failed' };
  /** "See all plans" on the paywall: the monthly and lifetime plans shown
   * under the annual one. */
  paywall_plans_expanded: Record<string, never>;
  /** "Not now" on the paywall: on to the one-time trial offer (never into
   * the app; it is a hard paywall). Once per person, sent by `skipPaywall()`
   * in `entities/purchase` (never by a screen). */
  paywall_skipped: Record<string, never>;
  paywall_skip_reason: { reason: 'try' | 'price' | 'unsure' | 'other' };
  /** The offer screen for somebody who skipped the paywall: the one-time
   * trial, the comeback price while its 15 minutes run, or the standard plans
   * after them. The name is from when it stood over Home; kept, as an
   * analytics identifier. */
  home_offer_viewed: { stage: 'trial' | 'comeback' | 'standard' };
  /** A plan chosen on the offer screen's switch (the comeback's year or
   * lifetime, or one of the standard plans). */
  home_offer_plan_selected: { plan: PlanTier };
  /** The app was left with the one-time trial offer up: the trial is over and
   * the comeback's 15 minutes start (`features/home-offer`). */
  trial_offer_missed: Record<string, never>;
  /** A push about the comeback price was accepted by the system:
   * `last_chance` as the app is left, `ends_soon` laid for before the
   * deadline. Sent only with notification permission. */
  comeback_push_sent: { push: 'last_chance' | 'ends_soon' };

  // ── Cancelling ───────────────────────────────────────────────────────────
  /** Settings → Manage subscription opened the cancel flow. The plan held,
   * by its billing period. */
  cancel_flow_opened: { plan: PlanTier };
  /** One of the five answers to "Why are you leaving?". */
  cancel_reason: { reason: CancelReason };
  /** Something put in the place of cancelling came on screen. Never the
   * person's own numbers, which the "my feet are better" answer shows. */
  cancel_offer_shown: { reason: CancelReason; offer: CancelOffer };
  /** It was taken: an offer bought, the plan changed, the store's pause or
   * review page opened, an email to us started. */
  cancel_offer_accepted: { reason: CancelReason; offer: CancelOffer };
  /** "Cancel anyway": the store's own subscription page opened, from the
   * reasons (`none`) or after one. Whether they then cancelled is the store's
   * to say; RevenueCat reports it server-side. */
  cancel_anyway: { reason: CancelReason | 'none' };

  // ── The 3-month pass ─────────────────────────────────────────────────────
  /** A pass was on screen to buy: the limited offer's third card, or the
   * budget answer's offer in the cancel flow. */
  pass_offer_view: { placement: PassPlacement };
  /** The store said a pass was bought. Also tracked as `purchase_*` like any
   * purchase; this one says where it was sold. Never revenue: RevenueCat
   * reports the money. */
  pass_purchase: { product: string; placement: PassPlacement };
  /** "Your 3 months are set", for somebody whose subscription still renews:
   * the screen that asks them to turn auto-renewal off. */
  pass_autorenew_prompt: { placement: PassPlacement };
  /** Home's card for a pass ending within 7 days, with no subscription
   * running. Once per day it is seen. */
  pass_expiring_view: Record<string, never>;
  /** A pass window was seen to have ended. Once per window. */
  pass_expired: Record<string, never>;

  // ── After the first purchase ─────────────────────────────────────────────
  setup_step_viewed: { step: string };
  setup_completed: Record<string, never>;
  /** Signing in is required after the purchase, except when it failed for a
   * reason that was not the person's (no network, a server or provider down):
   * then "Continue for now", and it is asked again on the next launch. */
  setup_account_deferred: { reason: 'offline' | 'server' };
  /** The platform's sheet (Apple or Google) on the save screen ended without
   * an account. On iPhone that goes on (App Review requires signing in to stay
   * optional there); on Android a cancel stays. */
  setup_account_declined: { platform: 'ios' | 'android'; outcome: 'cancelled' | 'unavailable' | 'failed' };
  /** The widget, asked for. `pinned` only where the system could add it
   * itself (Android); on iPhone it is the walkthrough being finished. */
  widget_add: { result: 'pinned' | 'guided' | 'skipped' };
  /** Whether the widget is really there, asked of the system right after the
   * widget step: on "Finish" at the end of the walkthrough, on coming back to
   * the app during it (`return`), or after Android's pin sheet (`pin`). */
  widget_add_checked: { placed: boolean; moment: 'finish' | 'return' | 'pin' };
  /** It was not there: the sheet asking again, and what was answered. */
  widget_nudge_shown: Record<string, never>;
  widget_nudge_answered: { choice: 'again' | 'later' };
  /** The widget appeared on, or left, the Home Screen, noticed at launch or on
   * a return to the app, whenever it happened. `count` is how many are there
   * now; `sizes` lists them (`small`, `small,medium`). Never on the first
   * check after an install or the update that brought it, which has nothing
   * to compare with: that one only sets the `has_widget` person property. */
  widget_installed: { count: number; sizes: string };
  widget_removed: { count: number };

  // ── Home readiness ───────────────────────────────────────────────────────
  /** A small sheet over "Legs ready today" opened: a part's own, from its
   * pill, or the score's. Which one only, never a value or the score: they
   * are made of pain, sleep and steps. */
  readiness_info_opened: { part: 'pain' | 'sleep' | 'steps' | 'score' };

  // ── The first session, before the paywall ────────────────────────────────
  /** "Try the first 2 minutes now", the screen between the onboarding and
   * the paywall, was shown. Once per arrival on it. */
  first_session_offered: Record<string, never>;
  /** Its button: the two-minute session opened. Finishing it is
   * `day1_session_completed`, the same session as Home's "Day 1" card. */
  first_session_started: Record<string, never>;
  /** "Not now" on it: straight to the paywall, with no session done. */
  first_session_declined: Record<string, never>;
  /** "How did that feel?" after it, answered: the session player's own three
   * answers (`session_feedback`), about the session and never about pain. */
  first_session_felt: { feedback: 'easy' | 'ok' | 'hard' };

  // ── The onboarding's story (the web funnel's v4/v5) ──────────────────────
  // Each new screen is counted by `onboarding_step_viewed` with its key
  // (`day`, `life`, `fault`, `path`, `research`, `compare`, `reviews`,
  // `goals`, `wake`, `first-move`, `felt`, `felt-answer`, `praise`,
  // `routine`, `sign`, `plan-peek`). These add what a view cannot say. Never
  // the answers: not how her feet get in her way, not her goals, not how
  // the move felt.
  /** The one-minute first move started (Day 1's first move). */
  first_move_started: Record<string, never>;
  /** It ended: ran out, or "That's enough" (`stopped_early`). Filed as Day 1. */
  first_move_completed: { stopped_early: boolean };
  /** "Skip, show my plan" instead. */
  first_move_skipped: Record<string, never>;
  /** "Finish" under the signed promise. Nothing of the drawing is kept. */
  commitment_signed: Record<string, never>;

  // ── Before your first step ───────────────────────────────────────────────
  /** "When do you usually get up?" answered. The hour is not sent. */
  wake_time_set: Record<string, never>;
  /** "Tomorrow at …, before your first step" was shown. `hero`: she said her
   * first steps in the morning are what she dreads, so it led the screen. */
  first_step_routine_shown: { hero: boolean };
  /** The two-minute first-step session opened: from its morning notification,
   * or on the first open that morning when notifications are off. */
  first_step_session_started: { from: 'notification' | 'app_open' };
  first_step_session_completed: Record<string, never>;

  // ── The gift after a closed payment sheet ────────────────────────────────
  /** Shown once, only after the store's sheet was closed without buying on
   * the first paywall, only when the store has the offer's product and calls
   * this customer eligible for its introductory price. */
  exit_gift_shown: { offering: string; product: string };
  /** "No, thanks" or the close: on to "What stopped you?". */
  exit_gift_declined: { offering: string; product: string };
  exit_gift_purchased: { offering: string; product: string };

  // ── The Day 1 reminder ───────────────────────────────────────────────────
  /** The Day 1 reminder was laid for the first time on this phone: somebody
   * past the onboarding left without buying and without doing Day 1, with
   * notifications allowed. Once per person; `reminders` is how many were
   * laid (two, or fewer when some had already gone out). */
  day_one_reminder_scheduled: { reminders: number };
  /** One of the two was tapped, and the app opened on Day 1. */
  day_one_reminder_opened: { reminder: 1 | 2 };
  notification_observed: { type: NotificationOpenType; via: 'foreground' | 'tray' };
  streak_sheet_opened: Record<string, never>;
  streak_hidden: Record<string, never>;

  // ── Notification taps ────────────────────────────────────────────────────
  /** Any notification the app laid (or the referral push) was tapped: once
   * per tap, from a cold launch or a running app. `type` is the
   * notification's own kind (`NotificationOpenType`); `reminder` says which
   * Day 1 reminder, `plan` which of the plan's own nudges. `trial_day` is the
   * day of a running free trial the tap fell on (1 is the trial's first),
   * absent outside a trial. */
  notification_opened: {
    type: NotificationOpenType;
    reminder?: 1 | 2;
    plan?: string;
    /** For a trial-week push, which of its reasons it was (`ready`, `note`,
     * `new`, `check`, `score`, `progress`, `week2`…). */
    reason?: string;
    trial_day?: number;
  };

  // ── Home tour ────────────────────────────────────────────────────────────
  /** "Start" on the "Day 1" card over Home, after the purchase or the skip:
   * the two-minute first session opened. Which moves it held is left out,
   * since they follow where it hurts. */
  day1_session_started: { via?: 'card' | 'resume' | 'start' | 'onboarding' };
  /** The "Day 1" card went up over Home. `from`: the first run, or raised
   * again by a locked tap or a reminder. */
  day1_card_shown: { from: 'first_run' | 'asked' };
  /** The Day 1 sheet went down. `via`: Pause, End session, the intro's close,
   * a swipe down, Finish on the last move, or a pain stop (the one early end
   * that is filed). `move`: the move they had reached, from 1 (0 on the
   * intro); `finished`: whether the session was filed as done; `seconds`: how
   * long the sheet was up. */
  day1_session_closed: {
    move: number;
    finished: boolean;
    seconds: number;
    via: 'pause' | 'end' | 'intro' | 'swipe' | 'finish' | 'pain' | 'skip';
  };
  /** That session's last move ran out and its closing sheet was closed: it is
   * on record as the day's session, and the tour comes next. */
  day1_session_completed: Record<string, never>;
  /** The tour over Home after the day-one session: its stops, 0 the
   * overview, 1 "It hurts", 2 the start button. */
  home_tour_step_viewed: { step: number };
  /** "Later" on the "Day 1" card: the tour goes on without the session, and
   * Day 1 stays free to start from the plan or a task. `from`: the card of
   * the first run, or the card raised again by a locked tap or a reminder. */
  day1_session_later: { from: 'first_run' | 'asked'; via?: 'x' | 'later' };
  /** The tour's last stop tapped, the end of the first-run flow: Home for a
   * buyer, and for somebody who skipped the paywall Home to look around,
   * with every session but Day 1 locked. */
  home_tour_completed: Record<string, never>;
  /** A locked tap by somebody looking around without buying raised the plans
   * over Home: a plan session, a task off Home's list, the test, a routine,
   * relief after a check-in, or the session player's own lock. */
  /** The plans over Home. `after_day1`: the once-only offer after Day 1,
   * raised by the app rather than a locked tap. */
  /** The first-steps routine, free for everybody, was started. `from` is the
   * door: Home's card, the morning push, the routines list or its own page. */
  free_routine_started: { from: 'home' | 'push' | 'library' | 'routine' };
  /** The contextual offer for the personal week: shown on Home after the first
   * session (once per day at most), or dismissed with its close. */
  week_offer_shown: Record<string, never>;
  week_offer_dismissed: Record<string, never>;
  /** The personal week's offer was opened from Home's card. */
  week_offer_opened: Record<string, never>;
  /** How the first steps feel against the first morning's number, on the
   * progress screen: only which of the five states it showed, never a score. */
  progress_trend_viewed: { state: 'empty' | 'baseline' | 'same' | 'better' | 'worse' };
  locked_plans_opened: {
    from: 'session' | 'task' | 'test' | 'routine' | 'relief' | 'player' | 'first_step' | 'after_day1' | 'week' | 'settings';
    routine?: string;
    exercise?: string;
  };

  // ── Program ──────────────────────────────────────────────────────────────
  session_started: SessionProps;
  session_completed: SessionProps;
  retest_completed: { day: number; block: number };
  /** "Test tomorrow" on the test day's intro: the test moved a day. The plan
   * day it was due on, never the check-in score that prompted it. */
  retest_postponed: { day: number };
  /** A test's row opened on the results screen: which test, never its figure. */
  test_results_detail: { test: 'calf_raises' | 'arch_hold' | 'balance' };
  /** The results screen's share card went to the share sheet. Never the numbers on it. */
  test_results_shared: Record<string, never>;
  /** A test's row opened on the Progress tab: which test, never its figure. */
  progress_strength_detail: { test: 'calf' | 'balance' | 'arch' };
  /** "Start" on the Progress tab's next-test line, on the day the test is due. */
  progress_test_started: Record<string, never>;
  // ── The weekly plan ──────────────────────────────────────────────────────
  /** A goal hit its target. The goal's name, never its measurement. */
  goal_reached: { goal: 'pain_free_mornings' | 'arch_hold' | 'calf_raises' | 'balance' | 'symmetry' };
  /** A Library routine finished. Counts for the streak, not for the plan. */
  library_routine_completed: { routine: string };
  /** A session started from the relief flow. No spot, protocol or answer. */
  relief_started: { free_once: boolean };
  exercise_started: { exercise: string };
  exercise_completed: { exercise: string };
  strength_answered: { exercise: string; feedback: 'easy' | 'ok' | 'hard'; feel?: SessionFeel };
  strength_changed: { exercise: string };
  /** "How does your foot feel now?" was answered. The answer is health data
   * and stays on the phone. */
  relief_rated: Record<string, never>;
  /** How a finished session felt — the answer that moves progression.
   * `feedback` is the plan's reading ("About right" and "Hard" are both `ok`,
   * "It hurt" is `hard`); `feel` is the answer as given. "It hurt" carries no
   * `feel` while `SEND_HURT_TO_ANALYTICS` (session-player `model/feel.ts`) is
   * off: a pain answer is health data until Rahman says otherwise. */
  session_feedback: { feedback: 'easy' | 'ok' | 'hard'; feel?: SessionFeel };
  /** "Can't do this" in the player. A missing-kit reason travels; "it hurts"
   * goes as `other`, because a pain answer is health data. */
  exercise_cant_do: { exercise: string; reason: 'no_step' | 'no_band' | 'no_towel' | 'no_pillow' | 'no_ball' | 'other' };
  /** "Skip" in the player: on to the next move, for today only, the move
   * kept in the plan. The exercise and the plan day the session is for
   * (`ProgramDay.day`). Beside `exercise_cant_do`, it says whether Skip takes
   * the place of "Can't do this". */
  exercise_skipped: { exercise: string; day: number };
  /** A plan answer changed in Settings. Which field, not what it became. */
  /** A plan sync to Supabase failed. The table and the PostgREST/Postgres error code, or
   * `network` / `thrown`; never a row's contents. */
  plan_sync_failed: {
    table: string;
    code: string;
    /** The server's words, ids struck out and cut to 140 characters. */
    message?: string;
    /** Whether a session was there to send with. */
    has_session?: boolean;
    /** What asked for the push. */
    trigger?: 'foreground' | 'background' | 'finish' | 'write' | 'retry' | 'restore';
  };
  /** Two rows of one table shared a key in a single push; the last one was sent. */
  plan_sync_deduped: { table: string; dropped: number };
  plan_settings_changed: { field: 'daysPerWeek' | 'defaultMinutes' | 'equipmentMissing' | 'footType' | 'reminderMinutes' | 'outcome' };
  /** A pain reading happened. The score deliberately does not travel. `kind`:
   * the day's check-in, a correction of it, or "it hurts right now". */
  checkin_logged: { day: number; entries_today: number; kind: 'checkin' | 'edit' | 'flare' };
  morning_stretch_done: { day: number };
  /** The sticker album was opened. Nothing else: which stickers are in it follows check-ins and tests. */
  sticker_book_opened: Record<string, never>;

  // ── Streak and the weekly goal ───────────────────────────────────────────
  /** This week's plan sessions reached the week's planned days. Once per week
   * (`weekly-goal.ts`). Counts of sessions, never what was in them. */
  weekly_goal_met: { week_sessions: number; goal: number };
  /** A banked freeze covered a day with nothing on it, so the streak held.
   * Once per covered day (the ledger in `streak.ts`). */
  freeze_spent: Record<string, never>;
  /** Walkito's accessory for a longest streak (7 shoe, 14 medal, 30 trophy,
   * 100 crown) was first shown on Home. Once per accessory. */
  accessory_unlocked: { accessory: 'shoe' | 'medal' | 'trophy' | 'crown' };

  // ── Email ────────────────────────────────────────────────────────────────
  /** The app was opened from an email button. `email_key` names the email
   * (`welcome`, `day10_keep`…), `path` the screen it asked for. The metric that
   * matters is what happens after this, not opens — Apple Mail opens everything. */
  email_link_opened: { email_key: string; path: string };
  /** An address was given to the app, and by which door. Never the address. */
  email_captured: { source: 'apple' | 'google' | 'onboarding' };
  /** The email screen after the first purchase: an address given, or passed. */
  setup_email_saved: Record<string, never>;
  setup_email_skipped: Record<string, never>;
  /** "Skip" under the Health screen's button, after the purchase. */
  setup_health_skipped: Record<string, never>;
  /** Settings → Email changed. The toggles' new state, nothing else. */
  email_prefs_changed: { tips: boolean; weekly: boolean };
  /** Settings → Email → Unsubscribe from all. */
  email_unsubscribed_all: Record<string, never>;

  /** "Rate Walkito" opened the store's review page. Where it was tapped from. */
  rate_app_tapped: { from: 'profile' };

  /** "Why today's plan?" under Home's readiness was opened. Nothing about
   * what it showed: it is steps, sleep and heart rate. */
  why_plan_opened: Record<string, never>;

  /** App Tracking Transparency answered, once, in the onboarding. Only
   * whether it was allowed. */
  att_answered: { granted: boolean };
  /** The system's notification prompt answered: from the onboarding's
   * `notify` step, or from the trial reminder for somebody not yet asked.
   * Only whether it was allowed, and only when the system really asked: a
   * permission already given or already refused sends nothing. */
  notifications_answered: { granted: boolean; placement?: NotificationPlacement };
  // The same answer is kept on the person as `notifications_permission`
  // (`NotificationsPermission`), read again from the system at every return
  // to the foreground, since it can be changed in iOS Settings at any time.

  /** One push of the first week's ladder (or the trial reminder) was laid on
   * the phone's calendar: `day_index` is how many days after the first day it
   * is for (1 is the morning after Day 1), `kind` its reason. Sent in one
   * batch per laying, only for a push that was not laid before, and never with
   * anything about her body. */
  reminder_scheduled: { day_index: number; kind: string };
  /** The app came to the front. `source` says what brought it: the icon, a
   * notification tap, the widget or a link; `cold` is true when the process
   * was started for it. Counted once per coming forward, not for background
   * wake-ups. */
  app_foregrounded: { source: AppSource; cold: boolean };
  /** The app was opened on a day of the free trial: once per trial day (1 is
   * the trial's first), whatever brought her. */
  trial_day_opened: { trial_day: number };
  /** Somebody left the Foot Check's intro without starting it. `from` is how:
   * the close button, "Test tomorrow", or the screen going away under it. */
  test_intro_left: { from: 'close' | 'tomorrow' | 'away' };

  // ── Instagram ────────────────────────────────────────────────────────────
  /** The "follow Walkito on Instagram" sheet came up: by itself on the third
   * day of use, or from its row in Profile. */
  instagram_offer_viewed: { from: 'auto' | 'profile' };
  /** "Follow on Instagram" opened the profile. */
  instagram_follow_tapped: { from: 'auto' | 'profile' };
  /** "Not now", or a tap outside the card. */
  instagram_offer_dismissed: { from: 'auto' | 'profile' };

  // ── Superwall ────────────────────────────────────────────────────────────
  /** A Superwall paywall event: shown, closed, declined, transaction steps,
   * load failures. `paywall` is the dashboard's paywall identifier. Purchases
   * themselves are also tracked as purchase_* with `offering: 'superwall'`. */
  superwall_event: { event: string; paywall?: string };

  // ── Errors the user was spared ───────────────────────────────────────────
  /** A link named a screen the app does not have; the user was sent Home. */
  route_not_found: { path: string };
  /** A screen threw and the friendly error screen stood in. The error's name only. */
  app_error_shown: { name: string };

  // ── App updates ──────────────────────────────────────────────────────────
  /** The update sheet was shown. `ota` is an EAS Update, `store` a new build. */
  app_update_offered: { kind: AppUpdateKind };
  /** They tapped the sheet's primary button. */
  app_update_accepted: { kind: AppUpdateKind };
  /** The launch after an accepted over-the-air restart is running a different
   * update than the one it left. The funnel's last step: accepted → applied. */
  app_update_applied: { kind: 'ota' };

  // ── The check-in's history and time on the feet ──────────────────────────
  // That a card was seen or tapped, nothing more: never an answer, a count of
  // answers, hours on foot or steps.
  /** "See your full history" under Home's answered check-in opened Progress. */
  checkin_history_opened: Record<string, never>;
  /** Home's card for the morning after a long day on the feet was seen. Once
   * per day it is seen. */
  on_feet_card_viewed: Record<string, never>;
  /** Its button opened the relief routine. */
  on_feet_card_opened: Record<string, never>;
  /** It was closed with its cross. */
  on_feet_card_dismissed: Record<string, never>;
  /** "Connect Health" on Progress's "Your week on your feet", and how the
   * system's request went, as the setup step names it. Never a reading. */
  on_feet_connect_tapped: { outcome: 'unavailable' | 'declined' | 'empty' | 'ready' };

  // ── The first 72 hours ───────────────────────────────────────────────────
  /** The plan's session of programme day 2 was started / finished. */
  day2_session_started: Record<string, never>;
  day2_session_completed: Record<string, never>;
  /** The "How were your first steps today?" row on Home was answered. The
   * day of the programme, never the score. */
  morning_score_logged: { day: number };
  /** The Day 1 done screen's "Tomorrow at 7:00. Remind you?" card was shown,
   * and answered ("Remind me" asks the system; `granted` is its answer; "Not
   * now" is false without asking). */
  notif_ask_day1_shown: Record<string, never>;
  notif_ask_day1_answered: { granted: boolean };
  next_session_seen: { after: 1 | 3 | 'settings' };
  next_session_chosen: { moment: string };
  next_session_answered: { after: 1 | 3 | 'settings'; moment: string };
  next_session_declined: { after: 1 | 3 | 'settings' };
};

export type AppUpdateKind = 'ota' | 'store';

/** One card as the paywall showed it. */
export type PaywallPlacement = 'onboarding' | 'after_day1' | 'locked' | 'week';

/** Which onboarding somebody was given: an analytics identifier, as the step
 * keys are. The same values as `OnboardingArm`. */
export type OnboardingFlow = 'classic' | 'v3' | 'v4';

export type PlanShown = {
  plan: PlanTier;
  product_id: string;
  price: number;
  /** The store's own string: "$9.99", "59,99 €", "₹999.00". */
  price_string: string;
  currency: string;
  intro: 'free_trial' | 'pay_up_front' | 'pay_as_you_go' | 'none';
};

export type PurchaseProps = {
  plan: PlanTier;
  product_id: string;
  offering: string;
  price: number;
  /** The store's own string for the price, as its sheet showed it. */
  price_string?: string;
  currency: string;
  /** The introductory offer the store gave this customer on the plan, by
   * kind: whether a tap was for the free week, the lower first month or the
   * plain price. Absent where the purchase was not made from a plan. */
  intro?: 'free_trial' | 'pay_up_front' | 'pay_as_you_go' | 'none';
};

/** How a purchase ended at the store, as one property across the purchase
 * events (cancelled, pending, failed, not eligible, not allowed). */
export type StoreResult = 'cancelled' | 'pending' | 'failed' | 'not_eligible' | 'not_allowed';

export type SessionProps = {
  day: number;
  block: number;
  kind: string;
  checkpoint: boolean;
};

export type AnalyticsEvent = keyof AnalyticsEvents;
