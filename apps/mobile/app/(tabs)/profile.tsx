import { useAuth, useUser } from '@clerk/expo';
import { useHostedAuth } from '@clerk/expo/hosted-auth';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { isClerkConfigured } from '@/lib/config';
import { colors, radii, spacing } from '@/theme';

export default function ProfileScreen() {
  if (!isClerkConfigured) return <ClerkNotConfigured />;
  return <ClerkProfile />;
}

function ClerkProfile() {
  const { isLoaded, isSignedIn, signOut } = useAuth();
  const { user } = useUser();
  const { startHostedAuth } = useHostedAuth();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>ACCOUNT</Text>
        <Text style={styles.title}>Your ChinaGo</Text>
        <Text style={styles.subtitle}>Login is optional during validation. It will later sync saved places and entitlements across devices.</Text>

        <View style={styles.card}>
          {!isLoaded ? (
            <Text style={styles.cardText}>Loading account…</Text>
          ) : isSignedIn ? (
            <>
              <View style={styles.avatar}><Text style={styles.avatarText}>{(user?.firstName || user?.primaryEmailAddress?.emailAddress || 'U').slice(0, 1).toUpperCase()}</Text></View>
              <Text style={styles.cardTitle}>{user?.fullName || 'Signed in traveler'}</Text>
              <Text style={styles.cardText}>{user?.primaryEmailAddress?.emailAddress}</Text>
              <PrimaryButton label="Sign out" variant="secondary" onPress={() => void signOut()} style={{ width: '100%', marginTop: 12 }} />
            </>
          ) : (
            <>
              <Text style={styles.cardTitle}>Save across devices later</Text>
              <Text style={styles.cardText}>For the MVP, decode works without an account. Sign in only if you want to test the Clerk flow.</Text>
              <PrimaryButton label="Continue with Clerk" onPress={() => void startHostedAuth({ mode: 'sign-in' })} style={{ width: '100%', marginTop: 14 }} />
            </>
          )}
        </View>

        <View style={styles.note}>
          <Text style={styles.noteTitle}>Privacy by design</Text>
          <Text style={styles.noteText}>Uploaded screenshots should be used for resolution, then removed according to a short retention policy once the production backend is enabled.</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

function ClerkNotConfigured() {
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>ACCOUNT</Text>
        <Text style={styles.title}>Guest mode</Text>
        <Text style={styles.subtitle}>The validation MVP intentionally works without login. Clerk is already wired into the app shell and can be enabled with one environment variable.</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Clerk is not configured yet</Text>
          <Text style={styles.cardText}>Set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in apps/mobile/.env. Then restart Expo.</Text>
        </View>
        <View style={styles.note}>
          <Text style={styles.noteTitle}>Why login is not blocking Decode</Text>
          <Text style={styles.noteText}>Requiring an account before the user experiences the core value would reduce the quality of our market validation. We only add friction when syncing or payment actually needs identity.</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingTop: 36, paddingBottom: 60 },
  kicker: { color: colors.accent, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  title: { color: colors.text, fontSize: 34, fontWeight: '900', letterSpacing: -0.8, marginTop: 8 },
  subtitle: { color: colors.textMuted, fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 24 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: 22, alignItems: 'center' },
  avatar: { width: 62, height: 62, borderRadius: 22, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  avatarText: { color: colors.accent, fontSize: 25, fontWeight: '900' },
  cardTitle: { color: colors.text, fontSize: 19, fontWeight: '900', textAlign: 'center' },
  cardText: { color: colors.textMuted, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 7 },
  note: { backgroundColor: colors.surfaceMuted, borderRadius: radii.lg, padding: 18, marginTop: 14 },
  noteTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
  noteText: { color: colors.textMuted, fontSize: 13, lineHeight: 19, marginTop: 5 }
});
