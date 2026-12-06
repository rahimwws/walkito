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
  // ── Mobility ─────────────────────────────────────────────────────────────
  'exercises.fasciaStretch.title': 'Estiramiento plantar',
  'exercises.fasciaStretch.rationale': 'Haz la primera serie antes de apoyar el pie en el suelo.',
  'exercises.fasciaStretch.cue': 'Tira de los dedos hacia ti hasta notar el arco, no la pantorrilla.',

  'exercises.calfStretchStraight.title': 'Estiramiento de pantorrilla',
  'exercises.calfStretchStraight.rationale': 'Una pantorrilla más suelta quita algo de tensión al talón.',
  'exercises.calfStretchStraight.cue':
    'Pierna de atrás recta, talón en el suelo, cadera hacia delante.',

  'exercises.calfStretchBent.title': 'Estiramiento de sóleo',
  'exercises.calfStretchBent.rationale':
    'El sóleo está más profundo y solo cede con la rodilla flexionada.',
  'exercises.calfStretchBent.cue':
    'Flexiona un poco las dos rodillas. El talón de atrás, apoyado en el suelo.',

  'exercises.ankleRocks.title': 'Movilidad de tobillo',
  'exercises.ankleRocks.rationale': 'Un tobillo que flexiona deja que el talón siga apoyado.',
  'exercises.ankleRocks.cue':
    'La rodilla pasa por delante de los dedos y el talón no se despega del suelo.',

  // ── The loaded work ──────────────────────────────────────────────────────
  'exercises.heelRaiseTowel.title': 'Elevaciones de talón',
  'exercises.heelRaiseTowel.rationale': 'En un ensayo, las elevaciones lentas con peso aliviaron el dolor antes que estirar solamente.',
  'exercises.heelRaiseTowel.cue':
    'Toalla bajo los dedos. Sin ella solo estás trabajando la pantorrilla.',

  'exercises.heelRaisePlain.title': 'Elevaciones a una pierna',
  'exercises.heelRaisePlain.rationale': 'La versión sencilla que mantiene la fuerza que has ganado.',
  'exercises.heelRaisePlain.cue':
    'Tres segundos al subir y tres al bajar. La velocidad es lo que lo vuelve inútil.',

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

  'exercises.toeSpread.title': 'Separación de dedos',
  'exercises.toeSpread.rationale':
    'Unos dedos que pueden separarse reparten la carga con el arco.',
  'exercises.toeSpread.cue': 'Separa los dedos por el suelo y luego presiona el dedo gordo y el meñique contra el suelo.',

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
  'exercises.heelRaiseSeated.rationale': 'Trabajo de pantorrilla casi sin carga en el talón.',
  'exercises.heelRaiseSeated.cue': 'Empuja con la parte delantera del pie. Las manos en las rodillas añaden resistencia.',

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
  'exercises.kneeToWall.rationale': 'Libera el tobillo para que el talón no cargue con la tensión.',
  'exercises.kneeToWall.cue': 'El talón queda plano. Lleva la rodilla hacia delante sobre el segundo dedo.',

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
  'exercises.soleMassage.cue': 'Pasadas firmes con el pulgar del talón a los dedos. Afloja si notas un dolor agudo.',

  'exercises.pogoHops.title': 'Saltos pogo',
  'exercises.pogoHops.rationale': 'Enseña al pie a rebotar de nuevo, solo cuando ya no haya dolor.',
  'exercises.pogoHops.cue': 'Saltos pequeños y rápidos con tobillos firmes. Para si duele el talón.',

  // ── The morning stretch ──────────────────────────────────────────────────
  'exercises.morningStretch.copy':
    'Antes de levantarte: tira de los dedos hacia ti, 10 segundos, 10 veces.',

  // ── Load notes ───────────────────────────────────────────────────────────
  'exercises.loadNote.backpack':
    'Ponte una mochila. Lo bastante pesada como para que la última repetición sea de verdad la última.',
  'exercises.loadNote.heavier':
    'Añade más peso. Ocho repeticiones deberían ser todo lo que te queda.',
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
  // BEGIN step cues (generated from the photo manifest; see scripts/exercise-photos.mjs)
  'exercises.stepLabel': 'Paso {n} de {total}',
  'exercises.calfStretchStraight.step1': 'Colócate de cara a una pared, con las manos apoyadas en ella.',
  'exercises.calfStretchStraight.step2': 'Pierna de atrás recta, talón en el suelo. Inclínate hacia delante.',
  'exercises.calfStretchBent.step1': 'Manos en la pared, pies juntos.',
  'exercises.calfStretchBent.step2': 'Flexiona las dos rodillas. Los talones se quedan en el suelo.',
  'exercises.ankleRocks.step1': 'Ponte con un pie delante del otro y la mano en la rodilla.',
  'exercises.ankleRocks.step2': 'La rodilla se desliza por encima de los dedos; el talón no se despega del suelo.',
  'exercises.balancePillow.step1': 'Ponte de pie sobre la almohada, cerca de una pared.',
  'exercises.balancePillow.step2': 'Levanta un pie. Mantén la posición, sin moverte.',
  'exercises.bandInversion.step1': 'Siéntate con la banda enlazada alrededor de los dos pies.',
  'exercises.bandInversion.step2': 'Gira las plantas de los pies una hacia la otra.',
  'exercises.bigToeLift.step1': 'Pie plano en el suelo.',
  'exercises.bigToeLift.step2': 'Levanta solo el dedo gordo.',
  'exercises.eyesClosedStand.step1': 'Ponte erguido, con los pies juntos y los brazos cruzados.',
  'exercises.eyesClosedStand.step2': 'Cierra los ojos. Mantén la posición, sin moverte.',
  'exercises.footRoll.step1': 'Siéntate erguido, con la pelota bajo el arco del pie.',
  'exercises.footRoll.step2': 'Rueda despacio del talón a los dedos.',
  'exercises.heelRaiseDouble.step1': 'Ponte de pie con los dos pies planos en el suelo.',
  'exercises.heelRaiseDouble.step2': 'Sube sobre la parte delantera de los pies.',
  'exercises.heelRaiseHold.step1': 'Ponte erguido, con los pies planos.',
  'exercises.heelRaiseHold.step2': 'Sube y mantén la posición arriba.',
  'exercises.heelRaiseTowel.step1': 'Dedos sobre una toalla enrollada, talón abajo.',
  'exercises.heelRaiseTowel.step2': 'Sube el talón bien alto. Baja despacio.',
  'exercises.hipAbduction.step1': 'Túmbate de lado, con las piernas juntas.',
  'exercises.hipAbduction.step2': 'Levanta la pierna de arriba. Baja despacio.',
  'exercises.kneeToWall.step1': 'Arrodíllate de cara a la pared, con el pie de delante plano.',
  'exercises.kneeToWall.step2': 'Lleva la rodilla hacia la pared sin levantar el talón.',
  'exercises.pogoHops.step1': 'Ponte erguido, con las manos en la cintura.',
  'exercises.pogoHops.step2': 'Da saltitos suaves sobre la parte delantera de los pies.',
  'exercises.singleLegHold.step1': 'Ponte erguido, con las manos en la cintura.',
  'exercises.singleLegHold.step2': 'Levanta un pie. Mantén la posición, sin moverte.',
  'exercises.stepDown.step1': 'Ponte de pie sobre el escalón.',
  'exercises.stepDown.step2': 'Baja despacio el otro talón hasta el suelo.',
  'exercises.fasciaStretch.step1': 'Cruza el pie sobre la rodilla.',
  'exercises.fasciaStretch.step2': 'Tira de los dedos hacia ti.',
  'exercises.shortFootSeated.step1': 'Pie plano, dedos largos y relajados.',
  'exercises.shortFootSeated.step2': 'Eleva el arco. Los dedos se quedan planos.',
  'exercises.shortFootDouble.step1': 'Ponte sobre los dos pies, con los dedos largos y planos.',
  'exercises.shortFootDouble.step2': 'Eleva el arco. Los dedos se quedan planos.',
  'exercises.shortFootSingle.step1': 'Ponte sobre un pie, con los dedos largos y planos.',
  'exercises.shortFootSingle.step2': 'Eleva el arco. El dedo gordo sigue en el suelo.',
  'exercises.heelRaiseSeated.step1': 'Siéntate erguido, con los pies planos y las manos en las rodillas.',
  'exercises.heelRaiseSeated.step2': 'Empuja hacia arriba hasta quedar sobre la parte delantera de los pies.',
  'exercises.towelScrunch.step1': 'Pie plano sobre la toalla, con los dedos estirados.',
  'exercises.towelScrunch.step2': 'Encoge los dedos para arrastrar la toalla hacia ti.',
  'exercises.soleMassage.step1': 'Pie sobre la rodilla, con los pulgares en el talón.',
  'exercises.soleMassage.step2': 'Presiona a lo largo del arco hacia los dedos.',
  'exercises.tibialisRaise.step1': 'Espalda contra la pared, pies planos.',
  'exercises.tibialisRaise.step2': 'Levanta los dedos. Los talones se quedan en el suelo.',
  'exercises.toeSpread.step1': 'Pie plano, con los dedos juntos.',
  'exercises.toeSpread.step2': 'Separa los dedos bien abiertos.',
  'exercises.heelToeWalk.step1': 'Apoya primero el talón.',
  'exercises.heelToeWalk.step2': 'Rueda hasta los dedos.',
  'exercises.barefootHome.step1': 'Ponte relajado, con los pies a la anchura de las caderas.',
  'exercises.barefootHome.step2': 'Camina despacio, un paso cada vez.',
  'exercises.breathingReset.step1': 'Siéntate erguido, con una mano en el abdomen.',
  'exercises.breathingReset.step2': 'Espira despacio. Hombros relajados.',
  // END step cues
};
