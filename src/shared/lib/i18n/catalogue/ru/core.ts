/**
 * Russian.
 *
 * Typed as `CatalogueFor<'ru'>`, which is what enforces the two things a
 * translator forgets: every key present, and every plural entry carrying its
 * `few` form. Omitting `few` is a compile error here — it is the form that
 * covers 2, 3, 4, 22, 23, 24, and without it the app renders "2 дней".
 *
 * Sentences are rewritten rather than transposed. `streak.title` is the
 * clearest case: English's "3-day streak" has no Russian word order, so the
 * idiom Russians actually use for a streak — "{count} дней подряд", days in a
 * row — is what is written, and the fact that it shares no structure with the
 * English is the point of holding whole templates per language.
 */
export const CORE_RU = {
  // ── Language picker ──────────────────────────────────────────────────────
  'language.title': 'Язык',
  'language.system': 'Системный',
  'language.systemHint': 'Как на устройстве - {language}',
  'language.deviceHint': 'Как на устройстве — {language}',
  'language.note': 'Выбор сохранится на этом устройстве.',
  'language.a11yLabel': 'Язык, {language}',
  'language.a11yHint': 'Меняет язык приложения',

  'error.title': 'Что-то пошло не так',
  'error.body': 'Ваш план и прогресс на месте. Попробуйте ещё раз.',
  'error.retry': 'Попробовать ещё раз',

  // ── Settings ─────────────────────────────────────────────────────────────
  'settings.title': 'Настройки',
  'settings.appearance.title': 'Оформление',
  'settings.appearance.system': 'Системное',
  'settings.appearance.light': 'Светлое',
  'settings.appearance.dark': 'Тёмное',
  'settings.appearance.restart': 'Walkito перезапустится, чтобы сменить его.',
  'settings.terms': 'Условия использования',
  'settings.privacy': 'Политика конфиденциальности',
  'settings.unpublished': 'Ещё не опубликовано',
  'settings.email.section': 'Письма',
  'settings.email.address': 'Приходят на {email}',
  'settings.email.none': 'Адреса электронной почты пока нет.',
  'settings.email.unavailable': 'Не удалось загрузить настройки писем. Попробуйте, когда будет интернет.',
  'settings.email.tips': 'Советы и напоминания',
  'settings.email.weekly': 'Итоги недели',
  'settings.email.unsubscribeAll': 'Отписаться от всех писем',
  'settings.email.unsubscribed': 'Писем не будет. Включите любой переключатель, чтобы вернуть их.',
  'settings.write': 'Написать Рахиму',
  'settings.writeSubject': 'Walkito',
  'splash.wordmark': 'Walkito',
  'settings.writeBody': '\n\n\n-\nWalkito {version} · {platform}\nID {id}',
  'settings.planSection': 'Ваш план',
  'settings.outcome': 'Ваша цель',
  'settings.outcome.painfree': 'Меньше боли',
  'settings.outcome.flat_feet': 'Крепкие своды стоп',
  'settings.outcome.stronger': 'Сильные ноги',
  'settings.outcome.injury_free': 'Крепкие ноги',
  'settings.outcome.stable_ankles': 'Устойчивый голеностоп',
  'settings.outcome.jump_higher': 'Прыгать выше',
  'settings.outcome.race_ready': 'К забегу',
  'settings.outcome.all_day': 'Весь день на ногах',
  'settings.outcome.comeback': 'После травмы',
  'settings.outcome.steady': 'Уверенный шаг',
  'settings.daysPerWeek': 'Дней в неделю',
  'settings.minutesPerDay': 'Минут в день',
  'settings.whichFoot': 'Какая стопа',
  'settings.footLeft': 'Левая',
  'settings.footRight': 'Правая',
  'settings.footBoth': 'Обе',
  'settings.whereItHurts': 'Где болит',
  'settings.whereItHurtsNone': 'Ничего не отмечено',
  'settings.sound.title': 'Звуки во время тренировки',
  'settings.sound.tempo': 'Звук во время тренировки',
  'settings.sound.voice': 'Голосовой счёт',
  'settings.health.ios': 'Apple Здоровье',
  'settings.health.android': 'Health Connect',
  'settings.health.stepsAndStand': 'Walkito получает данные о ваших шагах и времени на ногах, а в «Здоровье» сохраняет завершённые занятия.',
  'settings.health.steps': 'Walkito читает данные о шагах и сохраняет ваши завершённые занятия.',
  'settings.health.manageIos': 'Чтобы изменить доступ, откройте «Здоровье» → «Профиль» → «Приложения» → Walkito.',
  'settings.health.manageAndroid': 'Чтобы изменить доступ, откройте Health Connect → «Разрешения приложений» → Walkito.',
  'settings.notifications.title': 'Уведомления',
  'settings.notifications.blocked': 'На устройстве отключены уведомления. Ваши настройки сохранятся.',
  'settings.notifications.morning': 'Утро в постели',
  'settings.notifications.tomorrow': 'Один раз, завтра',
  'settings.notifications.once': 'Один раз, {date}',
  'settings.notifications.plan': 'Напоминание о плане',
  'settings.notifications.offers': 'Акции и скидки',
  'settings.equipment': 'Что есть дома',
  'settings.equipment.step': 'Ступенька',
  'settings.equipment.band': 'Эспандер-лента',
  'settings.equipment.towel': 'Полотенце',
  'settings.equipment.pillow': 'Подушка',
  'settings.equipment.ball': 'Массажный мяч',
  'settings.account.saveTitle': 'Сохраните прогресс',
  'settings.account.saveBody': 'Войдите через Apple, и план, отметки и тесты вернутся на новом телефоне или после переустановки.',
  'settings.account.saveBodyGoogle': 'Войдите через Google, и план, отметки и тесты вернутся на новом телефоне или после переустановки.',
  'settings.account.title': 'Аккаунт',
  'settings.account.signedIn': 'Вход выполнен',
  'settings.subscription.active': 'Доступ активен',
  'settings.subscription.free': 'Бесплатный доступ',
  'settings.subscription.expired': 'Срок доступа истёк',
  'settings.subscription.restored': 'Покупки восстановлены.',
  'settings.lastSync': 'Последняя синхронизация: {time}',
  'settings.lastSyncNever': 'Ещё не синхронизировано',
  'settings.reminder': 'Время напоминания',
  'settings.disclaimer': 'Walkito не является медицинским изделием и не диагностирует, не лечит, не излечивает и не предотвращает никакие заболевания. Если боль острая, усиливается или сопровождается отёком, онемением или температурой, остановитесь и обратитесь к врачу.',

  // ── Streak ───────────────────────────────────────────────────────────────
  'streak.title': {
    one: '{count} день подряд',
    few: '{count} дня подряд',
    many: '{count} дней подряд',
  },
  'streak.rule':
    'День засчитан, если вы отметили боль, провели занятие или прошли комплекс из библиотеки. В день отдыха достаточно отметить боль.',
  'streak.total': {
    one: 'Всего {count} день.',
    few: 'Всего {count} дня.',
    many: 'Всего {count} дней.',
  },
  'streak.dismiss': 'Понятно',
  'streak.dayCount': {
    one: '{count} день',
    few: '{count} дня',
    many: '{count} дней',
  },
  'streak.tileA11y': '{label}, {days}',

  // ── Session player ───────────────────────────────────────────────────────
  'session.day': 'День {day}',
  // Abbreviated, so all three forms are the same word — but still a plural
  // entry, because the type forbids flattening one and the abbreviation is a
  // Russian decision rather than a shared fact.
  'session.minutes': { one: '{count} мин', few: '{count} мин', many: '{count} мин' },
  'session.moveCount': {
    one: '{count} упражнение',
    few: '{count} упражнения',
    many: '{count} упражнений',
  },
  'session.secondsLeftA11y': {
    one: 'осталась {count} секунда',
    few: 'осталось {count} секунды',
    many: 'осталось {count} секунд',
  },

  // ── Referral / gift sheet ────────────────────────────────────────────────
  'gift.title': 'Пригласить друга',
  'gift.blurb': 'Поделитесь кодом. Друг, который присоединится по нему, получит скидку {percent}% на годовую подписку.',
  'gift.unavailable': 'В этой сборке приглашения недоступны.',
  'gift.shareMessage': 'Введите мой код {code} в Walkito - и получите скидку {percent}% на годовую подписку.',
  'gift.share': 'Поделиться кодом',
  'gift.shared': 'Скопировано',
  'gift.copy': 'Просто скопировать',
  'gift.copied': 'Скопировано в буфер',
  'gift.copyA11y': 'Скопировать код {code}',
  'gift.dismiss': 'Может быть позже',
  'gift.openA11y': 'Забрать подарок',
  'gift.capsule': 'Подарок',

  // ── Waits ──────────────────────────────────────────────────────────────────
  // Сокращения не склоняются, поэтому и не множественные формы: «через 2 ч
  // 5 мин» и «2 ч 5 мин» пишутся одинаково.
  'time.hoursMinutes': '{hours} ч {minutes} мин',
  'time.minutes': '{count} мин',
  'time.underMinute': '<1 мин',

  // ── The next session ───────────────────────────────────────────────────────
  'nextSession.in': 'Следующее занятие через {time}',
  // После двоеточия день недели стоит в именительном падеже: «понедельник».
  'nextSession.on': 'Следующее занятие: {day}',

  // ── Dock / cards ───────────────────────────────────────────────────────────
  'dock.startWorkout': 'Начать занятие',
  'card.dailyGoal': 'Цель на день',
  'card.getStarted': 'Начать',
  'card.last7Days': 'Последние 7 дней',
  'band.excellent': 'Отлично',
  'band.strong': 'Хорошо',
  'band.steady': 'Стабильно',
  'band.building': 'Набираем форму',

  // ── Quick actions (long-press the app icon) ────────────────────────────────
  'purchase.unavailable': 'Этот план сейчас недоступен.',

  'quick.deleteTitle': '{name}, стоп.',
  'quick.deleteBody': 'Собираюсь удалить приложение.\n\nЧто меня оттолкнуло:\n\n',
  'quick.deleteSubject': 'Перед тем как удалить Walkito',
  'quick.talkSubject': 'Что-то не так в Walkito',
  'quick.talkBody': 'Здравствуйте -\n\nЧто происходит:\n\n',
  'quick.deleteSubtitle': 'Удаляете? Расскажите, что не сработало.',

  // ── Tab bar ──────────────────────────────────────────────────────────────
  'tabs.today': 'Сегодня',
  'tabs.plan': 'План',
  'tabs.exercises': 'Упражнения',
  'tabs.progress': 'Прогресс',


  // ── Account / sign-in errors ───────────────────────────────────────────────
  'auth.noServer': 'В этой сборке нет сервера аккаунтов.',
  'auth.missingFields': 'Введите и почту, и пароль.',
  'auth.invalidCredentials': 'Почта и пароль не совпадают.',
  'auth.notConfirmed':
    'Аккаунт ещё не подтверждён. Подтвердите адрес почты и попробуйте снова.',
  'auth.banned': 'Этот аккаунт отключён.',
  'auth.providerDisabled': 'Вход по почте в этом приложении выключен.',
  'auth.rateLimited': 'Слишком много попыток. Подождите минуту и попробуйте снова.',
  'auth.badEmail': 'Это не похоже на адрес почты.',
  'auth.noAccount': 'Аккаунт не вернулся.',
  'auth.generic': 'Не получилось.',
  'auth.unreachable': 'Сервер недоступен.',
  'auth.badCode': 'Код не подошёл. Проверьте его или отправьте новый.',
  'auth.codeRateLimited': 'Код только что отправлен. Подождите минуту, прежде чем просить новый.',
  'auth.emailUndeliverable': 'Сейчас не получилось отправить письмо. Попробуйте чуть позже.',
  'auth.noAccountForEmail': 'Аккаунта с этой почтой нет.',

  // ── Maintenance and regression ───────────────────────────────────────────
  'maintenance.throughNamed': '{name}, вы прошли программу.',
  'maintenance.through': 'Вы прошли программу.',
  'maintenance.calfGain': '{opening} Подъёмы на носки: ↗ с {before} до {after}.',
  'maintenance.relapse': 'Боль в пятке часто держится или возвращается: примерно у половины людей симптомы есть и через пять лет.',
  'maintenance.staying': 'Два занятия в неделю помогают сохранить результат.',
  'maintenance.regression': 'Показатели просели. Повторить неделю с фокусом «{block}»?',

  // ── Block names ──────────────────────────────────────────────────────────
  // Отглагольные существительные, а не императивы: это названия этапов плана,
  // а не команды пользователю.
  'block.settle': 'Успокоение',
  'block.strengthen': 'Укрепление',
  'block.load': 'Нагрузка',
  'block.build': 'Рост',
  'block.control': 'Контроль',
  'block.sustain': 'Поддержание',

  // ── Common ───────────────────────────────────────────────────────────────
  'common.back': 'Назад',
  'common.close': 'Закрыть',
  'common.profile': 'Профиль',
  'common.done': 'Готово',
  'common.cancel': 'Отмена',
};
