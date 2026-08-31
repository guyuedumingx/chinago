import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { ConfidenceBadge } from '@/components/ConfidenceBadge';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { getRememberedResolution } from '@/store/sessionResults';
import { colors, radii, spacing } from '@/theme';

export default function UnverifiedScreen() {
  const { resolutionId } = useLocalSearchParams<{ resolutionId: string }>();
  const result = resolutionId ? getRememberedResolution(resolutionId) : undefined;
  const clue = result?.actions.amapSearchText || '';

  return (
    <Screen style={styles.screen}>
      <View style={styles.card}>
        <ConfidenceBadge confidence={result?.confidence ?? 0} verificationStatus="unverified" />
        <Text style={styles.title}>Couldn’t verify the exact place</Text>
        <Text style={styles.text}>We found useful clues, but not enough evidence to give you an exact branch or address.</Text>
        {clue ? <Text selectable style={styles.clue}>{clue}</Text> : null}
        {result?.evidence.warnings.map((warning) => <Text key={warning} style={styles.warning}>△ {warning}</Text>)}
      </View>
      {clue ? <PrimaryButton label="Copy extracted clues" onPress={() => void Clipboard.setStringAsync(clue)} /> : null}
      <PrimaryButton label="Add a city or clearer name" variant="secondary" onPress={() => router.replace('/')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: spacing.lg, justifyContent: 'center', gap: 12 },
  card: { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: radii.lg, padding: 22, gap: 14 },
  title: { color: colors.text, fontSize: 27, lineHeight: 33, fontWeight: '900' },
  text: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
  clue: { color: colors.text, fontSize: 17, lineHeight: 25, fontWeight: '700', backgroundColor: colors.surfaceMuted, padding: 14, borderRadius: radii.md },
  warning: { color: colors.warning, fontSize: 12, lineHeight: 18 }
});
