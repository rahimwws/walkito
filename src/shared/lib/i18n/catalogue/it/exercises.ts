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
  'exercises.strength.question': '{move}: com’è andata?',
  'exercises.strength.amount': '{sets} × {reps}',
  'exercises.strength.perLeg': '{sets} × {reps} per gamba',
  'exercises.strength.previous': '{amount}, prima {last}',
  'exercises.strength.wear': '{dose} · con lo zaino',
  'exercises.strength.more': '{dose} · aggiungi peso allo zaino',
  'exercises.strength.next': '{move}: {from} → {to} la prossima volta',
  'exercises.strength.backpack': 'Con lo zaino',
  'exercises.strength.heavier': 'Aggiungi peso allo zaino',
  // ── Mobility ─────────────────────────────────────────────────────────────
  'exercises.fasciaStretch.title': 'Allungamento plantare',
  'exercises.fasciaStretch.rationale': 'Fai la prima serie prima di appoggiare il piede a terra.',
  'exercises.fasciaStretch.cue': 'Tira le dita verso di te finché senti l’arco, non il polpaccio.',

  'exercises.calfStretchStraight.title': 'Allungamento del polpaccio',
  'exercises.calfStretchStraight.rationale': 'Con la gamba dietro tesa, allunghi la parte alta del polpaccio.',
  'exercises.calfStretchStraight.cue': 'Punta il piede dietro in avanti. Tieni la gamba tesa e il tallone a terra.',

  'exercises.calfStretchBent.title': 'Allungamento del soleo',
  'exercises.calfStretchBent.rationale':
    'Piegando entrambe le ginocchia, allunghi soprattutto il soleo, il muscolo profondo del polpaccio.',
  'exercises.calfStretchBent.cue': 'Piega un po’ entrambe le ginocchia. Tieni entrambi i talloni a terra.',

  'exercises.ankleRocks.title': 'Mobilità della caviglia al muro',
  'exercises.ankleRocks.rationale': 'Riscalda la caviglia senza alzare il tallone. Fermati se senti un pizzicore davanti alla caviglia.',
  'exercises.ankleRocks.cue': 'Tieni a terra il tallone del piede davanti e allinea il ginocchio al secondo dito.',

  // ── The loaded work ──────────────────────────────────────────────────────
  'exercises.heelRaiseTowel.title': 'Sollevamenti dei talloni',
  'exercises.heelRaiseTowel.rationale':
    'L’asciugamano solleva le dita e mette in tensione la fascia plantare. Evita se ti fanno male le dita. Fermati quando puoi fare ancora 1 o 2 ripetizioni. Se 12 sono facili, metti uno zaino.',
  'exercises.heelRaiseTowel.cue': 'Metti il rotolo sotto le dita, non sotto l’avampiede.',

  'exercises.heelRaisePlain.title': 'Sollevamenti su una gamba',
  'exercises.heelRaisePlain.rationale':
    'Alleni un polpaccio alla volta. Fermati quando puoi fare ancora 1 o 2 ripetizioni. Se 12 sono facili, metti uno zaino.',
  'exercises.heelRaisePlain.cue':
    'Sali in 3 secondi, tieni per 2 e scendi in 3. Usa il muro per tenerti in equilibrio.',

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

  'exercises.toeSpread.title': 'Apri e premi le dita',
  'exercises.toeSpread.rationale': 'Allenati a muovere le dita separatamente. Fermati se senti dolore o un crampo.',
  'exercises.toeSpread.cue': 'Tieni a terra i talloni e la base delle dita. Le tre dita centrali restano sollevate.',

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
  'exercises.heelRaiseSeated.rationale': 'Sulla sedia alleni i polpacci senza sollevare il peso del corpo.',
  'exercises.heelRaiseSeated.cue': 'Ginocchia sopra i piedi. Solleva entrambi i talloni senza arricciare le dita.',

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
  'exercises.kneeToWall.rationale': 'Impari a flettere la caviglia senza alzare il tallone.',
  'exercises.kneeToWall.cue': 'Porta il ginocchio in linea con il secondo dito. Se non arrivi al muro, avvicinati.',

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
  'exercises.soleMassage.cue': 'Scorri con i pollici dal tallone alla base delle dita. Premi meno se fa male.',

  'exercises.pogoHops.title': 'Saltelli pogo',
  'exercises.pogoHops.rationale': 'Insegna di nuovo al piede a rimbalzare - solo quando il dolore è passato.',
  'exercises.pogoHops.cue': 'Saltelli piccoli e rapidi a caviglie rigide. Fermati se il tallone fa male.',

  'exercises.heelRaiseStep.title': 'Polpacci sul gradino',
  'exercises.heelRaiseStep.rationale':
    'Qui il tallone scende di più. Resta in piano se senti dolore dietro il tallone o non controlli la discesa. Fermati quando puoi fare ancora 1 o 2 ripetizioni. Se 12 sono facili, metti uno zaino.',
  'exercises.heelRaiseStep.cue':
    'Tieniti al corrimano. Appoggia un avampiede sul gradino e tieni l’altro piede sollevato.',

  'exercises.bigToePress.title': 'Spinta dell’alluce',
  'exercises.bigToePress.rationale':
    'Alleni i muscoli che abbassano gli alluci. Evita se perdi l’equilibrio o senti dolore sotto un alluce.',
  'exercises.bigToePress.cue': 'Tieni talloni e avampiedi a terra senza arricciare le dita.',

  'exercises.marchHeelRaise.title': 'Marcia a ginocchia alte',
  'exercises.marchHeelRaise.rationale':
    'Riscalda polpacci e anche. Evita se perdi l’equilibrio o senti dolore al tallone, al tendine d’Achille o all’avampiede.',
  'exercises.marchHeelRaise.cue':
    'Solleva la punta del piede in aria. Tieni tesa la gamba d’appoggio. Non saltare.',

  'exercises.splitSquat.title': 'Affondo sul posto',
  'exercises.splitSquat.rationale':
    'Alleni cosce e glutei. Evita se zoppichi o ti fa male il tallone o l’alluce del piede dietro. Se ti fa male il ginocchio, scendi meno. Fermati se il dolore continua.',
  'exercises.splitSquat.cue': 'Tieni a terra il tallone davanti e il ginocchio in linea con le dita del piede.',

  'exercises.sideHopHold.title': 'Salto laterale e stop',
  'exercises.sideHopHold.rationale':
    'Dopo il riscaldamento, prova ad atterrare su un piede. Evita in caso di dolore, gonfiore, distorsione recente o atterraggio instabile.',
  'exercises.sideHopHold.cue': 'Atterra sull’avampiede e poi appoggia il tallone. Ginocchio in linea con le dita.',

  'exercises.starReach.title': 'Tocchi a stella',
  'exercises.starReach.rationale':
    'Alleni l’equilibrio. Usa un appoggio se serve. Evita se la caviglia cede o in caso di dolore, gonfiore o distorsione recente.',
  'exercises.starReach.cue':
    'Tieni il peso sulla gamba d’appoggio, il ginocchio leggermente piegato e il tallone a terra.',

  'exercises.splitStep.title': 'Split step',
  'exercises.splitStep.rationale':
    'Dopo il riscaldamento, prova la partenza laterale. Evita su superfici scivolose, se saltare fa male o in caso di gonfiore, instabilità o distorsione recente.',
  'exercises.splitStep.cue': 'Tieni le ginocchia piegate. Spingi appena tocchi terra, senza pause.',

  // ── The morning stretch ──────────────────────────────────────────────────
  'exercises.morningStretch.copy':
    'Prima di alzarti: tira le dita verso di te, 10 secondi, 10 volte.',

  // ── Load notes ───────────────────────────────────────────────────────────
  'exercises.loadNote.backpack': 'Quando fai 12 ripetizioni con facilità, metti uno zaino sulle spalle.',
  'exercises.loadNote.heavier': 'Fermati quando potresti ancora fare una o due ripetizioni.',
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
  'exercises.dose.landings': '{sets} × {each} atterraggi per lato',
  'exercises.dose.starts': '{sets} × {reps} partenze',
  'exercises.dose.starRounds': '{rounds} giri',
  'exercises.dose.eachLeg': '{dose} · per gamba',
  'exercises.dose.eachSide': '{dose} · per lato',
  // BEGIN step cues (generated from the photo manifest; see scripts/exercise-photos.mjs)
  'exercises.stepLabel': 'Passo {n} di {total}',
  'exercises.calfStretchStraight.step1': 'Mettiti di fronte a un muro, con le mani appoggiate.',
  'exercises.calfStretchStraight.step2': 'Fai un passo indietro con un piede.',
  'exercises.calfStretchStraight.step3': 'Gamba dietro tesa, tallone a terra. Spingi in avanti.',
  'exercises.ankleRocks.step1': 'Di fronte al muro, fai un piccolo passo avanti.',
  'exercises.ankleRocks.step2': 'Avvicina il ginocchio della gamba davanti al muro.',
  'exercises.ankleRocks.step3': 'Torna indietro e ripeti. Poi cambia piede.',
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
  'exercises.heelRaiseTowel.step1': 'Appoggiati al muro. Su un piede solo, dita sull’asciugamano arrotolato.',
  'exercises.heelRaiseTowel.step2': 'Tieni l’avampiede a terra. Sali in 3 secondi.',
  'exercises.heelRaiseTowel.step3': 'Tieni per 2 secondi. Scendi in 3.',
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
  'exercises.heelRaisePlain.step2': 'Solleva il tallone in 3 secondi.',
  'exercises.heelRaisePlain.step3': 'Tieni per 2 secondi. Scendi in 3.',
  'exercises.retestCalfRaise.step1': 'Un solo piede, con le punte delle dita sul muro.',
  'exercises.retestCalfRaise.step2': 'Sali.',
  'exercises.retestCalfRaise.step3': 'In alto, con il tallone il più alto possibile.',
  'exercises.kneeToWall.step1': 'Appoggia un ginocchio a terra e le mani al muro.',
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
  'exercises.heelRaiseSeated.step2': 'Solleva entrambi i talloni senza arricciare le dita.',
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
  'exercises.toeSpread.step1': 'Siediti con i piedi a terra. Solleva tutte le dita.',
  'exercises.toeSpread.step2': 'Allarga i mignoli verso l’esterno e premili a terra.',
  'exercises.toeSpread.step3': 'Allontana gli alluci dalle altre dita e premili a terra. Mantieni la posizione.',
  'exercises.heelToeWalk.step1': 'Appoggia prima il tallone.',
  'exercises.heelToeWalk.step2': 'Rotola in avanti lungo il piede.',
  'exercises.heelToeWalk.step3': 'Piede appoggiato, il tallone dietro si solleva.',
  'exercises.barefootHome.step1': 'Stai rilassato, con i piedi alla larghezza delle anche.',
  'exercises.barefootHome.step2': 'Fai un passo lento.',
  'exercises.barefootHome.step3': 'Fai un altro passo, un piede alla volta.',
  'exercises.breathingReset.step1': 'Siediti dritto, con le mani sulle cosce.',
  'exercises.breathingReset.step2': 'Inspira. Mano sulla pancia.',
  'exercises.breathingReset.step3': 'Espira lentamente. Spalle rilassate.',
  'exercises.heelRaiseStep.step1': 'Tieniti al corrimano. Un avampiede sul bordo, tallone più in basso.',
  'exercises.heelRaiseStep.step2': 'Sali più in alto che puoi, col ginocchio teso.',
  'exercises.heelRaiseStep.step3': 'Fai una pausa. Abbassa piano il tallone sotto il livello del gradino.',
  'exercises.bigToePress.step1': 'Polpastrelli al muro. Inclinati in avanti dalle caviglie, talloni a terra.',
  'exercises.bigToePress.step2': 'Premi entrambi gli alluci a terra senza piegarli.',
  'exercises.bigToePress.step3': 'Solleva le altre dita. Continua a premere per 3 secondi, poi rilassa.',
  'exercises.marchHeelRaise.step1': 'In piedi, con i piedi alla larghezza del bacino.',
  'exercises.marchHeelRaise.step2': 'Alza un ginocchio fino all’anca e solleva il tallone opposto.',
  'exercises.marchHeelRaise.step3': 'Appoggia il piede piano. Cambia lato senza saltare.',
  'exercises.splitSquat.step1': 'Fai un passo lungo indietro. Lascia sollevato il tallone dietro.',
  'exercises.splitSquat.step2': 'Piega entrambe le ginocchia. Scendi in verticale senza spostare i piedi.',
  'exercises.splitSquat.step3': 'Prima di toccare terra con il ginocchio dietro, spingi per risalire.',
  'exercises.sideHopHold.step1': 'Su un pavimento che non scivola, stai su un piede accanto a una linea.',
  'exercises.sideHopHold.step2': 'Salta di lato oltre la linea e atterra sull’altro piede.',
  'exercises.sideHopHold.step3':
    'Piega il ginocchio. Dopo 2 secondi di pausa, torna con un salto.',
  'exercises.starReach.step1': 'Stai su un piede. Solleva l’altro appena da terra.',
  'exercises.starReach.step2': 'Tocca terra con la punta del piede davanti, di lato e poi dietro.',
  'exercises.starReach.step3': 'Riporta il piede al centro dopo ogni tocco.',
  'exercises.splitStep.step1': 'Preparati con le ginocchia leggermente piegate.',
  'exercises.splitStep.step2':
    'Salta appena prima del colpo avversario. Atterra sugli avampiedi a gambe divaricate.',
  'exercises.splitStep.step3': 'Spingi e fai un passo di lato. Torna al centro e cambia lato.',
  // END step cues
};
