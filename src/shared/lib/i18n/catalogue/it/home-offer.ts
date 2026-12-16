/** Home offer: the one-time trial, the comeback and the plans after the paywall's "Not now", and their pushes. Filled per domain; see
 * `../en/home-offer.ts` for the rules (no prices, `**…**` marks the heavier words, "Walkito" stays as it is). */

export const HOME_OFFER_IT = {
  'homeOffer.trial.title': 'Aspetta, questa è un’offerta unica',
  'homeOffer.trial.bodyWeek': '**Walkito per un anno**, e **la prima settimana è gratis**.',
  'homeOffer.trial.bodyWeeks': {
    one: '**Walkito per un anno**, con **{count} settimana gratis** per iniziare.',
    other: '**Walkito per un anno**, con **{count} settimane gratis** per iniziare.',
  },
  'homeOffer.trial.bodyDays': {
    one: '**Walkito per un anno**, con **{count} giorno gratis** per iniziare.',
    other: '**Walkito per un anno**, con **{count} giorni gratis** per iniziare.',
  },
  'homeOffer.trial.bodyMonths': {
    one: '**Walkito per un anno**, con **{count} mese gratis** per iniziare.',
    other: '**Walkito per un anno**, con **{count} mesi gratis** per iniziare.',
  },
  'homeOffer.trial.ctaDays': { one: 'Prova gratis per {count} giorno', other: 'Prova gratis per {count} giorni' },
  'homeOffer.trial.ctaMonths': { one: 'Prova gratis per {count} mese', other: 'Prova gratis per {count} mesi' },
  'homeOffer.trial.reminder': {
    one: 'Ti avviseremo {count} giorno prima della fine della prova.',
    other: 'Ti avviseremo {count} giorni prima della fine della prova.',
  },

  'homeOffer.comeback.title': 'Offerta limitata',
  'homeOffer.comeback.endsIn': 'Termina tra {time}',
  'homeOffer.comeback.bodyBoth': 'Tieni **Walkito** come preferisci: **un anno a meno** o **per sempre**.',
  'homeOffer.comeback.bodyYear': '**Un anno di Walkito** a un prezzo più basso, solo per poco.',
  'homeOffer.comeback.bodyLifetime': '**Walkito per sempre** con un solo pagamento, solo per poco.',
  'homeOffer.comeback.cta': 'Approfitta dell’offerta',

  'homeOffer.card.off': 'Sconto {percent}%',
  'homeOffer.card.onlyOnce': 'Solo per questa volta',
  'homeOffer.card.wasNow': 'Prima {was}, ora {now}',
  'homeOffer.card.perMonthFirstYear': 'Sono {price} al mese il primo anno',
  'homeOffer.card.perMonth': 'Sono {price} al mese',
  'homeOffer.card.lifetime': 'Un solo pagamento ed è tuo per sempre',

  'homeOffer.standard.title': 'Continua con Walkito',
  'homeOffer.standard.body': 'Il tuo piano, tutte le sessioni e tutte le verifiche. **Scegli la formula che fa per te.**',
  'homeOffer.standard.cta': 'Continua',

  'homeOffer.plan.yearly': 'Annuale',
  'homeOffer.plan.monthly': 'Mensile',
  'homeOffer.plan.weekly': 'Settimanale',
  'homeOffer.plan.lifetime': 'A vita',
  'homeOffer.tab.year': 'Anno',
  'homeOffer.tab.month': 'Mese',
  'homeOffer.tab.week': 'Settimana',
  'homeOffer.tab.lifetime': 'A vita',

  'homeOffer.price.perYear': '{price}/anno',
  'homeOffer.price.perMonth': '{price}/mese',
  'homeOffer.price.perWeek': '{price}/sett.',
  'homeOffer.price.once': '{price} una volta',
  'homeOffer.price.firstYear': '{price} il primo anno',
  'homeOffer.price.lifetimeNote': 'Paghi una volta ed è tuo per sempre. Non si rinnova nulla.',

  'homeOffer.badge.freeDays': { one: '{count} giorno gratis', other: '{count} giorni gratis' },
  'homeOffer.badge.freeWeeks': { one: '{count} settimana gratis', other: '{count} settimane gratis' },
  'homeOffer.badge.freeMonths': { one: '{count} mese gratis', other: '{count} mesi gratis' },
  'homeOffer.badge.save': 'Risparmi il {percent}%',

  'homeOffer.terms.trialDays': {
    one: 'Gratis per {count} giorno, poi {price} all’anno. Oggi non paghi nulla.',
    other: 'Gratis per {count} giorni, poi {price} all’anno. Oggi non paghi nulla.',
  },
  'homeOffer.terms.trialMonths': {
    one: 'Gratis per {count} mese, poi {price} all’anno. Oggi non paghi nulla.',
    other: 'Gratis per {count} mesi, poi {price} all’anno. Oggi non paghi nulla.',
  },
  'homeOffer.terms.trialCancel': 'Disdici in Impostazioni prima della fine della prova e non paghi nulla.',
  'homeOffer.terms.trialCancelAndroid': 'Disdici in Google Play prima della fine della prova e non paghi nulla.',
  'homeOffer.terms.introYear': 'Abbonamento annuale: {introPrice} il primo anno, poi {price} all’anno.',
  'homeOffer.terms.monthly': 'Abbonamento mensile: {price} al mese.',
  'homeOffer.terms.lifetime': 'Un solo pagamento di {price}. Nessun rinnovo.',

  'homeOffer.push.trialEndsTitle': {
    one: 'La tua prova gratuita finisce tra {count} giorno',
    other: 'La tua prova gratuita finisce tra {count} giorni',
  },

  // ── The trial-ending push: value first, the plan's own period ────────────
  // `{period}` is one of the three phrases below, from the product the trial
  // turns into; `{sessions}` and `{minutes}` are `notifications.countSessions`
  // and `notifications.countMinutes`.
  'homeOffer.push.periodMonth': 'al mese',
  'homeOffer.push.periodYear': 'all’anno',
  'homeOffer.push.periodWeek': 'a settimana',
  'homeOffer.push.trialEndsSoFar': 'Finora: {sessions}, {minutes}. Poi {price} {period}; annulli quando vuoi.',
  'homeOffer.push.trialEndsNone': 'Il tuo piano è pronto e ti aspetta. Poi {price} {period}; annulli quando vuoi.',
};
