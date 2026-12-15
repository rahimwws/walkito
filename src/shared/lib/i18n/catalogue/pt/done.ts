/** The session-complete moment: "nice work", the streak pill and the tiles. Filled per domain; see
 * `../en/core.ts` for the rules. */

export const DONE_PT = {
  'sessionDone.tileMoves': 'Exercícios',
  'sessionDone.tileShowedUp': 'Dias de cuidado',
  'sessionDone.minutes': '{count} min',
  'sessionDone.unitMinutes': 'min',
  'sessionDone.unitMoves': { one: 'exercício', other: 'exercícios' },
  'sessionDone.unitSets': { one: 'série', other: 'séries' },

  'sessionDone.tileSessionA11y': { one: 'Sessão, {count} minuto', other: 'Sessão, {count} minutos' },
  'sessionDone.tileMovesA11y': { one: '{count} exercício feito', other: '{count} exercícios feitos' },
  'sessionDone.tileShowedUpA11y': { one: '{count} dia de cuidado', other: '{count} dias de cuidado' },

  // ── Redesign v1.1: the Done screen ──
  'sessionDone.dayDone': 'Dia {day} feito',
  'sessionDone.title': 'Feito',
  'sessionDone.tileWeek': 'Dias nesta semana',
  'sessionDone.tileWeekA11y': { one: '{count} dia nesta semana', other: '{count} dias nesta semana' },
  'sessionDone.feel.question': 'Como foi?',
  'sessionDone.feel.easy': 'Fácil',
  'sessionDone.feel.right': 'Na medida',
  'sessionDone.feel.hard': 'Difícil',
  'sessionDone.feel.hurt': 'Doeu',
  'sessionDone.easier': 'Deixar amanhã mais leve',
  'sessionDone.easierDone': 'Amanhã começa um passo mais leve.',
  'sessionDone.tomorrowAt': 'Amanhã às {time}',
  'sessionDone.ask.remindAt': 'Me lembre amanhã às {time}',
  'sessionDone.ask.notSet': 'Nenhum lembrete foi agendado.',
  'sessionDone.nextOn': 'Próxima sessão: {day}',
  'sessionDone.complete': 'Sessão concluída',
  'sessionDone.tileSetsA11y': { one: '{count} série feita', other: '{count} séries feitas' },
  'sessionDone.path.day': 'Dia {day}',
  'sessionDone.path.completed': 'Concluído',
  'sessionDone.month.title': 'Dias feitos este mês',
  'sessionDone.month.unit': { one: 'dia', other: 'dias' },
  'sessionDone.month.a11y': { one: '{count} dia feito este mês', other: '{count} dias feitos este mês' },
};
