/** progress strings, French. Filled per domain; see `../en/core.ts` for the rules. */

export const PROGRESS_FR = {
  'progress.restore.ask': 'Deux semaines presque sans douleur. On reprend la charge habituelle ?',
  'progress.restore.hint': 'Si tu n’as pas mal, tu retrouves ton programme complet.',
  'progress.restore.soreLeg': 'Fais les montées sur la jambe qui te faisait mal. Si tu n’as pas mal, tu retrouves ton programme complet.',
  'progress.restore.done': 'Tu retrouves ton programme complet',
  'progress.restore.calm': 'On garde le programme en douceur. On te reposera la question dans deux semaines.',
  'progress.place.ask': '{place} : troisième fois en deux semaines. On adapte ton programme à cette zone ?',
  'progress.place.done': 'Ton programme est adapté à cette zone',
  'progress.place.edit': 'Tu peux le modifier dans Réglages, sous « Où ça fait mal ».',
  'progress.recount.title': 'Montées sur une jambe',
  'progress.recount.date': 'Nouveau décompte le {date}',
  'progress.recount.wait': 'On recomptera plus tard',
  'progress.recount.count': 'Compter',
  'progress.recount.ask': 'Quatre semaines ont passé. On recompte tes montées ?',
  'progress.recount.comparison': 'Avant : {before}. Maintenant : {after}.',
  // ── Range control ────────────────────────────────────────────────────────
  'progress.range7Days': '7 jours',
  'progress.rangeMonth': '1 mois',
  'progress.range3Months': '3 mois',

  // ── The window, as it appears inside the trend sentence ───────────────────
  // The article and «dernier» travel with the noun - «les 7 derniers jours»
  // against «le dernier mois» - so they live here and the brief contributes
  // only the «sur».
  'progress.window7Days': 'les 7 derniers jours',
  'progress.windowMonth': 'le dernier mois',
  'progress.window3Months': 'les 3 derniers mois',

  // ── Score card ───────────────────────────────────────────────────────────
  'progress.score': 'Score',
  'progress.scoreA11y': '{score} sur 100',
  'progress.scoreTitle': 'Tu t’en sors très bien !',
  'progress.scoreStreak': { one: '{count} jour d’affilée !', other: '{count} jours d’affilée !' },
  'progress.scoreNote': 'Continue comme ça — objectif de la semaine : {goal}.',
  'progress.scoreNoteNoGoal': 'Continue comme ça — le plan s’adapte au fur et à mesure.',

  // ── Performance card ─────────────────────────────────────────────────────
  'progress.performance': 'Performance',
  'progress.performanceA11y': '{value} sur {max}',
  'progress.performanceA11yBand': '{value} sur {max}, {band}',
  // Feminine, agreeing with «performance».
  'progress.bandVeryLow': 'Très faible',
  'progress.bandLow': 'Faible',
  'progress.bandMedium': 'Moyenne',
  'progress.bandHigh': 'Élevée',

  // ── Streak tiles ─────────────────────────────────────────────────────────
  'progress.currentStreak': 'Série actuelle',
  'progress.longestStreak': 'Meilleure série',

  // ── The path ─────────────────────────────────────────────────────────────
  'progress.retestToday': 'Réévaluation aujourd’hui',
  'progress.todayMinutes': 'Aujourd’hui · {minutes} min',
  'progress.retest': 'Réévaluation',

  // ── Pain legend ──────────────────────────────────────────────────────────
  'progress.painEasy': 'Légère',
  'progress.painSore': 'Gênante',
  'progress.painSharp': 'Vive',
  'progress.painLegend': 'L’anneau autour d’un jour montre la douleur que tu as notée ce jour-là.',
  'progress.painLegendDismiss': 'Masquer',
  'progress.strengthTitle': 'Force et équilibre',
  'progress.strengthEmpty': 'Ton premier test fixe ces chiffres.',
  'progress.strengthSince': 'Ton premier test face au plus récent.',
  'progress.strengthOnce': 'D’après ton premier test. Le suivant montrera le changement.',
  'progress.calfChange': 'Montées sur pointes {from} → {to}',
  'progress.balanceChange': 'Équilibre {from} s → {to} s',
  'progress.archChange': 'Maintien de la voûte {from} s → {to} s',
  'progress.calfOnce': 'Montées sur pointes : {value}',
  'progress.balanceOnce': 'Équilibre : {value} s',
  'progress.archOnce': 'Maintien de la voûte : {value} s',
  'progress.painTitle': 'Douleur du matin',
  'progress.painNow': '{value} / 10 cette semaine',
  'progress.painEmpty': 'Quelques matins de bilan suffisent à tracer la courbe.',
  'progress.painCaption': 'Les hauts et les bas d’un jour à l’autre sont normaux — regarde la courbe.',
  'progress.goalsTitle': 'Objectifs',
  'progress.goalsEmpty': 'Tes objectifs apparaissent après ton premier test.',
  'progress.goalReached': 'Atteint',
  'progress.streakCaption': 'Les jours difficiles et les jours à 2 minutes comptent tous.',
  // ── The redesigned screen ────────────────────────────────────────────────
  'progress.painOutOf': '/10',
  'progress.deltaWeek': '{delta} par rapport à la semaine d’avant',
  'progress.deltaMonth': '{delta} par rapport au mois d’avant',
  'progress.deltaQuarter': '{delta} par rapport aux 3 mois d’avant',
  'progress.deltaSame': 'Comme avant',
  'progress.startLine': 'Départ {value}',
  'progress.tooltipRange': '{from} – {to}',
  'progress.painChartA11y': 'Graphique de la douleur du matin, moyenne {value} sur 10',
  'progress.painBarA11y': '{date} : {value} sur 10',
  'progress.painBarEmptyA11y': '{date} : pas de bilan',
  'progress.painNoneInRange': 'Pas encore de bilan du matin sur cette période.',
  'progress.painToGo': { one: 'Encore {count} bilan du matin et ton graphique démarre.', other: 'Encore {count} bilans du matin et ton graphique démarre.' },
  'progress.painToGoSteps': '{done} bilans sur {total}',
  'progress.calfName': 'Montées sur pointes',
  'progress.balanceName': 'Équilibre',
  'progress.archName': 'Maintien de la voûte',
  'progress.repsUnit': { one: 'rép.', other: 'rép.' },
  'progress.secondsUnit': 's',
  'progress.repsDelta': { one: '{delta} rép.', other: '{delta} rép.' },
  'progress.secondsDelta': '{delta} s',
  'progress.baseline': 'Point de départ',
  'progress.noChange': 'Pas de changement',
  'progress.strengthNoTest': 'Pas encore testé',
  'progress.strengthDeltaCaption': 'Les progrès se comptent depuis ton premier test.',
  'progress.nextTest': 'Prochain test le {date}',
  'progress.nextTestToday': 'Ton prochain test est aujourd’hui',
  // Under the next test's date: how far off it is.
  'progress.nextTestIn': { one: 'dans {count} jour', other: 'dans {count} jours' },
  // On the day the test is due: the button that starts it from the Progress tab.
  'progress.startTest': 'Commencer',
  'progress.strengthRowA11y': '{name} : {value} {unit}, {change}',
  'progress.goalPercent': '{pct} %',
  'progress.goalA11y': '{goal}, à {pct} %',
  'progress.consistencyTitle': 'Régularité',
  'progress.last4Weeks': '4 dernières semaines',
  'progress.heatDone': 'Fait',
  'progress.heatRest': 'Jour de repos',
  'progress.heatA11y': '{done} jours sur {total} ces 4 dernières semaines',

  // La progression en cartes BitePal.
  'progress.sessionsA11y': { one: '{count} séance jusqu’ici', other: '{count} séances jusqu’ici' },
  'progress.unit.sessions': { one: 'séance', other: 'séances' },
  'progress.unit.checkins': { one: 'bilan', other: 'bilans' },
  'progress.month.hint': 'Ouvre le mois',
  'progress.month.longest': 'Plus longue série : {days}',
  'progress.month.sheetTitle': { one: 'jour fait ce mois-ci', other: 'jours faits ce mois-ci' },
  'progress.month.prev': 'Mois précédent',
  'progress.month.next': 'Mois suivant',
  'progress.month.gridA11y': { one: '{month} : {count} jour fait', other: '{month} : {count} jours faits' },
  'progress.rangeHint': 'Change la période',
  'progress.nextTestLabel': 'Prochain bilan du pied',
  'progress.goalLine': 'Objectif : {value} {unit}',
  'progress.onFeet.stepsToday': 'Pas aujourd’hui',
};

/**
 * The brief sentences, as ordered segments. See `../en/progress.ts` for what
 * this export is and why it sits outside `PROGRESS_FR`.
 */
export const PROGRESS_BRIEF_FR = {
  trendBetter: [
    { k: 'frame', text: 'sur' },
    { k: 'metric', icon: 'window', text: '{window}' },
    { k: 'frame', text: 'ta douleur du matin a baissé' },
    { k: 'metric', icon: 'down', text: 'de {from} à {to}', tail: '.', tone: 'good' },
  ],
  trendWorse: [
    { k: 'frame', text: 'sur' },
    { k: 'metric', icon: 'window', text: '{window}' },
    { k: 'frame', text: 'ta douleur du matin est montée' },
    { k: 'metric', icon: 'up', text: 'de {from} à {to}', tail: '.', tone: 'warn' },
  ],
  week: [
    { k: 'metric', icon: 'window', text: '{logged} jours sur 7' },
    { k: 'frame', text: 'notés cette semaine.' },
  ],
  /** Three segments, as in Spanish: the span is carried by «ça fait», so the
   * emphasis sits on it and the second sentence stands on its own. */
  tooEarly: [
    { k: 'frame', text: 'ça fait' },
    { k: 'metric', icon: 'window', text: '{days}', tail: '.' },
    { k: 'frame', text: 'Trop tôt pour parler de tendance.' },
  ],
} as const;
