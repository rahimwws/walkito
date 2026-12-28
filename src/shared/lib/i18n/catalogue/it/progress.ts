/** progress strings, Italian. Filled per domain; see `../en/core.ts` for the rules. */

export const PROGRESS_IT = {
  'progress.restore.ask': 'Due settimane quasi senza dolore. Riprendiamo il carico abituale?',
  'progress.restore.hint': 'Se non senti dolore, torni al programma completo.',
  'progress.restore.soreLeg': 'Usa la gamba che ti faceva male. Se non senti dolore, torni al programma completo.',
  'progress.restore.done': 'Il tuo programma completo è tornato',
  'progress.restore.calm': 'Manteniamo il programma leggero. Te lo richiederemo tra due settimane.',
  'progress.place.ask': '{place}: è la terza volta in due settimane. Adattiamo il programma a questa zona?',
  'progress.place.done': 'Il tuo programma è adattato a questa zona',
  'progress.place.edit': 'Puoi modificarlo in Impostazioni, alla voce «Dove fa male».',
  'progress.recount.title': 'Sollevamenti su una gamba',
  'progress.recount.date': 'Nuovo conteggio: {date}',
  'progress.recount.wait': 'Conteremo di nuovo più avanti',
  'progress.recount.count': 'Conta',
  'progress.recount.ask': 'Sono passate quattro settimane. Contiamo di nuovo i sollevamenti?',
  'progress.recount.comparison': 'Prima: {before}. Ora: {after}.',
  // ── Range control ────────────────────────────────────────────────────────
  'progress.range7Days': '7 giorni',
  'progress.rangeMonth': '1 mese',
  'progress.range3Months': '3 mesi',

  // ── The window, as it appears inside the trend sentence ───────────────────
  // Italian fuses the preposition with the article («negli ultimi», «nell'ultimo»),
  // and the article agrees with the noun, so the finished phrase lives here,
  // preposition included, and the brief contributes nothing in front of it.
  'progress.window7Days': 'negli ultimi 7 giorni',
  'progress.windowMonth': 'nell’ultimo mese',
  'progress.window3Months': 'negli ultimi 3 mesi',

  // ── Score card ───────────────────────────────────────────────────────────
  'progress.score': 'Punteggio',
  'progress.scoreA11y': '{score} su 100',
  'progress.scoreTitle': 'Stai andando alla grande!',
  'progress.scoreStreak': { one: '{count} giorno di fila!', other: '{count} giorni di fila!' },
  'progress.scoreNote': 'Continua così — questa settimana lavora su «{goal}».',
  'progress.scoreNoteNoGoal': 'Continua così — il piano si adatta strada facendo.',

  // ── Performance card ─────────────────────────────────────────────────────
  'progress.performance': 'Prestazione',
  'progress.performanceA11y': '{value} su {max}',
  'progress.performanceA11yBand': '{value} su {max}, {band}',
  // Feminine, agreeing with «prestazione».
  'progress.bandVeryLow': 'Molto bassa',
  'progress.bandLow': 'Bassa',
  'progress.bandMedium': 'Media',
  'progress.bandHigh': 'Alta',

  // ── Streak tiles ─────────────────────────────────────────────────────────
  'progress.currentStreak': 'Serie attuale',
  'progress.longestStreak': 'Serie migliore',

  // ── The path ─────────────────────────────────────────────────────────────
  'progress.retestToday': 'Verifica oggi',
  'progress.todayMinutes': 'Oggi · {minutes} min',
  'progress.retest': 'Verifica',

  // ── Pain legend ──────────────────────────────────────────────────────────
  'progress.painEasy': 'Lieve',
  'progress.painSore': 'Fastidioso',
  'progress.painSharp': 'Acuto',
  'progress.painLegend': 'L’anello intorno a un giorno mostra il dolore che hai registrato quel giorno.',
  'progress.painLegendDismiss': 'Nascondi',
  'progress.strengthTitle': 'Forza ed equilibrio',
  'progress.strengthEmpty': 'Il tuo primo test fissa questi numeri.',
  'progress.strengthSince': 'Il tuo primo test confrontato con l’ultimo.',
  'progress.strengthOnce': 'Dal tuo primo test. Il prossimo mostra il cambiamento.',
  'progress.calfChange': 'Sollevamenti dei talloni {from} → {to}',
  'progress.balanceChange': 'Equilibrio {from} s → {to} s',
  'progress.archChange': 'Tenuta dell’arco {from} s → {to} s',
  'progress.calfOnce': 'Sollevamenti dei talloni: {value}',
  'progress.balanceOnce': 'Equilibrio: {value} s',
  'progress.archOnce': 'Tenuta dell’arco: {value} s',
  'progress.painTitle': 'Dolore al mattino',
  'progress.painNow': '{value} / 10 questa settimana',
  'progress.painEmpty': 'Qualche mattina di check-in e la linea prende forma.',
  'progress.painCaption': 'Gli alti e bassi di ogni giorno sono normali — guarda la linea.',
  'progress.goalsTitle': 'Obiettivi',
  'progress.goalsEmpty': 'I tuoi obiettivi compaiono dopo il primo test.',
  'progress.goalReached': 'Raggiunto',
  'progress.streakCaption': 'I giorni difficili e quelli da 2 minuti contano tutti.',
  // ── The redesigned screen ────────────────────────────────────────────────
  'progress.painOutOf': '/10',
  'progress.deltaWeek': '{delta} rispetto alla settimana prima',
  'progress.deltaMonth': '{delta} rispetto al mese prima',
  'progress.deltaQuarter': '{delta} rispetto ai 3 mesi prima',
  'progress.deltaSame': 'Come prima',
  'progress.startLine': 'Inizio {value}',
  'progress.tooltipRange': '{from} – {to}',
  'progress.painChartA11y': 'Grafico del dolore al mattino, media {value} su 10',
  'progress.painBarA11y': '{date}: {value} su 10',
  'progress.painBarEmptyA11y': '{date}: nessuna registrazione',
  'progress.painNoneInRange': 'Ancora nessuna registrazione del mattino in questo periodo.',
  'progress.painToGo': { one: 'Ancora {count} registrazione del mattino e il tuo grafico parte.', other: 'Ancora {count} registrazioni del mattino e il tuo grafico parte.' },
  'progress.painToGoSteps': '{done} di {total} registrazioni',
  'progress.calfName': 'Sollevamenti dei talloni',
  'progress.balanceName': 'Equilibrio',
  'progress.archName': 'Tenuta dell’arco',
  'progress.repsUnit': { one: 'rip.', other: 'rip.' },
  'progress.secondsUnit': 's',
  'progress.repsDelta': { one: '{delta} rip.', other: '{delta} rip.' },
  'progress.secondsDelta': '{delta} s',
  'progress.baseline': 'Punto di partenza',
  'progress.noChange': 'Nessun cambiamento',
  'progress.strengthNoTest': 'Non ancora testato',
  'progress.strengthDeltaCaption': 'I cambiamenti contano dal tuo primo test.',
  'progress.nextTest': 'Prossimo test il {date}',
  'progress.nextTestToday': 'Il tuo prossimo test è oggi',
  // Under the next test's date: how far off it is.
  'progress.nextTestIn': { one: 'tra {count} giorno', other: 'tra {count} giorni' },
  // On the day the test is due: the button that starts it from the Progress tab.
  'progress.startTest': 'Inizia',
  'progress.strengthRowA11y': '{name}: {value} {unit}, {change}',
  'progress.goalPercent': '{pct}%',
  'progress.goalA11y': '{goal}, al {pct}%',
  'progress.consistencyTitle': 'Costanza',
  'progress.last4Weeks': 'Ultime 4 settimane',
  'progress.heatDone': 'Fatto',
  'progress.heatRest': 'Riposo',
  'progress.heatA11y': '{done} giorni su {total} nelle ultime 4 settimane',

  // I progressi nelle schede BitePal.
  'progress.sessionsA11y': { one: '{count} sessione finora', other: '{count} sessioni finora' },
  'progress.unit.sessions': { one: 'sessione', other: 'sessioni' },
  'progress.unit.checkins': { one: 'check-in', other: 'check-in' },
  'progress.month.hint': 'Apre il mese',
  'progress.month.longest': 'Serie più lunga: {days}',
  'progress.month.sheetTitle': { one: 'giorno fatto questo mese', other: 'giorni fatti questo mese' },
  'progress.month.prev': 'Mese precedente',
  'progress.month.next': 'Mese successivo',
  'progress.month.gridA11y': { one: '{month}: {count} giorno fatto', other: '{month}: {count} giorni fatti' },
  'progress.rangeHint': 'Cambia il periodo',
  'progress.nextTestLabel': 'Prossimo check del piede',
  'progress.goalLine': 'Obiettivo: {value} {unit}',
  'progress.onFeet.stepsToday': 'Passi oggi',
};

/**
 * The brief sentences, as ordered segments. See `../en/progress.ts` for what
 * this export is and why it sits outside `PROGRESS_IT`.
 *
 * The trend sentences open on the window itself: `{window}` already carries
 * its preposition («negli ultimi 7 giorni»), so there is no frame in front of
 * it, and the builder capitalises the first segment.
 */
export const PROGRESS_BRIEF_IT = {
  trendBetter: [
    { k: 'metric', icon: 'window', text: '{window}' },
    { k: 'frame', text: 'il tuo dolore al mattino è sceso' },
    { k: 'metric', icon: 'down', text: 'da {from} a {to}', tail: '.', tone: 'good' },
  ],
  trendWorse: [
    { k: 'metric', icon: 'window', text: '{window}' },
    { k: 'frame', text: 'il tuo dolore al mattino è salito' },
    { k: 'metric', icon: 'up', text: 'da {from} a {to}', tail: '.', tone: 'warn' },
  ],
  week: [
    { k: 'metric', icon: 'window', text: '{logged} giorni su 7' },
    { k: 'frame', text: 'registrati questa settimana.' },
  ],
  tooEarly: [
    { k: 'frame', text: 'finora' },
    { k: 'metric', icon: 'window', text: '{days}', tail: '.' },
    { k: 'frame', text: 'È troppo presto per parlare di una tendenza.' },
  ],
} as const;
