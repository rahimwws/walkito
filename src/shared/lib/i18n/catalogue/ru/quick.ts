/** Quick-tab strings. Filled per domain; see `../en/core.ts` for the rules. */

export const QUICK_RU = {
  'quick.title': 'Быстро',
  'quick.subtitle': 'Когда нужно прямо сейчас',
  'quick.situations': 'Ситуации',
  'quick.bodyParts': 'Зоны',
  'quick.allMoves': 'Все упражнения',
  'quick.fromPlan': 'Из вашего плана',
  'quick.otherMoves': 'Другие упражнения',
  'quick.showAll': 'Показать все',
  'quick.part.hip': 'Бедро',
  'quick.part.shin': 'Голень',
  'quick.part.knee': 'Колено',
  'quick.exampleDose': 'Пример: {dose}',
  'quick.findSwap': 'Не получается? Найти замену',
  'quick.alternative': 'Возможная замена: {move}',

  'quick.flare.title': 'Болит прямо сейчас',
  'quick.preRun.title': 'Перед пробежкой',
  'quick.postRun.title': 'После пробежки',
  'quick.atWork.title': 'На работе',
  'quick.morning.title': 'Утро до первого шага',

  'quick.flare.cue': 'Мягко. Это облегчение, а не тренировка.',
  'quick.preRun.cue': 'Начните легко. Ускоряйтесь постепенно.',
  'quick.postRun.cue': 'Держите каждую растяжку. Без пружинящих движений.',
  'quick.atWork.cue': 'Обувь снимать не нужно.',
  'quick.morning.cue': 'До того, как стопа коснётся пола. Держите 10 секунд, отпустите, 10 раз на каждую стопу.',

  'quick.seated': 'сидя',
  'quick.standing': 'стоя',
  'quick.inBed': 'в кровати',

  // 11–14 are `many` despite their last digit, which is why 11 минут is right
  // and «11 минута» is the mistake this form exists to prevent.
  'quick.minutes': { one: '{count} минута', few: '{count} минуты', many: '{count} минут' },
  'quick.seconds': { one: '{count} секунда', few: '{count} секунды', many: '{count} секунд' },

  'quick.stepsLabel': 'Движения',
  'quick.positionLabel': 'Положение',

  'quick.start': 'Начать',
  'quick.paused': 'Пока отложите это упражнение. Попробуйте занятие сидя.',
  'quick.switch': 'Смените ногу',
  'quick.done.title': 'Готово.',
  'quick.done.body': {
    one: '{count} минута для стоп.',
    few: '{count} минуты для стоп.',
    many: '{count} минут для стоп.',
  },
  'quick.close': 'Закрыть',

  'quick.flare.ask': 'Насколько болит сейчас?',
  'quick.flare.skip': 'Не сейчас',

  'quick.locked': 'По подписке',
  'quick.lockedHint': 'Входит в программу',

  'quick.kicker': 'Комплекс',
  'quick.whyTitle': 'Зачем это',
  'quick.flare.why':
    'Три движения сидя, которые почти не нагружают больное место. Прокатка и мягкая растяжка снимают напряжение, а вес при этом не ложится на стопу.',
  'quick.preRun.why': 'Разомните голеностопы, колени и бёдра перед бегом.',
  'quick.postRun.why':
    'После пробежки икры и подошва зажимаются. Медленная растяжка с удержанием, пока мышцы ещё тёплые, помогает им успокоиться.',
  'quick.atWork.why': 'Разомните стопы и голеностопы, не снимая обуви.',
  'quick.morning.why':
    'Первые шаги за день часто самые трудные. Растяжка подошвы до того, как встать, даёт ей мягкое начало.',
  'quick.moves': {
    one: '{count} движение',
    few: '{count} движения',
    many: '{count} движений',
  },
  'quick.minutesSeconds': '{minutes} мин {seconds} с',
  'quick.stepSwitch': '{duration}, на середине смените ногу',
  'quick.startDuration': 'Начать · {duration}',
};
