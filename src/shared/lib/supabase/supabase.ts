import 'react-native-url-polyfill/auto';

import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import { requireOptionalNativeModule } from 'expo';
import { AppState } from 'react-native';

import { setPerson } from '@/shared/lib/analytics';
import { kv } from '@/shared/lib/storage';

/**
 * The backend, or nothing at all.
 *
 * Read from `EXPO_PUBLIC_*` rather than a config file so a build without a
 * project simply has no backend, instead of shipping someone else's. Both are
 * inlined at build time; the anon key is public by design and is safe in a
 * bundle, which is exactly why every write in `0001_referrals.sql` goes through
 * a `security definer` function rather than a table policy.
 */
const URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
let deletingAccount = false;

/**
 * Supabase's session store, backed by the app's own.
 *
 * Its interface is async and MMKV is synchronous, so the values are simply
 * wrapped — there is nothing to await, and pretending otherwise would add a
 * tick to every auth call for no benefit.
 */
const storage = {
  getItem: async (key: string) => kv.getString(key) ?? null,
  setItem: async (key: string, value: string) => {
    if (!deletingAccount) kv.set(key, value);
  },
  removeItem: async (key: string) => {
    kv.remove(key);
  },
};

/**
 * The client, or null where the project was never configured.
 *
 * Null rather than a stub that throws, for the reason `purchase.ts` gives about
 * its own seam: a feature with no backend should be absent, not broken. Every
 * caller in `entities/referral` checks for it and reports `unavailable`, and
 * the screens treat that as "this build has no invites" rather than as an
 * error the user caused.
 */
export const supabase: SupabaseClient | null =
  URL != null && URL.length > 0 && ANON_KEY != null && ANON_KEY.length > 0
    ? createClient(URL, ANON_KEY, {
        auth: {
          storage,
          // The session has to survive a cold start: the user's code and their
          // redemption are attached to it, and a new identity on every launch
          // would hand them a new code every launch.
          persistSession: true,
          autoRefreshToken: true,
          // No deep-link auth callbacks in this app; nothing to parse.
          detectSessionInUrl: false,
        },
      })
    : null;

/** Whether this build has a backend at all. */
export const hasBackend = supabase != null;

// supabase-js's own advice for React Native: refresh the token while the app
// is in front and not while it is away, so the first request after a return
// finds a live session rather than racing an expired one.
if (supabase != null) {
  const refreshFor = (state: string | null | undefined) => {
    if (state === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  };
  refreshFor(AppState.currentState);
  AppState.addEventListener('change', refreshFor);
}

// ── The session's spare key, in the Keychain ─────────────────────────────────
//
// The session itself lives in MMKV, which goes with the app when it is deleted.
// The Keychain usually does not: on iOS its items outlive an uninstall. So the
// refresh token is copied there, and a fresh install with no session trades it
// for one — the same user, anonymous or not, back with their history.
//
// Only the refresh token: it is short, where a whole session is past the size
// the Keychain wrapper promises to hold. And only when the native module is in
// the binary: a dev client built before it was added simply goes without.

const KEYCHAIN_KEY = 'walkito.supabase.refresh';

type SecureStore = typeof import('expo-secure-store');

function secureStore(): SecureStore | null {
  if (requireOptionalNativeModule('ExpoSecureStore') == null) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('expo-secure-store') as SecureStore;
}

let keychainWrite = Promise.resolve();

function keepRefreshToken(session: Session | null): void {
  const store = secureStore();
  if (store == null) return;
  keychainWrite = keychainWrite.then(() =>
    session?.refresh_token != null
      ? store.setItemAsync(KEYCHAIN_KEY, session.refresh_token, { keychainAccessible: store.AFTER_FIRST_UNLOCK })
      : store.deleteItemAsync(KEYCHAIN_KEY),
  ).catch(() => {});
}

export async function endDeletedSession(): Promise<void> {
  deletingAccount = true;
  forgetIdentity();
  keepRefreshToken(null);
  await supabase?.auth.signOut().catch(() => {});
  await keychainWrite;
}

/**
 * That this device has been signed in to a real account, written down the
 * moment it is. Read without the network: offline, with an expired token,
 * `getSession` hands back no session at all, which would read as anonymous
 * and put someone already signed in back in front of a sign-in screen that
 * has no skip.
 */
const ACCOUNT_KEY = 'session/account-saved';

export function signedInBefore(): boolean {
  return kv.getBoolean(ACCOUNT_KEY) ?? false;
}

// Every new or refreshed token replaces the spare, so the one kept is always
// the one the server will still accept; signing out removes it.
supabase?.auth.onAuthStateChange((event, session) => {
  if (deletingAccount) return;
  if (event === 'SIGNED_OUT') {
    keepRefreshToken(null);
    kv.remove(ACCOUNT_KEY);
  } else if (session != null) {
    keepRefreshToken(session);
    // Every session says which it is, so a device that ends up anonymous by a
    // way other than signing out stops claiming an account. A launch with no
    // session at all (offline, an expired token) says nothing and keeps it.
    kv.set(ACCOUNT_KEY, session.user.is_anonymous !== true);
  }
  if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'USER_UPDATED') describePerson(session);
});

/**
 * Who a PostHog person is, once they have signed in: the email and name Apple
 * or Google gave, and the Supabase id that `insights.users` is keyed on. The
 * person list then reads as people a founder can write to, not random ids.
 *
 * Contact details only, never anything about the body. Anonymous sessions
 * have neither, so nothing is sent for them.
 */
function describePerson(session: Session | null): void {
  const user = session?.user;
  if (user == null || user.is_anonymous === true) return;
  const props: Record<string, string> = { supabase_user_id: user.id };
  if (user.email != null && user.email.length > 0) props.email = user.email;
  const name = user.user_metadata?.full_name ?? user.user_metadata?.name;
  if (typeof name === 'string' && name.length > 0) props.name = name;
  setPerson(props);
}

/** The session a previous install left in the Keychain, if the server still takes it. */
async function sessionFromKeychain(client: SupabaseClient): Promise<string | null> {
  const store = secureStore();
  if (store == null) return null;
  const token = await store.getItemAsync(KEYCHAIN_KEY).catch(() => null);
  if (token == null || deletingAccount) return null;
  const { data, error } = await client.auth.refreshSession({ refresh_token: token });
  if (error != null) return null;
  return data.session?.user.id ?? null;
}

/** Whether the current session is the device's anonymous one, not an account. */
export async function isAnonymousSession(): Promise<boolean> {
  if (supabase == null) return false;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.is_anonymous ?? true;
}

/**
 * The address the signed-in account carries, and which provider gave it.
 *
 * Apple puts the email on the credential only the first time an Apple ID
 * authorises the app; every later sign-in, a reinstall included, hands back
 * null there. The identity token still carries it, and the account it signed
 * into keeps it, so this is where it is read from when the credential is
 * silent. Null for an anonymous session or an account with no address.
 */
export async function accountEmail(): Promise<{ email: string; provider: string | null } | null> {
  if (supabase == null) return null;
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (user == null || user.is_anonymous === true) return null;
  const email = user.email?.trim() ?? '';
  if (email === '') return null;
  const provider = typeof user.app_metadata?.provider === 'string' ? user.app_metadata.provider : null;
  return { email, provider };
}

/**
 * Signs in anonymously, once, and hands back the user id.
 *
 * Anonymous rather than email or social, because an invite code is not worth an
 * account — but it still needs a stable identity the server can trust, which is
 * the one thing a device-generated id cannot give. Requires anonymous sign-ins
 * to be enabled on the project.
 *
 * The promise is cached rather than the result: two screens asking at once
 * should produce one sign-in, not two identities racing to be stored.
 */
let signingIn: Promise<string | null> | null = null;

export function currentUserId(): Promise<string | null> {
  if (supabase == null || deletingAccount) return Promise.resolve(null);
  if (signingIn != null) return signingIn;

  signingIn = (async () => {
    const client = supabase;
    if (client == null) return null;

    const { data } = await client.auth.getSession();
    if (deletingAccount) return null;
    if (data.session?.user.id != null) return data.session.user.id;

    // A reinstall: the old identity, if the Keychain kept its key.
    const restored = await sessionFromKeychain(client);
    if (deletingAccount) return null;
    if (restored != null) return restored;

    const { data: created, error } = await client.auth.signInAnonymously();
    if (deletingAccount) return null;
    if (error != null) {
      console.warn('[supabase] anonymous sign-in failed', error.message);
      // Cleared so the next caller retries rather than inheriting one bad
      // network moment for the lifetime of the process.
      signingIn = null;
      return null;
    }
    return created.user?.id ?? null;
  })();

  return signingIn;
}

/**
 * Drop the cached identity, so the next `currentUserId()` asks the client again.
 *
 * The promise above is cached for the life of the process, which is right while
 * there is one identity and wrong the moment there can be two. Signing in with
 * a password replaces the anonymous session with a real account — a different
 * user id — and anything holding the cached promise would go on addressing the
 * anonymous one, so an invite code would be read for a user who is no longer
 * signed in.
 */
export function forgetIdentity(): void {
  signingIn = null;
}
