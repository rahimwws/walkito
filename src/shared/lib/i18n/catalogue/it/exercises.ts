/**
 * The exercise catalogue, in Italian.
 *
 * Anatomy is the standard clinical term an Italian physiotherapist uses:
 * fascia plantare, polpaccio, soleo, tibiale posteriore, arco plantare,
 * tallone, caviglia, tendine d'Achille. Toes are «le dita del piede» and the
 * big toe «l'alluce»; the ball of the foot is «l'avampiede».
 *
 * `tu` throughout. Cues are written as the physical instruction first: they
 * are followed by somebody standing on a painful foot, so the verb comes early
 * and the qualifier after it.
 */
export const EXERCISES_IT = {
  // ── Mobility ─────────────────────────────────────────────────────────────
  'exercises.fasciaStretch.title': 'Allungamento plantare',
  'exercises.fasciaStretch.rationale': 'Fai la prima serie prima di appoggiare il piede a terra.',
  'exercises.fasciaStretch.cue': 'Tira le dita verso di te finché senti l’arco, non il polpaccio.',

  'exercises.calfStretchStraight.title': 'Allungamento del polpaccio',
  'exercises.calfStretchStraight.rationale': 'Un polpaccio più sciolto toglie un po’ di tensione al tallone.',
  'exercises.calfStretchStraight.cue': 'Gamba dietro tesa, tallone a terra, bacino in avanti.',

  'exercises.calfStretchBent.title': 'Allungamento del soleo',
  'exercises.calfStretchBent.rationale': 'Il muscolo più profondo del polpaccio cede solo con il ginocchio piegato.',
  'exercises.calfStretchBent.cue': 'Piega un po’ entrambe le ginocchia. Tieni entrambi i talloni a terra.',

  'exercises.ankleRocks.title': 'Oscillazioni della caviglia',
  'exercises.ankleRocks.rationale': 'Una caviglia che si piega lascia il tallone appoggiato.',
  'exercises.ankleRocks.cue': 'Il ginocchio va oltre le dita, il tallone resta a terra.',

  // ── The loaded work ──────────────────────────────────────────────────────
  'exercises.heelRaiseTowel.title': 'Sollevamenti dei talloni',
  'exercises.heelRaiseTowel.rationale': 'In uno studio, sollevamenti lenti e con carico hanno alleviato il dolore prima del solo stretching.',
  'exercises.heelRaiseTowel.cue': 'Asciugamano sotto le dita. Senza, stai allenando solo il polpaccio.',

  'exercises.heelRaisePlain.title': 'Sollevamenti su una gamba',
  'exercises.heelRaisePlain.rationale': 'La versione semplice che mantiene la forza che hai costruito.',
  'exercises.heelRaisePlain.cue': 'Tre secondi su, tre giù. È la velocità che lo rende inutile.',

  // ── Intrinsic foot work ──────────────────────────────────────────────────
  'exercises.shortFootSeated.title': 'Piede corto',
  'exercises.shortFootSeated.rationale': 'Il muscolo che sostiene il tuo arco si trova dentro il piede.',
  'exercises.shortFootSeated.cue': 'Non arricciare le dita. Avvicina l’avampiede al tallone.',

  'exercises.shortFootDouble.title': 'Piede corto, in piedi',
  'exercises.shortFootDouble.rationale': 'Lo stesso muscolo, ora sotto il tuo peso.',
  'exercises.shortFootDouble.cue': 'Le dita restano distese e piatte. Si solleva solo l’arco.',

  'exercises.shortFootSingle.title': 'Piede corto, su una gamba',
  'exercises.shortFootSingle.rationale': 'Un piede alla volta è dove si vede il lato più debole.',
  'exercises.shortFootSingle.cue': 'Tieni l’alluce a terra. Se si alza, l’arco sta barando.',

  'exercises.toeSpread.title': 'Apertura delle dita',
  'exercises.toeSpread.rationale': 'Dita che sanno aprirsi dividono il carico con l’arco.',
  'exercises.toeSpread.cue': 'Allarga le dita sul pavimento, poi premi a terra l’alluce e il mignolo.',

  'exercises.bandInversion.title': 'Inversione con elastico',
  'exercises.bandInversion.rationale':
    'Ruotare il piede verso l’interno allena il muscolo che passa sotto l’arco.',
  'exercises.bandInversion.cue': 'Muovi il piede, non la gamba. Il ginocchio resta fermo.',

  'exercises.hipAbduction.title': 'Sollevamento laterale della gamba',
  'exercises.hipAbduction.rationale': 'Un’anca più stabile rende più facile stare su una gamba.',
  'exercises.hipAbduction.cue': 'Sdraiati su un fianco. Solleva la gamba sopra, un po’ indietro, con la punta in avanti.',

  // ── Balance ──────────────────────────────────────────────────────────────
  'exercises.singleLegHold.title': 'Equilibrio su una gamba',
  'exercises.singleLegHold.rationale': 'Stare su una gamba è la prova in cui il piede cede per primo.',
  'exercises.singleLegHold.cue': 'Fissa un punto. Lascia che il piede oscilli - deve farlo.',

  'exercises.eyesClosedStand.title': 'Equilibrio a occhi chiusi',
  'exercises.eyesClosedStand.rationale': 'Con gli occhi chiusi, l’equilibrio tocca al piede.',
  'exercises.eyesClosedStand.cue': 'Mettiti vicino a un muro. Appoggiarti va bene.',

  'exercises.heelToeWalk.title': 'Camminata tacco-punta',
  'exercises.heelToeWalk.rationale':
    'Camminare tacco-punta è l’arco che si carica e si scarica in ordine.',
  'exercises.heelToeWalk.cue': 'Prima appoggia il tallone, poi srotola il piede. Abbastanza piano da poterti fermare a metà passo.',

  // ── What closes a session ────────────────────────────────────────────────
  'exercises.footRoll.title': 'Rullo sotto il piede',
  'exercises.footRoll.rationale': 'Qualche minuto di rotolamento può dare sollievo alla pianta per un po’.',
  'exercises.footRoll.cue': 'Piano e con decisione. Se fai una smorfia, alleggerisci.',

  'exercises.barefootHome.title': 'A piedi nudi in casa',
  'exercises.barefootHome.rationale': 'Le ore a piedi nudi sono ore in cui il piede lavora.',
  'exercises.barefootHome.cue': 'Solo in casa, su pavimenti piani, poco alla volta. Non finché il tallone fa male.',

  'exercises.breathingReset.title': 'Respirazione lenta',
  'exercises.breathingReset.rationale': 'Un minuto di respiro lento chiude bene la sessione.',
  'exercises.breathingReset.cue': 'Espira più a lungo di quanto inspiri. Tutto qui.',

  // ── The weekly plan's additions ──────────────────────────────────────────
  'exercises.heelRaiseDouble.title': 'Sollevamenti dei talloni a due piedi',
  'exercises.heelRaiseDouble.rationale': 'I due piedi si dividono il carico mentre il polpaccio si risveglia.',
  'exercises.heelRaiseDouble.cue': 'Sali in verticale sopra gli alluci, poi scendi piano.',

  'exercises.heelRaiseSeated.title': 'Sollevamenti dei talloni da seduti',
  'exercises.heelRaiseSeated.rationale': 'Lavoro per il polpaccio quasi senza carico sul tallone.',
  'exercises.heelRaiseSeated.cue': 'Spingi con l’avampiede. Le mani sulle ginocchia aggiungono resistenza.',

  'exercises.heelRaiseHold.title': 'Tenuta a talloni sollevati',
  'exercises.heelRaiseHold.rationale': 'Restare in alto carica il tendine senza rimbalzo.',
  'exercises.heelRaiseHold.cue': 'Sali, poi tieni la posizione in alto - non lasciarti ricadere.',

  'exercises.bigToeLift.title': 'Sollevamento dell’alluce',
  'exercises.bigToeLift.rationale': 'Insegna all’alluce a muoversi da solo.',
  'exercises.bigToeLift.cue': 'Solleva solo l’alluce. Le altre quattro dita restano a terra.',

  'exercises.towelScrunch.title': 'Raccogli l’asciugamano',
  'exercises.towelScrunch.rationale': 'Allena la presa delle dita. Per l’arco fa di più il piede corto.',
  'exercises.towelScrunch.cue': 'Tira a te l’asciugamano con le dita. Il tallone resta giù.',

  'exercises.kneeToWall.title': 'Ginocchio al muro',
  'exercises.kneeToWall.rationale': 'Libera la caviglia così il tallone non si prende la tensione.',
  'exercises.kneeToWall.cue': 'Tallone ben a terra. Porta il ginocchio in avanti sopra il secondo dito.',

  'exercises.balancePillow.title': 'Equilibrio sul cuscino',
  'exercises.balancePillow.rationale': 'Una superficie morbida fa lavorare la caviglia a ogni oscillazione.',
  'exercises.balancePillow.cue': 'Mettiti accanto a un muro. Ginocchio morbido, sguardo avanti.',

  'exercises.heelDropStraight.title': 'Discese sul tallone',
  'exercises.heelDropStraight.rationale': 'Scendere piano è ciò che ricostruisce polpaccio e tendine d’Achille.',
  'exercises.heelDropStraight.cue': 'Sali con due piedi, scendi piano su uno. Lascia scendere il tallone sotto il gradino.',

  'exercises.tibialisRaise.title': 'Sollevamenti delle punte',
  'exercises.tibialisRaise.rationale': 'Rinforza il muscolo della tibia che stabilizza ogni passo.',
  'exercises.tibialisRaise.cue': 'Schiena al muro. Solleva le punte, talloni a terra.',

  'exercises.stepDown.title': 'Discesa dal gradino',
  'exercises.stepDown.rationale': 'Controlla il ginocchio così il piede non atterra da solo.',
  'exercises.stepDown.cue': 'Il ginocchio segue le dita. Appoggia il tallone - non lasciarti cadere.',

  'exercises.soleMassage.title': 'Massaggio della pianta',
  'exercises.soleMassage.rationale': 'Può dare sollievo alla pianta stanca dopo una lunga giornata.',
  'exercises.soleMassage.cue': 'Passate decise col pollice dal tallone alle dita. Alleggerisci dove senti fitte.',

  'exercises.pogoHops.title': 'Saltelli pogo',
  'exercises.pogoHops.rationale': 'Insegna di nuovo al piede a rimbalzare - solo quando il dolore è passato.',
  'exercises.pogoHops.cue': 'Saltelli piccoli e rapidi a caviglie rigide. Fermati se il tallone fa male.',

  // ── The morning stretch ──────────────────────────────────────────────────
  'exercises.morningStretch.copy':
    'Prima di alzarti: tira le dita verso di te, 10 secondi, 10 volte.',

  // ── Load notes ───────────────────────────────────────────────────────────
  'exercises.loadNote.backpack': 'Aggiungi uno zaino. Pesante abbastanza che l’ultima ripetizione sia davvero l’ultima.',
  'exercises.loadNote.heavier': 'Aggiungi peso. Otto ripetizioni dovrebbero essere tutto quello che hai.',
  'exercises.loadNote.towelOff': 'Via l’asciugamano. Solo il tuo peso. Questa è la versione che continui a fare.',

  // ── Categories ───────────────────────────────────────────────────────────
  'exercises.category.fitness': 'Allenamento',
  'exercises.category.mobility': 'Mobilità',
  'exercises.category.recovery': 'Recupero',
  'exercises.category.habit': 'Abitudine',

  // ── Dose ─────────────────────────────────────────────────────────────────
  'exercises.dose.setsReps': '{sets} × {reps}',
  'exercises.dose.setsHold': '{sets} × {seconds} s',
  'exercises.dose.hold': '{seconds} s',
  'exercises.dose.holdMinutes': '{minutes} min',
  'exercises.dose.sets': { one: '{count} serie', other: '{count} serie' },
  'exercises.dose.bothFeet': '{dose} · entrambi i piedi',
  'exercises.dose.reps': {
    one: '{count} ripetizione',
    other: '{count} ripetizioni',
  },
  'exercises.dose.holds': {
    one: '{count} tenuta di {seconds} s',
    other: '{count} tenute di {seconds} s',
  },
  'exercises.dose.inSets': '{sets} × {amount}',
  'exercises.dose.eachFoot': '{dose} · per piede',
  'exercises.dose.eachLeg': '{dose} · per gamba',
  'exercises.dose.eachSide': '{dose} · per lato',
  // BEGIN step cues (generated from the photo manifest; see scripts/exercise-photos.mjs)
  'exercises.stepLabel': 'Passo {n} di {total}',
  'exercises.calfStretchStraight.step1': 'Mettiti di fronte a un muro, con le mani appoggiate.',
  'exercises.calfStretchStraight.step2': 'Fai un passo indietro con un piede.',
  'exercises.calfStretchStraight.step3': 'Gamba dietro tesa, tallone a terra. Spingi in avanti.',
  'exercises.ankleRocks.step1': 'Posizione a passo, con la mano sul ginocchio davanti.',
  'exercises.ankleRocks.step2': 'Porta il ginocchio oltre le dita.',
  'exercises.ankleRocks.step3': 'Ginocchio avanti, il tallone resta a terra.',
  'exercises.balancePillow.step1': 'Mettiti in piedi sul cuscino, vicino a un muro.',
  'exercises.balancePillow.step2': 'Solleva un piede.',
  'exercises.balancePillow.step3': 'Resta fermo. Lascia lavorare la caviglia.',
  'exercises.bandInversion.step1': 'Incrocia le caviglie. Passa la fascia intorno al piede di sotto e sotto quello di sopra, con i capi in mano.',
  'exercises.bandInversion.step2': 'Ruota la pianta del piede di sotto verso l’interno.',
  'exercises.bandInversion.step3': 'Pianta rivolta all’interno, ginocchio fermo. Torna lentamente alla posizione iniziale.',
  'exercises.bigToeLift.step1': 'Piede ben appoggiato a terra.',
  'exercises.bigToeLift.step2': 'Premi verso il basso e inizia a sollevare l’alluce.',
  'exercises.bigToeLift.step3': 'Alluce su, le altre dita distese.',
  'exercises.eyesClosedStand.step1': 'Stai dritto, piedi uniti, braccia incrociate.',
  'exercises.eyesClosedStand.step2': 'Chiudi gli occhi. Resta fermo.',
  'exercises.eyesClosedStand.step3': 'Piedi stabili. Resta vicino a un muro.',
  'exercises.footRoll.step1': 'Siediti dritto, con la palla sotto l’arco del piede.',
  'exercises.footRoll.step2': 'Fai rotolare lentamente verso il tallone.',
  'exercises.footRoll.step3': 'Torna a rotolare verso le dita.',
  'exercises.fasciaStretch.step1': 'Incrocia il piede sopra il ginocchio.',
  'exercises.fasciaStretch.step2': 'Afferra le dita del piede.',
  'exercises.fasciaStretch.step3': 'Tira le dita verso di te. Senti l’arco.',
  'exercises.heelRaiseDouble.step1': 'Stai in piedi con entrambi i piedi ben appoggiati.',
  'exercises.heelRaiseDouble.step2': 'Inizia a salire sulle punte.',
  'exercises.heelRaiseDouble.step3': 'In alto, sull’avampiede.',
  'exercises.heelRaiseHold.step1': 'Stai dritto, piedi ben appoggiati.',
  'exercises.heelRaiseHold.step2': 'Sali lentamente.',
  'exercises.heelRaiseHold.step3': 'Resta in alto. Non scendere.',
  'exercises.heelRaiseTowel.step1': 'Dita su un asciugamano arrotolato, tallone appoggiato.',
  'exercises.heelRaiseTowel.step2': 'Solleva il tallone.',
  'exercises.heelRaiseTowel.step3': 'Tallone alto. Scendi lentamente.',
  'exercises.hipAbduction.step1': 'Sdraiati su un fianco, con le gambe unite.',
  'exercises.hipAbduction.step2': 'Solleva la gamba sopra, con le dita in avanti.',
  'exercises.hipAbduction.step3': 'Gamba sopra in alto. Scendi lentamente.',
  'exercises.pogoHops.step1': 'Stai dritto, con le mani sui fianchi.',
  'exercises.pogoHops.step2': 'Piega le caviglie, pronto a saltare.',
  'exercises.pogoHops.step3': 'Fai piccoli saltelli leggeri sull’avampiede.',
  'exercises.singleLegHold.step1': 'Stai dritto, con le mani sui fianchi.',
  'exercises.singleLegHold.step2': 'Sposta il peso su un piede solo.',
  'exercises.singleLegHold.step3': 'Solleva l’altro piede. Resta fermo.',
  'exercises.stepDown.step1': 'Sali in piedi sul gradino.',
  'exercises.stepDown.step2': 'Abbassa l’altro piede verso il pavimento.',
  'exercises.stepDown.step3': 'Tocca terra con il tallone, poi torna su.',
  'exercises.heelDropStraight.step1': 'Sali su entrambi i piedi.',
  'exercises.heelDropStraight.step2': 'Sposta il peso su un piede solo.',
  'exercises.heelDropStraight.step3': 'Abbassa il tallone sotto il livello del gradino.',
  'exercises.heelRaisePlain.step1': 'Stai su un piede, con una mano sul muro.',
  'exercises.heelRaisePlain.step2': 'Sali a metà. Tre secondi per salire.',
  'exercises.heelRaisePlain.step3': 'In alto. Scendi lentamente per tre secondi.',
  'exercises.retestCalfRaise.step1': 'Un solo piede, con le punte delle dita sul muro.',
  'exercises.retestCalfRaise.step2': 'Sali.',
  'exercises.retestCalfRaise.step3': 'In alto, con il tallone il più alto possibile.',
  'exercises.kneeToWall.step1': 'Inginocchiati di fronte al muro, con le mani appoggiate.',
  'exercises.kneeToWall.step2': 'Il ginocchio avanza verso il muro.',
  'exercises.kneeToWall.step3': 'Ginocchio avanti, il tallone resta appoggiato.',
  'exercises.shortFootSeated.step1': 'Piede appoggiato, dita lunghe e rilassate.',
  'exercises.shortFootSeated.step2': 'Inizia a sollevare l’arco.',
  'exercises.shortFootSeated.step3': 'Forma una cupola con l’arco. Le dita restano distese.',
  'exercises.shortFootDouble.step1': 'Stai su entrambi i piedi, con le dita lunghe e distese.',
  'exercises.shortFootDouble.step2': 'Inizia a sollevare l’arco.',
  'exercises.shortFootDouble.step3': 'Arco sollevato, le dita restano distese.',
  'exercises.shortFootSingle.step1': 'Stai su un piede, con le dita lunghe e distese.',
  'exercises.shortFootSingle.step2': 'Inizia a sollevare l’arco.',
  'exercises.shortFootSingle.step3': 'Arco sollevato. L’alluce resta a terra.',
  'exercises.calfStretchBent.step1': 'Mani sul muro, piedi vicini.',
  'exercises.calfStretchBent.step2': 'Inizia a piegare entrambe le ginocchia.',
  'exercises.calfStretchBent.step3': 'Ginocchia piegate, i talloni restano a terra.',
  'exercises.heelRaiseSeated.step1': 'Siediti dritto, piedi appoggiati, mani sulle ginocchia.',
  'exercises.heelRaiseSeated.step2': 'Inizia a sollevare i talloni.',
  'exercises.heelRaiseSeated.step3': 'Spingi verso l’alto, fino a salire sull’avampiede.',
  'exercises.towelScrunch.step1': 'Piede appoggiato sull’asciugamano, dita distese.',
  'exercises.towelScrunch.step2': 'Inizia a piegare le dita.',
  'exercises.towelScrunch.step3': 'Dita piegate, asciugamano tirato verso di te.',
  'exercises.soleMassage.step1': 'Piede sul ginocchio, pollici sul tallone.',
  'exercises.soleMassage.step2': 'Premi lungo l’arco.',
  'exercises.soleMassage.step3': 'Finisci all’avampiede.',
  'exercises.tibialisRaise.step1': 'Schiena contro il muro, piedi appoggiati.',
  'exercises.tibialisRaise.step2': 'Inizia a sollevare le dita.',
  'exercises.tibialisRaise.step3': 'Dita in alto. I talloni restano a terra.',
  'exercises.toeSpread.step1': 'Piede appoggiato, dita unite.',
  'exercises.toeSpread.step2': 'Inizia ad allargare le dita.',
  'exercises.toeSpread.step3': 'Dita ben allargate.',
  'exercises.heelToeWalk.step1': 'Appoggia prima il tallone.',
  'exercises.heelToeWalk.step2': 'Rotola in avanti lungo il piede.',
  'exercises.heelToeWalk.step3': 'Piede appoggiato, il tallone dietro si solleva.',
  'exercises.barefootHome.step1': 'Stai rilassato, con i piedi alla larghezza delle anche.',
  'exercises.barefootHome.step2': 'Fai un passo lento.',
  'exercises.barefootHome.step3': 'Fai un altro passo, un piede alla volta.',
  'exercises.breathingReset.step1': 'Siediti dritto, con le mani sulle cosce.',
  'exercises.breathingReset.step2': 'Inspira. Mano sulla pancia.',
  'exercises.breathingReset.step3': 'Espira lentamente. Spalle rilassate.',
  // END step cues
};
