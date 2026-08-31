import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ConfidenceBadge } from '@/components/ConfidenceBadge';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { submitFeedback } from '@/lib/api';
import { getRememberedResolution, rememberResolution } from '@/store/sessionResults';
import { colors, radii, spacing } from '@/theme';
import type { Candidate, PlaceResult } from '@/types';

export default function CandidateScreen() {
  const { resolutionId } = useLocalSearchParams<{ resolutionId: string }>();
  const result = resolutionId ? getRememberedResolution(resolutionId) : undefined;

  if (!result) {
    return (
      <Screen style={styles.center}>
        <Text style={styles.title}>These candidates are no longer in the session.</Text>
        <PrimaryButton label="Decode again" onPress={() => router.replace('/')} style={styles.fullWidth} />
      </Screen>
    );
  }

  const select = (candidate: Candidate) => {
    const selected: PlaceResult = {
      ...result,
      verificationStatus: 'likely',
      confidence: candidate.confidence,
      place: candidate.place,
      actions: {
        taxiText: `请带我去：${candidate.place.nameZh}${candidate.place.branchZh ? `（${candidate.place.branchZh}）` : ''}\n地址：${candidate.place.addressZh ?? ''}`,
        amapSearchText: [candidate.place.nameZh, candidate.place.branchZh, candidate.place.addressZh].filter(Boolean).join(' '),
        amapPoiId: candidate.place.providerPlaceId
      },
      evidence: {
        ...result.evidence,
        structuredProviderVerified: false,
        matchReasons: candidate.matchReasons,
        warnings: ['You selected this candidate; ChinaGo did not independently verify the exact branch.']
      }
    };
    rememberResolution(selected);
    router.replace({ pathname: '/place/[id]', params: { id: candidate.place.id } });
  };

  const noneMatch = async () => {
    await submitFeedback(result.resolutionId, 'none_match').catch(() => undefined);
    router.replace('/');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>NEEDS CONFIRMATION</Text>
        <Text style={styles.title}>A few places match</Text>
        <Text style={styles.subtitle}>We don’t want to guess the branch. Choose the one that looks right.</Text>
        <View style={styles.list}>
          {result.candidates.map((candidate) => (
            <View key={candidate.place.id} style={styles.card}>
              <Text style={styles.nameZh}>{candidate.place.nameZh}{candidate.place.branchZh ? `（${candidate.place.branchZh}）` : ''}</Text>
              <Text style={styles.meta}>{candidate.place.city}{candidate.place.district ? ` · ${candidate.place.district}` : ''}</Text>
              <Text style={styles.address}>{candidate.place.addressZh || 'Address unavailable'}</Text>
              <ConfidenceBadge confidence={candidate.confidence} verificationStatus="ambiguous" />
              {candidate.matchReasons.map((reason) => <Text key={reason} style={styles.reason}>✓ {reason}</Text>)}
              <PrimaryButton label="This is the one" onPress={() => select(candidate)} />
            </View>
          ))}
        </View>
        <PrimaryButton label="None of these" variant="secondary" onPress={() => void noneMatch()} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: 50 },
  center: { padding: spacing.xl, alignItems: 'center', justifyContent: 'center' },
  fullWidth: { width: '100%', marginTop: 24 },
  kicker: { color: colors.warning, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  title: { color: colors.text, fontSize: 29, lineHeight: 35, fontWeight: '900', marginTop: 8 },
  subtitle: { color: colors.textMuted, fontSize: 15, lineHeight: 22, marginTop: 8 },
  list: { gap: 12, marginVertical: 22 },
  card: { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: radii.lg, padding: 18, gap: 10 },
  nameZh: { color: colors.text, fontSize: 21, lineHeight: 28, fontWeight: '800' },
  meta: { color: colors.accent, fontSize: 12, fontWeight: '800' },
  address: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  reason: { color: colors.textMuted, fontSize: 12, lineHeight: 18 }
});
