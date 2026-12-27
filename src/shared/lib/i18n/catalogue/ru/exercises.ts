/**
 * The exercise catalogue, in Russian.
 *
 * Anatomy uses the terms a Russian physiotherapist writes on a programme
 * sheet, not calques of the English:
 *
 * - plantar fascia → подошвенная фасция (фасция alone once the app's subject
 *   is established; апоневроз is the anatomy-textbook register and is not what
 *   a clinician says to a patient)
 * - arch → свод стопы
 * - gastrocnemius → икроножная мышца, soleus → камбаловидная мышца
 * - ball of the foot → подушечка стопы
 * - **ankle → голеностоп**, never лодыжка or щиколотка. Those name the
 *   malleolus — the bony bump — and using them for the joint reads as a
 *   translation error to anyone who knows the difference.
 * - the short-foot exercise → «короткая стопа», an established calque in
 *   Russian physio literature and conventionally quoted.
 *
 * Cues are rewritten rather than transposed. They are instructions somebody
 * follows with a foot that hurts, so where the English leans on a pun or an
 * ellipsis — "the arch is cheating", "the lift is not the point" — the Russian
 * says the physical thing plainly and keeps the warmth in the sentence around
 * it. «Вы», throughout: a coach who is encouraging without being familiar.
 */
export const EXERCISES_RU = {
  'exercises.strength.question': '{move}: как ощущения?',
  'exercises.strength.amount': '{sets} × {reps}',
  'exercises.strength.perLeg': '{sets} × {reps} на ногу',
  'exercises.strength.previous': '{amount}, было {last}',
  'exercises.strength.wear': '{dose} · с рюкзаком',
  'exercises.strength.more': '{dose} · добавьте вес в рюкзак',
  'exercises.strength.next': '{move}: {from} → {to} в следующий раз',
  'exercises.strength.backpack': 'С рюкзаком',
  'exercises.strength.heavier': 'Добавьте вес в рюкзак',
  // ── Mobility ─────────────────────────────────────────────────────────────
  'exercises.fasciaStretch.title': 'Растяжка фасции',
  'exercises.fasciaStretch.rationale': 'Первый подход сделайте до того, как встанете на ногу.',
  'exercises.fasciaStretch.cue':
    'Тяните пальцы на себя, пока не почувствуете свод стопы, а не икру.',

  'exercises.calfStretchStraight.title': 'Растяжка икры',
  'exercises.calfStretchStraight.rationale': 'Когда задняя нога прямая, тянется верхняя часть икры.',
  'exercises.calfStretchStraight.cue': 'Направьте носок задней ноги вперёд. Колено прямое, пятка на полу.',

  'exercises.calfStretchBent.title': 'Растяжка камбаловидной мышцы',
  'exercises.calfStretchBent.rationale':
    'Если согнуть оба колена, лучше тянется камбаловидная мышца в глубине икры.',
  'exercises.calfStretchBent.cue':
    'Слегка согните оба колена. Не отрывайте пятки от пола.',

  'exercises.ankleRocks.title': 'Качания у стены',
  'exercises.ankleRocks.rationale': 'Разминка для голеностопа. Остановитесь, если спереди в суставе защемило.',
  'exercises.ankleRocks.cue': 'Пятка передней ноги на полу. Колено движется над вторым пальцем стопы.',

  // ── The loaded work ──────────────────────────────────────────────────────
  'exercises.heelRaiseTowel.title': 'Подъёмы на носки',
  'exercises.heelRaiseTowel.rationale':
    'Полотенце приподнимает пальцы и натягивает подошвенную фасцию. Если пальцам больно, остановитесь. Оставляйте 1–2 повтора в запасе. Когда 12 даются легко, наденьте рюкзак.',
  'exercises.heelRaiseTowel.cue': 'Валик под пальцами, а не под подушечкой стопы.',

  'exercises.heelRaisePlain.title': 'Подъёмы на одной ноге',
  'exercises.heelRaisePlain.rationale':
    'Каждая икра работает отдельно. Оставляйте 1–2 повтора в запасе. Когда 12 даются легко, наденьте рюкзак.',
  'exercises.heelRaisePlain.cue': 'За 3 секунды вверх, 2 секунды наверху, за 3 вниз. Рука на стене для равновесия.',

  // ── Intrinsic foot work ──────────────────────────────────────────────────
  'exercises.shortFootSeated.title': 'Короткая стопа',
  'exercises.shortFootSeated.rationale': 'Свод держат мышцы внутри самой стопы.',
  'exercises.shortFootSeated.cue': 'Не поджимайте пальцы. Подтягивайте подушечку стопы к пятке.',

  'exercises.shortFootDouble.title': 'Короткая стопа стоя',
  'exercises.shortFootDouble.rationale': 'Те же мышцы, только теперь они держат ваш вес.',
  'exercises.shortFootDouble.cue':
    'Пальцы остаются плоскими и вытянутыми. Поднимается только свод.',

  'exercises.shortFootSingle.title': 'Короткая стопа, одна нога',
  'exercises.shortFootSingle.rationale': 'На одной ноге сразу видно, какая сторона слабее.',
  'exercises.shortFootSingle.cue':
    'Большой палец остаётся прижатым. Если он поднимается - свод схитрил.',

  'exercises.toeSpread.title': 'Разведение и прижим пальцев',
  'exercises.toeSpread.rationale': 'Учимся двигать пальцами по отдельности. Если больно или сводит стопу, остановитесь.',
  'exercises.toeSpread.cue': 'Пятки и подушечки стоп на полу. Три средних пальца подняты.',

  'exercises.bandInversion.title': 'Поворот стопы внутрь',
  'exercises.bandInversion.rationale':
    'Поворот стопы внутрь тренирует мышцу, которая проходит под сводом.',
  'exercises.bandInversion.cue':
    'Двигается только стопа против резинки, а не вся нога. Колено остаётся на месте.',

  'exercises.hipAbduction.title': 'Подъём ноги лёжа на боку',
  'exercises.hipAbduction.rationale': 'Когда бедро устойчивее, легче стоять на одной ноге.',
  'exercises.hipAbduction.cue': 'Лягте на бок. Поднимите верхнюю ногу вверх и чуть назад, носок смотрит вперёд.',

  // ── Balance ──────────────────────────────────────────────────────────────
  'exercises.singleLegHold.title': 'Стойка на одной ноге',
  'exercises.singleLegHold.rationale':
    'Стойка на одной ноге - первый тест, который стопа перестаёт проходить.',
  'exercises.singleLegHold.cue': 'Смотрите в одну точку. Пусть стопа покачивается - так и нужно.',

  'exercises.eyesClosedStand.title': 'Стойка с закрытыми глазами',
  'exercises.eyesClosedStand.rationale': 'С закрытыми глазами равновесие держит сама стопа.',
  'exercises.eyesClosedStand.cue': 'Встаньте рядом со стеной. Опереться на неё - нормально.',

  'exercises.heelToeWalk.title': 'Ходьба с пятки на носок',
  'exercises.heelToeWalk.rationale':
    'Перекат с пятки на носок - это свод, который по порядку нагружается и разгружается.',
  'exercises.heelToeWalk.cue':
    'Сначала опускается пятка, затем идёт перекат. Медленно - так, чтобы можно было остановиться на середине шага.',

  // ── What closes a session ────────────────────────────────────────────────
  'exercises.footRoll.title': 'Прокатывание стопы',
  'exercises.footRoll.rationale': 'Несколько минут прокатывания могут на время облегчить подошву.',
  'exercises.footRoll.cue': 'Медленно и с нажимом. Если морщитесь от боли - ослабьте нажим.',

  'exercises.barefootHome.title': 'Босиком дома',
  'exercises.barefootHome.rationale': 'Часы босиком - это часы, которые стопа проводит в работе.',
  'exercises.barefootHome.cue': 'Только дома, на ровном полу, и постепенно. Не пока болит пятка.',

  'exercises.breathingReset.title': 'Дыхательная пауза',
  'exercises.breathingReset.rationale': 'Минута медленного дыхания правильно завершает занятие.',
  'exercises.breathingReset.cue': 'Выдох длиннее вдоха. Вот и всё.',

  // ── The weekly plan's additions ──────────────────────────────────────────
  'exercises.heelRaiseDouble.title': 'Подъёмы на носки на двух ногах',
  'exercises.heelRaiseDouble.rationale': 'Обе стопы делят нагрузку, пока икра просыпается.',
  'exercises.heelRaiseDouble.cue': 'Поднимайтесь прямо вверх над большими пальцами, опускайтесь медленно.',

  'exercises.heelRaiseSeated.title': 'Подъёмы на носки сидя',
  'exercises.heelRaiseSeated.rationale': 'Сидя можно тренировать икры, не поднимая вес тела.',
  'exercises.heelRaiseSeated.cue': 'Держите колени над стопами. Поднимите обе пятки, не поджимая пальцы.',

  'exercises.heelRaiseHold.title': 'Удержание на носках',
  'exercises.heelRaiseHold.rationale': 'Удержание наверху нагружает сухожилие без рывков.',
  'exercises.heelRaiseHold.cue': 'Поднимитесь и замрите наверху - не проседайте.',

  'exercises.bigToeLift.title': 'Подъём большого пальца',
  'exercises.bigToeLift.rationale': 'Учит большой палец двигаться отдельно.',
  'exercises.bigToeLift.cue': 'Поднимайте только большой палец. Остальные четыре лежат на полу.',

  'exercises.towelScrunch.title': 'Собирание полотенца',
  'exercises.towelScrunch.rationale': 'Тренирует хват пальцев. Для самого свода больше даёт «короткая стопа».',
  'exercises.towelScrunch.cue': 'Подтягивайте полотенце пальцами. Пятка остаётся на полу.',

  'exercises.kneeToWall.title': 'Колено к стене',
  'exercises.kneeToWall.rationale': 'Вы учитесь сгибать голеностоп, не отрывая пятку от пола.',
  'exercises.kneeToWall.cue': 'Ведите колено над вторым пальцем стопы. Не достаёте до стены? Подвиньтесь ближе.',

  'exercises.balancePillow.title': 'Баланс на подушке',
  'exercises.balancePillow.rationale': 'Мягкая опора заставляет голеностоп работать на каждом покачивании.',
  'exercises.balancePillow.cue': 'Встаньте рядом со стеной. Колено мягкое, взгляд прямо.',

  'exercises.heelDropStraight.title': 'Опускания пятки',
  'exercises.heelDropStraight.rationale': 'Медленное опускание восстанавливает икру и ахиллово сухожилие.',
  'exercises.heelDropStraight.cue': 'Вверх на двух ногах, вниз медленно на одной. Пятка уходит ниже ступеньки.',

  'exercises.tibialisRaise.title': 'Подъёмы носков',
  'exercises.tibialisRaise.rationale': 'Укрепляет переднюю мышцу голени, которая стабилизирует каждый шаг.',
  'exercises.tibialisRaise.cue': 'Спиной к стене. Поднимайте носки, пятки остаются на полу.',

  'exercises.stepDown.title': 'Шаг вниз',
  'exercises.stepDown.rationale': 'Контролирует колено, чтобы стопа не принимала удар одна.',
  'exercises.stepDown.cue': 'Колено идёт над пальцами. Касайтесь пяткой пола - не падайте.',

  'exercises.soleMassage.title': 'Массаж стопы',
  'exercises.soleMassage.rationale': 'Может облегчить уставшую подошву после долгого дня.',
  'exercises.soleMassage.cue': 'Ведите большими пальцами от пятки к подушечкам стопы. Больно — ослабьте нажим.',

  'exercises.pogoHops.title': 'Пружинящие прыжки',
  'exercises.pogoHops.rationale': 'Учит стопу снова пружинить - только когда боль прошла.',
  'exercises.pogoHops.cue': 'Мелкие быстрые прыжки на жёстких голеностопах. Если болит пятка - остановитесь.',

  'exercises.heelRaiseStep.title': 'Подъём на ступеньке',
  'exercises.heelRaiseStep.rationale':
    'На ступеньке пятка опускается ниже. Если пятка болит сзади или трудно опускаться плавно, занимайтесь на полу. Оставляйте 1–2 повтора в запасе. Когда 12 даются легко, наденьте рюкзак.',
  'exercises.heelRaiseStep.cue': 'Держитесь за перила. Подушечка стопы на ступеньке, вторая нога на весу.',

  'exercises.bigToePress.title': 'Жим большим пальцем',
  'exercises.bigToePress.rationale':
    'Работают мышцы, которые прижимают большие пальцы к полу. Пропустите, если трудно удержать равновесие или болит под большим пальцем.',
  'exercises.bigToePress.cue': 'Не отрывайте пятки и подушечки стоп от пола. Не поджимайте пальцы.',

  'exercises.marchHeelRaise.title': 'Марш с подъёмом колен',
  'exercises.marchHeelRaise.rationale':
    'Разогревает икры и бёдра. Пропустите, если теряете равновесие, болит пятка, ахиллово сухожилие или передняя часть стопы.',
  'exercises.marchHeelRaise.cue': 'Тяните носок поднятой ноги на себя. Опорная нога прямая. Не подпрыгивайте.',

  'exercises.splitSquat.title': 'Выпад на месте',
  'exercises.splitSquat.rationale':
    'Работают бёдра и ягодицы. Пропустите при хромоте, боли в пятке или большом пальце задней ноги. Болит колено? Опускайтесь не так низко. Если боль остаётся, остановитесь.',
  'exercises.splitSquat.cue': 'Не отрывайте пятку передней ноги от пола. Колено направьте вдоль стопы.',

  'exercises.sideHopHold.title': 'Прыжок вбок с паузой',
  'exercises.sideHopHold.rationale':
    'После разминки отработайте приземление на одну ногу. Пропустите при боли, отёке, недавнем растяжении связок или потере равновесия.',
  'exercises.sideHopHold.cue': 'Приземляйтесь на подушечку стопы, затем опускайте пятку. Колено над пальцами.',

  'exercises.starReach.title': 'Касания в три стороны',
  'exercises.starReach.rationale':
    'Тренирует равновесие. Если шатает, держитесь за опору. Пропустите при боли, отёке, недавнем растяжении связок или если стопа подворачивается.',
  'exercises.starReach.cue': 'Вес на опорной ноге. Колено слегка согнуто, пятка на полу.',

  'exercises.splitStep.title': 'Разножка',
  'exercises.splitStep.rationale':
    'После разминки отработайте старт вбок. Не прыгайте на скользком полу, при боли, отёке, недавнем растяжении связок или если стопа подворачивается.',
  'exercises.splitStep.cue': 'Не выпрямляйтесь. Отталкивайтесь сразу при приземлении.',

  // ── The morning stretch ──────────────────────────────────────────────────
  'exercises.morningStretch.copy':
    'Прежде чем встать: потяните пальцы на себя - 10 секунд, 10 раз.',

  // ── Load notes ───────────────────────────────────────────────────────────
  'exercises.loadNote.backpack': 'Когда 12 повторов будут даваться легко, наденьте рюкзак.',
  'exercises.loadNote.heavier': 'Остановитесь, когда в запасе останется ещё один-два повтора.',
  'exercises.loadNote.towelOff':
    'Полотенце убираем. Только свой вес. Этот вариант останется с вами.',

  // ── Categories ───────────────────────────────────────────────────────────
  // «Тренировка» rather than «Сила»: the bucket holds balance and intrinsic
  // foot work alongside the loaded lifts, and calling a one-legged stand
  // "strength" would be naming it wrong to sound tidier.
  'exercises.category.fitness': 'Тренировка',
  'exercises.category.mobility': 'Подвижность',
  'exercises.category.recovery': 'Восстановление',
  'exercises.category.habit': 'Привычка',

  // ── Dose ─────────────────────────────────────────────────────────────────
  // Seconds are «с» with a space, which is the Russian convention and not the
  // English "30s" with the letter pushed against the digit.
  'exercises.dose.setsReps': '{sets} × {reps}',
  'exercises.dose.setsHold': '{sets} × {seconds} с',
  'exercises.dose.hold': '{seconds} с',
  'exercises.dose.holdMinutes': '{minutes} мин',
  'exercises.dose.sets': {
    one: '{count} подход',
    few: '{count} подхода',
    many: '{count} подходов',
  },
  'exercises.dose.bothFeet': '{dose} · на обе стопы',
  'exercises.dose.reps': {
    one: '{count} повтор',
    few: '{count} повтора',
    many: '{count} повторов',
  },
  'exercises.dose.holds': {
    one: '{count} удержание на {seconds} с',
    few: '{count} удержания по {seconds} с',
    many: '{count} удержаний по {seconds} с',
  },
  'exercises.dose.inSets': '{sets} × {amount}',
  'exercises.dose.eachFoot': '{dose} · на каждую стопу',
  'exercises.dose.landings': '{sets} × {each} приземления в каждую сторону',
  'exercises.dose.starts': '{sets} × {reps} старта',
  'exercises.dose.starRounds': '{rounds} круга',
  'exercises.dose.eachLeg': '{dose} · на каждой ноге',
  'exercises.dose.eachSide': '{dose} · на каждую сторону',
  // BEGIN step cues (generated from the photo manifest; see scripts/exercise-photos.mjs)
  'exercises.stepLabel': 'Шаг {n} из {total}',
  'exercises.calfStretchStraight.step1': 'Встаньте лицом к стене, руки на стене.',
  'exercises.calfStretchStraight.step2': 'Сделайте шаг одной ногой назад.',
  'exercises.calfStretchStraight.step3': 'Задняя нога прямая, пятка на полу. Наклонитесь вперёд.',
  'exercises.ankleRocks.step1': 'Встаньте лицом к стене. Сделайте небольшой шаг вперёд.',
  'exercises.ankleRocks.step2': 'Плавно подайте колено передней ноги к стене.',
  'exercises.ankleRocks.step3': 'Вернитесь и повторите. Затем поменяйте ноги.',
  'exercises.balancePillow.step1': 'Встаньте на подушку рядом со стеной.',
  'exercises.balancePillow.step2': 'Поднимите одну ногу.',
  'exercises.balancePillow.step3': 'Стойте неподвижно. Пусть работает голеностоп.',
  'exercises.bandInversion.step1': 'Скрестите лодыжки. Оберните ленту вокруг нижней стопы, проведите под верхней и возьмите концы в руку.',
  'exercises.bandInversion.step2': 'Поверните нижнюю стопу подошвой внутрь.',
  'exercises.bandInversion.step3': 'Подошва повёрнута внутрь, колено неподвижно. Медленно верните стопу в исходное положение.',
  'exercises.bigToeLift.step1': 'Стопа полностью стоит на полу.',
  'exercises.bigToeLift.step2': 'Надавите вниз и начните поднимать большой палец.',
  'exercises.bigToeLift.step3': 'Большой палец поднят, остальные лежат на полу.',
  'exercises.eyesClosedStand.step1': 'Встаньте прямо, стопы вместе, руки скрещены.',
  'exercises.eyesClosedStand.step2': 'Закройте глаза. Стойте неподвижно.',
  'exercises.eyesClosedStand.step3': 'Стопы устойчивы. Оставайтесь рядом со стеной.',
  'exercises.footRoll.step1': 'Сядьте прямо, мяч под сводом стопы.',
  'exercises.footRoll.step2': 'Медленно прокатывайте к пятке.',
  'exercises.footRoll.step3': 'Прокатите обратно к пальцам.',
  'exercises.fasciaStretch.step1': 'Положите стопу на колено другой ноги.',
  'exercises.fasciaStretch.step2': 'Возьмитесь за пальцы стопы.',
  'exercises.fasciaStretch.step3': 'Потяните пальцы на себя. Почувствуйте свод стопы.',
  'exercises.heelRaiseDouble.step1': 'Встаньте, обе стопы полностью на полу.',
  'exercises.heelRaiseDouble.step2': 'Начните подниматься на носки.',
  'exercises.heelRaiseDouble.step3': 'Вверху, на передней части стопы.',
  'exercises.heelRaiseHold.step1': 'Встаньте прямо, стопы на полу.',
  'exercises.heelRaiseHold.step2': 'Медленно поднимайтесь.',
  'exercises.heelRaiseHold.step3': 'Задержитесь наверху. Не опускайтесь.',
  'exercises.heelRaiseTowel.step1': 'Держитесь за стену. Встаньте на одну ногу, пальцы на валике из полотенца.',
  'exercises.heelRaiseTowel.step2': 'Подушечка стопы на полу. Поднимитесь за 3 секунды.',
  'exercises.heelRaiseTowel.step3': 'Задержитесь на 2 секунды. Опуститесь за 3.',
  'exercises.hipAbduction.step1': 'Лягте на бок, ноги вместе.',
  'exercises.hipAbduction.step2': 'Поднимите верхнюю ногу, носок смотрит вперёд.',
  'exercises.hipAbduction.step3': 'Верхняя нога поднята. Опускайте медленно.',
  'exercises.pogoHops.step1': 'Встаньте прямо, руки на поясе.',
  'exercises.pogoHops.step2': 'Согните голеностопы, приготовьтесь к прыжку.',
  'exercises.pogoHops.step3': 'Слегка подпрыгивайте на передней части стопы.',
  'exercises.singleLegHold.step1': 'Встаньте прямо, руки на поясе.',
  'exercises.singleLegHold.step2': 'Перенесите вес на одну ногу.',
  'exercises.singleLegHold.step3': 'Поднимите другую ногу. Стойте неподвижно.',
  'exercises.stepDown.step1': 'Встаньте на ступеньку.',
  'exercises.stepDown.step2': 'Опустите вторую ногу к полу.',
  'exercises.stepDown.step3': 'Коснитесь пяткой пола и вернитесь.',
  'exercises.heelDropStraight.step1': 'Поднимитесь на носки на обеих ногах.',
  'exercises.heelDropStraight.step2': 'Перенесите вес на одну ногу.',
  'exercises.heelDropStraight.step3': 'Опустите пятку ниже края ступеньки.',
  'exercises.heelRaisePlain.step1': 'Встаньте на одну ногу, рука на стене.',
  'exercises.heelRaisePlain.step2': 'Поднимите пятку за 3 секунды.',
  'exercises.heelRaisePlain.step3': 'Задержитесь на 2 секунды. Опуститесь за 3.',
  'exercises.retestCalfRaise.step1': 'Одна нога, кончики пальцев рук на стене.',
  'exercises.retestCalfRaise.step2': 'Поднимитесь вверх.',
  'exercises.retestCalfRaise.step3': 'Наверху пятка как можно выше.',
  'exercises.kneeToWall.step1': 'Встаньте на одно колено лицом к стене. Ладони на стене.',
  'exercises.kneeToWall.step2': 'Колено движется к стене.',
  'exercises.kneeToWall.step3': 'Колено впереди, пятка прижата к полу.',
  'exercises.shortFootSeated.step1': 'Стопа полностью на полу, пальцы длинные и расслабленные.',
  'exercises.shortFootSeated.step2': 'Начните поднимать свод стопы.',
  'exercises.shortFootSeated.step3': 'Приподнимите свод куполом. Пальцы остаются на полу.',
  'exercises.shortFootDouble.step1': 'Встаньте на обе стопы, пальцы длинные и на полу.',
  'exercises.shortFootDouble.step2': 'Начните поднимать свод стопы.',
  'exercises.shortFootDouble.step3': 'Свод приподнят, пальцы остаются на полу.',
  'exercises.shortFootSingle.step1': 'Встаньте на одну ногу, пальцы длинные и на полу.',
  'exercises.shortFootSingle.step2': 'Начните поднимать свод стопы.',
  'exercises.shortFootSingle.step3': 'Свод приподнят. Большой палец остаётся на полу.',
  'exercises.calfStretchBent.step1': 'Руки на стене, стопы близко друг к другу.',
  'exercises.calfStretchBent.step2': 'Начните сгибать оба колена.',
  'exercises.calfStretchBent.step3': 'Колени согнуты, пятки остаются на полу.',
  'exercises.heelRaiseSeated.step1': 'Сядьте прямо, стопы на полу, руки на коленях.',
  'exercises.heelRaiseSeated.step2': 'Поднимите обе пятки. Не поджимайте пальцы.',
  'exercises.heelRaiseSeated.step3': 'Поднимите пятки, опираясь на переднюю часть стопы.',
  'exercises.towelScrunch.step1': 'Стопа на полотенце, пальцы вытянуты.',
  'exercises.towelScrunch.step2': 'Начните сгибать пальцы.',
  'exercises.towelScrunch.step3': 'Пальцы согнуты, полотенце подтянуто.',
  'exercises.soleMassage.step1': 'Стопа на колене, большие пальцы рук у пятки.',
  'exercises.soleMassage.step2': 'Надавливайте вдоль свода стопы.',
  'exercises.soleMassage.step3': 'Закончите у передней части стопы.',
  'exercises.tibialisRaise.step1': 'Спина у стены, стопы на полу.',
  'exercises.tibialisRaise.step2': 'Начните поднимать пальцы.',
  'exercises.tibialisRaise.step3': 'Пальцы высоко. Пятки остаются на полу.',
  'exercises.toeSpread.step1': 'Сядьте, поставьте стопы на пол. Поднимите все пальцы.',
  'exercises.toeSpread.step2': 'Отведите мизинцы в стороны и прижмите к полу.',
  'exercises.toeSpread.step3': 'Отведите большие пальцы от остальных и прижмите к полу. Удерживайте.',
  'exercises.heelToeWalk.step1': 'Сначала ставьте на пол пятку.',
  'exercises.heelToeWalk.step2': 'Перекатывайтесь вперёд по стопе.',
  'exercises.heelToeWalk.step3': 'Стопа на полу, задняя пятка отрывается.',
  'exercises.barefootHome.step1': 'Встаньте расслабленно, стопы на ширине таза.',
  'exercises.barefootHome.step2': 'Сделайте медленный шаг.',
  'exercises.barefootHome.step3': 'Шагните снова, одной ногой за раз.',
  'exercises.breathingReset.step1': 'Сядьте прямо, руки на бёдрах.',
  'exercises.breathingReset.step2': 'Вдохните. Рука на животе.',
  'exercises.breathingReset.step3': 'Медленно выдохните. Плечи расслаблены.',
  'exercises.heelRaiseStep.step1': 'Держитесь за перила. Опора на подушечку одной стопы, пятка ниже края.',
  'exercises.heelRaiseStep.step2': 'Поднимитесь на носок как можно выше. Колено прямое.',
  'exercises.heelRaiseStep.step3': 'Задержитесь наверху. Медленно опустите пятку ниже края.',
  'exercises.bigToePress.step1': 'Пальцы рук на стене. Подайтесь вперёд всем телом, пятки на полу.',
  'exercises.bigToePress.step2': 'Прижмите оба больших пальца ног к полу, не сгибая их.',
  'exercises.bigToePress.step3': 'Поднимите остальные пальцы. Давите большими ещё 3 секунды и расслабьте стопы.',
  'exercises.marchHeelRaise.step1': 'Встаньте прямо, стопы на ширине таза.',
  'exercises.marchHeelRaise.step2': 'Поднимите колено до уровня таза и встаньте на носок другой ноги.',
  'exercises.marchHeelRaise.step3': 'Мягко опустите ногу. Смените сторону без прыжка.',
  'exercises.splitSquat.step1': 'Сделайте широкий шаг назад. Заднюю пятку оставьте на весу.',
  'exercises.splitSquat.step2': 'Согните оба колена. Опускайтесь прямо вниз, стопы на месте.',
  'exercises.splitSquat.step3': 'Когда заднее колено почти коснётся пола, оттолкнитесь и встаньте.',
  'exercises.sideHopHold.step1': 'Встаньте на одну ногу рядом с линией. Пол не должен скользить.',
  'exercises.sideHopHold.step2': 'Прыгните вбок через линию на другую ногу.',
  'exercises.sideHopHold.step3': 'Согните колено. Замрите на 2 секунды и прыгните обратно.',
  'exercises.starReach.step1': 'Встаньте на одну ногу. Другую чуть оторвите от пола.',
  'exercises.starReach.step2': 'Коснитесь носком пола впереди, сбоку и сзади.',
  'exercises.starReach.step3': 'После каждого касания возвращайте стопу в центр.',
  'exercises.splitStep.step1': 'Встаньте наготове, слегка согните колени.',
  'exercises.splitStep.step2': 'Чуть подпрыгните перед ударом соперника. Приземлитесь на подушечки стоп, ноги врозь.',
  'exercises.splitStep.step3': 'Оттолкнитесь и шагните вбок. Вернитесь и повторите в другую сторону.',
  // END step cues
};
