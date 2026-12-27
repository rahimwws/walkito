/** Quick-tab strings, Italian. Filled per domain; see `../en/core.ts` for the rules. */

export const QUICK_IT = {
  'quick.title': 'Rapido',
  'quick.subtitle': 'Per quando ti serve subito',
  'quick.situations': 'Situazioni',
  'quick.bodyParts': 'Zone',
  'quick.allMoves': 'Tutti gli esercizi',
  'quick.fromPlan': 'Dal tuo piano',
  'quick.otherMoves': 'Altri esercizi',
  'quick.showAll': 'Mostra tutto',
  'quick.part.hip': 'Anca',
  'quick.part.shin': 'Tibia',
  'quick.part.knee': 'Ginocchio',
  'quick.exampleDose': 'Esempio: {dose}',
  'quick.findSwap': 'Non riesci? Cerca un’alternativa',
  'quick.alternative': 'Alternativa: {move}',

  'quick.flare.title': 'Fa male adesso',
  'quick.preRun.title': 'Prima di correre',
  'quick.postRun.title': 'Dopo la corsa',
  'quick.atWork.title': 'Al lavoro',
  'quick.morning.title': 'Prima del primo passo',

  'quick.flare.cue': 'Con delicatezza. Questo è sollievo, non allenamento.',
  'quick.preRun.cue': 'Sveglia il piede. Non tenere gli allungamenti a lungo.',
  'quick.postRun.cue': 'Tieni ogni allungamento. Niente molleggi.',
  'quick.atWork.cue': 'Nessuno se ne accorgerà. Tieni pure le scarpe.',
  'quick.morning.cue': 'Prima che il piede tocchi il pavimento. Tieni 10 secondi, rilascia, 10 volte per piede.',

  // Invariable where Italian allows: «da seduti» would pick a number, so the
  // positions are written as places rather than participles.
  'quick.seated': 'da seduti',
  'quick.standing': 'in piedi',
  'quick.inBed': 'a letto',

  // Never `many`: that is the whole-millions form in Italian.
  'quick.minutes': { one: '{count} min', other: '{count} min' },
  'quick.seconds': { one: '{count} s', other: '{count} s' },

  'quick.stepsLabel': 'Esercizi',
  'quick.positionLabel': 'Posizione',

  'quick.start': 'Inizia',
  'quick.paused': 'Rimanda questo esercizio. Prova una sessione sulla sedia.',
  'quick.switch': 'Cambia gamba',
  'quick.done.title': 'Fatto.',
  'quick.done.body': {
    one: '{count} minuto per i tuoi piedi.',
    other: '{count} minuti per i tuoi piedi.',
  },
  'quick.close': 'Chiudi',

  'quick.flare.ask': 'Quanto fa male adesso?',
  'quick.flare.skip': 'Non ora',

  'quick.locked': 'Bloccato',
  'quick.lockedHint': 'Incluso nel programma',

  'quick.kicker': 'Routine',
  'quick.whyTitle': 'Perché aiuta',
  'quick.flare.why':
    'Tre esercizi in posizione seduta che non chiedono quasi nulla alla zona che fa male. Rullare e allungare con delicatezza sciolgono la tensione senza caricare il piede.',
  'quick.preRun.why':
    'Due minuti per svegliare la caviglia e i piccoli muscoli sotto l’arco, così il piede è pronto dal primo passo.',
  'quick.postRun.why':
    'Dopo la corsa polpacci e piante si irrigidiscono. Allungamenti lenti e tenuti, finché il corpo è ancora caldo, li aiutano a sciogliersi.',
  'quick.atWork.why':
    'Ore in piedi stancano i piedi. Qualche movimento discreto tiene l’arco attivo e la caviglia in movimento, senza spostarti.',
  'quick.morning.why':
    'I primi passi della giornata sono spesso i più duri. Allungare la pianta prima di alzarti le dà un inizio delicato.',
  'quick.moves': { one: '{count} esercizio', other: '{count} esercizi' },
  'quick.minutesSeconds': '{minutes} min {seconds} s',
  'quick.stepSwitch': '{duration}, cambia lato a metà',
  'quick.startDuration': 'Inizia · {duration}',
};
