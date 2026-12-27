/**
 * The exercise catalogue, in French.
 *
 * Anatomy is the standard clinical term a kiné would use: aponévrose plantaire,
 * soléaire, tibial postérieur, voûte plantaire, talon, cheville, mollet. Toes
 * are «orteils», the ball of the foot is «l'avant-pied», never a calque.
 *
 * `tu` throughout. Cues are written as the physical instruction first: they
 * are followed by somebody standing on a painful foot, so the verb comes early
 * and the qualifier after it. Imperatives and infinitive titles are kept
 * gender-neutral, so no cue assumes who is standing on the foot.
 */
export const EXERCISES_FR = {
  'exercises.strength.question': '{move} : c’était comment ?',
  'exercises.strength.amount': '{sets} × {reps}',
  'exercises.strength.perLeg': '{sets} × {reps} par jambe',
  'exercises.strength.previous': '{amount}, avant {last}',
  'exercises.strength.wear': '{dose} · avec un sac à dos',
  'exercises.strength.more': '{dose} · alourdis ton sac à dos',
  'exercises.strength.next': '{move} : {from} → {to} la prochaine fois',
  'exercises.strength.backpack': 'Avec un sac à dos',
  'exercises.strength.heavier': 'Alourdis ton sac à dos',
  // ── Mobility ─────────────────────────────────────────────────────────────
  'exercises.fasciaStretch.title': 'Étirement plantaire',
  'exercises.fasciaStretch.rationale': 'Fais la première série avant de poser le pied au sol.',
  'exercises.fasciaStretch.cue': 'Tire les orteils vers toi jusqu’à sentir la voûte, pas le mollet.',

  'exercises.calfStretchStraight.title': 'Étirement du mollet',
  'exercises.calfStretchStraight.rationale': 'Garder la jambe arrière tendue étire le haut du mollet.',
  'exercises.calfStretchStraight.cue':
    'Oriente le pied arrière vers l’avant. Garde la jambe tendue et le talon au sol.',

  'exercises.calfStretchBent.title': 'Étirement du soléaire',
  'exercises.calfStretchBent.rationale':
    'En pliant les deux genoux, tu cibles le soléaire, le muscle profond du mollet.',
  'exercises.calfStretchBent.cue':
    'Fléchis un peu les deux genoux. Garde les deux talons bien à plat au sol.',

  'exercises.ankleRocks.title': 'Mobilité de la cheville au mur',
  'exercises.ankleRocks.rationale': 'Échauffe ta cheville sans lever le talon. Arrête si tu ressens un pincement à l’avant de la cheville.',
  'exercises.ankleRocks.cue': 'Garde le talon avant au sol et le genou dans l’axe du deuxième orteil.',

  // ── The loaded work ──────────────────────────────────────────────────────
  'exercises.heelRaiseTowel.title': 'Montées sur pointes',
  'exercises.heelRaiseTowel.rationale':
    'La serviette relève les orteils et tend l’aponévrose plantaire. Arrête si les orteils te font mal. Garde 1 ou 2 répétitions en réserve. Quand tu en fais 12 facilement, mets un sac à dos.',
  'exercises.heelRaiseTowel.cue': 'Place le rouleau sous les orteils, pas sous l’avant-pied.',

  'exercises.heelRaisePlain.title': 'Montées sur une jambe',
  'exercises.heelRaisePlain.rationale':
    'Chaque mollet travaille à son tour. Garde 1 ou 2 répétitions en réserve. Quand tu en fais 12 facilement, mets un sac à dos.',
  'exercises.heelRaisePlain.cue':
    'Monte en 3 secondes, tiens 2 secondes et redescends en 3. Aide-toi du mur pour garder l’équilibre.',

  // ── Intrinsic foot work ──────────────────────────────────────────────────
  'exercises.shortFootSeated.title': 'Pied court',
  'exercises.shortFootSeated.rationale': 'Le muscle qui tient ta voûte se trouve dans le pied lui-même.',
  'exercises.shortFootSeated.cue':
    'Ne recroqueville pas les orteils. Rapproche l’avant-pied du talon.',

  'exercises.shortFootDouble.title': 'Pied court, debout',
  'exercises.shortFootDouble.rationale': 'Le même muscle, qui porte maintenant ton poids.',
  'exercises.shortFootDouble.cue': 'Les orteils restent à plat et allongés. Seule la voûte se lève.',

  'exercises.shortFootSingle.title': 'Pied court, sur une jambe',
  'exercises.shortFootSingle.rationale': 'Un pied à la fois, c’est là que le côté faible se voit.',
  'exercises.shortFootSingle.cue':
    'Garde le gros orteil au sol. S’il se lève, la voûte triche.',

  'exercises.toeSpread.title': 'Écarter et appuyer les orteils',
  'exercises.toeSpread.rationale': 'Entraîne-toi à bouger les orteils séparément. Arrête en cas de douleur ou de crampe.',
  'exercises.toeSpread.cue': 'Garde les talons et la base des orteils au sol. Les trois orteils du milieu restent levés.',

  'exercises.bandInversion.title': 'Inversion à l’élastique',
  'exercises.bandInversion.rationale':
    'Tourner le pied vers l’intérieur travaille le muscle qui passe sous la voûte.',
  'exercises.bandInversion.cue': 'Bouge le pied, pas la jambe. Le genou reste immobile.',

  'exercises.hipAbduction.title': 'Élévation latérale de jambe',
  'exercises.hipAbduction.rationale': 'Une hanche plus stable rend l’appui sur une jambe plus facile.',
  'exercises.hipAbduction.cue':
    'Allonge-toi sur le côté. Lève la jambe du dessus, un peu vers l’arrière, orteils tournés vers l’avant.',

  // ── Balance ──────────────────────────────────────────────────────────────
  'exercises.singleLegHold.title': 'Équilibre sur une jambe',
  'exercises.singleLegHold.rationale':
    'Tenir sur une jambe, c’est le test que ton pied rate en premier.',
  'exercises.singleLegHold.cue': 'Fixe un point. Laisse le pied vaciller - c’est fait pour.',

  'exercises.eyesClosedStand.title': 'Équilibre yeux fermés',
  'exercises.eyesClosedStand.rationale': 'Les yeux fermés, c’est le pied qui fait l’équilibre.',
  'exercises.eyesClosedStand.cue': 'Mets-toi près d’un mur. Le toucher pour te rattraper, c’est permis.',

  'exercises.heelToeWalk.title': 'Marche talon-pointe',
  'exercises.heelToeWalk.rationale':
    'Marcher du talon à la pointe, c’est la voûte qui se charge et se décharge dans l’ordre.',
  'exercises.heelToeWalk.cue':
    'Le talon se pose d’abord, puis tu déroules. Assez lentement pour t’arrêter au milieu du pas.',

  // ── What closes a session ────────────────────────────────────────────────
  'exercises.footRoll.title': 'Roulement du pied',
  'exercises.footRoll.rationale': 'Quelques minutes à rouler le pied peuvent soulager la plante un moment.',
  'exercises.footRoll.cue': 'Lentement et fermement. Si tu grimaces, relâche.',

  'exercises.barefootHome.title': 'Pieds nus à la maison',
  'exercises.barefootHome.rationale': 'Chaque heure pieds nus est une heure où le pied travaille.',
  'exercises.barefootHome.cue': 'À l’intérieur seulement, sur un sol plat, petit à petit. Pas tant que le talon fait mal.',

  'exercises.breathingReset.title': 'Respiration lente',
  'exercises.breathingReset.rationale': 'Une minute de respiration lente clôt bien la séance.',
  'exercises.breathingReset.cue': 'Expire plus longtemps que tu n’inspires. C’est tout.',

  // ── The weekly plan's additions ──────────────────────────────────────────
  'exercises.heelRaiseDouble.title': 'Montées sur pointes, deux pieds',
  'exercises.heelRaiseDouble.rationale': 'Les deux pieds partagent la charge pendant que le mollet se réveille.',
  'exercises.heelRaiseDouble.cue': 'Monte bien droit au-dessus des gros orteils, puis redescends lentement.',

  'exercises.heelRaiseSeated.title': 'Montées sur pointes assises',
  'exercises.heelRaiseSeated.rationale':
    'Sur une chaise, tu travailles les mollets sans soulever le poids de ton corps.',
  'exercises.heelRaiseSeated.cue': 'Genoux au-dessus des pieds. Lève les deux talons sans crisper les orteils.',

  'exercises.heelRaiseHold.title': 'Montée sur pointes tenue',
  'exercises.heelRaiseHold.rationale': 'Tenir en haut charge le tendon sans rebond.',
  'exercises.heelRaiseHold.cue': 'Monte, puis reste immobile en haut - ne te laisse pas redescendre.',

  'exercises.bigToeLift.title': 'Lever du gros orteil',
  'exercises.bigToeLift.rationale': 'Apprend au gros orteil à bouger seul.',
  'exercises.bigToeLift.cue': 'Lève seulement le gros orteil. Les quatre autres restent à plat au sol.',

  'exercises.towelScrunch.title': 'Froisser la serviette',
  'exercises.towelScrunch.rationale': 'Travaille la prise des orteils. Le pied court fait plus pour la voûte.',
  'exercises.towelScrunch.cue': 'Ramène la serviette avec tes orteils. Le talon reste au sol.',

  'exercises.kneeToWall.title': 'Genou au mur',
  'exercises.kneeToWall.rationale': 'Tu apprends à fléchir la cheville en gardant le talon au sol.',
  'exercises.kneeToWall.cue':
    'Avance le genou dans l’axe du deuxième orteil. Si tu n’atteins pas le mur, rapproche-toi.',

  'exercises.balancePillow.title': 'Équilibre sur un coussin',
  'exercises.balancePillow.rationale': 'Une surface molle fait travailler la cheville à chaque vacillement.',
  'exercises.balancePillow.cue': 'Mets-toi à côté d’un mur. Genou souple, regard droit devant.',

  'exercises.heelDropStraight.title': 'Descentes de talon',
  'exercises.heelDropStraight.rationale': 'Descendre lentement, c’est ce qui reconstruit le mollet et le tendon d’Achille.',
  'exercises.heelDropStraight.cue':
    'Monte sur les deux pieds, descends lentement sur un seul. Laisse le talon passer sous le niveau de la marche.',

  'exercises.tibialisRaise.title': 'Relevés d’avant-pied',
  'exercises.tibialisRaise.rationale': 'Renforce le muscle du tibia qui stabilise chaque pas.',
  'exercises.tibialisRaise.cue': 'Dos contre le mur. Lève les pointes de pied, garde les talons au sol.',

  'exercises.stepDown.title': 'Descente de marche',
  'exercises.stepDown.rationale': 'Contrôle le genou pour que le pied ne réceptionne pas tout seul.',
  'exercises.stepDown.cue': 'Le genou suit l’axe des orteils. Pose le talon en douceur - ne te laisse pas tomber.',

  'exercises.soleMassage.title': 'Massage de la plante',
  'exercises.soleMassage.rationale': 'Peut soulager une plante fatiguée après une longue journée.',
  'exercises.soleMassage.cue': 'Glisse les pouces du talon à la base des orteils. Appuie moins si tu as mal.',

  'exercises.pogoHops.title': 'Sauts pogo',
  'exercises.pogoHops.rationale': 'Réapprend au pied à rebondir - seulement une fois la douleur partie.',
  'exercises.pogoHops.cue': 'Petits sauts rapides, chevilles toniques. Arrête si le talon fait mal.',

  'exercises.heelRaiseStep.title': 'Mollets sur une marche',
  'exercises.heelRaiseStep.rationale':
    'Le talon descend plus bas. Reste au sol si tu as mal derrière le talon ou si tu contrôles mal la descente. Garde 1 ou 2 répétitions en réserve. Quand tu en fais 12 facilement, mets un sac à dos.',
  'exercises.heelRaiseStep.cue': 'Tiens la rampe. Pose un seul avant-pied sur la marche, l’autre pied en l’air.',

  'exercises.bigToePress.title': 'Appui du gros orteil',
  'exercises.bigToePress.rationale':
    'Tu travailles les muscles qui abaissent les gros orteils. Évite si tu manques d’équilibre ou si tu as mal sous un gros orteil.',
  'exercises.bigToePress.cue': 'Garde les talons et l’avant des pieds au sol, sans replier les orteils.',

  'exercises.marchHeelRaise.title': 'Marche genoux hauts',
  'exercises.marchHeelRaise.rationale':
    'Échauffe les mollets et les hanches. Évite si tu manques d’équilibre ou si tu as mal au talon, au tendon d’Achille ou à l’avant-pied.',
  'exercises.marchHeelRaise.cue': 'Relève la pointe du pied en l’air. Garde la jambe d’appui tendue, sans sauter.',

  'exercises.splitSquat.title': 'Fente sur place',
  'exercises.splitSquat.rationale':
    'Travaille cuisses et fessiers. Évite si tu boites ou as mal au talon ou au gros orteil du pied arrière. Si le genou fait mal, descends moins bas. Arrête si ça persiste.',
  'exercises.splitSquat.cue': 'Garde le talon avant au sol et le genou dans l’axe des orteils.',

  'exercises.sideHopHold.title': 'Saut latéral et arrêt',
  'exercises.sideHopHold.rationale':
    'Après l’échauffement, entraîne-toi à atterrir sur un pied. Évite en cas de douleur, de gonflement, d’entorse récente ou de réception instable.',
  'exercises.sideHopHold.cue':
    'Atterris sur l’avant-pied, puis pose le talon. Garde le genou dans l’axe des orteils.',

  'exercises.starReach.title': 'Étoile sur un pied',
  'exercises.starReach.rationale':
    'Travaille ton équilibre. Prends appui si besoin. Évite si ta cheville se dérobe ou en cas de douleur, de gonflement ou d’entorse récente.',
  'exercises.starReach.cue': 'Poids sur la jambe d’appui, genou légèrement fléchi et talon au sol.',

  'exercises.splitStep.title': 'Reprise d’appuis',
  'exercises.splitStep.rationale':
    'Après l’échauffement, travaille le départ de côté. Évite si sauter te fait mal, si le sol glisse, si ta cheville est gonflée ou instable ou après une entorse récente.',
  'exercises.splitStep.cue': 'Garde les genoux fléchis. Repousse le sol dès la réception.',

  // ── The morning stretch ──────────────────────────────────────────────────
  'exercises.morningStretch.copy':
    'Avant de te lever : tire tes orteils vers toi, 10 secondes, 10 fois.',

  // ── Load notes ───────────────────────────────────────────────────────────
  'exercises.loadNote.backpack': 'Quand tu fais facilement 12 répétitions, mets un sac à dos.',
  'exercises.loadNote.heavier': 'Arrête-toi quand tu pourrais encore faire une ou deux répétitions.',
  'exercises.loadNote.towelOff':
    'Sans serviette. Au poids du corps. C’est la version que tu vas garder.',

  // ── Categories ───────────────────────────────────────────────────────────
  // «Entraînement» rather than «Force», for the reason the Spanish file gives:
  // the bucket holds balance and foot work as well as the loaded lifts.
  'exercises.category.fitness': 'Entraînement',
  'exercises.category.mobility': 'Mobilité',
  'exercises.category.recovery': 'Récupération',
  'exercises.category.habit': 'Habitude',

  // ── Dose ─────────────────────────────────────────────────────────────────
  // Seconds are «s» with a space, the SI convention French keeps.
  'exercises.dose.setsReps': '{sets} × {reps}',
  'exercises.dose.setsHold': '{sets} × {seconds} s',
  'exercises.dose.hold': '{seconds} s',
  'exercises.dose.holdMinutes': '{minutes} min',
  'exercises.dose.sets': { one: '{count} série', other: '{count} séries' },
  'exercises.dose.bothFeet': '{dose} · les deux pieds',
  'exercises.dose.reps': {
    one: '{count} répétition',
    other: '{count} répétitions',
  },
  'exercises.dose.holds': {
    one: '{count} maintien de {seconds} s',
    other: '{count} maintiens de {seconds} s',
  },
  'exercises.dose.inSets': '{sets} × {amount}',
  'exercises.dose.eachFoot': '{dose} · par pied',
  'exercises.dose.landings': '{sets} × {each} réceptions de chaque côté',
  'exercises.dose.starts': '{sets} × {reps} départs',
  'exercises.dose.starRounds': '{rounds} tours',
  'exercises.dose.eachLeg': '{dose} · par jambe',
  'exercises.dose.eachSide': '{dose} · de chaque côté',
  // BEGIN step cues (generated from the photo manifest; see scripts/exercise-photos.mjs)
  'exercises.stepLabel': 'Étape {n} sur {total}',
  'exercises.calfStretchStraight.step1': 'Place-toi face à un mur, les mains dessus.',
  'exercises.calfStretchStraight.step2': 'Recule un pied d’un pas.',
  'exercises.calfStretchStraight.step3': 'Jambe arrière tendue, talon au sol. Penche-toi vers l’avant.',
  'exercises.ankleRocks.step1': 'Face au mur, fais un petit pas en avant.',
  'exercises.ankleRocks.step2': 'Avance le genou de la jambe avant vers le mur.',
  'exercises.ankleRocks.step3': 'Reviens et répète. Puis change de pied.',
  'exercises.balancePillow.step1': 'Tiens-toi debout sur l’oreiller, près d’un mur.',
  'exercises.balancePillow.step2': 'Lève un pied.',
  'exercises.balancePillow.step3': 'Reste immobile. Laisse la cheville travailler.',
  'exercises.bandInversion.step1': 'Croise les chevilles. Passe la bande autour du pied du dessous puis sous celui du dessus, les bouts en main.',
  'exercises.bandInversion.step2': 'Tourne la plante du pied du dessous vers l’intérieur.',
  'exercises.bandInversion.step3': 'Plante tournée vers l’intérieur, genou immobile. Reviens lentement.',
  'exercises.bigToeLift.step1': 'Pied bien à plat au sol.',
  'exercises.bigToeLift.step2': 'Appuie vers le bas et commence à lever le gros orteil.',
  'exercises.bigToeLift.step3': 'Gros orteil levé, les autres orteils à plat.',
  'exercises.eyesClosedStand.step1': 'Tiens-toi droit, pieds joints, bras croisés.',
  'exercises.eyesClosedStand.step2': 'Ferme les yeux. Reste immobile.',
  'exercises.eyesClosedStand.step3': 'Pieds stables. Reste près d’un mur.',
  'exercises.footRoll.step1': 'Assieds-toi bien droit, la balle sous la voûte plantaire.',
  'exercises.footRoll.step2': 'Fais rouler lentement vers le talon.',
  'exercises.footRoll.step3': 'Reviens en roulant vers les orteils.',
  'exercises.fasciaStretch.step1': 'Croise le pied sur le genou.',
  'exercises.fasciaStretch.step2': 'Attrape les orteils.',
  'exercises.fasciaStretch.step3': 'Tire les orteils vers toi. Sens la voûte.',
  'exercises.heelRaiseDouble.step1': 'Tiens-toi debout, les deux pieds bien à plat.',
  'exercises.heelRaiseDouble.step2': 'Commence à monter sur la pointe des pieds.',
  'exercises.heelRaiseDouble.step3': 'En haut, sur l’avant des pieds.',
  'exercises.heelRaiseHold.step1': 'Tiens-toi droit, pieds à plat.',
  'exercises.heelRaiseHold.step2': 'Monte lentement.',
  'exercises.heelRaiseHold.step3': 'Maintiens en haut. Ne redescends pas.',
  'exercises.heelRaiseTowel.step1': 'Appuie-toi au mur. Sur un pied, pose les orteils sur la serviette roulée.',
  'exercises.heelRaiseTowel.step2': 'Garde l’avant-pied au sol. Monte en 3 secondes.',
  'exercises.heelRaiseTowel.step3': 'Tiens 2 secondes. Redescends en 3.',
  'exercises.hipAbduction.step1': 'Allonge-toi sur le côté, jambes jointes.',
  'exercises.hipAbduction.step2': 'Lève la jambe du dessus, orteils vers l’avant.',
  'exercises.hipAbduction.step3': 'Jambe du dessus en haut. Redescends lentement.',
  'exercises.pogoHops.step1': 'Tiens-toi droit, les mains sur les hanches.',
  'exercises.pogoHops.step2': 'Fléchis les chevilles, prêt à sauter.',
  'exercises.pogoHops.step3': 'Fais de petits sauts légers sur l’avant des pieds.',
  'exercises.singleLegHold.step1': 'Tiens-toi droit, les mains sur les hanches.',
  'exercises.singleLegHold.step2': 'Transfère ton poids sur un seul pied.',
  'exercises.singleLegHold.step3': 'Lève l’autre pied. Reste immobile.',
  'exercises.stepDown.step1': 'Tiens-toi debout sur la marche.',
  'exercises.stepDown.step2': 'Descends l’autre pied vers le sol.',
  'exercises.stepDown.step3': 'Touche le sol du talon, puis reviens.',
  'exercises.heelDropStraight.step1': 'Monte sur les deux pieds.',
  'exercises.heelDropStraight.step2': 'Transfère ton poids sur un seul pied.',
  'exercises.heelDropStraight.step3': 'Descends le talon sous le niveau de la marche.',
  'exercises.heelRaisePlain.step1': 'Tiens-toi sur un pied, une main sur le mur.',
  'exercises.heelRaisePlain.step2': 'Lève le talon en 3 secondes.',
  'exercises.heelRaisePlain.step3': 'Tiens 2 secondes. Redescends en 3.',
  'exercises.retestCalfRaise.step1': 'Un seul pied, le bout des doigts sur le mur.',
  'exercises.retestCalfRaise.step2': 'Monte.',
  'exercises.retestCalfRaise.step3': 'En haut, le talon le plus haut possible.',
  'exercises.kneeToWall.step1': 'Pose un genou au sol et les deux mains au mur.',
  'exercises.kneeToWall.step2': 'Le genou avance vers le mur.',
  'exercises.kneeToWall.step3': 'Genou en avant, le talon reste à plat.',
  'exercises.shortFootSeated.step1': 'Pied à plat, orteils allongés et détendus.',
  'exercises.shortFootSeated.step2': 'Commence à soulever la voûte.',
  'exercises.shortFootSeated.step3': 'Fais un dôme avec la voûte. Les orteils restent à plat.',
  'exercises.shortFootDouble.step1': 'Tiens-toi sur les deux pieds, orteils allongés et à plat.',
  'exercises.shortFootDouble.step2': 'Commence à soulever la voûte.',
  'exercises.shortFootDouble.step3': 'Voûte soulevée, les orteils restent à plat.',
  'exercises.shortFootSingle.step1': 'Tiens-toi sur un pied, orteils allongés et à plat.',
  'exercises.shortFootSingle.step2': 'Commence à soulever la voûte.',
  'exercises.shortFootSingle.step3': 'Voûte soulevée. Le gros orteil reste au sol.',
  'exercises.calfStretchBent.step1': 'Mains sur le mur, pieds rapprochés.',
  'exercises.calfStretchBent.step2': 'Commence à fléchir les deux genoux.',
  'exercises.calfStretchBent.step3': 'Genoux fléchis, les talons restent au sol.',
  'exercises.heelRaiseSeated.step1': 'Assieds-toi bien droit, pieds à plat, mains sur les genoux.',
  'exercises.heelRaiseSeated.step2': 'Lève les deux talons sans crisper les orteils.',
  'exercises.heelRaiseSeated.step3': 'Pousse vers le haut jusqu’à être sur l’avant des pieds.',
  'exercises.towelScrunch.step1': 'Pied à plat sur la serviette, orteils allongés.',
  'exercises.towelScrunch.step2': 'Commence à replier les orteils.',
  'exercises.towelScrunch.step3': 'Orteils repliés, serviette ramenée vers toi.',
  'exercises.soleMassage.step1': 'Pied sur le genou, pouces au niveau du talon.',
  'exercises.soleMassage.step2': 'Appuie le long de la voûte.',
  'exercises.soleMassage.step3': 'Termine à l’avant-pied.',
  'exercises.tibialisRaise.step1': 'Dos contre le mur, pieds à plat.',
  'exercises.tibialisRaise.step2': 'Commence à lever les orteils.',
  'exercises.tibialisRaise.step3': 'Orteils bien levés. Les talons restent au sol.',
  'exercises.toeSpread.step1': 'Assieds-toi, pieds à plat. Lève tous les orteils.',
  'exercises.toeSpread.step2': 'Écarte les petits orteils vers l’extérieur et appuie-les au sol.',
  'exercises.toeSpread.step3': 'Éloigne les gros orteils des autres et appuie-les au sol. Tiens.',
  'exercises.heelToeWalk.step1': 'Pose d’abord le talon.',
  'exercises.heelToeWalk.step2': 'Déroule vers l’avant à travers le pied.',
  'exercises.heelToeWalk.step3': 'Pied à plat, le talon arrière se lève.',
  'exercises.barefootHome.step1': 'Tiens-toi détendu, pieds écartés à la largeur des hanches.',
  'exercises.barefootHome.step2': 'Fais un pas lent.',
  'exercises.barefootHome.step3': 'Fais un autre pas, un pied après l’autre.',
  'exercises.breathingReset.step1': 'Assieds-toi bien droit, les mains sur les cuisses.',
  'exercises.breathingReset.step2': 'Inspire. Main sur le ventre.',
  'exercises.breathingReset.step3': 'Expire lentement. Épaules relâchées.',
  'exercises.heelRaiseStep.step1': 'Tiens la rampe. Un avant-pied sur le bord, talon plus bas que la marche.',
  'exercises.heelRaiseStep.step2': 'Monte le plus haut possible, genou tendu.',
  'exercises.heelRaiseStep.step3': 'Marque une pause. Descends lentement le talon plus bas que la marche.',
  'exercises.bigToePress.step1': 'Doigts au mur, penche tout le corps en avant sans lever les talons.',
  'exercises.bigToePress.step2': 'Presse les deux gros orteils au sol sans les replier.',
  'exercises.bigToePress.step3': 'Lève les autres orteils. Maintiens la pression 3 secondes, puis relâche.',
  'exercises.marchHeelRaise.step1': 'Tiens-toi debout, pieds écartés à la largeur du bassin.',
  'exercises.marchHeelRaise.step2': 'Monte un genou à hauteur de hanche et lève le talon opposé.',
  'exercises.marchHeelRaise.step3': 'Repose le pied en douceur. Change de côté sans sauter.',
  'exercises.splitSquat.step1': 'Fais un grand pas en arrière. Garde le talon arrière levé.',
  'exercises.splitSquat.step2': 'Plie les deux genoux. Descends à la verticale, pieds fixes.',
  'exercises.splitSquat.step3': 'Juste avant que le genou arrière touche le sol, pousse pour remonter.',
  'exercises.sideHopHold.step1': 'Sur un sol qui ne glisse pas, tiens-toi sur un pied à côté d’une ligne.',
  'exercises.sideHopHold.step2': 'Saute de côté par-dessus la ligne et atterris sur l’autre pied.',
  'exercises.sideHopHold.step3': 'Plie le genou. Tiens 2 secondes sans bouger, puis saute en sens inverse.',
  'exercises.starReach.step1': 'Tiens-toi sur un pied. Décolle à peine l’autre du sol.',
  'exercises.starReach.step2': 'Touche le sol du bout du pied devant, sur le côté, puis derrière.',
  'exercises.starReach.step3': 'Ramène le pied au centre après chaque contact.',
  'exercises.splitStep.step1': 'Prépare-toi, genoux légèrement fléchis.',
  'exercises.splitStep.step2': 'Saute juste avant la frappe adverse. Atterris sur les avant-pieds, pieds écartés.',
  'exercises.splitStep.step3': 'Pousse et fais un pas de côté. Reviens, puis change de côté.',
  // END step cues
};
