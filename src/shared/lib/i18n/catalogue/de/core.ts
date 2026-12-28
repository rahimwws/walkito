/**
 * German.
 *
 * Addresses the user as `du` throughout, the register a coach uses and the one
 * the English copy already has. Sentence case: only what German grammar
 * capitalises (nouns, the start of a sentence) is capitalised, never a whole
 * label in Title Case. A plain hyphen, never a long dash.
 *
 * German has only `one` and `other`; `one` is exactly 1.
 */
export const CORE_DE = {
  // ── Language picker ──────────────────────────────────────────────────────
  'language.title': 'Sprache',
  'language.system': 'System',
  'language.systemHint': 'Wie das Gerät - {language}',
  'language.deviceHint': 'Wie auf dem Gerät — {language}',
  'language.note': 'Die Auswahl wird auf diesem Gerät gespeichert.',
  'language.a11yLabel': 'Sprache, {language}',
  'language.a11yHint': 'Ändert die Sprache der App',

  'error.title': 'Etwas ist schiefgelaufen',
  'error.body': 'Dein Plan und dein Fortschritt sind sicher. Versuch es noch einmal.',
  'error.retry': 'Noch einmal',

  // ── Settings ─────────────────────────────────────────────────────────────
  'settings.title': 'Einstellungen',
  'settings.appearance.title': 'Erscheinungsbild',
  'settings.appearance.system': 'System',
  'settings.appearance.light': 'Hell',
  'settings.appearance.dark': 'Dunkel',
  'settings.appearance.restart': 'Walkito startet dafür neu.',
  'settings.terms': 'Nutzungsbedingungen',
  'settings.privacy': 'Datenschutzerklärung',
  'settings.unpublished': 'Noch nicht veröffentlicht',
  'settings.email.section': 'E-Mail',
  'settings.email.address': 'Geht an {email}',
  'settings.email.none': 'Noch keine E-Mail-Adresse.',
  'settings.email.unavailable': 'Die E-Mail-Einstellungen konnten nicht geladen werden. Prüf deine Internetverbindung und versuch es noch einmal.',
  'settings.email.tips': 'Tipps und Erinnerungen',
  'settings.email.weekly': 'Wochenrückblick',
  'settings.email.unsubscribeAll': 'Von allem abmelden',
  'settings.email.unsubscribed': 'Du bekommst keine E-Mails mehr. Schalte einen Schalter wieder ein, um neu zu starten.',
  'settings.write': 'Rahim schreiben',
  'settings.writeSubject': 'Walkito',
  'splash.wordmark': 'Walkito',
  'settings.writeBody': '\n\n\n-\nWalkito {version} · {platform}\nID {id}',
  'settings.planSection': 'Dein Plan',
  'settings.outcome': 'Dein Ziel',
  'settings.outcome.painfree': 'Weniger Schmerzen',
  'settings.outcome.flat_feet': 'Kräftigere Fußgewölbe',
  'settings.outcome.stronger': 'Kräftigere Beine',
  'settings.outcome.injury_free': 'Robuste Beine',
  'settings.outcome.stable_ankles': 'Stabile Knöchel',
  'settings.outcome.jump_higher': 'Höher springen',
  'settings.outcome.race_ready': 'Wettkampfbereit',
  'settings.outcome.all_day': 'Den ganzen Tag auf den Beinen',
  'settings.outcome.comeback': 'Zurück nach Verletzung',
  'settings.outcome.steady': 'Sichere Schritte',
  'settings.daysPerWeek': 'Tage pro Woche',
  'settings.minutesPerDay': 'Minuten pro Tag',
  'settings.whichFoot': 'Welcher Fuß',
  'settings.footLeft': 'Links',
  'settings.footRight': 'Rechts',
  'settings.footBoth': 'Beide',
  'settings.whereItHurts': 'Wo es wehtut',
  'settings.whereItHurtsNone': 'Nichts markiert',
  'settings.sound.title': 'Töne in der Einheit',
  'settings.sound.tempo': 'Ton während der Einheit',
  'settings.sound.voice': 'Mitzählen per Stimme',
  'settings.health.ios': 'Apple Health',
  'settings.health.android': 'Health Connect',
  'settings.health.stepsAndStand': 'Walkito liest deine Schritte und Stehstunden und speichert deine abgeschlossenen Einheiten.',
  'settings.health.steps': 'Walkito liest deine Schritte und speichert deine abgeschlossenen Einheiten.',
  'settings.health.manageIos': 'Den Zugriff änderst du in Health unter Profil → Apps → Walkito.',
  'settings.health.manageAndroid': 'Den Zugriff änderst du in Health Connect unter App-Berechtigungen → Walkito.',
  'settings.notifications.title': 'Mitteilungen',
  'settings.notifications.blocked': 'Mitteilungen sind auf diesem Gerät aus. Deine Auswahl bleibt gespeichert.',
  'settings.notifications.morning': 'Morgens im Bett',
  'settings.notifications.tomorrow': 'Einmalig morgen',
  'settings.notifications.once': 'Einmalig am {date}',
  'settings.notifications.plan': 'Planerinnerung',
  'settings.notifications.offers': 'Angebote und Rabatte',
  'settings.equipment': 'Was ich zu Hause habe',
  'settings.equipment.step': 'Eine Stufe',
  'settings.equipment.band': 'Widerstandsband',
  'settings.equipment.towel': 'Handtuch',
  'settings.equipment.pillow': 'Kissen',
  'settings.equipment.ball': 'Massageball',
  'settings.account.saveTitle': 'Fortschritt behalten',
  'settings.account.saveBody': 'Melde dich mit Apple an, dann kommen Plan, Check-ins und Tests auf einem neuen Handy oder nach einer Neuinstallation zurück.',
  'settings.account.saveBodyGoogle': 'Melde dich mit Google an, dann kommen Plan, Check-ins und Tests auf einem neuen Handy oder nach einer Neuinstallation zurück.',
  'settings.account.title': 'Konto',
  'settings.account.signedIn': 'Angemeldet',
  'settings.subscription.active': 'Zugang aktiv',
  'settings.subscription.free': 'Kostenloser Zugang',
  'settings.subscription.expired': 'Zugang abgelaufen',
  'settings.subscription.restored': 'Käufe wiederhergestellt.',
  'settings.lastSync': 'Zuletzt synchronisiert: {time}',
  'settings.lastSyncNever': 'Noch nicht synchronisiert',
  'settings.reminder': 'Erinnerungszeit',
  'settings.disclaimer': 'Walkito ist kein Medizinprodukt und dient nicht der Diagnose, Behandlung, Heilung oder Vorbeugung von Erkrankungen. Wenn der Schmerz stechend ist, schlimmer wird oder mit Schwellung, Taubheitsgefühl oder Fieber einhergeht, hör auf und geh zu einer Ärztin oder einem Arzt.',

  // ── Streak ───────────────────────────────────────────────────────────────
  'streak.title': { one: '{count} Tag in Folge', other: '{count} Tage in Folge' },
  'streak.rule':
    'Ein Tag zählt, wenn du eincheckst, trainierst oder eine Routine aus der Bibliothek beendest. An einem Ruhetag reicht das Einchecken.',
  'streak.total': { one: 'Bisher {count} Tag.', other: 'Bisher {count} Tage.' },
  'streak.dismiss': 'Verstanden',
  'streak.dayCount': { one: '{count} Tag', other: '{count} Tage' },
  'streak.tileA11y': '{label}, {days}',

  // ── Session player ───────────────────────────────────────────────────────
  'session.day': 'Tag {day}',
  'session.minutes': { one: '{count} Min.', other: '{count} Min.' },
  'session.moveCount': { one: '{count} Übung', other: '{count} Übungen' },
  'session.secondsLeftA11y': {
    one: 'noch {count} Sekunde',
    other: 'noch {count} Sekunden',
  },

  // ── Referral / gift sheet ────────────────────────────────────────────────
  'gift.title': 'Lade jemanden ein',
  'gift.blurb': 'Teile deinen Code. Wer damit beitritt, bekommt {percent} % Rabatt auf das Jahresabo.',
  'gift.unavailable': 'Einladungen sind in dieser Version nicht verfügbar.',
  'gift.shareMessage': 'Nutze meinen Code {code} in Walkito und bekomm {percent} % Rabatt auf das Jahresabo.',
  'gift.share': 'Code teilen',
  'gift.shared': 'Kopiert',
  'gift.copy': 'Lieber kopieren',
  'gift.copied': 'In die Zwischenablage kopiert',
  'gift.copyA11y': 'Code {code} kopieren',
  'gift.dismiss': 'Vielleicht später',
  'gift.openA11y': 'Hol dir dein Geschenk',
  'gift.capsule': 'Geschenk',

  // ── Waits ──────────────────────────────────────────────────────────────────
  'time.hoursMinutes': '{hours} Std. {minutes} Min.',
  'time.minutes': '{count} Min.',
  'time.underMinute': '<1 Min.',

  // ── The next session ───────────────────────────────────────────────────────
  'nextSession.in': 'Nächste Einheit in {time}',
  'nextSession.on': 'Nächste Einheit: {day}',

  // ── Dock / cards ───────────────────────────────────────────────────────────
  'dock.startWorkout': 'Einheit starten',
  'card.dailyGoal': 'Tagesziel',
  'card.getStarted': 'Los geht’s',
  'card.last7Days': 'Letzte 7 Tage',
  'band.excellent': 'Hervorragend',
  'band.strong': 'Stark',
  'band.steady': 'Beständig',
  'band.building': 'Im Aufbau',

  // ── Quick actions (long-press the app icon) ────────────────────────────────
  'purchase.unavailable': 'Dieser Plan ist gerade nicht verfügbar.',

  'quick.deleteTitle': '{name}, warte.',
  'quick.deleteBody': 'Ich bin kurz davor, die App zu löschen.\n\nDas hat mich vertrieben:\n\n',
  'quick.deleteSubject': 'Bevor ich Walkito lösche',
  'quick.talkSubject': 'Etwas stimmt nicht in Walkito',
  'quick.talkBody': 'Hallo -\n\nDas ist los:\n\n',
  'quick.deleteSubtitle': 'Löschen? Sag uns, was kaputt ist.',

  // ── Tab bar ──────────────────────────────────────────────────────────────
  'tabs.today': 'Heute',
  'tabs.plan': 'Plan',
  'tabs.exercises': 'Übungen',
  'tabs.progress': 'Fortschritt',


  // ── Account / sign-in errors ───────────────────────────────────────────────
  'auth.noServer': 'Diese Version hat keinen Kontoserver.',
  'auth.missingFields': 'Gib eine E-Mail-Adresse und ein Passwort ein.',
  'auth.invalidCredentials': 'E-Mail und Passwort passen nicht zusammen.',
  'auth.notConfirmed':
    'Dieses Konto ist noch nicht bestätigt. Bestätige die E-Mail-Adresse und versuch es dann noch einmal.',
  'auth.banned': 'Dieses Konto ist deaktiviert.',
  'auth.providerDisabled': 'Die Anmeldung per E-Mail ist für diese App ausgeschaltet.',
  'auth.rateLimited': 'Zu viele Versuche. Warte eine Minute und versuch es noch einmal.',
  'auth.badEmail': 'Das sieht nicht nach einer E-Mail-Adresse aus.',
  'auth.noAccount': 'Es kam kein Konto zurück.',
  'auth.generic': 'Das hat nicht geklappt.',
  'auth.unreachable': 'Der Server war nicht erreichbar.',
  'auth.badCode': 'Der Code hat nicht gepasst. Prüf ihn oder lass dir einen neuen schicken.',
  'auth.codeRateLimited': 'Gerade wurde ein Code geschickt. Warte eine Minute, bevor du einen neuen anforderst.',
  'auth.emailUndeliverable': 'Die E-Mail konnte gerade nicht verschickt werden. Versuch es gleich noch einmal.',
  'auth.noAccountForEmail': 'Zu dieser E-Mail-Adresse gibt es kein Konto.',

  // ── Maintenance and regression ───────────────────────────────────────────
  'maintenance.throughNamed': '{name}, du hast es geschafft.',
  'maintenance.through': 'Du hast es geschafft.',
  'maintenance.calfGain': '{opening} Deine Wade ging ↗ von {before} auf {after}.',
  'maintenance.relapse': 'Fersenschmerz bleibt oft oder kommt wieder: Etwa die Hälfte der Menschen hat nach fünf Jahren noch Beschwerden.',
  'maintenance.staying': 'Zwei Einheiten pro Woche helfen dir, das Erreichte zu halten.',
  'maintenance.regression': 'Deine Werte sind gesunken. Diesen Schwerpunkt wiederholen: {block}?',

  // ── Block names ──────────────────────────────────────────────────────────
  'block.settle': 'Beruhigen',
  'block.strengthen': 'Kräftigen',
  'block.load': 'Belasten',
  'block.build': 'Aufbauen',
  'block.control': 'Stabilisieren',
  'block.sustain': 'Dranbleiben',

  // ── Common ───────────────────────────────────────────────────────────────
  'common.back': 'Zurück',
  'common.close': 'Schließen',
  'common.profile': 'Profil',
  'common.done': 'Fertig',
  'common.cancel': 'Abbrechen',
};
