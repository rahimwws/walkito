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
  // ── Mobility ─────────────────────────────────────────────────────────────
  'exercises.fasciaStretch.title': 'Растяжка фасции',
  'exercises.fasciaStretch.rationale': 'Первый подход сделайте до того, как встанете на ногу.',
  'exercises.fasciaStretch.cue':
    'Тяните пальцы на себя, пока не почувствуете свод стопы, а не икру.',

  'exercises.calfStretchStraight.title': 'Растяжка икры',
  'exercises.calfStretchStraight.rationale': 'Расслабленная икра снимает часть нагрузки с пятки.',
  'exercises.calfStretchStraight.cue': 'Задняя нога прямая, пятка на полу, таз вперёд.',

  'exercises.calfStretchBent.title': 'Растяжка камбаловидной',
  'exercises.calfStretchBent.rationale':
    'Камбаловидная мышца лежит глубже и отпускает только при согнутом колене.',
  'exercises.calfStretchBent.cue':
    'Слегка согните оба колена. Пятка задней ноги стоит на полу.',

  'exercises.ankleRocks.title': 'Качания в голеностопе',
  'exercises.ankleRocks.rationale': 'Подвижный голеностоп позволяет пятке оставаться на полу.',
  'exercises.ankleRocks.cue': 'Колено уходит вперёд за пальцы, пятка остаётся на полу.',

  // ── The loaded work ──────────────────────────────────────────────────────
  'exercises.heelRaiseTowel.title': 'Подъёмы на носки',
  'exercises.heelRaiseTowel.rationale': 'В одном исследовании медленные подъёмы с весом облегчали боль быстрее, чем одна растяжка.',
  'exercises.heelRaiseTowel.cue': 'Полотенце под пальцами. Без него вы просто качаете икры.',

  'exercises.heelRaisePlain.title': 'Подъёмы на одной ноге',
  'exercises.heelRaisePlain.rationale': 'Простой вариант, который сохраняет набранную силу.',
  'exercises.heelRaisePlain.cue':
    'Три секунды вверх, три вниз. Быстрый темп сводит упражнение на нет.',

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

  'exercises.toeSpread.title': 'Разведение пальцев',
  'exercises.toeSpread.rationale':
    'Пальцы, которые умеют расходиться, берут часть нагрузки со свода.',
  'exercises.toeSpread.cue': 'Разведите пальцы в стороны по полу, затем прижмите к полу большой палец и мизинец.',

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
  'exercises.heelRaiseSeated.rationale': 'Работа для икры почти без нагрузки на пятку.',
  'exercises.heelRaiseSeated.cue': 'Давите вверх подушечками стоп. Руки на коленях добавят сопротивления.',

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
  'exercises.kneeToWall.rationale': 'Освобождает голеностоп, чтобы пятка не брала нагрузку на себя.',
  'exercises.kneeToWall.cue': 'Пятка прижата к полу. Ведите колено вперёд над вторым пальцем.',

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
  'exercises.soleMassage.cue': 'Плотные движения большим пальцем от пятки к пальцам. Где остро - ослабьте.',

  'exercises.pogoHops.title': 'Пружинящие прыжки',
  'exercises.pogoHops.rationale': 'Учит стопу снова пружинить - только когда боль прошла.',
  'exercises.pogoHops.cue': 'Мелкие быстрые прыжки на жёстких голеностопах. Если болит пятка - остановитесь.',

  // ── The morning stretch ──────────────────────────────────────────────────
  'exercises.morningStretch.copy':
    'Прежде чем встать: потяните пальцы на себя - 10 секунд, 10 раз.',

  // ── Load notes ───────────────────────────────────────────────────────────
  'exercises.loadNote.backpack':
    'Наденьте рюкзак. Такой тяжёлый, чтобы последнее повторение было действительно последним.',
  'exercises.loadNote.heavier': 'Добавьте веса. Восемь повторений должны даваться на пределе.',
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
  // BEGIN step cues (generated from the photo manifest; see scripts/exercise-photos.mjs)
  'exercises.stepLabel': 'Шаг {n} из {total}',
  'exercises.calfStretchStraight.step1': 'Встаньте лицом к стене, руки на стене.',
  'exercises.calfStretchStraight.step2': 'Задняя нога прямая, пятка на полу. Наклонитесь вперёд.',
  'exercises.calfStretchBent.step1': 'Руки на стене, стопы близко друг к другу.',
  'exercises.calfStretchBent.step2': 'Согните оба колена. Пятки остаются на полу.',
  'exercises.ankleRocks.step1': 'Встаньте в положение шага, рука на колене.',
  'exercises.ankleRocks.step2': 'Колено скользит вперёд за пальцы, пятка остаётся на полу.',
  'exercises.balancePillow.step1': 'Встаньте на подушку рядом со стеной.',
  'exercises.balancePillow.step2': 'Поднимите одну ногу. Стойте неподвижно.',
  'exercises.bandInversion.step1': 'Сядьте, обернув ленту вокруг обеих стоп.',
  'exercises.bandInversion.step2': 'Поверните стопы подошвами друг к другу.',
  'exercises.bigToeLift.step1': 'Стопа полностью стоит на полу.',
  'exercises.bigToeLift.step2': 'Поднимите только большой палец.',
  'exercises.eyesClosedStand.step1': 'Встаньте прямо, стопы вместе, руки скрещены.',
  'exercises.eyesClosedStand.step2': 'Закройте глаза. Стойте неподвижно.',
  'exercises.footRoll.step1': 'Сядьте прямо, мяч под сводом стопы.',
  'exercises.footRoll.step2': 'Медленно прокатывайте от пятки к пальцам.',
  'exercises.heelRaiseDouble.step1': 'Встаньте, обе стопы полностью на полу.',
  'exercises.heelRaiseDouble.step2': 'Поднимитесь на носки.',
  'exercises.heelRaiseHold.step1': 'Встаньте прямо, стопы на полу.',
  'exercises.heelRaiseHold.step2': 'Поднимитесь на носки и задержитесь наверху.',
  'exercises.heelRaiseTowel.step1': 'Пальцы на свёрнутом полотенце, пятка опущена.',
  'exercises.heelRaiseTowel.step2': 'Поднимите пятку высоко. Опускайте медленно.',
  'exercises.hipAbduction.step1': 'Лягте на бок, ноги вместе.',
  'exercises.hipAbduction.step2': 'Поднимите верхнюю ногу. Опускайте медленно.',
  'exercises.kneeToWall.step1': 'Встаньте на колено лицом к стене, передняя стопа на полу.',
  'exercises.kneeToWall.step2': 'Направьте колено к стене, пятка прижата к полу.',
  'exercises.pogoHops.step1': 'Встаньте прямо, руки на поясе.',
  'exercises.pogoHops.step2': 'Слегка подпрыгивайте на передней части стопы.',
  'exercises.singleLegHold.step1': 'Встаньте прямо, руки на поясе.',
  'exercises.singleLegHold.step2': 'Поднимите одну ногу. Стойте неподвижно.',
  'exercises.stepDown.step1': 'Встаньте на ступеньку.',
  'exercises.stepDown.step2': 'Медленно опустите вторую пятку на пол.',
  'exercises.fasciaStretch.step1': 'Положите стопу на колено другой ноги.',
  'exercises.fasciaStretch.step2': 'Потяните пальцы на себя.',
  'exercises.shortFootSeated.step1': 'Стопа полностью на полу, пальцы длинные и расслабленные.',
  'exercises.shortFootSeated.step2': 'Поднимите свод стопы. Пальцы остаются на полу.',
  'exercises.shortFootDouble.step1': 'Встаньте на обе стопы, пальцы длинные и на полу.',
  'exercises.shortFootDouble.step2': 'Поднимите свод стопы. Пальцы остаются на полу.',
  'exercises.shortFootSingle.step1': 'Встаньте на одну ногу, пальцы длинные и на полу.',
  'exercises.shortFootSingle.step2': 'Поднимите свод стопы. Большой палец остаётся на полу.',
  'exercises.heelRaiseSeated.step1': 'Сядьте прямо, стопы на полу, руки на коленях.',
  'exercises.heelRaiseSeated.step2': 'Поднимите пятки, опираясь на переднюю часть стопы.',
  'exercises.towelScrunch.step1': 'Стопа на полотенце, пальцы вытянуты.',
  'exercises.towelScrunch.step2': 'Сгибайте пальцы, подтягивая полотенце к себе.',
  'exercises.soleMassage.step1': 'Стопа на колене, большие пальцы рук у пятки.',
  'exercises.soleMassage.step2': 'Надавливайте вдоль свода стопы к пальцам.',
  'exercises.tibialisRaise.step1': 'Спина у стены, стопы на полу.',
  'exercises.tibialisRaise.step2': 'Поднимите пальцы. Пятки остаются на полу.',
  'exercises.toeSpread.step1': 'Стопа на полу, пальцы вместе.',
  'exercises.toeSpread.step2': 'Широко разведите пальцы в стороны.',
  'exercises.heelToeWalk.step1': 'Сначала ставьте на пол пятку.',
  'exercises.heelToeWalk.step2': 'Перекатывайтесь на пальцы.',
  'exercises.barefootHome.step1': 'Встаньте расслабленно, стопы на ширине таза.',
  'exercises.barefootHome.step2': 'Идите медленно, шаг за шагом.',
  'exercises.breathingReset.step1': 'Сядьте прямо, одна рука на животе.',
  'exercises.breathingReset.step2': 'Медленно выдохните. Плечи расслаблены.',
  // END step cues
};
