import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { colors, radii, spacing } from '@/theme';

export default function HomeScreen() {
  const [value, setValue] = useState('');

  const submitText = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const kind = /^https?:\/\//i.test(trimmed) ? 'link' : 'text';
    router.push({ pathname: '/resolve', params: { kind, value: trimmed } });
  };

  const pickScreenshot = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.82,
      allowsMultipleSelection: false
    });

    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    router.push({
      pathname: '/resolve',
      params: {
        kind: 'image',
        uri: asset.uri,
        mimeType: asset.mimeType ?? 'image/jpeg',
        fileName: asset.fileName ?? 'china-place.jpg'
      }
    });
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandRow}>
            <View style={styles.mark}><Text style={styles.markText}>中</Text></View>
            <Text style={styles.brand}>ChinaGo</Text>
            <View style={styles.beta}><Text style={styles.betaText}>EARLY</Text></View>
          </View>

          <View style={styles.hero}>
            <Text style={styles.kicker}>FROM SOCIAL POST TO REAL PLACE</Text>
            <Text style={styles.title}>Found a place in China?</Text>
            <Text style={styles.subtitle}>
              Drop the screenshot, link, or name. We’ll turn it into the exact Chinese place you can search, show a driver, and save.
            </Text>
          </View>

          <Pressable onPress={pickScreenshot} style={({ pressed }) => [styles.upload, pressed && styles.pressed]}>
            <View style={styles.uploadIcon}><Text style={styles.uploadIconText}>＋</Text></View>
            <View style={styles.flex}>
              <Text style={styles.uploadTitle}>Upload a screenshot</Text>
              <Text style={styles.uploadText}>TikTok, Instagram, RedNote, Dianping, a menu, or a sign</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <View style={styles.orRow}>
            <View style={styles.line} />
            <Text style={styles.or}>OR PASTE WHAT YOU HAVE</Text>
            <View style={styles.line} />
          </View>

          <View style={styles.composer}>
            <TextInput
              value={value}
              onChangeText={setValue}
              placeholder="e.g. Taotaoju Beijing Road, Guangzhou"
              placeholderTextColor="#9A9C96"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="go"
              onSubmitEditing={submitText}
              multiline
              style={styles.input}
            />
            <PrimaryButton label="Find the exact place" onPress={submitText} disabled={!value.trim()} />
          </View>

          <Pressable
            onPress={() => {
              setValue('Taotaoju Beijing Road Guangzhou');
              router.push({ pathname: '/resolve', params: { kind: 'text', value: 'Taotaoju Beijing Road Guangzhou' } });
            }}
            style={styles.demo}
          >
            <Text style={styles.demoText}>No screenshot yet? Try a real-looking demo →</Text>
          </Pressable>

          <View style={styles.promiseBlock}>
            <Text style={styles.sectionTitle}>What you get</Text>
            <View style={styles.promiseGrid}>
              <Promise number="01" title="Exact Chinese name" text="Not just a translation — the local POI and branch when we can verify it." />
              <Promise number="02" title="Ready for AMap & DiDi" text="Copy the text Chinese apps and drivers actually understand." />
              <Promise number="03" title="Confidence, not guesses" text="We separate confidence from verified, likely, ambiguous, and unverified states." />
            </View>
          </View>

          <Text style={styles.footnote}>Built for independent travelers planning China from the open internet.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Promise({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <View style={styles.promise}>
      <Text style={styles.promiseNumber}>{number}</Text>
      <Text style={styles.promiseTitle}>{title}</Text>
      <Text style={styles.promiseText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: 44, gap: spacing.lg },
  brandRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  mark: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.black, alignItems: 'center', justifyContent: 'center' },
  markText: { color: colors.white, fontSize: 16, fontWeight: '800' },
  brand: { fontSize: 17, fontWeight: '800', color: colors.text, marginLeft: 9 },
  beta: { marginLeft: 9, backgroundColor: colors.surfaceMuted, borderRadius: radii.pill, paddingHorizontal: 8, paddingVertical: 4 },
  betaText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.9, color: colors.textMuted },
  hero: { gap: 10, paddingTop: 20 },
  kicker: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 42, lineHeight: 46, fontWeight: '900', letterSpacing: -1.4, maxWidth: 340 },
  subtitle: { color: colors.textMuted, fontSize: 17, lineHeight: 25, maxWidth: 540 },
  upload: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: radii.lg, padding: 18, backgroundColor: colors.accentSoft, borderWidth: 1, borderColor: '#C8E3D8' },
  uploadIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  uploadIconText: { color: colors.white, fontSize: 28, fontWeight: '400', lineHeight: 30 },
  uploadTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  uploadText: { color: colors.textMuted, fontSize: 13, lineHeight: 18, marginTop: 4 },
  chevron: { color: colors.accent, fontSize: 29 },
  pressed: { opacity: 0.82 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  line: { height: 1, backgroundColor: colors.line, flex: 1 },
  or: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  composer: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: 10, borderWidth: 1, borderColor: colors.line, gap: 10 },
  input: { minHeight: 88, color: colors.text, fontSize: 16, lineHeight: 23, padding: 8, textAlignVertical: 'top' },
  demo: { alignSelf: 'center', padding: 8 },
  demoText: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  promiseBlock: { gap: 14, marginTop: 8 },
  sectionTitle: { color: colors.text, fontSize: 19, fontWeight: '800' },
  promiseGrid: { gap: 10 },
  promise: { backgroundColor: colors.surface, borderRadius: radii.md, padding: 17, borderWidth: 1, borderColor: colors.line },
  promiseNumber: { color: colors.accent, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  promiseTitle: { color: colors.text, fontSize: 16, fontWeight: '800', marginTop: 10 },
  promiseText: { color: colors.textMuted, fontSize: 13, lineHeight: 19, marginTop: 5 },
  footnote: { color: colors.textMuted, textAlign: 'center', fontSize: 11, lineHeight: 17, marginTop: 10 }
});
