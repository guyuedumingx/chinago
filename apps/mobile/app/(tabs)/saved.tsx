import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PlaceCard } from '@/components/PlaceCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { usePlaces } from '@/store/places';
import { colors, spacing } from '@/theme';

export default function SavedScreen() {
  const { saved } = usePlaces();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.kicker}>YOUR CHINA LIST</Text>
          <Text style={styles.title}>Saved places</Text>
          <Text style={styles.subtitle}>This becomes your Trip Board later. For now, keep the places you don’t want to lose.</Text>
        </View>

        {saved.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyGlyph}>◇</Text>
            <Text style={styles.emptyTitle}>Nothing saved yet</Text>
            <Text style={styles.emptyText}>Decode a place from a screenshot or link, then save it here for your trip.</Text>
            <PrimaryButton label="Decode my first place" onPress={() => router.push('/')} style={{ width: '100%', marginTop: 10 }} />
          </View>
        ) : (
          <View style={styles.list}>
            {saved.map((result) => (
              <PlaceCard key={result.place.id} result={result} onPress={() => router.push({ pathname: '/place/[id]', params: { id: result.place.id } })} />
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: 50 },
  header: { paddingTop: 18, paddingBottom: 24 },
  kicker: { color: colors.accent, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  title: { color: colors.text, fontSize: 34, fontWeight: '900', letterSpacing: -0.8, marginTop: 8 },
  subtitle: { color: colors.textMuted, fontSize: 15, lineHeight: 22, marginTop: 8, maxWidth: 420 },
  list: { gap: 12 },
  empty: { alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 24, padding: 28, marginTop: 20 },
  emptyGlyph: { fontSize: 42, color: colors.accent },
  emptyTitle: { color: colors.text, fontSize: 20, fontWeight: '900', marginTop: 12 },
  emptyText: { color: colors.textMuted, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 7, maxWidth: 300 }
});
