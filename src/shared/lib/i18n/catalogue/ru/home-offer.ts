/** Home offer: the one-time trial, the comeback and the plans after the paywall's "Not now", and their pushes. Filled per domain; see
 * `../en/home-offer.ts` for the rules (no prices, `**…**` marks the heavier words, "Walkito" stays as it is). */

export const HOME_OFFER_RU = {
  'homeOffer.trial.title': 'Постойте, это разовое предложение',
  'homeOffer.trial.bodyWeek': '**Walkito на год**, и **первая неделя бесплатно**.',
  'homeOffer.trial.bodyWeeks': {
    one: '**Walkito на год**, и **первая {count} неделя бесплатно**.',
    few: '**Walkito на год**, и **первые {count} недели бесплатно**.',
    many: '**Walkito на год**, и **первые {count} недель бесплатно**.',
  },
  'homeOffer.trial.bodyDays': {
    one: '**Walkito на год**, и **первый {count} день бесплатно**.',
    few: '**Walkito на год**, и **первые {count} дня бесплатно**.',
    many: '**Walkito на год**, и **первые {count} дней бесплатно**.',
  },
  'homeOffer.trial.bodyMonths': {
    one: '**Walkito на год**, и **первый {count} месяц бесплатно**.',
    few: '**Walkito на год**, и **первые {count} месяца бесплатно**.',
    many: '**Walkito на год**, и **первые {count} месяцев бесплатно**.',
  },
  'homeOffer.trial.ctaDays': {
    one: 'Попробовать {count} день бесплатно',
    few: 'Попробовать {count} дня бесплатно',
    many: 'Попробовать {count} дней бесплатно',
  },
  'homeOffer.trial.ctaMonths': {
    one: 'Попробовать {count} месяц бесплатно',
    few: 'Попробовать {count} месяца бесплатно',
    many: 'Попробовать {count} месяцев бесплатно',
  },
  'homeOffer.trial.reminder': {
    one: 'Мы напомним за {count} день до конца пробного периода.',
    few: 'Мы напомним за {count} дня до конца пробного периода.',
    many: 'Мы напомним за {count} дней до конца пробного периода.',
  },

  'homeOffer.comeback.title': 'Ограниченное предложение',
  'homeOffer.comeback.endsIn': 'Закончится через {time}',
  'homeOffer.comeback.bodyBoth': 'Оставьте **Walkito** себе как удобно: **год дешевле** или **навсегда**.',
  'homeOffer.comeback.bodyYear': '**Год с Walkito** по сниженной цене. Предложение действует недолго.',
  'homeOffer.comeback.bodyLifetime': '**Walkito навсегда** за один платёж. Предложение действует недолго.',
  'homeOffer.comeback.cta': 'Забрать предложение',

  'homeOffer.card.off': 'Скидка {percent}%',
  'homeOffer.card.onlyOnce': 'Только один раз',
  'homeOffer.card.wasNow': 'Было {was}, теперь {now}',
  'homeOffer.card.perMonthFirstYear': 'Это {price} в месяц в первый год',
  'homeOffer.card.perMonth': 'Это {price} в месяц',
  'homeOffer.card.lifetime': 'Один платёж, и доступ ваш навсегда',

  'homeOffer.standard.title': 'Продолжайте с Walkito',
  'homeOffer.standard.body': 'Ваш план, все занятия и все замеры. **Выберите, как вам удобнее.**',
  'homeOffer.standard.cta': 'Продолжить',

  'homeOffer.plan.yearly': 'На год',
  'homeOffer.plan.monthly': 'На месяц',
  'homeOffer.plan.weekly': 'На неделю',
  'homeOffer.plan.lifetime': 'Навсегда',
  'homeOffer.tab.year': 'Год',
  'homeOffer.tab.month': 'Месяц',
  'homeOffer.tab.week': 'Неделя',
  'homeOffer.tab.lifetime': 'Навсегда',

  'homeOffer.price.perYear': '{price}/год',
  'homeOffer.price.perMonth': '{price}/мес',
  'homeOffer.price.perWeek': '{price}/нед',
  'homeOffer.price.once': '{price} один раз',
  'homeOffer.price.firstYear': '{price} за первый год',
  'homeOffer.price.lifetimeNote': 'Один платёж, и доступ ваш навсегда. Ничего не продлевается.',

  'homeOffer.badge.freeDays': {
    one: '{count} день бесплатно',
    few: '{count} дня бесплатно',
    many: '{count} дней бесплатно',
  },
  'homeOffer.badge.freeWeeks': {
    one: '{count} неделя бесплатно',
    few: '{count} недели бесплатно',
    many: '{count} недель бесплатно',
  },
  'homeOffer.badge.freeMonths': {
    one: '{count} месяц бесплатно',
    few: '{count} месяца бесплатно',
    many: '{count} месяцев бесплатно',
  },
  'homeOffer.badge.save': 'Выгода {percent}%',

  'homeOffer.terms.trialDays': {
    one: 'Бесплатно {count} день, затем {price} в год. Сегодня ничего не списывается.',
    few: 'Бесплатно {count} дня, затем {price} в год. Сегодня ничего не списывается.',
    many: 'Бесплатно {count} дней, затем {price} в год. Сегодня ничего не списывается.',
  },
  'homeOffer.terms.trialMonths': {
    one: 'Бесплатно {count} месяц, затем {price} в год. Сегодня ничего не списывается.',
    few: 'Бесплатно {count} месяца, затем {price} в год. Сегодня ничего не списывается.',
    many: 'Бесплатно {count} месяцев, затем {price} в год. Сегодня ничего не списывается.',
  },
  'homeOffer.terms.trialCancel': 'Отмените в Настройках до конца пробного периода, и вы ничего не заплатите.',
  'homeOffer.terms.trialCancelAndroid': 'Отмените в Google Play до конца пробного периода, и вы ничего не заплатите.',
  'homeOffer.terms.introYear': 'Подписка на год: {introPrice} за первый год, затем {price} в год.',
  'homeOffer.terms.monthly': 'Подписка на месяц: {price} в месяц.',
  'homeOffer.terms.lifetime': 'Один платёж {price}. Ничего не продлевается.',

  'homeOffer.push.trialEndsTitle': {
    one: 'Пробный период закончится через {count} день',
    few: 'Пробный период закончится через {count} дня',
    many: 'Пробный период закончится через {count} дней',
  },

  // ── The trial-ending push: value first, the plan's own period ────────────
  // `{period}` is one of the three phrases below, from the product the trial
  // turns into; `{sessions}` and `{minutes}` are `notifications.countSessions`
  // and `notifications.countMinutes`.
  'homeOffer.push.periodMonth': 'в месяц',
  'homeOffer.push.periodYear': 'в год',
  'homeOffer.push.periodWeek': 'в неделю',
  'homeOffer.push.trialEndsSoFar': 'Пока: {sessions}, {minutes}. Затем {price} {period}; отменить можно в любой момент.',
  'homeOffer.push.trialEndsNone': 'Ваш план готов и ждёт вас. Затем {price} {period}; отменить можно в любой момент.',
};
