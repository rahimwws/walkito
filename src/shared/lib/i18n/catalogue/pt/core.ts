/**
 * Brazilian Portuguese.
 *
 * Written for Brazil: `você` throughout, which is the register a coach uses
 * and the one the English copy already has, and Brazilian vocabulary (`tela`,
 * `celular`, `panturrilha`), never the European forms.
 *
 * The `many` plural form is optional in this catalogue's type and is left out
 * everywhere - in Portuguese it is the whole-millions form, and no count in
 * this app reaches a million days. `one` is exactly 1; zero takes `other`.
 */
export const CORE_PT = {
  // ── Language picker ──────────────────────────────────────────────────────
  'language.title': 'Idioma',
  'language.system': 'Sistema',
  'language.systemHint': 'Seguir o aparelho - {language}',
  'language.deviceHint': 'Como no aparelho — {language}',
  'language.note': 'A escolha fica salva neste aparelho.',
  'language.a11yLabel': 'Idioma, {language}',
  'language.a11yHint': 'Muda o idioma do app',

  'error.title': 'Algo deu errado',
  'error.body': 'Seu plano e seu progresso estão seguros. Tente de novo.',
  'error.retry': 'Tentar de novo',

  // ── Settings ─────────────────────────────────────────────────────────────
  'settings.title': 'Ajustes',
  'settings.appearance.title': 'Aparência',
  'settings.appearance.system': 'Sistema',
  'settings.appearance.light': 'Claro',
  'settings.appearance.dark': 'Escuro',
  'settings.appearance.restart': 'O Walkito reinicia para mudar.',
  'settings.terms': 'Termos de uso',
  'settings.privacy': 'Política de privacidade',
  'settings.unpublished': 'Ainda não publicado',
  'settings.email.section': 'E-mail',
  'settings.email.address': 'Enviado para {email}',
  'settings.email.none': 'Ainda não há endereço de e-mail.',
  'settings.email.unavailable': 'Não foi possível carregar os ajustes de e-mail. Tente de novo com conexão.',
  'settings.email.tips': 'Dicas e lembretes',
  'settings.email.weekly': 'Resumo semanal',
  'settings.email.unsubscribeAll': 'Cancelar todos os e-mails',
  'settings.email.unsubscribed': 'Você não vai receber nenhum e-mail. Ative uma opção de novo para voltar a receber.',
  'settings.write': 'Escrever para o Rahim',
  'settings.writeSubject': 'Walkito',
  'splash.wordmark': 'Walkito',
  'settings.writeBody': '\n\n\n-\nWalkito {version} · {platform}\nID {id}',
  'settings.planSection': 'Seu plano',
  'settings.outcome': 'Seu objetivo',
  'settings.outcome.painfree': 'Com menos dor',
  'settings.outcome.flat_feet': 'Arcos mais fortes',
  'settings.outcome.stronger': 'Pernas mais fortes',
  'settings.outcome.injury_free': 'Pernas firmes',
  'settings.outcome.stable_ankles': 'Tornozelos firmes',
  'settings.outcome.jump_higher': 'Pular mais alto',
  'settings.outcome.race_ready': 'Pernas prontas para a prova',
  'settings.outcome.all_day': 'O dia todo de pé',
  'settings.outcome.comeback': 'Volta após lesão',
  'settings.outcome.steady': 'Passos confiantes',
  'settings.daysPerWeek': 'Dias por semana',
  'settings.minutesPerDay': 'Minutos por dia',
  'settings.whichFoot': 'Qual pé',
  'settings.footLeft': 'Esquerdo',
  'settings.footRight': 'Direito',
  'settings.footBoth': 'Os dois',
  'settings.whereItHurts': 'Onde dói',
  'settings.whereItHurtsNone': 'Nada marcado',
  'settings.sound.title': 'Sons da sessão',
  'settings.sound.tempo': 'Som na sessão',
  'settings.sound.voice': 'Contagem em voz alta',
  'settings.health.ios': 'Apple Saúde',
  'settings.health.android': 'Health Connect',
  'settings.health.stepsAndStand': 'O Walkito lê seus passos e horas em pé e salva as sessões que você conclui.',
  'settings.health.steps': 'O Walkito lê seus passos e salva as sessões que você conclui.',
  'settings.health.manageIos': 'Para mudar o acesso, abra o Saúde e vá em Perfil → Apps → Walkito.',
  'settings.health.manageAndroid': 'Para mudar o acesso, abra o Health Connect e vá em Permissões de apps → Walkito.',
  'settings.notifications.title': 'Notificações',
  'settings.notifications.blocked': 'As notificações estão desativadas neste aparelho. Suas preferências ficam salvas.',
  'settings.notifications.morning': 'Manhã na cama',
  'settings.notifications.tomorrow': 'Uma vez, amanhã',
  'settings.notifications.once': 'Uma vez, em {date}',
  'settings.notifications.plan': 'Lembrete do plano',
  'settings.notifications.offers': 'Ofertas e descontos',
  'settings.equipment': 'O que tenho em casa',
  'settings.equipment.step': 'Um degrau',
  'settings.equipment.band': 'Faixa elástica',
  'settings.equipment.towel': 'Toalha',
  'settings.equipment.pillow': 'Travesseiro',
  'settings.equipment.ball': 'Bolinha de massagem',
  'settings.account.saveTitle': 'Guarde seu progresso',
  'settings.account.saveBody': 'Entre com a Apple e seu plano, check-ins e testes voltam em um celular novo ou depois de reinstalar.',
  'settings.account.saveBodyGoogle': 'Entre com o Google e seu plano, check-ins e testes voltam em um celular novo ou depois de reinstalar.',
  'settings.account.title': 'Conta',
  'settings.account.signedIn': 'Sessão iniciada',
  'settings.subscription.active': 'Acesso ativo',
  'settings.subscription.free': 'Acesso gratuito',
  'settings.subscription.expired': 'Seu acesso terminou',
  'settings.subscription.restored': 'Compras restauradas.',
  'settings.lastSync': 'Última sincronização: {time}',
  'settings.lastSyncNever': 'Ainda não sincronizado',
  'settings.reminder': 'Horário do lembrete',
  'settings.disclaimer': 'O Walkito não é um dispositivo médico e não diagnostica, trata, cura nem previne nenhuma condição de saúde. Se a dor for aguda, estiver piorando ou vier com inchaço, dormência ou febre, pare e procure um médico.',

  // ── Streak ───────────────────────────────────────────────────────────────
  'streak.title': { one: '{count} dia seguido', other: '{count} dias seguidos' },
  'streak.rule':
    'Um dia conta quando você faz o check-in, treina ou termina uma rotina da biblioteca. Num dia de descanso, o check-in já basta.',
  'streak.total': { one: '{count} dia até agora.', other: '{count} dias até agora.' },
  'streak.dismiss': 'Entendi',
  'streak.dayCount': { one: '{count} dia', other: '{count} dias' },
  'streak.tileA11y': '{label}, {days}',

  // ── Session player ───────────────────────────────────────────────────────
  'session.day': 'Dia {day}',
  'session.minutes': { one: '{count} min', other: '{count} min' },
  'session.moveCount': { one: '{count} exercício', other: '{count} exercícios' },
  'session.secondsLeftA11y': {
    one: 'falta {count} segundo',
    other: 'faltam {count} segundos',
  },

  // ── Referral / gift sheet ────────────────────────────────────────────────
  'gift.title': 'Convide um amigo',
  'gift.blurb': 'Compartilhe seu código. Um amigo que entrar com ele ganha {percent}% de desconto na assinatura anual.',
  'gift.unavailable': 'Os convites não estão disponíveis nesta versão.',
  'gift.shareMessage':
    'Use meu código {code} no Walkito e ganhe {percent}% de desconto na assinatura anual.',
  'gift.share': 'Compartilhar código',
  'gift.shared': 'Copiado',
  'gift.copy': 'Copiar em vez disso',
  'gift.copied': 'Copiado para a área de transferência',
  'gift.copyA11y': 'Copiar o código {code}',
  'gift.dismiss': 'Talvez depois',
  'gift.openA11y': 'Pegue seu presente',
  'gift.capsule': 'Presente',

  // ── Waits ──────────────────────────────────────────────────────────────────
  'time.hoursMinutes': '{hours} h {minutes} min',
  'time.minutes': '{count} min',
  'time.underMinute': '<1 min',

  // ── The next session ───────────────────────────────────────────────────────
  'nextSession.in': 'Próxima sessão em {time}',
  'nextSession.on': 'Próxima sessão: {day}',

  // ── Dock / cards ───────────────────────────────────────────────────────────
  'dock.startWorkout': 'Começar sessão',
  'card.dailyGoal': 'Meta do dia',
  'card.getStarted': 'Começar',
  'card.last7Days': 'Últimos 7 dias',
  'band.excellent': 'Excelente',
  'band.strong': 'Forte',
  'band.steady': 'Constante',
  'band.building': 'Em construção',

  // ── Quick actions (long-press the app icon) ────────────────────────────────
  'purchase.unavailable': 'Esse plano não está disponível agora.',

  'quick.deleteTitle': '{name}, espere.',
  'quick.deleteBody': 'Estou prestes a apagar o app.\n\nO que me fez desistir:\n\n',
  'quick.deleteSubject': 'Antes de apagar o Walkito',
  'quick.talkSubject': 'Algo não está certo no Walkito',
  'quick.talkBody': 'Oi -\n\nO que está acontecendo:\n\n',
  'quick.deleteSubtitle': 'Vai apagar? Conte o que deu errado.',

  // ── Tab bar ──────────────────────────────────────────────────────────────
  'tabs.today': 'Hoje',
  'tabs.plan': 'Plano',
  'tabs.exercises': 'Exercícios',
  'tabs.progress': 'Progresso',

  // ── Account / sign-in errors ───────────────────────────────────────────────
  'auth.noServer': 'Esta versão não tem servidor de contas.',
  'auth.missingFields': 'Digite o e-mail e a senha.',
  'auth.invalidCredentials': 'O e-mail e a senha não conferem.',
  'auth.notConfirmed':
    'Essa conta ainda não foi confirmada. Confirme o endereço de e-mail e tente de novo.',
  'auth.banned': 'Essa conta está desativada.',
  'auth.providerDisabled': 'O login por e-mail está desativado neste app.',
  'auth.rateLimited': 'Tentativas demais. Espere um minuto e tente de novo.',
  'auth.badEmail': 'Isso não parece um endereço de e-mail.',
  'auth.noAccount': 'Nenhuma conta foi retornada.',
  'auth.generic': 'Não deu certo.',
  'auth.unreachable': 'Não foi possível conectar ao servidor.',
  'auth.badCode': 'Esse código não funcionou. Confira ou peça um novo.',
  'auth.codeRateLimited': 'Acabamos de enviar um código. Espere um minuto antes de pedir outro.',
  'auth.emailUndeliverable': 'Não conseguimos enviar o e-mail agora. Tente de novo daqui a pouco.',
  'auth.noAccountForEmail': 'Nenhuma conta usa este e-mail.',

  // ── Maintenance and regression ───────────────────────────────────────────
  'maintenance.throughNamed': '{name}, você concluiu.',
  'maintenance.through': 'Você concluiu.',
  'maintenance.calfGain': '{opening} Sua panturrilha foi ↗ de {before} para {after}.',
  'maintenance.relapse': 'A dor no calcanhar muitas vezes fica ou volta: cerca de metade das pessoas ainda tem sintomas depois de cinco anos.',
  'maintenance.staying': 'Duas sessões por semana ajudam você a manter o que conquistou.',
  'maintenance.regression': 'Seus números caíram um pouco. Quer repetir este foco: {block}?',

  // ── Block names ──────────────────────────────────────────────────────────
  'block.settle': 'Calma',
  'block.strengthen': 'Força',
  'block.load': 'Carga',
  'block.build': 'Progressão',
  'block.control': 'Controle',
  'block.sustain': 'Manutenção',

  // ── Common ───────────────────────────────────────────────────────────────
  'common.back': 'Voltar',
  'common.close': 'Fechar',
  'common.profile': 'Perfil',
  'common.done': 'Pronto',
  'common.cancel': 'Cancelar',
};
