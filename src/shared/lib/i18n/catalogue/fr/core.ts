/**
 * French.
 *
 * The app addresses the user as `tu` throughout, the register a coach uses and
 * the one the English copy already has. Sentence case everywhere, a plain
 * hyphen where English has a dash, guillemets « » for quoted speech.
 *
 * French plurals: `one` covers 0 and 1, `other` everything from 2. The `many`
 * form is optional in this catalogue's type and is left out everywhere - in
 * French it is the whole-millions form, and no count in this app reaches a
 * million days.
 */
export const CORE_FR = {
  // ── Language picker ──────────────────────────────────────────────────────
  'language.title': 'Langue',
  'language.system': 'Système',
  'language.systemHint': 'Comme l’appareil - {language}',
  'language.deviceHint': 'Comme sur l’appareil — {language}',
  'language.note': 'Ce choix est gardé sur cet appareil.',
  'language.a11yLabel': 'Langue, {language}',
  'language.a11yHint': 'Change la langue de l’app',

  'error.title': 'Un souci est survenu',
  'error.body': 'Ton plan et tes progrès sont en sécurité. Réessaie.',
  'error.retry': 'Réessayer',

  // ── Settings ─────────────────────────────────────────────────────────────
  'settings.title': 'Réglages',
  'settings.appearance.title': 'Apparence',
  'settings.appearance.system': 'Système',
  'settings.appearance.light': 'Clair',
  'settings.appearance.dark': 'Sombre',
  'settings.appearance.restart': 'Walkito redémarre pour l’appliquer.',
  'settings.terms': 'Conditions d’utilisation',
  'settings.privacy': 'Politique de confidentialité',
  'settings.unpublished': 'Pas encore publié',
  'settings.email.section': 'E-mail',
  'settings.email.address': 'Envoyé à {email}',
  'settings.email.none': 'Pas encore d’adresse e-mail.',
  'settings.email.unavailable': 'Les réglages e-mail n’ont pas pu se charger. Réessaie avec une connexion.',
  'settings.email.tips': 'Conseils et rappels',
  'settings.email.weekly': 'Résumé de la semaine',
  'settings.email.unsubscribeAll': 'Se désabonner de tout',
  'settings.email.unsubscribed': 'Tu ne recevras plus d’e-mails. Réactive un interrupteur pour recommencer.',
  'settings.write': 'Écrire à Rahim',
  'settings.writeSubject': 'Walkito',
  'splash.wordmark': 'Walkito',
  'settings.writeBody': '\n\n\n-\nWalkito {version} · {platform}\nID {id}',
  'settings.planSection': 'Ton plan',
  'settings.outcome': 'Ton objectif',
  'settings.outcome.painfree': 'Moins de douleur',
  'settings.outcome.flat_feet': 'Des voûtes plus fortes',
  'settings.outcome.stronger': 'Des jambes plus fortes',
  'settings.outcome.injury_free': 'Des jambes solides',
  'settings.outcome.stable_ankles': 'Des chevilles stables',
  'settings.outcome.jump_higher': 'Sauter plus haut',
  'settings.outcome.race_ready': 'En forme pour la course',
  'settings.outcome.all_day': 'Debout toute la journée',
  'settings.outcome.comeback': 'Reprendre après une blessure',
  'settings.outcome.steady': 'Des pas assurés',
  'settings.daysPerWeek': 'Jours par semaine',
  'settings.minutesPerDay': 'Minutes par jour',
  'settings.whichFoot': 'Quel pied',
  'settings.footLeft': 'Gauche',
  'settings.footRight': 'Droit',
  'settings.footBoth': 'Les deux',
  'settings.whereItHurts': 'Où ça fait mal',
  'settings.whereItHurtsNone': 'Rien de marqué',
  'settings.sound.title': 'Sons de la séance',
  'settings.sound.tempo': 'Son pendant la séance',
  'settings.sound.voice': 'Décompte à voix haute',
  'settings.health.ios': 'Apple Santé',
  'settings.health.android': 'Health Connect',
  'settings.health.stepsAndStand': 'Walkito lit tes pas et tes heures debout et enregistre les séances que tu termines.',
  'settings.health.steps': 'Walkito lit tes pas et enregistre les séances que tu termines.',
  'settings.health.manageIos': 'Pour modifier l’accès, ouvre Santé puis va dans Profil → Apps → Walkito.',
  'settings.health.manageAndroid': 'Pour modifier l’accès, ouvre Health Connect puis va dans Autorisations des applis → Walkito.',
  'settings.notifications.title': 'Notifications',
  'settings.notifications.blocked': 'Les notifications sont désactivées sur cet appareil. Tes choix restent enregistrés.',
  'settings.notifications.morning': 'Matin au lit',
  'settings.notifications.tomorrow': 'Une fois, demain',
  'settings.notifications.once': 'Une fois, le {date}',
  'settings.notifications.plan': 'Rappel du programme',
  'settings.notifications.offers': 'Offres et réductions',
  'settings.equipment': 'Ce que j’ai à la maison',
  'settings.equipment.step': 'Une marche',
  'settings.equipment.band': 'Élastique de résistance',
  'settings.equipment.towel': 'Serviette',
  'settings.equipment.pillow': 'Coussin',
  'settings.equipment.ball': 'Balle de massage',
  'settings.account.saveTitle': 'Garde tes progrès',
  'settings.account.saveBody': 'Connecte-toi avec Apple et ton plan, tes bilans et tes tests reviennent sur un nouveau téléphone ou après une réinstallation.',
  'settings.account.saveBodyGoogle': 'Connecte-toi avec Google et ton plan, tes bilans et tes tests reviennent sur un nouveau téléphone ou après une réinstallation.',
  'settings.account.title': 'Compte',
  'settings.account.signedIn': 'Connexion établie',
  'settings.subscription.active': 'Accès actif',
  'settings.subscription.free': 'Accès gratuit',
  'settings.subscription.expired': 'Ton accès a expiré',
  'settings.subscription.restored': 'Achats restaurés.',
  'settings.lastSync': 'Dernière synchro : {time}',
  'settings.lastSyncNever': 'Pas encore synchronisé',
  'settings.reminder': 'Heure du rappel',
  'settings.disclaimer': 'Walkito n’est pas un dispositif médical et ne diagnostique, ne traite, ne guérit ni ne prévient aucune affection. Si la douleur est vive, s’aggrave, ou s’accompagne de gonflement, d’engourdissement ou de fièvre, arrête et consulte un médecin.',

  // ── Streak ───────────────────────────────────────────────────────────────
  'streak.title': { one: '{count} jour d’affilée', other: '{count} jours d’affilée' },
  'streak.rule':
    'Un jour compte quand tu fais ton bilan, t’entraînes ou termines une routine de la bibliothèque. Un jour de repos, ton bilan suffit.',
  'streak.total': { one: '{count} jour jusqu’ici.', other: '{count} jours jusqu’ici.' },
  'streak.dismiss': 'Compris',
  'streak.dayCount': { one: '{count} jour', other: '{count} jours' },
  'streak.tileA11y': '{label}, {days}',

  // ── Session player ───────────────────────────────────────────────────────
  'session.day': 'Jour {day}',
  'session.minutes': { one: '{count} min', other: '{count} min' },
  'session.moveCount': { one: '{count} exercice', other: '{count} exercices' },
  'session.secondsLeftA11y': {
    one: 'encore {count} seconde',
    other: 'encore {count} secondes',
  },

  // ── Referral / gift sheet ────────────────────────────────────────────────
  'gift.title': 'Invite un proche',
  'gift.blurb': 'Partage ton code. La personne qui s’inscrit avec ce code obtient {percent} % de réduction sur l’abonnement annuel.',
  'gift.unavailable': 'Les invitations ne sont pas disponibles dans cette version.',
  'gift.shareMessage':
    'Utilise mon code {code} dans Walkito pour avoir {percent} % de réduction sur l’abonnement annuel.',
  'gift.share': 'Partager le code',
  'gift.shared': 'Copié',
  'gift.copy': 'Copier plutôt',
  'gift.copied': 'Copié dans le presse-papiers',
  'gift.copyA11y': 'Copier le code {code}',
  'gift.dismiss': 'Peut-être plus tard',
  'gift.openA11y': 'Récupère ton cadeau',
  'gift.capsule': 'Cadeau',

  // ── Waits ──────────────────────────────────────────────────────────────────
  'time.hoursMinutes': '{hours} h {minutes} min',
  'time.minutes': '{count} min',
  'time.underMinute': '<1 min',

  // ── The next session ───────────────────────────────────────────────────────
  'nextSession.in': 'Prochaine séance dans {time}',
  'nextSession.on': 'Prochaine séance : {day}',

  // ── Dock / cards ───────────────────────────────────────────────────────────
  'dock.startWorkout': 'Commencer la séance',
  'card.dailyGoal': 'Objectif du jour',
  'card.getStarted': 'Commencer',
  'card.last7Days': '7 derniers jours',
  'band.excellent': 'Excellent',
  'band.strong': 'Solide',
  'band.steady': 'Régulier',
  'band.building': 'En progression',

  // ── Quick actions (long-press the app icon) ────────────────────────────────
  'purchase.unavailable': 'Cette formule n’est pas disponible pour le moment.',

  'quick.deleteTitle': '{name}, attends.',
  'quick.deleteBody': 'Je suis sur le point de supprimer l’app.\n\nCe qui m’a fait partir :\n\n',
  'quick.deleteSubject': 'Avant de supprimer Walkito',
  'quick.talkSubject': 'Quelque chose cloche dans Walkito',
  'quick.talkBody': 'Salut -\n\nCe qui se passe :\n\n',
  'quick.deleteSubtitle': 'Tu supprimes ? Dis-nous ce qui n’a pas marché.',

  // ── Tab bar ──────────────────────────────────────────────────────────────
  'tabs.today': 'Aujourd’hui',
  'tabs.plan': 'Programme',
  'tabs.exercises': 'Exercices',
  'tabs.progress': 'Progrès',


  // ── Account / sign-in errors ───────────────────────────────────────────────
  'auth.noServer': 'Cette version n’a pas de serveur de comptes.',
  'auth.missingFields': 'Saisis un e-mail et un mot de passe.',
  'auth.invalidCredentials': 'Cet e-mail et ce mot de passe ne correspondent pas.',
  'auth.notConfirmed':
    'Ce compte n’est pas encore confirmé. Confirme l’adresse e-mail, puis réessaie.',
  'auth.banned': 'Ce compte est désactivé.',
  'auth.providerDisabled': 'La connexion par e-mail est désactivée pour cette app.',
  'auth.rateLimited': 'Trop de tentatives. Attends une minute et réessaie.',
  'auth.badEmail': 'Ça ne ressemble pas à une adresse e-mail.',
  'auth.noAccount': 'Aucun compte n’a été renvoyé.',
  'auth.generic': 'Ça n’est pas passé.',
  'auth.unreachable': 'Impossible de joindre le serveur.',
  'auth.badCode': 'Ce code n’a pas marché. Vérifie-le ou demandes-en un nouveau.',
  'auth.codeRateLimited': 'Un code vient d’être envoyé. Attends une minute avant d’en demander un autre.',
  'auth.emailUndeliverable': 'L’e-mail n’a pas pu partir pour l’instant. Réessaie dans un moment.',
  'auth.noAccountForEmail': 'Aucun compte n’utilise cet e-mail.',

  // ── Maintenance and regression ───────────────────────────────────────────
  'maintenance.throughNamed': '{name}, tu as tout terminé.',
  'maintenance.through': 'Tu as tout terminé.',
  'maintenance.calfGain': '{opening} Ton mollet est passé ↗ de {before} à {after}.',
  'maintenance.relapse': 'La douleur au talon persiste ou revient souvent : environ la moitié des gens ont encore des symptômes cinq ans après.',
  'maintenance.staying': 'Deux séances par semaine t’aident à garder ce que tu as construit.',
  'maintenance.regression': 'Tes résultats ont baissé. Tu veux reprendre cet objectif : {block} ?',

  // ── Block names ──────────────────────────────────────────────────────────
  'block.settle': 'Apaiser',
  'block.strengthen': 'Renforcer',
  'block.load': 'Charger',
  'block.build': 'Construire',
  'block.control': 'Contrôler',
  'block.sustain': 'Maintenir',

  // ── Common ───────────────────────────────────────────────────────────────
  'common.back': 'Retour',
  'common.close': 'Fermer',
  'common.profile': 'Profil',
  'common.done': 'Terminé',
  'common.cancel': 'Annuler',
};
