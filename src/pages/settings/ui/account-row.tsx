import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import Login01Icon from '@hugeicons/core-free-icons/Login01Icon';
import Mail01Icon from '@hugeicons/core-free-icons/Mail01Icon';
import User02Icon from '@hugeicons/core-free-icons/User02Icon';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { setProfileEmail, syncStoredEmail, useProfileEmail } from '@/entities/profile';
import { lastSyncAt } from '@/entities/program/sync';
import { accountSaved, settleAccount } from '@/entities/session';
import { SignInOptions } from '@/features/sign-in';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { hasBackend } from '@/shared/lib/supabase';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import { Row, Section } from './dawn-list';

export function AccountRow() {
  const t = useT();
  const language = useLanguage();
  const email = useProfileEmail();
  const [signedIn, setSignedIn] = useState<boolean | null>(hasBackend ? null : false);
  const [expanded, setExpanded] = useState(false);
  const [platform, setPlatform] = useState(true);
  const synced = lastSyncAt();

  useEffect(() => {
    if (!hasBackend) return;
    let live = true;
    void accountSaved().then((saved) => {
      if (live) setSignedIn(saved);
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <View {...REPLAY_MASK}>
      <Section title={t('settings.account.title')}>
        {signedIn == null ? (
          <ActivityIndicator />
        ) : signedIn ? (
          <Row
            icon={User02Icon}
            label={t('settings.account.signedIn')}
            hint={synced == null
              ? t('settings.lastSyncNever')
              : t('settings.lastSync', {
                  time: new Intl.DateTimeFormat(language, {
                    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                  }).format(new Date(synced)),
                })}
          />
        ) : (
          <Row
            icon={Login01Icon}
            label={t('onboarding.email.title')}
            hint={t(hasBackend ? 'settings.account.saveTitle' : 'auth.noServer')}
            disabled={!hasBackend}
            expanded={expanded}
            trailingIcon={expanded ? ArrowDown01Icon : undefined}
            onPress={hasBackend ? () => setExpanded((open) => !open) : undefined}
          />
        )}
        {expanded && !signedIn && (
          <SignInOptions
            emailMode="create"
            platform={platform}
            onNoAccount={(outcome) => {
              if (outcome === 'unavailable') setPlatform(false);
            }}
            onSignedIn={({ outcome, email: address, created }) => {
              if (outcome !== 'signed-in') return;
              if (address != null) {
                setProfileEmail(address, 'onboarding');
                track('sign_in_completed', { method: 'email', status: outcome, created });
              }
              void syncStoredEmail();
              settleAccount();
              setExpanded(false);
              setSignedIn(true);
            }}
          />
        )}
        {(hasBackend || email.length > 0) && <Row icon={Mail01Icon} label={email || t('settings.email.none')} />}
      </Section>
    </View>
  );
}
