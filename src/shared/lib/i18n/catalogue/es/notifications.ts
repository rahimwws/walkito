/**
 * Notifications, Spanish.
 *
 * Neutral across regions and `tú` throughout, as in `core.ts`: no `vosotros`,
 * and no vocabulary that splits Spain from Latin America — "pantorrillas"
 * rather than "gemelos", the simple past rather than the peninsular perfect.
 *
 * Gendered agreement is avoided rather than guessed at. English's "sitting
 * down" would be "sentado/sentada" and the app does not know which, so the line
 * says "sin levantarte de la silla" and stays true for everyone.
 *
 * The `many` plural form is the whole-millions one and is left out everywhere;
 * no count here reaches a million. `{steps}` is already grouped for the locale
 * while `count` is the same number raw, which is what selects the form.
 *
 * `{block}` arrives in English: block names live in `@/entities/program` and
 * are not translated anywhere yet.
 */

export const NOTIFICATIONS_ES = {
  // ── What kind of day it is ───────────────────────────────────────────────
  /** Android's name for the app's notification channel, shown in system settings. */
  'notifications.channelName': 'Recordatorios',
  'notifications.kindStrength': 'Trabajo de fuerza',
  'notifications.kindMobility': 'Trabajo de movilidad',
  'notifications.kindBalance': 'Trabajo de equilibrio',
  'notifications.kindRecovery': 'Trabajo de recuperación',
  'notifications.kindFoot': 'Trabajo para el pie',

  // ── The morning nudge ────────────────────────────────────────────────────
  /** The morning reminder, in the words of the intention signed in onboarding. */
  'notifications.morningIntention': 'Al despertar, antes de ponerte de pie, haz tu estiramiento del pie.',
  'notifications.sessionStrength': {
    one: 'Hoy toca fuerza del pie. {count} minuto.',
    other: 'Hoy toca fuerza del pie. {count} minutos.',
  },
  'notifications.sessionDay': {
    one: 'Día {day}. {kind}. {count} minuto.',
    other: 'Día {day}. {kind}. {count} minutos.',
  },
  'notifications.sessionShort': {
    one: 'Hoy una sesión corta: {count} minuto, sin levantarte de la silla.',
    other: 'Hoy una sesión corta: {count} minutos, sin levantarte de la silla.',
  },
  'notifications.sessionBackTo': {
    one: 'Hoy {count} minuto. Un paso más para volver {backTo}.',
    other: 'Hoy {count} minutos. Un paso más para volver {backTo}.',
  },
  'notifications.sessionCalves': {
    one: '{count} minuto. Hoy la cita es con tus pantorrillas.',
    other: '{count} minutos. Hoy la cita es con tus pantorrillas.',
  },
  'notifications.sessionMobility': 'Hoy movilidad. Nada exigente.',

  // ── Maintenance ──────────────────────────────────────────────────────────
  'notifications.maintenanceDay': {
    one: 'Día de mantenimiento. {count} minuto.',
    other: 'Día de mantenimiento. {count} minutos.',
  },
  'notifications.maintenanceCheckpoint': 'Reevaluación mensual. Comprobemos que nada ha retrocedido.',
  'notifications.maintenanceFourWeeks': 'Cuatro semanas estables. De eso se trata.',

  // ── The morning after a bad day ──────────────────────────────────────────
  // Sin signos de exclamación, sin ánimos y sin elogios: ayer dolió, y un tono
  // alegre aquí le diría al usuario que la app no le cree.
  'notifications.flareCheckIn': 'Ayer fue duro. Registra cómo estás al levantarte - si sigue mal, hoy toca algo corto y sentado.',

  // ── A big day on their feet ──────────────────────────────────────────────
  'notifications.loadSteps': {
    one: '{steps} paso ayer: un {percent}% más de lo habitual. Hoy toca recuperación.',
    other: '{steps} pasos ayer: un {percent}% más de lo habitual. Hoy toca recuperación.',
  },
  'notifications.loadBigDay': 'Ayer fue un día largo de pie. El plan se ajustó.',
  'notifications.loadBackOff': 'Ayer fue largo. Hoy el plan baja el ritmo.',

  // ── El aviso por pasos ───────────────────────────────────────────────────
  'notifications.stepsCheck': {
    one: 'Hoy ya llevas {steps} paso: un día largo de pie. ¿Qué tal el talón?',
    other: 'Hoy ya llevas {steps} pasos: un día largo de pie. ¿Qué tal el talón?',
  },

  // ── Something changed in how they walk ───────────────────────────────────
  // Solo el cambio respecto a la propia base del usuario. Nada de cojera, nada
  // de compensaciones, ningún riesgo de lesión y ninguna comparación con nadie.
  'notifications.gaitUneven': {
    one: 'Llevas {count} día con los pasos desiguales.',
    other: 'Llevas {count} días con los pasos desiguales.',
  },
  'notifications.gaitChanged': 'Esta semana algo cambió en tu forma de caminar.',

  // ── Retest ───────────────────────────────────────────────────────────────
  'notifications.retestTwoWeeks': 'Dos semanas. Toca ver qué se movió. 3 pruebas, 4 minutos.',
  'notifications.retestCheckpoint': 'Hoy toca reevaluación. Sin entrenamiento: solo tres mediciones.',
  'notifications.retestDay': 'Día {day}. Vamos a ver si está funcionando.',
  'notifications.retestFollowUp': 'Las pruebas siguen abiertas. Cuatro minutos.',

  // ── A new block opens ────────────────────────────────────────────────────
  'notifications.blockNew': 'Hoy empieza una semana nueva. Objetivo: {block}.',
  'notifications.blockLoadUp': 'Esta semana trabaja en «{block}».',
  'notifications.blockOpens': 'Semana nueva. El enfoque de esta semana: {block}.',

  // ── The plan changed, and why ────────────────────────────────────────────
  'notifications.planFlare': 'El dolor subió esta semana, así que hoy se baja un nivel.',
  'notifications.planSpike': 'Ayer fue un día grande. Hoy se retoma más suave.',
  'notifications.planHeavyDay': 'Ayer fue un día largo de pie. Hoy se cambia a recuperación.',
  'notifications.planReturn': 'Cinco días de pausa. Hoy se retoma un paso más fácil.',
  'notifications.planBackUp': 'Ya no hay molestias: hoy la carga vuelve a subir.',

  // ── Evening check-in ─────────────────────────────────────────────────────
  'notifications.checkinHow': '¿Qué tal el pie hoy?',
  'notifications.checkinOneTap': 'Un toque antes de dormir: ¿cómo se sintió?',
  'notifications.checkinLog': 'Registra hoy y el plan sabrá qué hacer mañana.',

  // ── Streak ───────────────────────────────────────────────────────────────
  // Las dos líneas dicen lo que un toque mantiene, nunca lo que está por caerse.
  'notifications.streakKeep': {
    one: 'Un toque y mantienes tu racha de {count} día.',
    other: 'Un toque y mantienes tu racha de {count} días.',
  },
  'notifications.streakTap': { one: '{count} día. Un toque.', other: '{count} días. Un toque.' },

  // ── Win-back ─────────────────────────────────────────────────────────────
  'notifications.winbackDay3': 'El día {day} sigue ahí cuando quieras.',
  'notifications.winbackDay10': 'El plan va por fechas, no por asistencia. Hoy es el día {day}.',
  'notifications.winbackDay30': 'Seguimos aquí si el pie vuelve a hablar.',

  // ── Leaving the offer ────────────────────────────────────────────────────
  'notifications.offerWaitNamed': '{name}, antes de irte: {percent}% de descuento el primer año',
  'notifications.offerWait': 'Antes de irte: {percent}% de descuento el primer año',
  'notifications.offerWaitBody': 'La suscripción anual te espera a un precio más bajo. Toca para verla.',
  // The morning after the first session, for somebody who left the paywall.
  'notifications.nextDay': 'El día {day} está listo',
  'notifications.nextDayNamed': '{name}, el día {day} está listo',
  'notifications.nextDayBody': 'El día 1 ya está hecho. El siguiente lleva unos minutos.',
  // The Day 1 reminder, for somebody who left the paywall. See `en`.
  'notifications.dayOneReady': 'Tu plan está listo',
  'notifications.dayOneReadyNamed': 'Tu plan está listo, {name}',
  'notifications.dayOneReadyBody': 'El día 1 lleva 2 minutos.',
  'notifications.dayOneStill': 'El día 1 sigue aquí para cuando quieras',
  'notifications.dayOneStillNamed': '{name}, el día 1 sigue aquí para cuando quieras',
  'notifications.dayOneStillBody': 'Dos minutos, en una silla.',

  // ── Programme expiry ─────────────────────────────────────────────────────
  'notifications.expiryTitle': 'Tu pase de 3 meses termina en una semana',
  'notifications.expiryBody': 'Tu progreso se conserva pase lo que pase.',

  // ── The first week: one push a day, each with its own reason ──────────────
  // See `trial-week.ts`. `{move}` is a move's name as the plan gives it, `{email}`
  // the support address. The plain note is the only one that speaks as people.
  'notifications.trialReadyTitle': 'El día {day} está listo',
  'notifications.trialReadyBody': {
    one: '{count} minuto, empezando por {move}.',
    other: '{count} minutos, empezando por {move}.',
  },
  'notifications.trialNewTitle': 'Nuevo hoy: {move}',
  'notifications.trialNewBody': {
    one: 'Un movimiento nuevo. {count} minuto en total.',
    other: 'Un movimiento nuevo. {count} minutos en total.',
  },
  'notifications.trialCheckTitle': {
    one: 'Tu primer chequeo del pie es en {count} día',
    other: 'Tu primer chequeo del pie es en {count} días',
  },
  'notifications.trialCheckTodayTitle': 'Tu primer chequeo del pie es hoy',
  'notifications.trialCheckBody': 'Tres pruebas breves te darán un punto de partida. Compara tus mañanas el {date}.',
  'notifications.trialNoteTitle': 'Una nota de Rahim y Rahman',
  'notifications.trialNoteBody': 'Hacemos Walkito. Si algo de estos primeros días no está claro o te duele, escribe a {email}. Leemos cada mensaje.',
  'notifications.trialScoreTitle': '¿Cómo te sentiste al dar los primeros pasos de hoy?',
  'notifications.trialScoreBody': 'Responde con un toque. Los ejercicios son opcionales.',
  'notifications.trialProgressTitle': 'Tu primera semana hasta ahora',
  'notifications.trialProgressBody': 'Hasta ahora: {sessions}, {minutes}.',
  'notifications.trialWeekInTitle': 'Día {day}: ya va una semana',
  'notifications.trialRestTitle': 'El día {day} es de descanso',
  'notifications.trialRestBody': 'Hoy no hay nada que hacer. Tu próxima sesión estará lista cuando quieras.',
  'notifications.trialPlainBody': 'Unos minutos, cuando te venga bien.',
  'notifications.countSessions': {
    one: '{count} sesión',
    other: '{count} sesiones',
  },
  'notifications.countMinutes': {
    one: '{count} minuto',
    other: '{count} minutos',
  },

  // ── Reminders refused at the system: Home's one-line banner ───────────────
  'notifications.offBanner': 'Los recordatorios están desactivados',
  'notifications.offBannerTurnOn': 'Activar',
  'notifications.offBannerDismiss': 'Cerrar',
};
