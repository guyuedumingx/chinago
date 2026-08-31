import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ConfidenceBadge } from '@/components/ConfidenceBadge';
import { colors, radii, spacing } from '@/theme';
import type { PlaceResult } from '@/types';

export function PlaceCard({ place, onPress }: { place: PlaceResult; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && onPress ? styles.pressed : null]}>
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.eyebrow}>{place.city}{place.district ? ` · ${place.district}` : ''}</Text>
          <Text style={styles.nameEn}>{place.nameEn}</Text>
          <Text style={styles.nameZh}>{place.nameZh}{place.branch ? `（${place.branch}）` : ''}</Text>
        </View>
        {onPress ? <Text style={styles.arrow}>›</Text> : null}
      </View>
      <Text numberOfLines={2} style={styles.address}>{place.addressEn || place.addressZh}</Text>
      <ConfidenceBadge confidence={place.confidence} verification={place.verification} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 14
  },
  pressed: { opacity: 0.82 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  titleBlock: { flex: 1 },
  eyebrow: { color: colors.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
  nameEn: { color: colors.text, fontSize: 21, lineHeight: 27, fontWeight: '800', marginTop: 7 },
  nameZh: { color: colors.text, fontSize: 15, fontWeight: '600', marginTop: 4 },
  address: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  arrow: { color: colors.textMuted, fontSize: 30, lineHeight: 30 }
});
