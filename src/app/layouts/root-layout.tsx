import { useEffect, type ComponentType, type ReactNode } from 'react';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import {
  NavThemeProvider,
  PaywallRoot,
  useOfferNotifications,
  useDayOneReminder,
  useFirstStep,
  usePendingOfferPresenter,
  useHealthPipeline,
  useNotificationScheduler,
  usePlanGoals,
  usePlanSync,
  useAppUsage,
  useQueuedReview,
  useReviewAtWin,
  useReviewOnThirdOpen,
  useProgramClock,
  useClipPrefetch,
  useLiveActivityCleanup,
  usePurchases,
  useScreenTracking,
  useReferralSync,
  useQuickActions,
  useDevLinks,
  useNotificationOpens,
  useOneLinks,
  usePendingLink,
} from '@/app/providers';
import { AppUpdateHost, updateRestartHoldMs } from '@/features/app-update';
import { dayOneWentWell, devPreviewOfferWall, offerAfterDayOne, useDevOfferWall } from '@/features/home-tour';
import { HomeWidgetSync } from '@/features/home-widget';
import { endResumeActivities } from '@/pages/onboarding';
import { PassSetPreview } from '@/widgets/pass-checkout';
import { SessionDonePreview } from '@/widgets/session-player';
import {
  closePlans,
  useAccessLapsed,
  useBrowsingLapsed,
  useEntitled,
  usePaywallSkipped,
  usePlansAsked,
} from '@/entities/purchase';
import {
  armHomeTour,
  useAccountOwed,
  useHomeTourState,
  useOnboarded,
  useSetupPending,
} from '@/entities/session';
import { AnalyticsRoot } from '@/shared/lib/analytics-view';
import { configureObserve, markInteractive } from '@/shared/lib/observe';
// Imported for its module-scope side effect as much as anything: reading the
// stored preference applies the saved appearance before the first render.
import { useColorScheme } from '@/shared/lib/theme';
import { IntroRevealProvider, SplashReveal } from '@/shared/ui/splash';

import { FORM_SHEET, sheetRouteOptions } from './form-sheet';
import { OfferWall } from './offer-wall';
import { runStoreShots } from '../providers/store-shots';

/**
 * The app shell: fonts, theme, gesture root, routes.
 *
 * The launch: the native splash (plain white), then `SplashReveal`'s identical
 * white with the wordmark, then a quarter-second fade onto the app, which
 * mounts underneath the moment the fonts resolve. It starts 2.5 s after launch
 * at the latest (`REVEAL_BY_MS` in `shared/ui/splash`), so it cannot shut the
 * app away. The same overlay ends an over-the-air update's restart.
 *
 * `IntroRevealProvider` stays pinned true. The staggered reveal it drives was
 * choreographed for an older splash, and under the fade it would only delay
 * content. Held at true, every `IntroReveal` renders its children immediately and animates nothing.
 *
 * Add new top-level routes as `Stack.Screen` entries here (modals, full-screen
 * flows). Tabs live one level down, in `tabs-layout`.
 */

// Before any screen mounts: the router integration has to be listening when
// the first route is focused.
configureObserve();
runStoreShots();

/**
 * `ObserveRoot` if the binary has it, a pass-through if it does not.
 *
 * Required lazily for the same reason `shared/lib/observe` is: a dev client
 * built before `expo-observe` was linked would otherwise fail at import, before
 * anything could render.
 */
const ObserveRoot: ComponentType<{ children: ReactNode }> = (() => {
  try {
    return (require('expo-observe') as typeof import('expo-observe')).ObserveRoot;
  } catch {
    return ({ children }: { children: ReactNode }) => <>{children}</>;
  }
})();

/** The status bar in the scheme the app renders in, which a held dark
 * (the classic onboarding and paywall) can differ from the system's: 'auto'
 * reads the system and would draw dark text on their dark pages. */
function SchemeStatusBar() {
  const scheme = useColorScheme();
  return <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />;
}

export function RootLayout() {
  return (
    <ObserveRoot>
      <RootLayoutInner />
    </ObserveRoot>
  );
}

function RootLayoutInner() {
  // Read synchronously from MMKV, so the very first paint mounts the right
  // stack rather than flashing Home and swapping.
  // Not bypassed in development builds. It was, to get a simulator past Sign in
  // with Apple, but that bypass meant a fresh dev install met the paywall with
  // no onboarding in front of it. The simulator case is handled where it
  // arises: `signInWithApple` reports "unavailable" there, which the intro
  // screen already lets through.
  const onboarded = useOnboarded();
  /**
   * Whether the subscription is live. The tabs are behind it.
   *
   * Synchronous and correct on the first frame — the store keeps a cached
   * answer — so there is no flash of the app before the wall, and no flash of
   * the wall in front of somebody who has paid.
   */
  const entitled = useEntitled();
  /**
   * The fourth state, between paid and never-paid: a subscription that ended
   * (or a 3-month pass that ran out). It gets its own door — the expiry screen —
   * because a pitch is the wrong thing to show somebody who already paid and
   * has their own measurements in the app.
   *
   * `browsing` is their answer to it. Having chosen "Not now" they get the tabs
   * read-only: history visible, new sessions locked in the session player. That
   * is the one hole in an otherwise fully paid app, and it is deliberate —
   * withholding data the user generated is not a pricing mechanism.
   */
  const lapsed = useAccessLapsed();
  const browsing = useBrowsingLapsed();
  /**
   * The screens owed after the first purchase: saving the plan, Health, the
   * watch, the founders' note and the widget (`pages/setup`). Armed when the
   * new onboarding finishes, so an install from before never sees them.
   */
  // The screens after the first purchase, or, on Android, an account still
  // owed from a launch where signing in failed (`deferAccount`): either keeps
  // the setup stack in front of the tabs.
  const setupArmed = useSetupPending();
  const accountOwed = useAccountOwed();
  const setupPending = setupArmed || accountOwed;
  // Listens for the win-back notification being tapped, at the root rather
  // than on the sheet: the tap can be what launches the app, in which case no
  // screen has mounted yet to hear it.
  useOfferNotifications();
  // Counts every notification tap (`notification_opened`), the launching one
  // included.
  useNotificationOpens();
  // The Day 1 reminder for somebody who left without buying or doing the two
  // free minutes: laid as the app is left, taken back as it is opened.
  useDayOneReminder(onboarded, entitled, lapsed);
  // Raises the offer over Home a beat after the flow finishes.
  usePendingOfferPresenter();
  // Keeps the home screen's long-press shortcuts in step with what we know, and
  // answers them. Also at the root: a shortcut tap can be the thing that
  // launched the app.
  useQuickActions();
  // Moves the plan's "today" on when the app is brought back after midnight.
  useProgramClock();
  // The weekly plan's goals, from onboarding's answers, kept current.
  usePlanGoals(onboarded);
  // The plan copied to Supabase in the background; local stays the record.
  usePlanSync(onboarded);
  useAppUsage();
  useDevLinks();
  // Apple's review prompt, at a win only — never during onboarding.
  useReviewAtWin(onboarded);
  // The rating asked for in the founders' note, raised over the screen after it.
  useQueuedReview(onboarded);
  // Fills the local health cache in the background. Never awaited and never
  // rendered — every screen reads the cache, which always has an answer.
  useHealthPipeline();
  // Starts the store and tracks whether the subscription is live. The simulator
  // talks to the real store too — with a Test Store key the whole purchase works
  // there — so the paywall is reachable in development rather than bypassed. See
  // the note in `entities/purchase/model/store.ts`.
  usePurchases();
  // OneLinks (AppsFlyer, production builds): opened on arrival when the tabs
  // are reachable — the same condition as the tabs' own guard below — and
  // otherwise kept and opened once they are. Email links tapped before the
  // onboarding was done open through the second hook too.
  //
  // Somebody who skipped the paywall gets the tabs too (`tryingOut`): the
  // "Day 1" card's two-minute session (or "Later") and the Home tour, then the
  // app to look around, with every session but Day 1 locked
  // (`lookingAround`). A locked tap raises the plans over Home (`OfferWall`),
  // and closing them leaves them where they were.
  const skipped = usePaywallSkipped();
  const tourState = useHomeTourState();
  const tryingOut = onboarded && !entitled && !lapsed && skipped;
  const devWall = useDevOfferWall();
  const plansUp = usePlansAsked();
  const offerWall = (tryingOut && plansUp) || devWall;
  // Bought or restored over the plans: down with them, so a later lapse does
  // not open on them.
  useEffect(() => {
    if (!tryingOut) closePlans();
  }, [tryingOut]);
  const closeWall = () => {
    closePlans();
    devPreviewOfferWall(false);
  };
  // A skip from before the tour existed has no tour armed: it gets one, or
  // Home would be open with nothing in front of it and no offer after.
  useEffect(() => {
    if (tryingOut && tourState === 'off') armHomeTour();
  }, [tryingOut, tourState]);
  // The tour over, with Day 1 behind her: the plans once more, "Day 1 done"
  // (once per person; `offerAfterDayOne`).
  useEffect(() => {
    if (tryingOut && tourState === 'done') offerAfterDayOne();
  }, [tryingOut, tourState]);
  const tabsReachable = onboarded && ((entitled && !setupPending) || (lapsed && browsing) || tryingOut);
  // Where a guarded route sends you. Without it expo-router falls back to the
  // shortest unguarded route name, which opened a fresh install on /profile.
  const door = !onboarded
    ? '/onboarding'
    : tabsReachable
      ? '/'
      : entitled
        ? '/setup'
        : lapsed
          ? '/expired'
          : '/offer';
  useOneLinks(tabsReachable);
  usePendingLink(tabsReachable);
  // The first-step routine's morning: the notification's tap, or the first
  // open that morning.
  useFirstStep(onboarded, tabsReachable);
  // The onboarding's Lock Screen reminder has done its job once they have
  // bought or are inside the app.
  const pastOnboarding = onboarded && (entitled || tabsReachable);
  useEffect(() => {
    if (pastOnboarding) endResumeActivities();
  }, [pastOnboarding]);
  // Home is theirs: bought, past the setup, the "Day 1" card and the tour, and
  // no offer over it. Apple's review prompt at the third open waits for it, and
  // so does any offer to update the app: somebody on the paywall is not yet a
  // customer, and "update first" there is a reason to leave.
  const homeIsTheirs = tabsReachable && entitled && tourState !== 'armed' && !offerWall;
  // And only after a good Day 1: done, and not answered "Hard".
  useReviewOnThirdOpen(homeIsTheirs && dayOneWentWell());
  // Clears a Live Activity left pinned to the Dynamic Island by a crash. At the
  // root because the earliest moment is the point — the player swept these too,
  // but only when a new session began.
  useLiveActivityCleanup();
  // Pulls the demonstration clips down before anybody reaches a session. They
  // are not in the bundle any more — see `widgets/session-player/model/clip-cache`.
  useClipPrefetch();
  // Reads the invite status on launch and listens for the push that says
  // someone used your code. At the root because that push can be what launches
  // the app — see the note inside.
  useReferralSync();
  // Keeps the seven-day notification window current and records that the user
  // was here. At the root because the second half matters on every launch: the
  // backoff that silences the app is cleared by any open, not only by a tap on
  // a notification.
  useNotificationScheduler();
  // A `$screen` per route, for the paths and retention charts in PostHog.
  useScreenTracking();

  // Interactive once the first real screen has had a frame to paint — the end
  // of the `tti` measurement in EAS Observe.
  useEffect(() => {
    const frame = requestAnimationFrame(() => markInteractive());
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AnalyticsRoot>
        {/* Required by react-native-keyboard-controller: it installs the native
            frame listener that lets a KeyboardAvoidingView track the keyboard's
            real animation instead of approximating it from show/hide events. */}
        <KeyboardProvider>
          <IntroRevealProvider value>
            <NavThemeProvider>
              <PaywallRoot>
                <Stack>
                  {/* The two halves of the app are mutually exclusive stacks,
                      not a route pushed over another. Finishing the
                      questionnaire flips the guard, expo-router unmounts the
                      onboarding stack, and back has nothing to return to — the
                      one-way door the navigation laws ask for. A `replace` would
                      leave /onboarding reachable; this makes it not exist.

                      Both halves must be guarded, and on opposite conditions:
                      `Stack.Protected` gates *availability*, it does not
                      navigate, so if (tabs) stayed reachable the initial "/"
                      would resolve to it and onboarding would never show.

                      `guard` means *available*, not *blocked*. Both were the
                      wrong way round from the first commit: onboarding was gated
                      on having finished onboarding, so a new user — for whom the
                      flag is false — found the flow unavailable and landed on
                      Home, and had the guard ever flipped they would have been
                      thrown back into the flow with the tabs unreachable. The
                      comment above described the intended behaviour the whole
                      time, which is why it read as correct. */}
                  <Stack.Protected redirectTo={door} guard={!onboarded}>
                    <Stack.Screen
                      name="onboarding"
                      options={{ headerShown: false, animation: 'fade', gestureEnabled: false }}
                    />
                  </Stack.Protected>

                  {/* The wall, as a third state of the same door rather than a
                      sheet somebody has to fail to dismiss.

                      A form sheet with the grabber off and the gesture disabled
                      is still a sheet: there is a screen behind it, the OS knows
                      it, and every version of iOS finds one more way to get back
                      to what it can see. Guarding the tabs instead means there is
                      nothing behind the paywall to reach — the same mechanism
                      that makes onboarding a one-way door.

                      Not shown to somebody whose paid access has ended: they get
                      `expired` below instead. This door is for a first
                      purchase.

                      A hard paywall: there is no way into the app without
                      buying. "Not now" on it leads to the one-time trial offer
                      and the offers after it, on this same screen
                      (`pages/offer` draws them in place of the plans), so
                      somebody who skipped it is still here, and still without
                      the tabs. */}
                  <Stack.Protected redirectTo={door} guard={onboarded && !entitled && !lapsed && !skipped}>
                    <Stack.Screen
                      name="offer"
                      options={{
                        headerShown: false,
                        // A screen, not a sheet, when it is the gate: a sheet
                        // implies something to go back to.
                        presentation: 'card',
                        gestureEnabled: false,
                        animation: 'fade',
                      }}
                    />
                  </Stack.Protected>

                  {/* A subscription that ended, which is not the same door as the
                      paywall — see the note on `lapsed` above. Guarded on
                      `!browsing` so answering it with "Not now" is answering it
                      once, rather than meeting it again every cold launch. */}
                  <Stack.Protected redirectTo={door} guard={onboarded && !entitled && lapsed && !browsing}>
                    <Stack.Screen
                      name="expired"
                      options={{
                        headerShown: false,
                        presentation: 'card',
                        gestureEnabled: false,
                        animation: 'fade',
                      }}
                    />
                  </Stack.Protected>

                  {/* Paid, or browsing their own history after access ended. The
                      second case is read-only: the session player refuses
                      to start anything while `sessionsLocked()` holds. */}
                  {/* Straight after the first purchase, once: the same one-way door
                      as the paywall, so there is nothing behind it to swipe to. */}
                  <Stack.Protected redirectTo={door} guard={onboarded && entitled && setupPending}>
                    <Stack.Screen
                      name="setup"
                      options={{
                        headerShown: false,
                        presentation: 'card',
                        gestureEnabled: false,
                        animation: 'fade',
                      }}
                    />
                  </Stack.Protected>

                  {/* The tabs: paid and past setup, or browsing after access
                      ended (above). `tabsReachable`, so the links wait for the
                      same thing. */}
                  <Stack.Protected redirectTo={door} guard={tabsReachable}>
                    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                    {/* A routine from the Quick tab or Home's row: a pushed
                        page over the tabs, under the same guard, so it goes
                        wherever the tabs go. */}
                    <Stack.Screen name="routine/[id]" options={{ headerShown: false }} />
                    {/* One move: its clip, how to do it and "Can't do this", as
                        a native sheet over Session detail or the plan. */}
                    <Stack.Screen
                      name="move/[id]"
                      options={{
                        presentation: 'formSheet',
                        headerShown: false,
                        sheetAllowedDetents: [0.5, 1],
                        sheetGrabberVisible: true,
                        sheetCornerRadius: 28,
                      }}
                    />
                  </Stack.Protected>

                  {/* Where an email button lands (`/open/today`, `/open/plan` …).
                      Outside every guard, so a link always resolves; it renders
                      nothing, records the click and replaces itself with the
                      screen the email meant — see `pages/open`. */}
                  <Stack.Screen name="open/[...path]" options={{ headerShown: false, animation: 'none' }} />

                  {/* The account, as a pushed screen rather than a sheet.
                      Everything else reached from the header is an aside you
                      dismiss back out of; this is somewhere you go, and it holds
                      the exits Apple expects to be findable rather than
                      dismissed past. */}
                  <Stack.Protected redirectTo={door} guard={tabsReachable}>
                    <Stack.Screen
                      name="profile"
                      options={{
                        headerShown: false,
                        presentation: 'card',
                      }}
                    />
                  </Stack.Protected>

                  {/* Native form sheet sized to its content, so the list rises
                      only as far as it needs and the app stays visible behind
                      it. */}
                  <Stack.Screen
                    name="settings"
                    options={{
                      presentation: 'formSheet',
                      headerShown: false,
                      // Android's sheet sized to its content stops at the screen
                      // edge and never scrolls, which cut Settings off halfway.
                      // A fixed, nearly full height scrolls like any other screen.
                      sheetAllowedDetents: Platform.OS === 'android' ? [0.94] : 'fitToContents',
                      sheetGrabberVisible: true,
                      sheetCornerRadius: 28,
                    }}
                  />
                  {/* One day off the path, same treatment: a missed day is two
                      lines and a completed retest is a table, and neither should
                      rise higher than it needs to. */}
                  <Stack.Screen
                    name="day/[day]"
                    options={{
                      presentation: 'formSheet',
                      headerShown: false,
                      sheetAllowedDetents: 'fitToContents',
                      sheetGrabberVisible: true,
                      sheetCornerRadius: 28,
                    }}
                  />
                  {/* Today's two sheets: "Why today looks like this" and the
                      first-step wake time. Guarded with the tabs so neither can
                      become the launch fallback (see `sheet-route.tsx`). */}
                  <Stack.Protected redirectTo={door} guard={tabsReachable}>
                    <Stack.Screen name="why" options={FORM_SHEET} />
                    <Stack.Screen name="first-step-time" options={FORM_SHEET} />
                  </Stack.Protected>
                  {/* Native form sheets (spec §4), `/sheet/<name>`, outside
                      every guard so a sheet opened from the onboarding, the
                      setup or the tabs finds its route. Each is opened by its
                      host through `useSheetRoute` (`shared/lib/sheet-route`);
                      one dynamic route so it never becomes a guard's fallback
                      (`sheet-route.tsx`). */}
                  <Stack.Screen name="sheet/[name]" options={sheetRouteOptions} />
                  {/* "You're in" after a purchase or a restore: a one-way door
                      over the tabs, raised by `useYoureInPresenter`. */}
                  <Stack.Protected redirectTo={door} guard={tabsReachable}>
                    <Stack.Screen
                      name="youre-in"
                      options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false, animation: 'fade' }}
                    />
                  </Stack.Protected>
                </Stack>
                <SchemeStatusBar />
                {/* An over-the-air update or a new App Store build, offered in a
                    sheet, and the "up to date" note after the restart. Mounted
                    with the fonts, so neither draws in a fallback face. Updates
                    are fetched quietly from the end of onboarding, and offered
                    only once Home is theirs (`homeIsTheirs`) and a day has
                    passed since the setup: never on the paywall, the setup or
                    the first day. Until then a downloaded
                    update installs itself at the next cold start. Its own
                    component so expo-updates' progress events re-render it rather
                    than this layout. */}
                {/* The home-screen widget: reads back answers given on it, then
                    redraws it. A leaf, so a check-in re-renders it alone rather
                    than this whole layout. */}
                <HomeWidgetSync enabled={onboarded} />
                {<AppUpdateHost enabled={onboarded} canOffer={homeIsTheirs} />}
                {/* The plans over Home, raised by a locked tap while looking
                    around without buying. */}
                {<OfferWall visible={offerWall} onClose={closeWall} />}
                {/* Development only: the end-of-session sheet without finishing a
                    session (`?previewDone`, `?previewDone=stopped`). */}
                {__DEV__ && <SessionDonePreview />}
                {/* Development only: the pass checkout's "Your 3 months are set"
                    (`?previewPassSet`). */}
                {__DEV__ && <PassSetPreview />}
              </PaywallRoot>
            </NavThemeProvider>
          </IntroRevealProvider>
        </KeyboardProvider>
        {/* Last, so it is above everything, and outside every provider's
            padding: it covers the whole window from the very first frame,
            before the fonts, and unmounts completely once the app is showing.
            After an update's restart it waits out the reload screen's fade. */}
        <SplashReveal ready holdMs={updateRestartHoldMs()} />
      </AnalyticsRoot>
    </GestureHandlerRootView>
  );
}
