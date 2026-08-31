import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { resolvePlace } from '@/lib/api';
import { rememberResolution } from '@/store/sessionResults';
import { colors, radii, spacing } from '@/theme';
import type { ResolveInput } from '@/types';

export default function ResolveScreen() {
  const params = useLocalSearchParams<{
    kind?: string;
    value?: string;
    uri?: string;
    mimeType?: string;
    fileName?: string;
  }>();
  const [error, setError] = useState<string | null>(null);

  const input = useMemo<ResolveInput | null>(() => {
    if (params.kind === 'image' && params.uri) {
      return {
        kind: 'image',
        uri: params.uri,
        mimeType: params.mimeType,
        fileName: params.fileName
      };
    }
    if ((params.kind === 'text' || params.kind === 'link') && params.value) {
      return { kind: params.kind, value: params.value };
    }
    return null;
  }, [params.fileName, params.kind, params.mimeType, params.uri, params.value]);

  const run = async () => {
    if (!input) {
      setError('The source was missing. Please go back and try again.');
      return;
    }
    setError(null);
    try {
      const result = await resolvePlace(input);
      rememberResolution(result);
      if (result.verificationStatus === 'ambiguous') {
        router.replace({ pathname: '/candidates/[resolutionId]', params: { resolutionId: result.resolutionId } });
      } else if (result.place) {
        router.replace({ pathname: '/place/[id]', params: { id: result.place.id } });
      } else {
        router.replace({ pathname: '/unverified/[resolutionId]', params: { resolutionId: result.resolutionId } });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'We could not resolve this place.');
    }
  };

  useEffect(() => {
    void run();
    // The input is intentionally resolved once for this screen instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <Screen style={styles.screen}>
        <View style={styles.errorIcon}><Text style={styles.errorIconText}>!</Text></View>
        <Text style={styles.errorTitle}>We couldn’t pin this one down.</Text>
        <Text style={styles.errorText}>{error}</Text>
        <PrimaryButton label="Try again" onPress={() => void run()} style={styles.button} />
        <Pressable onPress={() => router.back()}><Text style={styles.back}>Use a different source</Text></Pressable>
      </Screen>
    );
  }

  return (
    <Screen style={styles.screen}>
      <View style={styles.loaderShell}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
      <Text style={styles.title}>Finding the exact place…</Text>
      <Text style={styles.text}>We’re reading the clues, matching the Chinese name, and checking the most likely POI.</Text>
      <View style={styles.steps}>
        <Step label="Read the source" done />
        <Step label="Match Chinese place clues" />
        <Step label="Verify the real POI" />
      </View>
      <Text style={styles.note}>We’d rather show “not sure” than confidently send you to the wrong branch.</Text>
    </Screen>
  );
}

function Step({ label, done }: { label: string; done?: boolean }) {
  return (
    <View style={styles.step}>
      <View style={[styles.dot, done && styles.dotDone]} />
      <Text style={styles.stepLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: spacing.xl, justifyContent: 'center', alignItems: 'center' },
  loaderShell: { width: 76, height: 76, borderRadius: 26, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  title: { color: colors.text, fontSize: 27, fontWeight: '900', textAlign: 'center', letterSpacing: -0.5 },
  text: { color: colors.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 10, maxWidth: 330 },
  steps: { width: '100%', backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, padding: 18, gap: 16, marginTop: 28 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.line },
  dotDone: { backgroundColor: colors.accent },
  stepLabel: { color: colors.text, fontSize: 14, fontWeight: '600' },
  note: { color: colors.textMuted, fontSize: 11, lineHeight: 17, textAlign: 'center', marginTop: 22, maxWidth: 300 },
  errorIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: colors.dangerSoft, alignItems: 'center', justifyContent: 'center' },
  errorIconText: { color: colors.danger, fontSize: 28, fontWeight: '900' },
  errorTitle: { color: colors.text, fontSize: 25, fontWeight: '900', textAlign: 'center', marginTop: 22 },
  errorText: { color: colors.textMuted, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 10, maxWidth: 330 },
  button: { alignSelf: 'stretch', marginTop: 26 },
  back: { color: colors.accent, fontSize: 14, fontWeight: '700', padding: 16 }
});
