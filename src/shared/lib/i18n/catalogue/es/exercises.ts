/**
 * The exercise catalogue, in Spanish.
 *
 * Neutral across regions, which in this vocabulary is not a stylistic
 * preference — it is three specific traps:
 *
 * - **calf → «pantorrilla»**, never «gemelos». *Gemelos* is the everyday word
 *   in Spain and reads as anatomy-textbook or simply foreign across Latin
 *   America. The specific muscle, where it is needed, is «gastrocnemio».
 * - **toes → «los dedos del pie»**, never «ortejos», which the RAE records as
 *   American usage and does not carry in the dictionary.
 * - **ball of the foot → «la almohadilla del pie»**, never «la bola del pie»,
 *   which is a calque and reads as a translation error.
 *
 * The rest of the anatomy is the standard clinical term and is the same on
 * both sides of the Atlantic: fascia plantar, sóleo, tibial posterior, arco
 * del pie, talón, tobillo.
 *
 * `tú` throughout, and no `vosotros`. Cues are written as the physical
 * instruction first: they are followed by somebody standing on a painful foot,
 * so the verb comes early and the qualifier after it.
 */
export const EXERCISES_ES = {
  'exercises.strength.question': '{move}: ¿qué tal?',
  'exercises.strength.amount': '{sets} × {reps}',
  'exercises.strength.perLeg': '{sets} × {reps} por pierna',
  'exercises.strength.previous': '{amount}, antes {last}',
  'exercises.strength.wear': '{dose} · con mochila',
  'exercises.strength.more': '{dose} · añade peso a la mochila',
  'exercises.strength.next': '{move}: {from} → {to} la próxima vez',
  'exercises.strength.backpack': 'Con mochila',
  'exercises.strength.heavier': 'Añade peso a la mochila',
  // ── Mobility ─────────────────────────────────────────────────────────────
  'exercises.fasciaStretch.title': 'Estiramiento plantar',
  'exercises.fasciaStretch.rationale': 'Haz la primera serie antes de apoyar el pie en el suelo.',
  'exercises.fasciaStretch.cue': 'Tira de los dedos hacia ti hasta notar el arco, no la pantorrilla.',

  'exercises.calfStretchStraight.title': 'Estiramiento de pantorrilla',
  'exercises.calfStretchStraight.rationale':
    'Con la pierna de atrás recta, se estira la parte alta de la pantorrilla.',
  'exercises.calfStretchStraight.cue':
    'Apunta el pie de atrás hacia delante. Mantén la pierna recta y el talón en el suelo.',

  'exercises.calfStretchBent.title': 'Estiramiento de sóleo',
  'exercises.calfStretchBent.rationale':
    'Al flexionar ambas rodillas, el estiramiento se centra en el sóleo, el músculo profundo de la pantorrilla.',
  'exercises.calfStretchBent.cue':
    'Flexiona un poco las dos rodillas. Mantén ambos talones en el suelo.',

  'exercises.ankleRocks.title': 'Movilidad de tobillo en la pared',
  'exercises.ankleRocks.rationale': 'Calienta el tobillo sin levantar el talón. Para si notas un pinzamiento en la parte delantera.',
  'exercises.ankleRocks.cue': 'Mantén el talón delantero en el suelo y la rodilla alineada con el segundo dedo.',

  // ── The loaded work ──────────────────────────────────────────────────────
  'exercises.heelRaiseTowel.title': 'Elevaciones de talón',
  'exercises.heelRaiseTowel.rationale':
    'La toalla eleva los dedos del pie y tensa la fascia plantar. Si te duelen los dedos, para. Deja 1 o 2 repeticiones en reserva. Cuando hagas 12 con facilidad, ponte una mochila.',
  'exercises.heelRaiseTowel.cue': 'Pon la toalla enrollada bajo los dedos, no bajo la almohadilla del pie.',

  'exercises.heelRaisePlain.title': 'Elevaciones a una pierna',
  'exercises.heelRaisePlain.rationale':
    'Trabajas una pantorrilla a la vez. Deja 1 o 2 repeticiones en reserva. Cuando hagas 12 con facilidad, ponte una mochila.',
  'exercises.heelRaisePlain.cue': 'Sube en 3 segundos, mantén 2 y baja en 3. Usa la pared para equilibrarte.',

  // ── Intrinsic foot work ──────────────────────────────────────────────────
  'exercises.shortFootSeated.title': 'Pie corto',
  'exercises.shortFootSeated.rationale': 'El músculo que sostiene tu arco está dentro del propio pie.',
  'exercises.shortFootSeated.cue':
    'No dobles los dedos. Acerca la base de los dedos hacia el talón.',

  'exercises.shortFootDouble.title': 'Pie corto, de pie',
  'exercises.shortFootDouble.rationale': 'El mismo músculo, ahora sosteniendo tu peso.',
  'exercises.shortFootDouble.cue': 'Los dedos siguen planos y largos. Solo sube el arco.',

  'exercises.shortFootSingle.title': 'Pie corto, una pierna',
  'exercises.shortFootSingle.rationale': 'Con un pie a la vez se ve cuál es el lado débil.',
  'exercises.shortFootSingle.cue':
    'Mantén el dedo gordo apoyado. Si se levanta, el arco está haciendo trampa.',

  'exercises.toeSpread.title': 'Separar y presionar los dedos',
  'exercises.toeSpread.rationale': 'Practica mover los dedos por separado. Para si sientes dolor o un calambre.',
  'exercises.toeSpread.cue': 'Apoya los talones y la base de los dedos. Mantén levantados los tres dedos del medio.',

  'exercises.bandInversion.title': 'Inversión con banda',
  'exercises.bandInversion.rationale':
    'Girar el pie hacia dentro trabaja el músculo que pasa por debajo del arco.',
  'exercises.bandInversion.cue':
    'Mueve solo el pie contra la banda, no la pierna. La rodilla se queda quieta.',

  'exercises.hipAbduction.title': 'Elevación lateral de pierna',
  'exercises.hipAbduction.rationale': 'Una cadera más estable facilita sostenerte sobre una pierna.',
  'exercises.hipAbduction.cue': 'Túmbate de lado. Sube la pierna de arriba, un poco hacia atrás, con la punta mirando al frente.',

  // ── Balance ──────────────────────────────────────────────────────────────
  'exercises.singleLegHold.title': 'Equilibrio a una pierna',
  'exercises.singleLegHold.rationale':
    'Sostenerte en una pierna es la prueba que tu pie falla primero.',
  'exercises.singleLegHold.cue': 'Mira a un punto fijo. Deja que el pie oscile: es lo que toca.',

  'exercises.eyesClosedStand.title': 'Equilibrio con ojos cerrados',
  'exercises.eyesClosedStand.rationale': 'Con los ojos cerrados, el equilibrio lo hace el pie.',
  'exercises.eyesClosedStand.cue': 'Ponte cerca de una pared. Apoyarte en ella está bien.',

  'exercises.heelToeWalk.title': 'Marcha talón-punta',
  'exercises.heelToeWalk.rationale':
    'Caminar de talón a punta es el arco cargándose y descargándose en orden.',
  'exercises.heelToeWalk.cue':
    'Primero apoya el talón y luego rueda el pie. Tan despacio que puedas pararte a mitad de paso.',

  // ── What closes a session ────────────────────────────────────────────────
  'exercises.footRoll.title': 'Automasaje plantar',
  'exercises.footRoll.rationale': 'Unos minutos rodando el pie pueden aliviar la planta un rato.',
  'exercises.footRoll.cue': 'Despacio y con firmeza. Si haces muecas de dolor, afloja.',

  'exercises.barefootHome.title': 'Descalzo en casa',
  'exercises.barefootHome.rationale': 'Las horas descalzo son horas que el pie pasa trabajando.',
  'exercises.barefootHome.cue': 'Solo en casa, sobre suelo liso, y poco a poco. No mientras duela el talón.',

  'exercises.breathingReset.title': 'Respiración lenta',
  'exercises.breathingReset.rationale': 'Un minuto de respiración lenta cierra bien la sesión.',
  'exercises.breathingReset.cue': 'Que la exhalación dure más que la inhalación. Eso es todo.',

  // ── The weekly plan's additions ──────────────────────────────────────────
  'exercises.heelRaiseDouble.title': 'Elevaciones de talón con dos pies',
  'exercises.heelRaiseDouble.rationale': 'Los dos pies comparten la carga mientras la pantorrilla se activa.',
  'exercises.heelRaiseDouble.cue': 'Sube recto sobre los dedos gordos y baja despacio.',

  'exercises.heelRaiseSeated.title': 'Elevaciones de talón sentado',
  'exercises.heelRaiseSeated.rationale': 'En una silla trabajas las pantorrillas sin levantar el peso del cuerpo.',
  'exercises.heelRaiseSeated.cue': 'Rodillas sobre los pies. Eleva ambos talones sin encoger los dedos.',

  'exercises.heelRaiseHold.title': 'Elevación de talón sostenida',
  'exercises.heelRaiseHold.rationale': 'Sostener arriba carga el tendón sin rebote.',
  'exercises.heelRaiseHold.cue': 'Sube y quédate quieto arriba, sin dejarte caer.',

  'exercises.bigToeLift.title': 'Elevación del dedo gordo',
  'exercises.bigToeLift.rationale': 'Enseña al dedo gordo a moverse solo.',
  'exercises.bigToeLift.cue': 'Levanta solo el dedo gordo. Los otros cuatro siguen apoyados.',

  'exercises.towelScrunch.title': 'Recoger la toalla',
  'exercises.towelScrunch.rationale': 'Trabaja el agarre de los dedos. El pie corto hace más por el arco.',
  'exercises.towelScrunch.cue': 'Atrae la toalla con los dedos. El talón no se levanta.',

  'exercises.kneeToWall.title': 'Rodilla a la pared',
  'exercises.kneeToWall.rationale': 'Practicas la flexión del tobillo sin despegar el talón.',
  'exercises.kneeToWall.cue': 'Lleva la rodilla hacia el segundo dedo del pie. Si no llegas a la pared, acércate.',

  'exercises.balancePillow.title': 'Equilibrio sobre almohada',
  'exercises.balancePillow.rationale': 'Una superficie blanda hace trabajar al tobillo en cada vaivén.',
  'exercises.balancePillow.cue': 'Ponte junto a una pared. Rodilla suelta, mirada al frente.',

  'exercises.heelDropStraight.title': 'Descensos de talón',
  'exercises.heelDropStraight.rationale': 'Bajar despacio es lo que fortalece la pantorrilla y el Aquiles.',
  'exercises.heelDropStraight.cue': 'Sube con los dos pies y baja despacio con uno. Deja que el talón baje por debajo del escalón.',

  'exercises.tibialisRaise.title': 'Elevaciones de puntas',
  'exercises.tibialisRaise.rationale': 'Fortalece el músculo de la espinilla que estabiliza cada paso.',
  'exercises.tibialisRaise.cue': 'Espalda contra la pared. Levanta las puntas y deja los talones abajo.',

  'exercises.stepDown.title': 'Bajada de escalón',
  'exercises.stepDown.rationale': 'Controla la rodilla para que el pie no aterrice solo.',
  'exercises.stepDown.cue': 'La rodilla va sobre los dedos. Toca el suelo con el talón, sin dejarte caer.',

  'exercises.soleMassage.title': 'Masaje de planta',
  'exercises.soleMassage.rationale': 'Puede aliviar la planta cansada después de un día largo.',
  'exercises.soleMassage.cue': 'Desliza los pulgares desde el talón hasta la base de los dedos. Afloja si duele.',

  'exercises.pogoHops.title': 'Saltos pogo',
  'exercises.pogoHops.rationale': 'Enseña al pie a rebotar de nuevo, solo cuando ya no haya dolor.',
  'exercises.pogoHops.cue': 'Saltos pequeños y rápidos con tobillos firmes. Para si duele el talón.',

  'exercises.heelRaiseStep.title': 'Elevación en escalón',
  'exercises.heelRaiseStep.rationale':
    'El escalón permite bajar más el talón. Hazlo en el suelo si te duele detrás del talón o no controlas la bajada. Deja 1 o 2 repeticiones en reserva. Cuando hagas 12 con facilidad, ponte una mochila.',
  'exercises.heelRaiseStep.cue':
    'Sujétate a la baranda. Apoya la almohadilla de un pie y mantén el otro en el aire.',

  'exercises.bigToePress.title': 'Presión del dedo gordo',
  'exercises.bigToePress.rationale':
    'Trabajas los músculos que bajan los dedos gordos. Evítalo si pierdes el equilibrio o te duele debajo de un dedo gordo.',
  'exercises.bigToePress.cue':
    'Mantén los talones y las almohadillas de los pies en el suelo. No encogas los dedos.',

  'exercises.marchHeelRaise.title': 'Marcha con rodillas altas',
  'exercises.marchHeelRaise.rationale':
    'Calienta las pantorrillas y las caderas. Evítalo si te cuesta mantener el equilibrio o te duele el talón, el tendón de Aquiles o la parte delantera del pie.',
  'exercises.marchHeelRaise.cue':
    'Lleva la punta del pie que levantas hacia arriba. Pierna de apoyo recta, sin saltar.',

  'exercises.splitSquat.title': 'Zancada fija',
  'exercises.splitSquat.rationale':
    'Trabajas muslos y glúteos. Evítalo si cojeas o te duele el talón o el dedo gordo del pie de atrás. Si te duele la rodilla, baja menos. Si sigue doliendo, para.',
  'exercises.splitSquat.cue': 'Mantén el talón delantero en el suelo y la rodilla alineada con los dedos del pie.',

  'exercises.sideHopHold.title': 'Salto lateral con pausa',
  'exercises.sideHopHold.rationale':
    'Tras calentar, practica caer sobre un pie. Evítalo si hay dolor, hinchazón, un esguince reciente o si pierdes el equilibrio al caer.',
  'exercises.sideHopHold.cue': 'Cae sobre la almohadilla del pie y luego baja el talón. Rodilla sobre los dedos.',

  'exercises.starReach.title': 'Toques en estrella',
  'exercises.starReach.rationale':
    'Trabajas el equilibrio. Usa un apoyo si lo necesitas. Evítalo si el tobillo te falla o si hay dolor, hinchazón o un esguince reciente.',
  'exercises.starReach.cue': 'Peso en la pierna de apoyo, rodilla algo flexionada y talón en el suelo.',

  'exercises.splitStep.title': 'Salto de preparación',
  'exercises.splitStep.rationale':
    'Tras calentar, practica la salida lateral. Evítalo si te duele saltar, el suelo resbala, tienes el tobillo hinchado o inestable o has sufrido un esguince hace poco.',
  'exercises.splitStep.cue': 'Mantente en una posición baja. Impúlsate en cuanto aterrices.',

  // ── The morning stretch ──────────────────────────────────────────────────
  'exercises.morningStretch.copy':
    'Antes de levantarte: tira de los dedos hacia ti, 10 segundos, 10 veces.',

  // ── Load notes ───────────────────────────────────────────────────────────
  'exercises.loadNote.backpack': 'Cuando te resulte fácil hacer 12 repeticiones, ponte una mochila.',
  'exercises.loadNote.heavier': 'Para cuando aún puedas hacer una o dos repeticiones más.',
  'exercises.loadNote.towelOff':
    'Fuera la toalla. Solo tu peso. Esta es la versión que vas a seguir haciendo.',

  // ── Categories ───────────────────────────────────────────────────────────
  // «Entrenamiento» rather than «Fuerza»: the bucket holds balance and
  // intrinsic foot work as well as the loaded lifts, and calling a one-legged
  // stand "strength" would name it wrong to sound tidier.
  'exercises.category.fitness': 'Entrenamiento',
  'exercises.category.mobility': 'Movilidad',
  'exercises.category.recovery': 'Recuperación',
  'exercises.category.habit': 'Hábito',

  // ── Dose ─────────────────────────────────────────────────────────────────
  // Seconds are «s» with a space, which is the SI convention Spanish keeps,
  // rather than the English "30s" with the letter pushed against the digit.
  'exercises.dose.setsReps': '{sets} × {reps}',
  'exercises.dose.setsHold': '{sets} × {seconds} s',
  'exercises.dose.hold': '{seconds} s',
  'exercises.dose.holdMinutes': '{minutes} min',
  'exercises.dose.sets': { one: '{count} serie', other: '{count} series' },
  'exercises.dose.bothFeet': '{dose} · ambos pies',
  'exercises.dose.reps': {
    one: '{count} repetición',
    other: '{count} repeticiones',
  },
  'exercises.dose.holds': {
    one: '{count} vez manteniendo {seconds} s',
    other: '{count} veces manteniendo {seconds} s',
  },
  'exercises.dose.inSets': '{sets} × {amount}',
  'exercises.dose.eachFoot': '{dose} · por pie',
  'exercises.dose.landings': '{sets} × {each} caídas por lado',
  'exercises.dose.starts': '{sets} × {reps} salidas',
  'exercises.dose.starRounds': '{rounds} rondas',
  'exercises.dose.eachLeg': '{dose} · por pierna',
  'exercises.dose.eachSide': '{dose} · por lado',
  // BEGIN step cues (generated from the photo manifest; see scripts/exercise-photos.mjs)
  'exercises.stepLabel': 'Paso {n} de {total}',
  'exercises.calfStretchStraight.step1': 'Colócate de cara a una pared, con las manos apoyadas en ella.',
  'exercises.calfStretchStraight.step2': 'Da un paso atrás con un pie.',
  'exercises.calfStretchStraight.step3': 'Pierna de atrás recta, talón en el suelo. Inclínate hacia delante.',
  'exercises.ankleRocks.step1': 'De cara a la pared, da un paso corto hacia delante.',
  'exercises.ankleRocks.step2': 'Acerca la rodilla de delante a la pared.',
  'exercises.ankleRocks.step3': 'Vuelve y repite. Luego cambia de pie.',
  'exercises.balancePillow.step1': 'Ponte de pie sobre la almohada, cerca de una pared.',
  'exercises.balancePillow.step2': 'Levanta un pie.',
  'exercises.balancePillow.step3': 'Mantén la posición, sin moverte. Deja que trabaje el tobillo.',
  'exercises.bandInversion.step1': 'Cruza los tobillos. Rodea el pie de abajo con la banda, pásala bajo el de arriba y sujeta los extremos con la mano.',
  'exercises.bandInversion.step2': 'Gira la planta del pie de abajo hacia dentro.',
  'exercises.bandInversion.step3': 'Planta hacia dentro, rodilla quieta. Vuelve despacio al inicio.',
  'exercises.bigToeLift.step1': 'Pie plano en el suelo.',
  'exercises.bigToeLift.step2': 'Presiona hacia abajo y empieza a levantar el dedo gordo.',
  'exercises.bigToeLift.step3': 'Dedo gordo arriba, los demás dedos planos.',
  'exercises.eyesClosedStand.step1': 'Ponte erguido, con los pies juntos y los brazos cruzados.',
  'exercises.eyesClosedStand.step2': 'Cierra los ojos. Mantén la posición, sin moverte.',
  'exercises.eyesClosedStand.step3': 'Pies firmes. Quédate cerca de una pared.',
  'exercises.footRoll.step1': 'Siéntate erguido, con la pelota bajo el arco del pie.',
  'exercises.footRoll.step2': 'Rueda despacio hacia el talón.',
  'exercises.footRoll.step3': 'Vuelve rodando hacia los dedos.',
  'exercises.fasciaStretch.step1': 'Cruza el pie sobre la rodilla.',
  'exercises.fasciaStretch.step2': 'Agarra los dedos del pie.',
  'exercises.fasciaStretch.step3': 'Tira de los dedos hacia ti. Nota el arco.',
  'exercises.heelRaiseDouble.step1': 'Ponte de pie con los dos pies planos en el suelo.',
  'exercises.heelRaiseDouble.step2': 'Empieza a subir sobre la punta de los pies.',
  'exercises.heelRaiseDouble.step3': 'Arriba, sobre la parte delantera de los pies.',
  'exercises.heelRaiseHold.step1': 'Ponte erguido, con los pies planos.',
  'exercises.heelRaiseHold.step2': 'Sube despacio.',
  'exercises.heelRaiseHold.step3': 'Mantén arriba. No bajes.',
  'exercises.heelRaiseTowel.step1': 'Apóyate en la pared. Un pie en el suelo, dedos sobre la toalla enrollada.',
  'exercises.heelRaiseTowel.step2': 'Deja la almohadilla del pie en el suelo. Sube en 3 segundos.',
  'exercises.heelRaiseTowel.step3': 'Mantén 2 segundos. Baja en 3.',
  'exercises.hipAbduction.step1': 'Túmbate de lado, con las piernas juntas.',
  'exercises.hipAbduction.step2': 'Levanta la pierna de arriba, con los dedos hacia delante.',
  'exercises.hipAbduction.step3': 'Pierna de arriba levantada. Baja despacio.',
  'exercises.pogoHops.step1': 'Ponte erguido, con las manos en la cintura.',
  'exercises.pogoHops.step2': 'Flexiona los tobillos, listo para saltar.',
  'exercises.pogoHops.step3': 'Da saltitos suaves sobre la parte delantera de los pies.',
  'exercises.singleLegHold.step1': 'Ponte erguido, con las manos en la cintura.',
  'exercises.singleLegHold.step2': 'Pasa el peso a un solo pie.',
  'exercises.singleLegHold.step3': 'Levanta el otro pie. Mantén la posición, sin moverte.',
  'exercises.stepDown.step1': 'Ponte de pie sobre el escalón.',
  'exercises.stepDown.step2': 'Baja el otro pie hacia el suelo.',
  'exercises.stepDown.step3': 'Toca el suelo con el talón y vuelve.',
  'exercises.heelDropStraight.step1': 'Sube sobre los dos pies.',
  'exercises.heelDropStraight.step2': 'Pasa el peso a un solo pie.',
  'exercises.heelDropStraight.step3': 'Baja el talón por debajo del escalón.',
  'exercises.heelRaisePlain.step1': 'Ponte sobre un pie, con una mano en la pared.',
  'exercises.heelRaisePlain.step2': 'Eleva el talón en 3 segundos.',
  'exercises.heelRaisePlain.step3': 'Mantén 2 segundos. Baja en 3.',
  'exercises.retestCalfRaise.step1': 'Un solo pie, con las yemas de los dedos en la pared.',
  'exercises.retestCalfRaise.step2': 'Sube.',
  'exercises.retestCalfRaise.step3': 'Arriba, con el talón lo más alto posible.',
  'exercises.kneeToWall.step1': 'Apoya una rodilla en el suelo y ambas manos en la pared.',
  'exercises.kneeToWall.step2': 'La rodilla avanza hacia la pared.',
  'exercises.kneeToWall.step3': 'Rodilla adelante, el talón sigue plano en el suelo.',
  'exercises.shortFootSeated.step1': 'Pie plano, dedos largos y relajados.',
  'exercises.shortFootSeated.step2': 'Empieza a elevar el arco.',
  'exercises.shortFootSeated.step3': 'Eleva el arco en forma de cúpula. Los dedos se quedan planos.',
  'exercises.shortFootDouble.step1': 'Ponte sobre los dos pies, con los dedos largos y planos.',
  'exercises.shortFootDouble.step2': 'Empieza a elevar el arco.',
  'exercises.shortFootDouble.step3': 'Arco elevado, los dedos se quedan planos.',
  'exercises.shortFootSingle.step1': 'Ponte sobre un pie, con los dedos largos y planos.',
  'exercises.shortFootSingle.step2': 'Empieza a elevar el arco.',
  'exercises.shortFootSingle.step3': 'Arco elevado. El dedo gordo sigue en el suelo.',
  'exercises.calfStretchBent.step1': 'Manos en la pared, pies juntos.',
  'exercises.calfStretchBent.step2': 'Empieza a flexionar las dos rodillas.',
  'exercises.calfStretchBent.step3': 'Rodillas flexionadas, los talones se quedan en el suelo.',
  'exercises.heelRaiseSeated.step1': 'Siéntate erguido, con los pies planos y las manos en las rodillas.',
  'exercises.heelRaiseSeated.step2': 'Eleva ambos talones sin encoger los dedos.',
  'exercises.heelRaiseSeated.step3': 'Empuja hacia arriba hasta quedar sobre la parte delantera de los pies.',
  'exercises.towelScrunch.step1': 'Pie plano sobre la toalla, con los dedos estirados.',
  'exercises.towelScrunch.step2': 'Empieza a encoger los dedos.',
  'exercises.towelScrunch.step3': 'Dedos encogidos, toalla arrastrada hacia ti.',
  'exercises.soleMassage.step1': 'Pie sobre la rodilla, con los pulgares en el talón.',
  'exercises.soleMassage.step2': 'Presiona a lo largo del arco.',
  'exercises.soleMassage.step3': 'Termina en la parte delantera del pie.',
  'exercises.tibialisRaise.step1': 'Espalda contra la pared, pies planos.',
  'exercises.tibialisRaise.step2': 'Empieza a levantar los dedos.',
  'exercises.tibialisRaise.step3': 'Dedos bien arriba. Los talones se quedan en el suelo.',
  'exercises.toeSpread.step1': 'Siéntate con los pies apoyados. Levanta todos los dedos.',
  'exercises.toeSpread.step2': 'Abre los meñiques hacia fuera y presiónalos contra el suelo.',
  'exercises.toeSpread.step3': 'Separa los dedos gordos de los demás y presiónalos contra el suelo. Mantén la posición.',
  'exercises.heelToeWalk.step1': 'Apoya primero el talón.',
  'exercises.heelToeWalk.step2': 'Rueda hacia delante a lo largo del pie.',
  'exercises.heelToeWalk.step3': 'Pie plano, el talón de atrás se despega.',
  'exercises.barefootHome.step1': 'Ponte relajado, con los pies a la anchura de las caderas.',
  'exercises.barefootHome.step2': 'Da un paso lento.',
  'exercises.barefootHome.step3': 'Vuelve a dar un paso, un pie cada vez.',
  'exercises.breathingReset.step1': 'Siéntate erguido, con las manos sobre los muslos.',
  'exercises.breathingReset.step2': 'Inspira. Mano en el abdomen.',
  'exercises.breathingReset.step3': 'Espira despacio. Hombros relajados.',
  'exercises.heelRaiseStep.step1':
    'Sujétate a la baranda. La almohadilla de un pie en el borde y el talón más abajo.',
  'exercises.heelRaiseStep.step2': 'Sube todo lo que puedas sin doblar la rodilla.',
  'exercises.heelRaiseStep.step3': 'Haz una pausa. Baja despacio el talón por debajo del escalón.',
  'exercises.bigToePress.step1': 'Dedos de la mano en la pared. Inclínate desde los tobillos, talones en el suelo.',
  'exercises.bigToePress.step2': 'Presiona el suelo con los dos dedos gordos sin doblarlos.',
  'exercises.bigToePress.step3': 'Levanta los demás dedos. Mantén la presión 3 segundos y relaja.',
  'exercises.marchHeelRaise.step1': 'Ponte de pie, con los pies al ancho de las caderas.',
  'exercises.marchHeelRaise.step2': 'Sube una rodilla hasta la cadera y eleva el talón del otro pie.',
  'exercises.marchHeelRaise.step3': 'Apoya el pie suavemente. Cambia de lado sin saltar.',
  'exercises.splitSquat.step1': 'Da un paso largo hacia atrás. Mantén el talón trasero elevado.',
  'exercises.splitSquat.step2': 'Flexiona las dos rodillas. Baja en vertical sin mover los pies.',
  'exercises.splitSquat.step3': 'Antes de que la rodilla de atrás toque el suelo, empuja para subir.',
  'exercises.sideHopHold.step1': 'En un suelo que no resbale, apóyate en un pie junto a una línea.',
  'exercises.sideHopHold.step2': 'Salta de lado sobre la línea y cae sobre el otro pie.',
  'exercises.sideHopHold.step3': 'Flexiona la rodilla. Mantén la posición 2 segundos y salta de vuelta.',
  'exercises.starReach.step1': 'Apóyate en un pie. Levanta el otro apenas del suelo.',
  'exercises.starReach.step2': 'Toca el suelo con la punta del pie delante, al lado y detrás.',
  'exercises.starReach.step3': 'Vuelve al centro con el pie después de cada toque.',
  'exercises.splitStep.step1': 'Prepárate con las rodillas algo flexionadas.',
  'exercises.splitStep.step2': 'Salta justo antes del golpe rival. Cae con los pies separados sobre el antepié.',
  'exercises.splitStep.step3': 'Impúlsate y da un paso lateral. Vuelve y cambia de lado.',
  // END step cues
};
