/**
 * The exercise catalogue, in German.
 *
 * Anatomy is the standard term a German physiotherapist uses: Plantarfaszie,
 * Wade, Soleus, Schienbein, Fußgewölbe, Ferse, Knöchel, Achillessehne. "Ball
 * of the foot" is «Fußballen», toes are «Zehen», the big toe «großer Zeh».
 *
 * `du` throughout. Cues lead with the physical instruction, imperative first:
 * they are followed by somebody standing on a painful foot, so the verb comes
 * early and the qualifier after it. Titles stay short, because German
 * compounds run long and a title must survive one line at 24pt.
 */
export const EXERCISES_DE = {
  'exercises.strength.question': '{move}: Wie war’s?',
  'exercises.strength.amount': '{sets} × {reps}',
  'exercises.strength.perLeg': '{sets} × {reps} je Bein',
  'exercises.strength.previous': '{amount}, vorher {last}',
  'exercises.strength.wear': '{dose} · mit Rucksack',
  'exercises.strength.more': '{dose} · mehr Gewicht in den Rucksack',
  'exercises.strength.next': '{move}: nächstes Mal {from} → {to}',
  'exercises.strength.backpack': 'Mit Rucksack',
  'exercises.strength.heavier': 'Mehr Gewicht in den Rucksack',
  // ── Mobility ─────────────────────────────────────────────────────────────
  'exercises.fasciaStretch.title': 'Plantar-Dehnung',
  'exercises.fasciaStretch.rationale': 'Mach die erste Runde, bevor dein Fuß den Boden berührt.',
  'exercises.fasciaStretch.cue': 'Zieh die Zehen zu dir, bis du das Gewölbe spürst, nicht die Wade.',

  'exercises.calfStretchStraight.title': 'Wadendehnung',
  'exercises.calfStretchStraight.rationale': 'Mit gestrecktem hinterem Bein dehnst du die Wade weiter oben.',
  'exercises.calfStretchStraight.cue': 'Die hintere Fußspitze zeigt nach vorn. Bein gestreckt, Ferse am Boden.',

  'exercises.calfStretchBent.title': 'Soleus-Dehnung',
  'exercises.calfStretchBent.rationale':
    'Mit gebeugten Knien dehnst du vor allem den Soleus, den tiefen Wadenmuskel.',
  'exercises.calfStretchBent.cue': 'Beug beide Knie leicht. Beide Fersen bleiben flach am Boden.',

  'exercises.ankleRocks.title': 'Sprunggelenk an der Wand mobilisieren',
  'exercises.ankleRocks.rationale': 'Wärme das Sprunggelenk auf, ohne die Ferse anzuheben. Hör auf, wenn es vorne im Gelenk zwickt.',
  'exercises.ankleRocks.cue': 'Lass die vordere Ferse am Boden und führe das Knie über den zweiten Zeh.',

  // ── The loaded work ──────────────────────────────────────────────────────
  'exercises.heelRaiseTowel.title': 'Fersenheben',
  'exercises.heelRaiseTowel.rationale':
    'Das Handtuch hebt die Zehen an und spannt die Plantarfaszie. Nicht bei Zehenschmerzen. Hör auf, wenn du noch 1–2 Wiederholungen schaffst. Fallen dir 12 leicht, setz einen Rucksack auf.',
  'exercises.heelRaiseTowel.cue': 'Leg die Rolle unter die Zehen, nicht unter den Fußballen.',

  'exercises.heelRaisePlain.title': 'Einbeiniges Fersenheben',
  'exercises.heelRaisePlain.rationale':
    'Jede Wade arbeitet für sich. Hör auf, wenn du noch 1–2 Wiederholungen schaffst. Fallen dir 12 leicht, setz einen Rucksack auf.',
  'exercises.heelRaisePlain.cue':
    'In 3 Sekunden hoch, 2 Sekunden halten, in 3 zurück. Die Wand hilft dir, das Gleichgewicht zu halten.',

  // ── Intrinsic foot work ──────────────────────────────────────────────────
  'exercises.shortFootSeated.title': 'Kurzer Fuß',
  'exercises.shortFootSeated.rationale': 'Der Muskel, der dein Gewölbe hält, sitzt im Fuß selbst.',
  'exercises.shortFootSeated.cue': 'Krall die Zehen nicht ein. Zieh den Fußballen Richtung Ferse.',

  'exercises.shortFootDouble.title': 'Kurzer Fuß im Stehen',
  'exercises.shortFootDouble.rationale': 'Derselbe Muskel, jetzt unter deinem Gewicht.',
  'exercises.shortFootDouble.cue': 'Die Zehen bleiben flach und lang. Nur das Gewölbe hebt sich.',

  'exercises.shortFootSingle.title': 'Kurzer Fuß, einbeinig',
  'exercises.shortFootSingle.rationale': 'Mit einem Fuß allein zeigt sich die schwächere Seite.',
  'exercises.shortFootSingle.cue': 'Lass den großen Zeh unten. Hebt er sich, mogelt das Gewölbe.',

  'exercises.toeSpread.title': 'Zehen spreizen und aufdrücken',
  'exercises.toeSpread.rationale': 'Übe, die Zehen einzeln zu bewegen. Hör bei Schmerzen oder einem Krampf auf.',
  'exercises.toeSpread.cue': 'Fersen und Ballen bleiben am Boden, die drei mittleren Zehen oben.',

  'exercises.bandInversion.title': 'Band nach innen',
  'exercises.bandInversion.rationale':
    'Den Fuß nach innen drehen trainiert den Muskel, der unter dem Gewölbe verläuft.',
  'exercises.bandInversion.cue': 'Beweg den Fuß, nicht das Bein. Das Knie bleibt ruhig.',

  'exercises.hipAbduction.title': 'Seitliches Beinheben',
  'exercises.hipAbduction.rationale': 'Eine stabilere Hüfte macht den Stand auf einem Bein leichter.',
  'exercises.hipAbduction.cue': 'Leg dich auf die Seite. Heb das obere Bein hoch und leicht nach hinten, Zehen zeigen nach vorn.',

  // ── Balance ──────────────────────────────────────────────────────────────
  'exercises.singleLegHold.title': 'Einbeinstand',
  'exercises.singleLegHold.rationale': 'Auf einem Bein stehen ist der Test, bei dem dein Fuß zuerst nachgibt.',
  'exercises.singleLegHold.cue': 'Schau auf einen Punkt. Lass den Fuß wackeln - das soll er.',

  'exercises.eyesClosedStand.title': 'Stehen mit geschlossenen Augen',
  'exercises.eyesClosedStand.rationale': 'Mit geschlossenen Augen muss der Fuß das Gleichgewicht halten.',
  'exercises.eyesClosedStand.cue': 'Stell dich an eine Wand. Danach greifen ist in Ordnung.',

  'exercises.heelToeWalk.title': 'Fersen-Zehen-Gang',
  'exercises.heelToeWalk.rationale':
    'Beim Gehen von der Ferse zu den Zehen wird das Gewölbe der Reihe nach be- und entlastet.',
  'exercises.heelToeWalk.cue': 'Erst landet die Ferse, dann abrollen. So langsam, dass du mitten im Schritt anhalten kannst.',

  // ── What closes a session ────────────────────────────────────────────────
  'exercises.footRoll.title': 'Fuß rollen',
  'exercises.footRoll.rationale': 'Ein paar Minuten Rollen können die Sohle eine Weile entlasten.',
  'exercises.footRoll.cue': 'Langsam und fest. Wenn du das Gesicht verziehst, nimm Druck raus.',

  'exercises.barefootHome.title': 'Barfuß zu Hause',
  'exercises.barefootHome.rationale': 'Jede Stunde barfuß ist eine Stunde, in der der Fuß arbeitet.',
  'exercises.barefootHome.cue': 'Nur drinnen, auf ebenem Boden, langsam steigern. Nicht, solange die Ferse schmerzt.',

  'exercises.breathingReset.title': 'Ruhig atmen',
  'exercises.breathingReset.rationale': 'Eine Minute langsames Atmen schließt die Einheit richtig ab.',
  'exercises.breathingReset.cue': 'Länger aus als ein. Das ist alles.',

  // ── The weekly plan's additions ──────────────────────────────────────────
  'exercises.heelRaiseDouble.title': 'Beidbeiniges Fersenheben',
  'exercises.heelRaiseDouble.rationale': 'Beide Füße teilen sich die Last, während die Wade wach wird.',
  'exercises.heelRaiseDouble.cue': 'Geh gerade über die großen Zehen hoch, dann langsam ablassen.',

  'exercises.heelRaiseSeated.title': 'Fersenheben im Sitzen',
  'exercises.heelRaiseSeated.rationale': 'Im Sitzen trainierst du die Waden, ohne dein Körpergewicht anzuheben.',
  'exercises.heelRaiseSeated.cue': 'Knie über den Füßen. Heb beide Fersen, ohne die Zehen zu krallen.',

  'exercises.heelRaiseHold.title': 'Fersenheben halten',
  'exercises.heelRaiseHold.rationale': 'Oben halten belastet die Sehne ohne Federn.',
  'exercises.heelRaiseHold.cue': 'Hoch, dann oben still bleiben - nicht wieder absinken.',

  'exercises.bigToeLift.title': 'Großen Zeh heben',
  'exercises.bigToeLift.rationale': 'Bringt dem großen Zeh bei, sich allein zu bewegen.',
  'exercises.bigToeLift.cue': 'Heb nur den großen Zeh. Die anderen vier bleiben flach am Boden.',

  'exercises.towelScrunch.title': 'Handtuch greifen',
  'exercises.towelScrunch.rationale': 'Trainiert den Griff der Zehen. Für das Gewölbe selbst bringt der kurze Fuß mehr.',
  'exercises.towelScrunch.cue': 'Zieh das Handtuch mit den Zehen zu dir. Die Ferse bleibt unten.',

  'exercises.kneeToWall.title': 'Knie zur Wand',
  'exercises.kneeToWall.rationale': 'Du übst, das Sprunggelenk zu beugen, ohne die Ferse anzuheben.',
  'exercises.kneeToWall.cue':
    'Schieb das Knie über den zweiten Zeh. Kommst du nicht an die Wand, rück näher heran.',

  'exercises.balancePillow.title': 'Balance auf dem Kissen',
  'exercises.balancePillow.rationale': 'Ein weicher Untergrund lässt den Knöchel bei jedem Wackeln arbeiten.',
  'exercises.balancePillow.cue': 'Stell dich neben eine Wand. Knie locker, Blick geradeaus.',

  'exercises.heelDropStraight.title': 'Fersen absenken',
  'exercises.heelDropStraight.rationale': 'Langsames Absenken baut Wade und Achillessehne wieder auf.',
  'exercises.heelDropStraight.cue': 'Mit beiden Füßen hoch, mit einem langsam runter. Lass die Ferse unter die Stufe sinken.',

  'exercises.tibialisRaise.title': 'Zehen heben',
  'exercises.tibialisRaise.rationale': 'Kräftigt den Schienbeinmuskel, der jeden Schritt stabilisiert.',
  'exercises.tibialisRaise.cue': 'Rücken an die Wand. Heb die Zehen, die Fersen bleiben unten.',

  'exercises.stepDown.title': 'Stufe runter',
  'exercises.stepDown.rationale': 'Kontrolliert das Knie, damit der Fuß nicht allein landet.',
  'exercises.stepDown.cue': 'Das Knie bleibt über den Zehen. Tipp die Ferse ab - nicht fallen lassen.',

  'exercises.soleMassage.title': 'Fußsohlen-Massage',
  'exercises.soleMassage.rationale': 'Kann eine müde Sohle nach einem langen Tag entlasten.',
  'exercises.soleMassage.cue': 'Streiche mit den Daumen von der Ferse zum Ballen. Bei Schmerzen weniger Druck.',

  'exercises.pogoHops.title': 'Pogo-Sprünge',
  'exercises.pogoHops.rationale': 'Bringt dem Fuß das Federn wieder bei - erst wenn der Schmerz weg ist.',
  'exercises.pogoHops.cue': 'Kleine, schnelle Sprünge mit festen Knöcheln. Hör auf, wenn die Ferse wehtut.',

  'exercises.heelRaiseStep.title': 'Wadenheben an der Stufe',
  'exercises.heelRaiseStep.rationale':
    'Die Ferse sinkt tiefer. Bleib am Boden, wenn die Ferse hinten schmerzt oder du sie nicht langsam senken kannst. Hör auf, wenn du noch 1–2 Wiederholungen schaffst. Fallen dir 12 leicht, setz einen Rucksack auf.',
  'exercises.heelRaiseStep.cue':
    'Halt dich am Geländer fest. Ein Fußballen bleibt auf der Stufe, der andere Fuß in der Luft.',

  'exercises.bigToePress.title': 'Großzehendruck',
  'exercises.bigToePress.rationale':
    'Du trainierst die Muskeln, die die großen Zehen nach unten drücken. Lass die Übung aus, wenn du unsicher stehst oder es unter einem großen Zeh wehtut.',
  'exercises.bigToePress.cue': 'Lass Fersen und Fußballen am Boden. Krall die Zehen nicht ein.',

  'exercises.marchHeelRaise.title': 'Marsch mit Kniehub',
  'exercises.marchHeelRaise.rationale':
    'Wärmt Waden und Hüften auf. Lass die Übung aus, wenn du unsicher stehst oder Ferse, Achillessehne oder Vorfuß schmerzen.',
  'exercises.marchHeelRaise.cue':
    'Zieh die Fußspitze des freien Fußes hoch. Lass das Standbein gestreckt. Nicht hüpfen.',

  'exercises.splitSquat.title': 'Ausfallschritt am Platz',
  'exercises.splitSquat.rationale':
    'Trainiert Oberschenkel und Gesäß. Nicht bei Hinken oder Schmerzen an der Ferse oder am großen Zeh hinten. Tut das Knie weh, geh weniger tief. Bleibt der Schmerz, hör auf.',
  'exercises.splitSquat.cue': 'Lass die vordere Ferse am Boden. Das Knie zeigt in Richtung der Zehen.',

  'exercises.sideHopHold.title': 'Seitsprung mit Stopp',
  'exercises.sideHopHold.rationale':
    'Übe nach dem Aufwärmen die Landung auf einem Bein. Lass die Übung bei Schmerzen, Schwellung, frischer Verstauchung oder unsicherer Landung aus.',
  'exercises.sideHopHold.cue': 'Lande auf dem Fußballen, dann setz die Ferse ab. Knie über den Zehen.',

  'exercises.starReach.title': 'Stern im Einbeinstand',
  'exercises.starReach.rationale':
    'Trainiert dein Gleichgewicht. Halt dich bei Bedarf fest. Nicht bei Schmerzen, Schwellung, frischer Verstauchung oder wenn der Fuß wegknickt.',
  'exercises.starReach.cue': 'Gewicht auf dem Standbein, Knie leicht gebeugt und Ferse am Boden.',

  'exercises.splitStep.title': 'Split-Step',
  'exercises.splitStep.rationale':
    'Übe nach dem Aufwärmen den Start zur Seite. Nicht auf glattem Boden, bei Schmerzen, Schwellung, frischer Verstauchung oder instabilem Sprunggelenk.',
  'exercises.splitStep.cue': 'Bleib tief. Drück dich bei der Landung sofort wieder ab.',

  // ── The morning stretch ──────────────────────────────────────────────────
  'exercises.morningStretch.copy':
    'Bevor du aufstehst: Zieh die Zehen zu dir, 10 Sekunden, 10-mal.',

  // ── Load notes ───────────────────────────────────────────────────────────
  'exercises.loadNote.backpack': 'Wenn dir 12 Wiederholungen leichtfallen, setz einen Rucksack auf.',
  'exercises.loadNote.heavier': 'Hör auf, wenn du noch eine oder zwei Wiederholungen schaffen würdest.',
  'exercises.loadNote.towelOff': 'Handtuch weg. Nur Körpergewicht. Das ist die Version, die du beibehältst.',

  // ── Categories ───────────────────────────────────────────────────────────
  'exercises.category.fitness': 'Training',
  'exercises.category.mobility': 'Beweglichkeit',
  'exercises.category.recovery': 'Erholung',
  'exercises.category.habit': 'Gewohnheit',

  // ── Dose ─────────────────────────────────────────────────────────────────
  'exercises.dose.setsReps': '{sets} × {reps}',
  'exercises.dose.setsHold': '{sets} × {seconds} s',
  'exercises.dose.hold': '{seconds} s',
  'exercises.dose.holdMinutes': '{minutes} Min.',
  'exercises.dose.sets': { one: '{count} Satz', other: '{count} Sätze' },
  'exercises.dose.bothFeet': '{dose} · beide Füße',
  'exercises.dose.reps': {
    one: '{count} Wiederholung',
    other: '{count} Wiederholungen',
  },
  'exercises.dose.holds': {
    one: '{count} Mal {seconds} s halten',
    other: '{count} Mal je {seconds} s halten',
  },
  'exercises.dose.inSets': '{sets} × {amount}',
  'exercises.dose.eachFoot': '{dose} · pro Fuß',
  'exercises.dose.landings': '{sets} × {each} Landungen je Seite',
  'exercises.dose.starts': '{sets} × {reps} Antritte',
  'exercises.dose.starRounds': '{rounds} Runden',
  'exercises.dose.eachLeg': '{dose} · pro Bein',
  'exercises.dose.eachSide': '{dose} · pro Seite',
  // BEGIN step cues (generated from the photo manifest; see scripts/exercise-photos.mjs)
  'exercises.stepLabel': 'Schritt {n} von {total}',
  'exercises.calfStretchStraight.step1': 'Stell dich vor eine Wand und stütz die Hände dagegen.',
  'exercises.calfStretchStraight.step2': 'Geh mit einem Fuß einen Schritt zurück.',
  'exercises.calfStretchStraight.step3': 'Hinteres Bein gestreckt, Ferse am Boden. Lehn dich nach vorn.',
  'exercises.ankleRocks.step1': 'Stell dich vor eine Wand. Mach einen kleinen Schritt nach vorn.',
  'exercises.ankleRocks.step2': 'Bewege das vordere Knie zur Wand.',
  'exercises.ankleRocks.step3': 'Wippe zurück und wiederhole. Wechsle dann den Fuß.',
  'exercises.balancePillow.step1': 'Stell dich auf das Kissen, nah an einer Wand.',
  'exercises.balancePillow.step2': 'Heb einen Fuß an.',
  'exercises.balancePillow.step3': 'Halte still. Lass das Sprunggelenk arbeiten.',
  'exercises.bandInversion.step1': 'Knöchel überkreuzen. Band um den unteren Fuß und unter den oberen legen, Enden in der Hand halten.',
  'exercises.bandInversion.step2': 'Dreh die Sohle des unteren Fußes nach innen.',
  'exercises.bandInversion.step3': 'Sohle nach innen gedreht, Knie ruhig. Dreh den Fuß langsam zurück.',
  'exercises.bigToeLift.step1': 'Fuß flach auf dem Boden.',
  'exercises.bigToeLift.step2': 'Drück nach unten und fang an, die große Zehe zu heben.',
  'exercises.bigToeLift.step3': 'Große Zehe oben, die anderen Zehen flach.',
  'exercises.eyesClosedStand.step1': 'Stell dich aufrecht hin, Füße zusammen, Arme gekreuzt.',
  'exercises.eyesClosedStand.step2': 'Schließ die Augen. Halte still.',
  'exercises.eyesClosedStand.step3': 'Die Füße stehen fest. Bleib nah an einer Wand.',
  'exercises.footRoll.step1': 'Setz dich aufrecht hin, den Ball unter dem Fußgewölbe.',
  'exercises.footRoll.step2': 'Roll langsam Richtung Ferse.',
  'exercises.footRoll.step3': 'Roll zurück Richtung Zehen.',
  'exercises.fasciaStretch.step1': 'Leg den Fuß über das Knie.',
  'exercises.fasciaStretch.step2': 'Greif die Zehen.',
  'exercises.fasciaStretch.step3': 'Zieh die Zehen zu dir. Spür das Fußgewölbe.',
  'exercises.heelRaiseDouble.step1': 'Stell dich mit beiden Füßen flach auf den Boden.',
  'exercises.heelRaiseDouble.step2': 'Fang an, dich auf die Zehen zu erheben.',
  'exercises.heelRaiseDouble.step3': 'Oben, auf den Fußballen.',
  'exercises.heelRaiseHold.step1': 'Stell dich aufrecht hin, Füße flach.',
  'exercises.heelRaiseHold.step2': 'Komm langsam hoch.',
  'exercises.heelRaiseHold.step3': 'Halte oben. Sink nicht ab.',
  'exercises.heelRaiseTowel.step1':
    'Stütz dich an der Wand ab. Steh auf einem Fuß, Zehen auf dem gerollten Handtuch.',
  'exercises.heelRaiseTowel.step2': 'Lass den Fußballen am Boden. Komm in 3 Sekunden hoch.',
  'exercises.heelRaiseTowel.step3': 'Halte 2 Sekunden. Senk die Ferse in 3 Sekunden.',
  'exercises.hipAbduction.step1': 'Leg dich auf die Seite, Beine übereinander.',
  'exercises.hipAbduction.step2': 'Heb das obere Bein an, die Zehen zeigen nach vorn.',
  'exercises.hipAbduction.step3': 'Oberes Bein oben. Lass es langsam ab.',
  'exercises.pogoHops.step1': 'Stell dich aufrecht hin, die Hände in die Hüften.',
  'exercises.pogoHops.step2': 'Beuge die Sprunggelenke, bereit zum Hüpfen.',
  'exercises.pogoHops.step3': 'Hüpf leicht auf den Fußballen.',
  'exercises.singleLegHold.step1': 'Stell dich aufrecht hin, die Hände in die Hüften.',
  'exercises.singleLegHold.step2': 'Verlagere das Gewicht auf einen Fuß.',
  'exercises.singleLegHold.step3': 'Heb den anderen Fuß an. Halte still.',
  'exercises.stepDown.step1': 'Stell dich auf die Stufe.',
  'exercises.stepDown.step2': 'Senk den anderen Fuß Richtung Boden.',
  'exercises.stepDown.step3': 'Tipp die Ferse am Boden an und kehr zurück.',
  'exercises.heelDropStraight.step1': 'Komm auf beiden Füßen hoch.',
  'exercises.heelDropStraight.step2': 'Verlagere das Gewicht auf einen Fuß.',
  'exercises.heelDropStraight.step3': 'Senk die Ferse unter die Stufe.',
  'exercises.heelRaisePlain.step1': 'Steh auf einem Fuß, eine Hand an der Wand.',
  'exercises.heelRaisePlain.step2': 'Heb die Ferse in 3 Sekunden.',
  'exercises.heelRaisePlain.step3': 'Halte 2 Sekunden. Senk die Ferse in 3 Sekunden.',
  'exercises.retestCalfRaise.step1': 'Ein Fuß, die Fingerspitzen an der Wand.',
  'exercises.retestCalfRaise.step2': 'Komm hoch.',
  'exercises.retestCalfRaise.step3': 'Oben, die Ferse so hoch wie möglich.',
  'exercises.kneeToWall.step1': 'Setz ein Knie auf den Boden und leg beide Hände an die Wand.',
  'exercises.kneeToWall.step2': 'Das Knie wandert zur Wand.',
  'exercises.kneeToWall.step3': 'Knie vorn, die Ferse bleibt flach am Boden.',
  'exercises.shortFootSeated.step1': 'Fuß flach, Zehen lang und entspannt.',
  'exercises.shortFootSeated.step2': 'Fang an, das Fußgewölbe anzuheben.',
  'exercises.shortFootSeated.step3': 'Wölb das Fußgewölbe an. Die Zehen bleiben flach.',
  'exercises.shortFootDouble.step1': 'Steh auf beiden Füßen, Zehen lang und flach.',
  'exercises.shortFootDouble.step2': 'Fang an, das Fußgewölbe anzuheben.',
  'exercises.shortFootDouble.step3': 'Fußgewölbe angehoben, die Zehen bleiben flach.',
  'exercises.shortFootSingle.step1': 'Steh auf einem Fuß, Zehen lang und flach.',
  'exercises.shortFootSingle.step2': 'Fang an, das Fußgewölbe anzuheben.',
  'exercises.shortFootSingle.step3': 'Fußgewölbe angehoben. Die große Zehe bleibt unten.',
  'exercises.calfStretchBent.step1': 'Hände an die Wand, Füße dicht beieinander.',
  'exercises.calfStretchBent.step2': 'Fang an, beide Knie zu beugen.',
  'exercises.calfStretchBent.step3': 'Knie gebeugt, die Fersen bleiben unten.',
  'exercises.heelRaiseSeated.step1': 'Setz dich aufrecht hin, Füße flach, Hände auf den Knien.',
  'exercises.heelRaiseSeated.step2': 'Heb beide Fersen. Lass die Zehen lang.',
  'exercises.heelRaiseSeated.step3': 'Drück dich auf die Fußballen hoch.',
  'exercises.towelScrunch.step1': 'Fuß flach auf das Handtuch, Zehen lang.',
  'exercises.towelScrunch.step2': 'Fang an, die Zehen einzukrallen.',
  'exercises.towelScrunch.step3': 'Zehen eingekrallt, Handtuch herangezogen.',
  'exercises.soleMassage.step1': 'Fuß aufs Knie, die Daumen an der Ferse.',
  'exercises.soleMassage.step2': 'Drück entlang des Fußgewölbes.',
  'exercises.soleMassage.step3': 'Hör am Fußballen auf.',
  'exercises.tibialisRaise.step1': 'Rücken an die Wand, Füße flach.',
  'exercises.tibialisRaise.step2': 'Fang an, die Zehen anzuheben.',
  'exercises.tibialisRaise.step3': 'Zehen hoch. Die Fersen bleiben unten.',
  'exercises.toeSpread.step1': 'Setz dich hin und stell beide Füße flach auf. Heb alle Zehen an.',
  'exercises.toeSpread.step2': 'Spreiz die kleinen Zehen nach außen und drück sie auf den Boden.',
  'exercises.toeSpread.step3': 'Spreiz die großen Zehen von den anderen weg und drück sie auf den Boden. Halte die Position.',
  'exercises.heelToeWalk.step1': 'Setz zuerst die Ferse auf.',
  'exercises.heelToeWalk.step2': 'Roll über den Fuß nach vorn.',
  'exercises.heelToeWalk.step3': 'Fuß flach, die hintere Ferse hebt ab.',
  'exercises.barefootHome.step1': 'Steh entspannt, die Füße hüftbreit auseinander.',
  'exercises.barefootHome.step2': 'Mach einen langsamen Schritt.',
  'exercises.barefootHome.step3': 'Geh noch einen Schritt, immer ein Fuß nach dem anderen.',
  'exercises.breathingReset.step1': 'Setz dich aufrecht hin, die Hände auf den Oberschenkeln.',
  'exercises.breathingReset.step2': 'Atme ein. Eine Hand auf den Bauch.',
  'exercises.breathingReset.step3': 'Atme langsam aus. Schultern locker.',
  'exercises.heelRaiseStep.step1': 'Halt dich am Geländer fest. Ein Fußballen auf der Kante, Ferse tiefer.',
  'exercises.heelRaiseStep.step2': 'Komm so hoch wie möglich. Lass das Knie gestreckt.',
  'exercises.heelRaiseStep.step3': 'Halte kurz. Senk die Ferse langsam unter die Stufenkante.',
  'exercises.bigToePress.step1': 'Fingerspitzen an die Wand. Lehn dich aus den Fußgelenken vor, Fersen unten.',
  'exercises.bigToePress.step2': 'Drück beide großen Zehen flach auf den Boden.',
  'exercises.bigToePress.step3': 'Heb die übrigen Zehen. Drück 3 Sekunden weiter, dann lass locker.',
  'exercises.marchHeelRaise.step1': 'Stell dich aufrecht hin, Füße hüftbreit.',
  'exercises.marchHeelRaise.step2': 'Heb ein Knie auf Hüfthöhe und gleichzeitig die andere Ferse.',
  'exercises.marchHeelRaise.step3': 'Setz den Fuß sanft ab. Wechsle die Seite, ohne zu hüpfen.',
  'exercises.splitSquat.step1': 'Mach einen großen Schritt zurück. Die hintere Ferse bleibt oben.',
  'exercises.splitSquat.step2': 'Beug beide Knie. Geh gerade nach unten, die Füße bleiben stehen.',
  'exercises.splitSquat.step3': 'Drück dich hoch, kurz bevor das hintere Knie den Boden berührt.',
  'exercises.sideHopHold.step1': 'Steh neben einer Linie auf einem Bein. Der Boden muss rutschfest sein.',
  'exercises.sideHopHold.step2': 'Spring seitlich über die Linie und lande auf dem anderen Fuß.',
  'exercises.sideHopHold.step3': 'Beug das Knie. Halte 2 Sekunden still, dann spring zurück.',
  'exercises.starReach.step1': 'Stell dich auf ein Bein. Heb den anderen Fuß leicht an.',
  'exercises.starReach.step2': 'Tipp mit der Fußspitze vorn, seitlich und hinten auf den Boden.',
  'exercises.starReach.step3': 'Bring den Fuß nach jedem Tippen zurück zur Mitte.',
  'exercises.splitStep.step1': 'Geh mit leicht gebeugten Knien in Startposition.',
  'exercises.splitStep.step2': 'Hüpf kurz vor dem gegnerischen Schlag. Lande breit auf den Fußballen.',
  'exercises.splitStep.step3': 'Drück dich ab und tritt zur Seite. Zurück zur Mitte, dann zur anderen Seite.',
  // END step cues
};
