/** progress strings. Filled per domain; see `../en/core.ts` for the rules. */

export const PROGRESS_PT = {
  'progress.restore.ask': 'Duas semanas quase sem dor. Vamos retomar a carga?',
  'progress.restore.hint': 'Se não doer, você volta ao programa completo.',
  'progress.restore.soreLeg': 'Faça as elevações com a perna que doía. Se não doer, você volta ao programa completo.',
  'progress.restore.done': 'Seu programa completo está de volta',
  'progress.restore.calm': 'Vamos manter o programa leve e perguntar de novo em duas semanas.',
  'progress.place.ask': '{place}: é a terceira vez em duas semanas. Vamos adaptar seu programa a essa área?',
  'progress.place.done': 'Seu programa foi adaptado a essa área',
  'progress.place.edit': 'Você pode mudar isso em Ajustes, em “Onde dói”.',
  'progress.recount.title': 'Elevações de calcanhar em uma perna',
  'progress.recount.date': 'Nova contagem em {date}',
  'progress.recount.wait': 'Vamos contar de novo mais tarde',
  'progress.recount.count': 'Contar',
  'progress.recount.ask': 'Já se passaram quatro semanas. Vamos contar as elevações de novo?',
  'progress.recount.comparison': 'Antes: {before}. Agora: {after}.',
  // ── Range control ────────────────────────────────────────────────────────
  'progress.range7Days': '7 dias',
  'progress.rangeMonth': '1 mês',
  'progress.range3Months': '3 meses',

  // ── The window, as it appears inside the trend sentence ───────────────────
  // The preposition contracts with the article - «nos últimos 7 dias» against
  // «no último mês» - so the whole phrase lives here and the brief opens on it.
  'progress.window7Days': 'nos últimos 7 dias',
  'progress.windowMonth': 'no último mês',
  'progress.window3Months': 'nos últimos 3 meses',

  // ── Score card ───────────────────────────────────────────────────────────
  'progress.score': 'Pontos',
  'progress.scoreA11y': '{score} de 100',
  'progress.scoreTitle': 'Você está indo muito bem!',
  'progress.scoreStreak': { one: '{count} dia seguido!', other: '{count} dias seguidos!' },
  'progress.scoreNote': 'Continue assim — esta semana trabalha em “{goal}”.',
  'progress.scoreNoteNoGoal': 'Continue assim — o plano se ajusta no caminho.',

  // ── Performance card ─────────────────────────────────────────────────────
  'progress.performance': 'Desempenho',
  'progress.performanceA11y': '{value} de {max}',
  'progress.performanceA11yBand': '{value} de {max}, {band}',
  // Masculine, agreeing with «desempenho».
  'progress.bandVeryLow': 'Muito baixo',
  'progress.bandLow': 'Baixo',
  'progress.bandMedium': 'Médio',
  'progress.bandHigh': 'Alto',

  // ── Streak tiles ─────────────────────────────────────────────────────────
  'progress.currentStreak': 'Sequência atual',
  // «Melhor», not «mais longa»: the tile clips to one line.
  'progress.longestStreak': 'Melhor sequência',

  // ── The path ─────────────────────────────────────────────────────────────
  'progress.retestToday': 'Reavaliação hoje',
  'progress.todayMinutes': 'Hoje · {minutes} min',
  'progress.retest': 'Reavaliação',

  // ── Pain legend ──────────────────────────────────────────────────────────
  'progress.painEasy': 'Leve',
  'progress.painSore': 'Incômoda',
  'progress.painSharp': 'Aguda',
  'progress.painLegend': 'O anel em volta de um dia mostra a dor que você registrou nesse dia.',
  'progress.painLegendDismiss': 'Ocultar',
  'progress.strengthTitle': 'Força e equilíbrio',
  'progress.strengthEmpty': 'Seu primeiro teste define esses números.',
  'progress.strengthSince': 'Seu primeiro teste comparado com o mais recente.',
  'progress.strengthOnce': 'Do seu primeiro teste. O próximo mostra a mudança.',
  'progress.calfChange': 'Elevação de calcanhar {from} → {to}',
  'progress.balanceChange': 'Equilíbrio {from} s → {to} s',
  'progress.archChange': 'Arco sustentado {from} s → {to} s',
  'progress.calfOnce': 'Elevação de calcanhar: {value}',
  'progress.balanceOnce': 'Equilíbrio: {value} s',
  'progress.archOnce': 'Arco sustentado: {value} s',
  'progress.painTitle': 'Dor de manhã',
  'progress.painNow': '{value} / 10 esta semana',
  'progress.painEmpty': 'Algumas manhãs de check-in desenham a linha.',
  'progress.painCaption': 'Altos e baixos de um dia para o outro são normais — acompanhe a linha.',
  'progress.goalsTitle': 'Objetivos',
  'progress.goalsEmpty': 'Seus objetivos aparecem depois do primeiro teste.',
  'progress.goalReached': 'Alcançado',
  'progress.streakCaption': 'Dias difíceis e dias de 2 minutos contam todos.',
  // ── The redesigned screen ────────────────────────────────────────────────
  'progress.painOutOf': '/10',
  'progress.deltaWeek': '{delta} em relação à semana anterior',
  'progress.deltaMonth': '{delta} em relação ao mês anterior',
  'progress.deltaQuarter': '{delta} em relação aos 3 meses anteriores',
  'progress.deltaSame': 'Igual a antes',
  'progress.startLine': 'Início {value}',
  'progress.tooltipRange': '{from} – {to}',
  'progress.painChartA11y': 'Gráfico da dor de manhã, média de {value} de 10',
  'progress.painBarA11y': '{date}: {value} de 10',
  'progress.painBarEmptyA11y': '{date}: sem check-in',
  'progress.painNoneInRange': 'Ainda não há check-ins da manhã neste período.',
  'progress.painToGo': { one: 'Falta {count} check-in da manhã para o seu gráfico começar.', other: 'Faltam {count} check-ins da manhã para o seu gráfico começar.' },
  'progress.painToGoSteps': '{done} de {total} check-ins',
  'progress.calfName': 'Elevação de calcanhar',
  'progress.balanceName': 'Equilíbrio',
  'progress.archName': 'Arco sustentado',
  'progress.repsUnit': { one: 'rep.', other: 'reps.' },
  'progress.secondsUnit': 's',
  'progress.repsDelta': { one: '{delta} rep.', other: '{delta} reps.' },
  'progress.secondsDelta': '{delta} s',
  'progress.baseline': 'Ponto de partida',
  'progress.noChange': 'Sem mudança',
  'progress.strengthNoTest': 'Ainda sem teste',
  'progress.strengthDeltaCaption': 'As mudanças contam a partir do seu primeiro teste.',
  'progress.nextTest': 'Próximo teste em {date}',
  'progress.nextTestToday': 'Seu próximo teste é hoje',
  // Under the next test's date: how far off it is.
  'progress.nextTestIn': { one: 'em {count} dia', other: 'em {count} dias' },
  // On the day the test is due: the button that starts it from the Progress tab.
  'progress.startTest': 'Começar',
  'progress.strengthRowA11y': '{name}: {value} {unit}, {change}',
  'progress.goalPercent': '{pct}%',
  'progress.goalA11y': '{goal}, {pct}% do caminho',
  'progress.consistencyTitle': 'Constância',
  'progress.last4Weeks': 'Últimas 4 semanas',
  'progress.heatDone': 'Você treinou',
  'progress.heatRest': 'Descanso',
  'progress.heatA11y': '{done} de {total} dias nas últimas 4 semanas',

  // Progresso em cartões do BitePal.
  'progress.sessionsA11y': { one: '{count} sessão até agora', other: '{count} sessões até agora' },
  'progress.unit.sessions': { one: 'sessão', other: 'sessões' },
  'progress.unit.checkins': { one: 'check-in', other: 'check-ins' },
  'progress.month.hint': 'Abre o mês',
  'progress.month.longest': 'Maior sequência: {days}',
  'progress.month.sheetTitle': { one: 'dia feito este mês', other: 'dias feitos este mês' },
  'progress.month.prev': 'Mês anterior',
  'progress.month.next': 'Próximo mês',
  'progress.month.gridA11y': { one: '{month}: {count} dia feito', other: '{month}: {count} dias feitos' },
  'progress.rangeHint': 'Muda o período',
  'progress.nextTestLabel': 'Próxima checagem dos pés',
  'progress.goalLine': 'Meta: {value} {unit}',
  'progress.onFeet.stepsToday': 'Passos hoje',
};

/**
 * The brief sentences, as ordered segments. See `../en/progress.ts` for what
 * this export is and why it sits outside `PROGRESS_PT`.
 *
 * The trend sentences open on the window, which already carries its
 * contracted preposition («nos últimos 7 dias»), so there is no frame in front
 * of it; the renderer capitalises the first segment.
 */
export const PROGRESS_BRIEF_PT = {
  trendBetter: [
    { k: 'metric', icon: 'window', text: '{window}', tail: ',' },
    { k: 'frame', text: 'sua dor de manhã caiu' },
    { k: 'metric', icon: 'down', text: 'de {from} para {to}', tail: '.', tone: 'good' },
  ],
  trendWorse: [
    { k: 'metric', icon: 'window', text: '{window}', tail: ',' },
    { k: 'frame', text: 'sua dor de manhã subiu' },
    { k: 'metric', icon: 'up', text: 'de {from} para {to}', tail: '.', tone: 'warn' },
  ],
  week: [
    { k: 'metric', icon: 'window', text: '{logged} de 7 dias' },
    { k: 'frame', text: 'registrados esta semana.' },
  ],
  /** Three segments, as in Spanish: the span is carried by a verb («já são»),
   * and the second sentence stands on its own. */
  tooEarly: [
    { k: 'frame', text: 'já são' },
    { k: 'metric', icon: 'window', text: '{days}', tail: '.' },
    { k: 'frame', text: 'Ainda é cedo para falar em tendência.' },
  ],
} as const;
