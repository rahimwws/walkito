/**
 * The exercise catalogue, in Brazilian Portuguese.
 *
 * Vocabulary as a Brazilian physio or personal trainer says it:
 *
 * - **calf → «panturrilha»**, never «barriga da perna» (colloquial) or
 *   «gémeos» (European). The specific muscles are «gastrocnêmio» and «sóleo».
 * - **toes → «dedos do pé»**, and **ball of the foot → «a parte da frente do
 *   pé»**, never «a bola do pé», which is a calque.
 * - **heel raise → «elevação de calcanhar»**, the name used in every
 *   Brazilian gym.
 *
 * The rest of the anatomy is the standard clinical term: fáscia plantar,
 * sóleo, tibial posterior, arco do pé, calcanhar, tornozelo, tendão de Aquiles.
 *
 * `você` throughout. Cues put the physical instruction first: they are
 * followed by somebody standing on a painful foot, so the verb comes early
 * and the qualifier after it.
 */
export const EXERCISES_PT = {
  'exercises.strength.question': '{move}: como foi?',
  'exercises.strength.amount': '{sets} × {reps}',
  'exercises.strength.perLeg': '{sets} × {reps} por perna',
  'exercises.strength.previous': '{amount}, antes {last}',
  'exercises.strength.wear': '{dose} · com mochila',
  'exercises.strength.more': '{dose} · coloque mais peso na mochila',
  'exercises.strength.next': '{move}: {from} → {to} na próxima vez',
  'exercises.strength.backpack': 'Com mochila',
  'exercises.strength.heavier': 'Coloque mais peso na mochila',
  // ── Mobility ─────────────────────────────────────────────────────────────
  'exercises.fasciaStretch.title': 'Alongamento plantar',
  'exercises.fasciaStretch.rationale': 'Faça a primeira série antes de o pé tocar o chão.',
  'exercises.fasciaStretch.cue': 'Puxe os dedos para trás até sentir o arco, não a panturrilha.',

  'exercises.calfStretchStraight.title': 'Alongamento de panturrilha',
  'exercises.calfStretchStraight.rationale':
    'Com a perna de trás esticada, você alonga a parte de cima da panturrilha.',
  'exercises.calfStretchStraight.cue':
    'Vire o pé de trás para a frente. Mantenha a perna esticada e o calcanhar no chão.',

  'exercises.calfStretchBent.title': 'Alongamento de sóleo',
  'exercises.calfStretchBent.rationale':
    'Dobrar os dois joelhos concentra o alongamento no sóleo, o músculo mais profundo da panturrilha.',
  'exercises.calfStretchBent.cue':
    'Dobre um pouco os dois joelhos. Mantenha os dois calcanhares no chão.',

  'exercises.ankleRocks.title': 'Mobilidade do tornozelo na parede',
  'exercises.ankleRocks.rationale': 'Aqueça o tornozelo sem levantar o calcanhar. Pare se sentir uma fisgada na frente do tornozelo.',
  'exercises.ankleRocks.cue': 'Mantenha o calcanhar da frente no chão e o joelho alinhado com o segundo dedo do pé.',

  // ── The loaded work ──────────────────────────────────────────────────────
  'exercises.heelRaiseTowel.title': 'Elevação de calcanhar',
  'exercises.heelRaiseTowel.rationale':
    'A toalha eleva os dedos e tensiona a fáscia plantar. Evite se os dedos doerem. Pare com 1 ou 2 repetições de reserva. Quando fizer 12 com facilidade, use uma mochila.',
  'exercises.heelRaiseTowel.cue': 'Deixe a toalha enrolada sob os dedos, não sob a parte da frente do pé.',

  'exercises.heelRaisePlain.title': 'Elevação com uma perna',
  'exercises.heelRaisePlain.rationale':
    'Você trabalha uma panturrilha de cada vez. Pare com 1 ou 2 repetições de reserva. Quando fizer 12 com facilidade, use uma mochila.',
  'exercises.heelRaisePlain.cue': 'Suba em 3 segundos, segure por 2 e desça em 3. Use a parede para se equilibrar.',

  // ── Intrinsic foot work ──────────────────────────────────────────────────
  'exercises.shortFootSeated.title': 'Pé curto',
  'exercises.shortFootSeated.rationale': 'O músculo que sustenta seu arco fica dentro do próprio pé.',
  'exercises.shortFootSeated.cue':
    'Não encolha os dedos. Puxe a parte da frente do pé em direção ao calcanhar.',

  'exercises.shortFootDouble.title': 'Pé curto, em pé',
  'exercises.shortFootDouble.rationale': 'O mesmo músculo, agora segurando o seu peso.',
  'exercises.shortFootDouble.cue': 'Os dedos ficam retos e alongados. Só o arco sobe.',

  'exercises.shortFootSingle.title': 'Pé curto, uma perna',
  'exercises.shortFootSingle.rationale': 'Um pé de cada vez é onde o lado mais fraco aparece.',
  'exercises.shortFootSingle.cue':
    'Mantenha o dedão no chão. Se ele levantar, o arco está roubando.',

  'exercises.toeSpread.title': 'Abrir e pressionar os dedos',
  'exercises.toeSpread.rationale': 'Treine mover os dedos separadamente. Pare se sentir dor ou cãibra.',
  'exercises.toeSpread.cue': 'Mantenha os calcanhares e a base dos dedos no chão. Deixe os três dedos do meio levantados.',

  'exercises.bandInversion.title': 'Inversão com elástico',
  'exercises.bandInversion.rationale':
    'Virar o pé para dentro treina o músculo que passa por baixo do arco.',
  'exercises.bandInversion.cue': 'Mexa o pé, não a perna. O joelho fica parado.',

  'exercises.hipAbduction.title': 'Elevação lateral de perna',
  'exercises.hipAbduction.rationale': 'Um quadril mais estável facilita ficar em uma perna só.',
  'exercises.hipAbduction.cue':
    'Deite de lado. Levante a perna de cima, um pouco para trás, com os dedos apontando para a frente.',

  // ── Balance ──────────────────────────────────────────────────────────────
  'exercises.singleLegHold.title': 'Equilíbrio em uma perna',
  'exercises.singleLegHold.rationale':
    'Ficar em uma perna só é o teste em que o pé falha primeiro.',
  'exercises.singleLegHold.cue': 'Olhe para um ponto fixo. Deixe o pé balançar, é para isso mesmo.',

  'exercises.eyesClosedStand.title': 'Equilíbrio de olhos fechados',
  'exercises.eyesClosedStand.rationale': 'De olhos fechados, quem faz o equilíbrio é o pé.',
  'exercises.eyesClosedStand.cue': 'Fique perto de uma parede. Tudo bem se apoiar nela.',

  'exercises.heelToeWalk.title': 'Caminhada calcanhar-ponta',
  'exercises.heelToeWalk.rationale':
    'Andar do calcanhar à ponta é o arco recebendo e soltando a carga, em ordem.',
  'exercises.heelToeWalk.cue':
    'O calcanhar toca primeiro, depois role o pé. Devagar o bastante para parar no meio do passo.',

  // ── What closes a session ────────────────────────────────────────────────
  'exercises.footRoll.title': 'Rolar o pé',
  'exercises.footRoll.rationale': 'Alguns minutos rolando o pé podem aliviar a sola por um tempo.',
  'exercises.footRoll.cue': 'Devagar e com firmeza. Se estiver fazendo careta, alivie.',

  'exercises.barefootHome.title': 'Descalço em casa',
  'exercises.barefootHome.rationale': 'Horas descalço são horas em que o pé está trabalhando.',
  'exercises.barefootHome.cue': 'Só dentro de casa, em piso liso, e aos poucos. Não enquanto o calcanhar doer.',

  'exercises.breathingReset.title': 'Respiração lenta',
  'exercises.breathingReset.rationale': 'Um minuto de respiração lenta fecha bem a sessão.',
  'exercises.breathingReset.cue': 'Solte o ar por mais tempo do que puxa. É só isso.',

  // ── The weekly plan's additions ──────────────────────────────────────────
  'exercises.heelRaiseDouble.title': 'Elevação de calcanhar com os dois pés',
  'exercises.heelRaiseDouble.rationale': 'Os dois pés dividem a carga enquanto a panturrilha acorda.',
  'exercises.heelRaiseDouble.cue': 'Suba reto sobre os dedões e desça devagar.',

  'exercises.heelRaiseSeated.title': 'Elevação de calcanhar sentado',
  'exercises.heelRaiseSeated.rationale': 'Na cadeira, você trabalha as panturrilhas sem levantar o peso do corpo.',
  'exercises.heelRaiseSeated.cue': 'Joelhos sobre os pés. Eleve os dois calcanhares sem encolher os dedos.',

  'exercises.heelRaiseHold.title': 'Elevação de calcanhar sustentada',
  'exercises.heelRaiseHold.rationale': 'Segurar no alto carrega o tendão sem o quique.',
  'exercises.heelRaiseHold.cue': 'Suba e fique parado lá em cima, sem deixar descer.',

  'exercises.bigToeLift.title': 'Elevação do dedão',
  'exercises.bigToeLift.rationale': 'Ensina o dedão a se mexer sozinho.',
  'exercises.bigToeLift.cue': 'Levante só o dedão. Os outros quatro ficam apoiados no chão.',

  'exercises.towelScrunch.title': 'Puxar a toalha',
  'exercises.towelScrunch.rationale': 'Trabalha a pegada dos dedos. O pé curto faz mais pelo arco.',
  'exercises.towelScrunch.cue': 'Puxe a toalha com os dedos. O calcanhar fica no chão.',

  'exercises.kneeToWall.title': 'Joelho na parede',
  'exercises.kneeToWall.rationale': 'Você pratica dobrar o tornozelo sem tirar o calcanhar do chão.',
  'exercises.kneeToWall.cue':
    'Leve o joelho na direção do segundo dedo do pé. Se não alcançar a parede, chegue mais perto.',

  'exercises.balancePillow.title': 'Equilíbrio no travesseiro',
  'exercises.balancePillow.rationale': 'Uma superfície macia faz o tornozelo trabalhar a cada balanço.',
  'exercises.balancePillow.cue': 'Fique ao lado de uma parede. Joelho solto, olhar para a frente.',

  'exercises.heelDropStraight.title': 'Descida de calcanhar',
  'exercises.heelDropStraight.rationale':
    'Descer devagar é o que reconstrói a panturrilha e o tendão de Aquiles.',
  'exercises.heelDropStraight.cue':
    'Suba com os dois pés, desça devagar com um. Deixe o calcanhar passar abaixo do degrau.',

  'exercises.tibialisRaise.title': 'Elevação da ponta dos pés',
  'exercises.tibialisRaise.rationale': 'Fortalece o músculo da canela que firma cada passo.',
  'exercises.tibialisRaise.cue': 'Costas na parede. Levante a ponta dos pés, calcanhares no chão.',

  'exercises.stepDown.title': 'Descida do degrau',
  'exercises.stepDown.rationale': 'Controla o joelho para o pé não aterrissar sozinho.',
  'exercises.stepDown.cue':
    'O joelho acompanha a linha dos dedos. Encoste o calcanhar no chão, sem despencar.',

  'exercises.soleMassage.title': 'Massagem na sola',
  'exercises.soleMassage.rationale': 'Pode aliviar a sola cansada depois de um dia longo.',
  'exercises.soleMassage.cue': 'Deslize os polegares do calcanhar até a base dos dedos. Alivie a pressão se doer.',

  'exercises.pogoHops.title': 'Saltinhos pogo',
  'exercises.pogoHops.rationale': 'Ensina o pé a impulsionar de novo, só quando a dor já passou.',
  'exercises.pogoHops.cue': 'Saltinhos pequenos e rápidos, tornozelos firmes. Pare se o calcanhar doer.',

  'exercises.heelRaiseStep.title': 'Elevação no degrau',
  'exercises.heelRaiseStep.rationale':
    'No degrau, o calcanhar desce mais. Faça no chão se doer atrás do calcanhar ou faltar controle na descida. Pare com 1 ou 2 repetições de reserva. Quando fizer 12 com facilidade, use uma mochila.',
  'exercises.heelRaiseStep.cue': 'Segure no corrimão. Apoie a parte da frente de um pé e deixe o outro no ar.',

  'exercises.bigToePress.title': 'Pressão do dedão',
  'exercises.bigToePress.rationale':
    'Trabalha os músculos que abaixam os dedões dos pés. Evite se faltar equilíbrio ou se doer embaixo de um dos dedões.',
  'exercises.bigToePress.cue': 'Mantenha os calcanhares e a parte da frente dos pés no chão. Não encolha os dedos.',

  'exercises.marchHeelRaise.title': 'Marcha com joelho alto',
  'exercises.marchHeelRaise.rationale':
    'Aquece as panturrilhas e os quadris. Evite se faltar equilíbrio ou se sentir dor no calcanhar, no tendão de Aquiles ou na parte da frente do pé.',
  'exercises.marchHeelRaise.cue':
    'Puxe a ponta do pé que está no ar para cima. Perna de apoio esticada, sem pular.',

  'exercises.splitSquat.title': 'Afundo parado',
  'exercises.splitSquat.rationale':
    'Trabalha as coxas e os glúteos. Evite se estiver mancando ou com dor no calcanhar ou no dedão do pé de trás. Se o joelho doer, desça menos. Se continuar doendo, pare.',
  'exercises.splitSquat.cue': 'Deixe o calcanhar da frente no chão e o joelho alinhado com os dedos do pé.',

  'exercises.sideHopHold.title': 'Salto lateral com pausa',
  'exercises.sideHopHold.rationale':
    'Depois de aquecer, treine a aterrissagem em um pé só. Evite em caso de dor, inchaço, entorse recente ou desequilíbrio ao cair.',
  'exercises.sideHopHold.cue': 'Pouse na parte da frente do pé e depois abaixe o calcanhar. Joelho sobre os dedos.',

  'exercises.starReach.title': 'Toques em estrela',
  'exercises.starReach.rationale':
    'Treina o equilíbrio. Use um apoio se precisar. Evite se o tornozelo falsear ou em caso de dor, inchaço ou entorse recente.',
  'exercises.starReach.cue': 'Peso na perna de apoio, joelho levemente dobrado e calcanhar no chão.',

  'exercises.splitStep.title': 'Split step',
  'exercises.splitStep.rationale':
    'Depois de aquecer, treine a saída lateral rápida. Evite se doer ao saltar, o piso escorregar, o tornozelo estiver inchado ou instável ou se teve uma entorse recente.',
  'exercises.splitStep.cue': 'Mantenha o corpo baixo. Pegue impulso assim que tocar o chão.',

  // ── The morning stretch ──────────────────────────────────────────────────
  'exercises.morningStretch.copy':
    'Antes de levantar: puxe os dedos para trás, 10 segundos, 10 vezes.',

  // ── Load notes ───────────────────────────────────────────────────────────
  'exercises.loadNote.backpack': 'Quando fizer 12 repetições com facilidade, coloque uma mochila nas costas.',
  'exercises.loadNote.heavier': 'Pare enquanto ainda conseguir fazer mais uma ou duas repetições.',
  'exercises.loadNote.towelOff':
    'Sem toalha. Só o peso do corpo. Esta é a versão que você vai continuar fazendo.',

  // ── Categories ───────────────────────────────────────────────────────────
  // «Treino» rather than «Força», for the same reason as Spanish: the bucket
  // holds balance and intrinsic foot work as well as the loaded lifts.
  'exercises.category.fitness': 'Treino',
  'exercises.category.mobility': 'Mobilidade',
  'exercises.category.recovery': 'Recuperação',
  'exercises.category.habit': 'Hábito',

  // ── Dose ─────────────────────────────────────────────────────────────────
  // Seconds as «s» with a space, the SI convention, as in Spanish.
  'exercises.dose.setsReps': '{sets} × {reps}',
  'exercises.dose.setsHold': '{sets} × {seconds} s',
  'exercises.dose.hold': '{seconds} s',
  'exercises.dose.holdMinutes': '{minutes} min',
  'exercises.dose.sets': { one: '{count} série', other: '{count} séries' },
  'exercises.dose.bothFeet': '{dose} · os dois pés',
  'exercises.dose.reps': {
    one: '{count} repetição',
    other: '{count} repetições',
  },
  'exercises.dose.holds': {
    one: '{count} vez mantendo por {seconds} s',
    other: '{count} vezes mantendo por {seconds} s',
  },
  'exercises.dose.inSets': '{sets} × {amount}',
  'exercises.dose.eachFoot': '{dose} · por pé',
  'exercises.dose.landings': '{sets} × {each} aterrissagens por lado',
  'exercises.dose.starts': '{sets} × {reps} arrancadas',
  'exercises.dose.starRounds': '{rounds} rodadas',
  'exercises.dose.eachLeg': '{dose} · por perna',
  'exercises.dose.eachSide': '{dose} · de cada lado',
  // BEGIN step cues (generated from the photo manifest; see scripts/exercise-photos.mjs)
  'exercises.stepLabel': 'Passo {n} de {total}',
  'exercises.calfStretchStraight.step1': 'Fique de frente para a parede, com as mãos apoiadas nela.',
  'exercises.calfStretchStraight.step2': 'Dê um passo para trás com um pé.',
  'exercises.calfStretchStraight.step3': 'Perna de trás esticada, calcanhar no chão. Incline-se para a frente.',
  'exercises.ankleRocks.step1': 'De frente para a parede, dê um passo curto à frente.',
  'exercises.ankleRocks.step2': 'Leve o joelho da frente em direção à parede.',
  'exercises.ankleRocks.step3': 'Volte e repita. Depois troque de pé.',
  'exercises.balancePillow.step1': 'Fique em pé sobre a almofada, perto de uma parede.',
  'exercises.balancePillow.step2': 'Levante um pé.',
  'exercises.balancePillow.step3': 'Mantenha a posição, sem se mexer. Deixe o tornozelo trabalhar.',
  'exercises.bandInversion.step1': 'Cruze os tornozelos. Passe a faixa ao redor do pé de baixo e por baixo do pé de cima. Segure as pontas na mão.',
  'exercises.bandInversion.step2': 'Vire a sola do pé de baixo para dentro.',
  'exercises.bandInversion.step3': 'Sola virada para dentro, joelho parado. Volte devagar.',
  'exercises.bigToeLift.step1': 'Pé apoiado por inteiro no chão.',
  'exercises.bigToeLift.step2': 'Pressione para baixo e comece a levantar o dedão.',
  'exercises.bigToeLift.step3': 'Dedão para cima, os outros dedos no chão.',
  'exercises.eyesClosedStand.step1': 'Fique em pé, com os pés juntos e os braços cruzados.',
  'exercises.eyesClosedStand.step2': 'Feche os olhos. Mantenha a posição, sem se mexer.',
  'exercises.eyesClosedStand.step3': 'Pés firmes. Fique perto de uma parede.',
  'exercises.footRoll.step1': 'Sente-se com a coluna reta, com a bola sob o arco do pé.',
  'exercises.footRoll.step2': 'Role devagar em direção ao calcanhar.',
  'exercises.footRoll.step3': 'Role de volta em direção aos dedos.',
  'exercises.fasciaStretch.step1': 'Cruze o pé sobre o joelho.',
  'exercises.fasciaStretch.step2': 'Segure os dedos do pé.',
  'exercises.fasciaStretch.step3': 'Puxe os dedos para trás. Sinta o arco.',
  'exercises.heelRaiseDouble.step1': 'Fique em pé com os dois pés apoiados no chão.',
  'exercises.heelRaiseDouble.step2': 'Comece a subir na ponta dos pés.',
  'exercises.heelRaiseDouble.step3': 'No alto, sobre a parte da frente dos pés.',
  'exercises.heelRaiseHold.step1': 'Fique em pé, com os pés apoiados no chão.',
  'exercises.heelRaiseHold.step2': 'Suba devagar.',
  'exercises.heelRaiseHold.step3': 'Segure no alto. Não desça.',
  'exercises.heelRaiseTowel.step1': 'Apoie a mão na parede. Fique em um pé só, dedos sobre a toalha enrolada.',
  'exercises.heelRaiseTowel.step2': 'Mantenha a parte da frente do pé no chão. Suba em 3 segundos.',
  'exercises.heelRaiseTowel.step3': 'Segure por 2 segundos. Desça em 3.',
  'exercises.hipAbduction.step1': 'Deite-se de lado, com as pernas juntas.',
  'exercises.hipAbduction.step2': 'Levante a perna de cima, com os dedos para a frente.',
  'exercises.hipAbduction.step3': 'Perna de cima no alto. Desça devagar.',
  'exercises.pogoHops.step1': 'Fique em pé, com as mãos na cintura.',
  'exercises.pogoHops.step2': 'Flexione os tornozelos, pronto para pular.',
  'exercises.pogoHops.step3': 'Dê pulinhos leves sobre a parte da frente dos pés.',
  'exercises.singleLegHold.step1': 'Fique em pé, com as mãos na cintura.',
  'exercises.singleLegHold.step2': 'Transfira o peso para um só pé.',
  'exercises.singleLegHold.step3': 'Levante o outro pé. Mantenha a posição, sem se mexer.',
  'exercises.stepDown.step1': 'Fique em pé sobre o degrau.',
  'exercises.stepDown.step2': 'Desça o outro pé em direção ao chão.',
  'exercises.stepDown.step3': 'Toque o calcanhar no chão e volte.',
  'exercises.heelDropStraight.step1': 'Suba sobre os dois pés.',
  'exercises.heelDropStraight.step2': 'Transfira o peso para um só pé.',
  'exercises.heelDropStraight.step3': 'Desça o calcanhar abaixo do degrau.',
  'exercises.heelRaisePlain.step1': 'Fique sobre um pé, com a mão na parede.',
  'exercises.heelRaisePlain.step2': 'Eleve o calcanhar em 3 segundos.',
  'exercises.heelRaisePlain.step3': 'Segure por 2 segundos. Desça em 3.',
  'exercises.retestCalfRaise.step1': 'Um só pé, com as pontas dos dedos na parede.',
  'exercises.retestCalfRaise.step2': 'Suba.',
  'exercises.retestCalfRaise.step3': 'No alto, com o calcanhar o mais alto possível.',
  'exercises.kneeToWall.step1': 'Apoie um joelho no chão e as duas mãos na parede.',
  'exercises.kneeToWall.step2': 'O joelho avança em direção à parede.',
  'exercises.kneeToWall.step3': 'Joelho à frente, calcanhar no chão.',
  'exercises.shortFootSeated.step1': 'Pé apoiado, dedos esticados e relaxados.',
  'exercises.shortFootSeated.step2': 'Comece a elevar o arco.',
  'exercises.shortFootSeated.step3': 'Forme uma cúpula com o arco. Os dedos ficam no chão.',
  'exercises.shortFootDouble.step1': 'Fique sobre os dois pés, com os dedos esticados e no chão.',
  'exercises.shortFootDouble.step2': 'Comece a elevar o arco.',
  'exercises.shortFootDouble.step3': 'Arco elevado, os dedos ficam no chão.',
  'exercises.shortFootSingle.step1': 'Fique sobre um pé, com os dedos esticados e no chão.',
  'exercises.shortFootSingle.step2': 'Comece a elevar o arco.',
  'exercises.shortFootSingle.step3': 'Arco elevado. O dedão fica no chão.',
  'exercises.calfStretchBent.step1': 'Mãos na parede, pés próximos um do outro.',
  'exercises.calfStretchBent.step2': 'Comece a dobrar os dois joelhos.',
  'exercises.calfStretchBent.step3': 'Joelhos dobrados, calcanhares no chão.',
  'exercises.heelRaiseSeated.step1': 'Sente-se com a coluna reta, os pés apoiados e as mãos nos joelhos.',
  'exercises.heelRaiseSeated.step2': 'Eleve os dois calcanhares sem encolher os dedos.',
  'exercises.heelRaiseSeated.step3': 'Empurre para cima até ficar na ponta dos pés.',
  'exercises.towelScrunch.step1': 'Pé apoiado na toalha, com os dedos esticados.',
  'exercises.towelScrunch.step2': 'Comece a flexionar os dedos.',
  'exercises.towelScrunch.step3': 'Dedos flexionados, toalha puxada para perto.',
  'exercises.soleMassage.step1': 'Pé sobre o joelho, com os polegares no calcanhar.',
  'exercises.soleMassage.step2': 'Pressione ao longo do arco.',
  'exercises.soleMassage.step3': 'Termine na bola do pé.',
  'exercises.tibialisRaise.step1': 'Costas contra a parede, pés apoiados.',
  'exercises.tibialisRaise.step2': 'Comece a levantar os dedos.',
  'exercises.tibialisRaise.step3': 'Dedos no alto. Os calcanhares ficam no chão.',
  'exercises.toeSpread.step1': 'Sente-se com os pés no chão. Levante todos os dedos.',
  'exercises.toeSpread.step2': 'Afaste os dedinhos para fora e pressione-os contra o chão.',
  'exercises.toeSpread.step3': 'Afaste os dedões dos outros dedos e pressione-os contra o chão. Segure.',
  'exercises.heelToeWalk.step1': 'Apoie primeiro o calcanhar.',
  'exercises.heelToeWalk.step2': 'Role para a frente ao longo do pé.',
  'exercises.heelToeWalk.step3': 'Pé apoiado, o calcanhar de trás se levanta.',
  'exercises.barefootHome.step1': 'Fique relaxado, com os pés na largura do quadril.',
  'exercises.barefootHome.step2': 'Dê um passo lento.',
  'exercises.barefootHome.step3': 'Dê outro passo, um pé de cada vez.',
  'exercises.breathingReset.step1': 'Sente-se com a coluna reta, com as mãos sobre as coxas.',
  'exercises.breathingReset.step2': 'Inspire. Mão na barriga.',
  'exercises.breathingReset.step3': 'Solte o ar devagar. Ombros relaxados.',
  'exercises.heelRaiseStep.step1':
    'Segure no corrimão. Apoie a frente de um pé na borda, calcanhar abaixo do degrau.',
  'exercises.heelRaiseStep.step2': 'Suba o máximo que puder sem dobrar o joelho.',
  'exercises.heelRaiseStep.step3': 'Pare no alto. Desça devagar até o calcanhar ficar abaixo do degrau.',
  'exercises.bigToePress.step1': 'Dedos das mãos na parede. Incline o corpo para a frente, calcanhares no chão.',
  'exercises.bigToePress.step2': 'Pressione o chão com os dois dedões dos pés sem dobrá-los.',
  'exercises.bigToePress.step3': 'Levante os outros dedos. Mantenha a pressão por 3 segundos e relaxe.',
  'exercises.marchHeelRaise.step1': 'Fique em pé, com os pés na largura do quadril.',
  'exercises.marchHeelRaise.step2': 'Eleve um joelho até o quadril e levante o calcanhar do outro pé.',
  'exercises.marchHeelRaise.step3': 'Pise de leve. Troque de lado sem pular.',
  'exercises.splitSquat.step1': 'Dê um passo longo para trás. Mantenha o calcanhar de trás no ar.',
  'exercises.splitSquat.step2': 'Dobre os dois joelhos. Desça na vertical sem mover os pés.',
  'exercises.splitSquat.step3': 'Antes de encostar o joelho de trás no chão, empurre o chão e suba.',
  'exercises.sideHopHold.step1': 'Em piso que não escorregue, fique em um pé só ao lado de uma linha.',
  'exercises.sideHopHold.step2': 'Salte de lado sobre a linha e pouse no outro pé.',
  'exercises.sideHopHold.step3': 'Dobre o joelho. Fique 2 segundos sem se mexer e salte de volta.',
  'exercises.starReach.step1': 'Fique em um pé só. Tire o outro pé um pouco do chão.',
  'exercises.starReach.step2': 'Toque o chão com a ponta do pé à frente, ao lado e atrás.',
  'exercises.starReach.step3': 'Volte o pé ao centro depois de cada toque.',
  'exercises.splitStep.step1': 'Prepare-se com os joelhos levemente dobrados.',
  'exercises.splitStep.step2':
    'Salte pouco antes do golpe do adversário. Pouse na parte da frente dos pés, pernas afastadas.',
  'exercises.splitStep.step3': 'Pegue impulso e dê um passo para o lado. Volte e troque de lado.',
  // END step cues
};
