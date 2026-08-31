import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '@/theme';
import type { VerificationStatus } from '@/types';

const labels: Record<VerificationStatus, string> = {
  verified: 'Verified match',
  likely: 'Likely match',
  ambiguous: 'Needs confirmation',
  unverified: 'Unverified'
};

export function ConfidenceBadge({ confidence, verificationStatus }: { confidence: number; verificationStatus: VerificationStatus }) {
  const strong = verificationStatus === 'verified';
  const label = `${labels[verificationStatus]} · ${Math.round(confidence * 100)}% confidence`;

  return (
    <View style={[styles.badge, !strong && styles.badgeWarning]}>
      <Text style={[styles.text, !strong && styles.textWarning]}>{strong ? '✓ ' : '△ '}{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radii.pill
  },
  badgeWarning: { backgroundColor: colors.warningSoft },
  text: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  textWarning: { color: colors.warning }
});
