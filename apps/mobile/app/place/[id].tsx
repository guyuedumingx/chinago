import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ConfidenceBadge } from '@/components/ConfidenceBadge';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { submitFeedback } from '@/lib/api';
import { canShowAppleMaps, openAmap, openAppleMaps } from '@/lib/maps';
import { usePlaces } from '@/store/places';
import { getRememberedPlace } from '@/store/sessionResults';
import { colors, radii, spacing } from '@/theme';

export default function PlaceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { get, save, remove, isSaved } = usePlaces();
  const result = (id && (getRememberedPlace(id) || get(id))) || undefined;
  const [copied, setCopied] = useState<string | null>(null);
  const [feedbackStatus, setFeedbackStatus] = useState<'idle' | 'sent' | 'error'>('idle');

  if (!result) {
    return (
      <Screen style={styles.center}>
        <Text style={styles.missingTitle}>This place is no longer in the session.</Text>
        <Text style={styles.missingText}>Go back to Decode, or open it again from Saved.</Text>
        <PrimaryButton label="Back to Decode" onPress={() => router.replace('/')} style={{ width: '100%', marginTop: 24 }} />
      </Screen>
    );
  }

  const { place } = result;
  const saved = isSaved(place.id);
  const copy = async (label: string, value: string) => {
    await Clipboard.setStringAsync(value);
    setCopied(label);
    setTimeout(() => setCopied(null), 1600);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerCard}>
          <Text style={styles.location}>{place.city}{place.district ? ` · ${place.district}` : ''}</Text>
          <Text style={styles.nameEn}>{place.nameEn || place.pinyin || place.nameZh}</Text>
          <Text style={styles.nameZh}>{place.nameZh}{place.branchZh ? `（${place.branchZh}）` : ''}</Text>
          {place.category ? <Text style={styles.category}>{place.category}</Text> : null}
          <ConfidenceBadge confidence={result.confidence} verificationStatus={result.verificationStatus} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>USE IN CHINA</Text>
          <DataRow label="Chinese name" value={`${place.nameZh}${place.branchZh ? `（${place.branchZh}）` : ''}`} action="Copy" onPress={() => void copy('Chinese name', `${place.nameZh}${place.branchZh ? `（${place.branchZh}）` : ''}`)} />
          <DataRow label="Chinese address" value={place.addressZh || 'Address unavailable'} action="Copy" onPress={() => void copy('Address', place.addressZh || '')} />
          <DataRow label="Show a driver" value={result.actions.taxiText} action="Copy" onPress={() => void copy('Taxi text', result.actions.taxiText)} last />
        </View>

        <View style={styles.actions}>
          <PrimaryButton label="Open in AMap ↗" onPress={() => void openAmap(result)} />
          {canShowAppleMaps ? <PrimaryButton label="Open in Apple Maps" variant="secondary" onPress={() => void openAppleMaps(result)} /> : null}
          <PrimaryButton
            label={saved ? 'Remove from Saved' : 'Save for my trip'}
            variant="secondary"
            onPress={() => void (saved ? remove(place.id) : save(result))}
          />
        </View>

        <View style={styles.explain}>
          <Text style={styles.explainTitle}>Why this match</Text>
          {result.evidence.matchReasons.map((reason) => <Text key={reason} style={styles.explainText}>✓ {reason}</Text>)}
          {result.evidence.warnings.map((warning) => <Text key={warning} style={styles.warningText}>△ {warning}</Text>)}
          {result.evidence.lastCheckedAt ? <Text style={styles.checked}>Checked {new Date(result.evidence.lastCheckedAt).toLocaleDateString()}</Text> : null}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (feedbackStatus === 'sent') return;
            void submitFeedback(result.resolutionId, 'wrong_place')
              .then(() => setFeedbackStatus('sent'))
              .catch(() => setFeedbackStatus('error'));
          }}
          style={styles.feedback}
        >
          <Text style={styles.feedbackText}>
            {feedbackStatus === 'sent' ? 'Thanks — feedback sent' : feedbackStatus === 'error' ? 'Couldn’t send — tap to retry' : 'Wrong place?'}
          </Text>
        </Pressable>
        <Text style={styles.source}>Resolution {result.resolutionId}</Text>
        <Text style={styles.platformNote}>{Platform.OS === 'ios' ? 'Tip: Apple Maps can be useful in China, but keep the Chinese place name for local apps.' : 'Tip: Keep the Chinese place name copied when switching between local apps.'}</Text>
      </ScrollView>
      {copied ? <View style={styles.toast}><Text style={styles.toastText}>✓ {copied} copied</Text></View> : null}
    </Screen>
  );
}

function DataRow({ label, value, action, onPress, last }: { label: string; value: string; action: string; onPress: () => void; last?: boolean }) {
  return (
    <View style={[styles.row, last && styles.rowLast]}>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text selectable style={styles.rowValue}>{value}</Text>
      </View>
      <Pressable onPress={onPress} style={styles.copyButton}><Text style={styles.copyButtonText}>{action}</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: 60, gap: 16 },
  center: { padding: spacing.xl, justifyContent: 'center', alignItems: 'center' },
  missingTitle: { color: colors.text, fontSize: 23, fontWeight: '900', textAlign: 'center' },
  missingText: { color: colors.textMuted, fontSize: 14, textAlign: 'center', marginTop: 8 },
  headerCard: { backgroundColor: colors.surface, borderRadius: radii.xl, borderWidth: 1, borderColor: colors.line, padding: 22, gap: 9 },
  location: { color: colors.accent, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8 },
  nameEn: { color: colors.text, fontSize: 30, lineHeight: 34, fontWeight: '900', letterSpacing: -0.7, marginTop: 5 },
  nameZh: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: '700' },
  category: { color: colors.textMuted, fontSize: 13, marginBottom: 5 },
  section: { backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  sectionEyebrow: { color: colors.textMuted, fontSize: 10, fontWeight: '900', letterSpacing: 1, paddingHorizontal: 18, paddingTop: 17, paddingBottom: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 18, borderBottomWidth: 1, borderBottomColor: colors.line },
  rowLast: { borderBottomWidth: 0 },
  rowText: { flex: 1 },
  rowLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700', marginBottom: 6 },
  rowValue: { color: colors.text, fontSize: 15, lineHeight: 22, fontWeight: '600' },
  copyButton: { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill, paddingHorizontal: 12, paddingVertical: 8 },
  copyButtonText: { color: colors.text, fontSize: 12, fontWeight: '800' },
  actions: { gap: 10 },
  explain: { backgroundColor: colors.accentSoft, borderRadius: radii.lg, padding: 18 },
  explainTitle: { color: colors.accent, fontSize: 14, fontWeight: '800' },
  explainText: { color: '#3C5E52', fontSize: 13, lineHeight: 19, marginTop: 6 },
  warningText: { color: colors.warning, fontSize: 13, lineHeight: 19, marginTop: 6 },
  checked: { color: colors.textMuted, fontSize: 11, marginTop: 9 },
  feedback: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  feedbackText: { color: colors.accent, fontSize: 14, fontWeight: '800' },
  source: { color: colors.textMuted, fontSize: 11, lineHeight: 17, paddingHorizontal: 4 },
  platformNote: { color: colors.textMuted, fontSize: 11, lineHeight: 17, paddingHorizontal: 4 },
  toast: { position: 'absolute', left: 24, right: 24, bottom: 26, backgroundColor: colors.black, borderRadius: radii.md, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center' },
  toastText: { color: colors.white, fontSize: 13, fontWeight: '700' }
});
