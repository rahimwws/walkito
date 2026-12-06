/** Home offer: the one-time trial, the comeback and the plans after the paywall's "Not now", and their pushes. Filled per domain; see
 * `../en/home-offer.ts` for the rules (no prices, `**…**` marks the heavier words, "Walkito" stays as it is). */

export const HOME_OFFER_DE = {
  'homeOffer.trial.title': 'Moment, das ist ein einmaliges Angebot',
  'homeOffer.trial.bodyWeek': '**Walkito für ein Jahr**, und **die erste Woche ist kostenlos**.',
  'homeOffer.trial.bodyWeeks': {
    one: '**Walkito für ein Jahr**, mit **{count} Woche gratis** zum Start.',
    other: '**Walkito für ein Jahr**, mit **{count} Wochen gratis** zum Start.',
  },
  'homeOffer.trial.bodyDays': {
    one: '**Walkito für ein Jahr**, mit **{count} Tag gratis** zum Start.',
    other: '**Walkito für ein Jahr**, mit **{count} Tagen gratis** zum Start.',
  },
  'homeOffer.trial.bodyMonths': {
    one: '**Walkito für ein Jahr**, mit **{count} Monat gratis** zum Start.',
    other: '**Walkito für ein Jahr**, mit **{count} Monaten gratis** zum Start.',
  },
  'homeOffer.trial.ctaDays': { one: '{count} Tag kostenlos testen', other: '{count} Tage kostenlos testen' },
  'homeOffer.trial.ctaMonths': { one: '{count} Monat kostenlos testen', other: '{count} Monate kostenlos testen' },
  'homeOffer.trial.reminder': {
    one: 'Wir erinnern dich {count} Tag vor Ende des Tests.',
    other: 'Wir erinnern dich {count} Tage vor Ende des Tests.',
  },

  'homeOffer.comeback.title': 'Begrenztes Angebot',
  'homeOffer.comeback.endsIn': 'Endet in {time}',
  'homeOffer.comeback.bodyBoth': 'Behalte **Walkito**, wie es dir passt: **ein Jahr günstiger** oder **für immer**.',
  'homeOffer.comeback.bodyYear': '**Ein Jahr Walkito** zum niedrigeren Preis, nur für kurze Zeit.',
  'homeOffer.comeback.bodyLifetime': '**Walkito für immer** mit einer einzigen Zahlung, nur für kurze Zeit.',
  'homeOffer.comeback.cta': 'Angebot sichern',

  'homeOffer.card.off': '{percent}% Rabatt',
  'homeOffer.card.onlyOnce': 'Nur dieses eine Mal',
  'homeOffer.card.wasNow': 'Vorher {was}, jetzt {now}',
  'homeOffer.card.perMonthFirstYear': 'Das sind {price} im Monat im ersten Jahr',
  'homeOffer.card.perMonth': 'Das sind {price} im Monat',
  'homeOffer.card.lifetime': 'Eine Zahlung, und es gehört dir für immer',

  'homeOffer.standard.title': 'Mach weiter mit Walkito',
  'homeOffer.standard.body': 'Dein Plan, alle Einheiten und alle Tests. **Wähl, was zu dir passt.**',
  'homeOffer.standard.cta': 'Weiter',

  'homeOffer.plan.yearly': 'Jährlich',
  'homeOffer.plan.monthly': 'Monatlich',
  'homeOffer.plan.weekly': 'Wöchentlich',
  'homeOffer.plan.lifetime': 'Lebenslang',
  'homeOffer.tab.year': 'Jahr',
  'homeOffer.tab.month': 'Monat',
  'homeOffer.tab.week': 'Woche',
  'homeOffer.tab.lifetime': 'Lebenslang',

  'homeOffer.price.perYear': '{price}/Jahr',
  'homeOffer.price.perMonth': '{price}/Monat',
  'homeOffer.price.perWeek': '{price}/Woche',
  'homeOffer.price.once': '{price} einmalig',
  'homeOffer.price.firstYear': '{price} im ersten Jahr',
  'homeOffer.price.lifetimeNote': 'Einmal zahlen und für immer behalten. Nichts verlängert sich.',

  'homeOffer.badge.freeDays': { one: '{count} Tag gratis', other: '{count} Tage gratis' },
  'homeOffer.badge.freeWeeks': { one: '{count} Woche gratis', other: '{count} Wochen gratis' },
  'homeOffer.badge.freeMonths': { one: '{count} Monat gratis', other: '{count} Monate gratis' },
  'homeOffer.badge.save': 'Spare {percent}%',

  'homeOffer.terms.trialDays': {
    one: '{count} Tag kostenlos, danach {price} pro Jahr. Heute wird nichts abgebucht.',
    other: '{count} Tage kostenlos, danach {price} pro Jahr. Heute wird nichts abgebucht.',
  },
  'homeOffer.terms.trialMonths': {
    one: '{count} Monat kostenlos, danach {price} pro Jahr. Heute wird nichts abgebucht.',
    other: '{count} Monate kostenlos, danach {price} pro Jahr. Heute wird nichts abgebucht.',
  },
  'homeOffer.terms.trialCancel': 'Kündigst du vor Ende des Tests in den Einstellungen, zahlst du nichts.',
  'homeOffer.terms.trialCancelAndroid': 'Kündigst du vor Ende des Tests in Google Play, zahlst du nichts.',
  'homeOffer.terms.introYear': 'Jahresabo: {introPrice} im ersten Jahr, danach {price} pro Jahr.',
  'homeOffer.terms.monthly': 'Monatsabo: {price} pro Monat.',
  'homeOffer.terms.lifetime': 'Eine Zahlung von {price}. Nichts verlängert sich.',

  'homeOffer.push.trialEndsTitle': {
    one: 'Dein kostenloser Test endet in {count} Tag',
    other: 'Dein kostenloser Test endet in {count} Tagen',
  },

  // ── The trial-ending push: value first, the plan's own period ────────────
  // `{period}` is one of the three phrases below, from the product the trial
  // turns into; `{sessions}` and `{minutes}` are `notifications.countSessions`
  // and `notifications.countMinutes`.
  'homeOffer.push.periodMonth': 'pro Monat',
  'homeOffer.push.periodYear': 'pro Jahr',
  'homeOffer.push.periodWeek': 'pro Woche',
  'homeOffer.push.trialEndsSoFar': 'Bisher: {sessions}, {minutes}. Danach {price} {period}; jederzeit kündbar.',
  'homeOffer.push.trialEndsNone': 'Dein Plan steht bereit. Danach {price} {period}; jederzeit kündbar.',
};
