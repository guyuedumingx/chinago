import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '@/theme';
import type { VerificationLevel } from '@/types';

export function ConfidenceBadge({ confidence, verification }: { confidence: number; verification: VerificationLevel }) {
  const strong = verification === 'verified-poi' && confidence >= 0.8;
  const label = strong
    ? `${Math.round(confidence * 100)}% verified match`
    : verification === 'candidate'
      ? `${Math.round(confidence * 100)}% likely match`
      : 'AI estimate — verify before travel';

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
