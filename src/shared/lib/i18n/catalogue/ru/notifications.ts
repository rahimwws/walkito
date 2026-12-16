/**
 * Notifications, Russian.
 *
 * Warm but respectful — «вы» throughout, the same register as `core.ts`. A
 * lock-screen line that switches to «ты» would read as a different app from the
 * one the user agreed to hear from.
 *
 * The plural entries here are the reason this catalogue is shaped the way it
 * is. Minutes run 3, 5 and 7, so a set missing `few` renders "3 минут" on two
 * days out of three; asymmetry runs are never fewer than three days; and the
 * streak row reaches 21 and 22, which take `one` and `few` again after fifteen
 * days of `many`.
 *
 * `{steps}` is a number already grouped for the locale, while `count` is the
 * same number raw — that pair is what makes "14 201 шаг" and "14 205 шагов"
 * both come out right.
 *
 * `{block}` arrives in English: block names live in `@/entities/program` and
 * are not translated anywhere yet.
 */

export const NOTIFICATIONS_RU = {
  // ── What kind of day it is ───────────────────────────────────────────────
  // Whole noun phrases, because "{kind} work" has no Russian shape — the noun
  // has to carry the case itself.
  /** Android's name for the app's notification channel, shown in system settings. */
  'notifications.channelName': 'Напоминания',
  'notifications.kindStrength': 'Силовая работа',
  'notifications.kindMobility': 'Работа на подвижность',
  'notifications.kindBalance': 'Работа на баланс',
  'notifications.kindRecovery': 'Восстановление',
  'notifications.kindFoot': 'Работа со стопой',

  // ── The morning nudge ────────────────────────────────────────────────────
  /** The morning reminder, in the words of the intention signed in onboarding. */
  'notifications.morningIntention': 'Проснувшись, ещё до того как встать, сделайте растяжку стопы.',
  'notifications.sessionStrength': {
    one: 'Сегодня сила стопы. {count} минута.',
    few: 'Сегодня сила стопы. {count} минуты.',
    many: 'Сегодня сила стопы. {count} минут.',
  },
  'notifications.sessionDay': {
    one: 'День {day}. {kind}. {count} минута.',
    few: 'День {day}. {kind}. {count} минуты.',
    many: 'День {day}. {kind}. {count} минут.',
  },
  'notifications.sessionShort': {
    one: 'Сегодня короткое занятие - {count} минута, сидя.',
    few: 'Сегодня короткое занятие - {count} минуты, сидя.',
    many: 'Сегодня короткое занятие - {count} минут, сидя.',
  },
  'notifications.sessionBackTo': {
    one: 'Сегодня {count} минута - ещё шаг {backTo}.',
    few: 'Сегодня {count} минуты - ещё шаг {backTo}.',
    many: 'Сегодня {count} минут - ещё шаг {backTo}.',
  },
  'notifications.sessionCalves': {
    one: '{count} минута. Сегодня всё про икры.',
    few: '{count} минуты. Сегодня всё про икры.',
    many: '{count} минут. Сегодня всё про икры.',
  },
  'notifications.sessionMobility': 'Сегодня подвижность. Ничего тяжёлого.',

  // ── Maintenance ──────────────────────────────────────────────────────────
  'notifications.maintenanceDay': {
    one: 'День поддержки. {count} минута.',
    few: 'День поддержки. {count} минуты.',
    many: 'День поддержки. {count} минут.',
  },
  'notifications.maintenanceCheckpoint':
    'Ежемесячная проверка. Посмотрим, что ничего не откатилось.',
  'notifications.maintenanceFourWeeks': 'Уже четыре недели держим уровень. В этом и смысл.',

  // ── The morning after a bad day ──────────────────────────────────────────
  // Ни одного восклицательного знака и ни одной похвалы: вчера человеку было
  // плохо, и бодрый тон здесь означал бы, что приложение ему не верит.
  'notifications.flareCheckIn': 'Вчера было тяжело. Отметьтесь, когда встанете - если всё ещё плохо, сегодня будет коротко и сидя.',

  // ── A big day on their feet ──────────────────────────────────────────────
  'notifications.loadSteps': {
    one: '{steps} шаг вчера - на {percent}% больше обычного. Сегодня восстановление.',
    few: '{steps} шага вчера - на {percent}% больше обычного. Сегодня восстановление.',
    many: '{steps} шагов вчера - на {percent}% больше обычного. Сегодня восстановление.',
  },
  'notifications.loadBigDay': 'Вчера вы много были на ногах. План подстроился.',
  'notifications.loadBackOff': 'Вчера было долго. Сегодня план сбавляет.',

  // ── Проверка по шагам ────────────────────────────────────────────────────
  'notifications.stepsCheck': {
    one: 'Сегодня уже {steps} шаг - долгий день на ногах. Как пятка?',
    few: 'Сегодня уже {steps} шага - долгий день на ногах. Как пятка?',
    many: 'Сегодня уже {steps} шагов - долгий день на ногах. Как пятка?',
  },

  // ── Something changed in how they walk ───────────────────────────────────
  // Только изменение относительно собственной нормы человека. Никакой хромоты,
  // никаких компенсаций, никакого риска травмы и никаких сравнений с другими.
  'notifications.gaitUneven': {
    one: 'Ваши шаги неровные уже {count} день.',
    few: 'Ваши шаги неровные уже {count} дня.',
    many: 'Ваши шаги неровные уже {count} дней.',
  },
  'notifications.gaitChanged': 'На этой неделе что-то изменилось в вашей походке.',

  // ── Retest ───────────────────────────────────────────────────────────────
  'notifications.retestTwoWeeks': 'Две недели. Пора посмотреть, что сдвинулось. 3 теста, 4 минуты.',
  'notifications.retestCheckpoint': 'Сегодня замеры. Тренироваться не нужно - только три теста.',
  'notifications.retestDay': 'День {day}. Посмотрим, работает ли это.',
  'notifications.retestFollowUp': 'Тесты всё ещё ждут. Четыре минуты.',

  // ── A new block opens ────────────────────────────────────────────────────
  'notifications.blockNew': 'Сегодня новая неделя. Цель: {block}.',
  'notifications.blockLoadUp': 'На этой неделе работаем над целью «{block}».',
  'notifications.blockOpens': 'Новая неделя. Главное в ней - {block}.',

  // ── The plan changed, and why ────────────────────────────────────────────
  'notifications.planFlare': 'На этой неделе боль выросла, поэтому сегодня на ступень легче.',
  'notifications.planSpike': 'Вчера был большой день. Сегодня начинаем полегче.',
  'notifications.planHeavyDay': 'Вчера вы долго были на ногах. Сегодня меняем на восстановление.',
  'notifications.planReturn': 'Пять дней перерыва. Сегодня начинаем на ступень легче.',
  'notifications.planBackUp': 'Больше не болит - сегодня нагрузка возвращается.',

  // ── Evening check-in ─────────────────────────────────────────────────────
  'notifications.checkinHow': 'Как стопа сегодня?',
  'notifications.checkinOneTap': 'Одно касание перед сном - как ощущалось?',
  'notifications.checkinLog': 'Отметьте сегодня - и план будет знать, что делать завтра.',

  // ── Streak ───────────────────────────────────────────────────────────────
  // Обе строки говорят, что касание сохраняет, и ни одна — что можно потерять.
  'notifications.streakKeep': {
    one: 'Одно касание сохраняет {count} день.',
    few: 'Одно касание сохраняет {count} дня.',
    many: 'Одно касание сохраняет {count} дней.',
  },
  'notifications.streakTap': {
    one: '{count} день. Одно касание.',
    few: '{count} дня. Одно касание.',
    many: '{count} дней. Одно касание.',
  },

  // ── Win-back ─────────────────────────────────────────────────────────────
  'notifications.winbackDay3': 'День {day} на месте, когда захотите.',
  'notifications.winbackDay10': 'План идёт по датам, а не по посещаемости. Сегодня день {day}.',
  'notifications.winbackDay30': 'Мы здесь, если стопа снова даст о себе знать.',

  // ── Leaving the offer ────────────────────────────────────────────────────
  'notifications.offerWaitNamed': '{name}, подождите - скидка {percent}% на первый год',
  'notifications.offerWait': 'Подождите - скидка {percent}% на первый год',
  'notifications.offerWaitBody': 'Годовая подписка ждёт вас по сниженной цене. Нажмите, чтобы посмотреть.',
  // The morning after the first session, for somebody who left the paywall.
  'notifications.nextDay': 'День {day} готов',
  'notifications.nextDayNamed': '{name}, День {day} готов',
  'notifications.nextDayBody': 'День 1 позади. Следующий займёт несколько минут.',
  // The Day 1 reminder, for somebody who left the paywall. See `en`.
  'notifications.dayOneReady': 'Как сегодня ваши стопы?',
  'notifications.dayOneReadyNamed': '{name}, как сегодня ваши стопы?',
  'notifications.dayOneReadyBody': 'Выберите короткое занятие.',
  'notifications.dayOneStill': 'Уделите минутку стопам?',
  'notifications.dayOneStillNamed': '{name}, уделите минутку стопам?',
  'notifications.dayOneStillBody': 'Несколько минут, когда вам удобно.',
  // ── Programme expiry ─────────────────────────────────────────────────────
  'notifications.expiryTitle': 'Пропуск на 3 месяца закончится через неделю',
  'notifications.expiryBody': 'Ваш прогресс останется в любом случае.',

  // ── The first week: one push a day, each with its own reason ──────────────
  // See `trial-week.ts`. `{move}` is a move's name as the plan gives it, `{email}`
  // the support address. The plain note is the only one that speaks as people.
  'notifications.trialReadyTitle': 'День {day} готов',
  'notifications.trialReadyBody': {
    one: '{count} минута, начнём с «{move}».',
    few: '{count} минуты, начнём с «{move}».',
    many: '{count} минут, начнём с «{move}».',
  },
  'notifications.trialNewTitle': 'Новое сегодня: {move}',
  'notifications.trialNewBody': {
    one: 'Одно новое упражнение. Всего {count} минута.',
    few: 'Одно новое упражнение. Всего {count} минуты.',
    many: 'Одно новое упражнение. Всего {count} минут.',
  },
  'notifications.trialCheckTitle': {
    one: 'Ваша первая проверка стоп через {count} день',
    few: 'Ваша первая проверка стоп через {count} дня',
    many: 'Ваша первая проверка стоп через {count} дней',
  },
  'notifications.trialCheckTodayTitle': 'Ваша первая проверка стоп сегодня',
  'notifications.trialCheckBody': 'Три коротких теста дадут точку отсчёта. {date} сравним утренние отметки.',
  'notifications.trialNoteTitle': 'Записка от Rahim и Rahman',
  'notifications.trialNoteBody': 'Мы делаем Walkito. Если что-то в первые дни непонятно или болит, напишите на {email}. Мы читаем каждое письмо.',
  'notifications.trialScoreTitle': 'Как дались первые шаги сегодня?',
  'notifications.trialScoreBody': 'Ответьте одним нажатием. Упражнения — по желанию.',
  'notifications.trialProgressTitle': 'Ваша первая неделя',
  'notifications.trialProgressBody': 'Пока: {sessions}, {minutes}.',
  'notifications.trialWeekInTitle': 'День {day}: прошла неделя',
  'notifications.trialRestTitle': 'День {day} - день отдыха',
  'notifications.trialRestBody': 'Сегодня ничего делать не нужно. Следующее занятие будет готово, когда вы захотите.',
  'notifications.trialPlainBody': 'Несколько минут, когда вам удобно.',
  'notifications.countSessions': {
    one: '{count} занятие',
    few: '{count} занятия',
    many: '{count} занятий',
  },
  'notifications.countMinutes': {
    one: '{count} минута',
    few: '{count} минуты',
    many: '{count} минут',
  },

  // ── Reminders refused at the system: Home's one-line banner ───────────────
  'notifications.offBanner': 'Напоминания выключены',
  'notifications.offBannerTurnOn': 'Включить',
  'notifications.offBannerDismiss': 'Закрыть',
};
