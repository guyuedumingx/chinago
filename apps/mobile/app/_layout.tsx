import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PropsWithChildren } from 'react';
import { PlacesProvider } from '@/store/places';
import { config, isClerkConfigured } from '@/lib/config';
import { colors } from '@/theme';

function AppStack() {
  return (
    <PlacesProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background }
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="resolve" options={{ title: 'Finding the place', presentation: 'card' }} />
        <Stack.Screen name="place/[id]" options={{ title: 'Place details' }} />
        <Stack.Screen name="candidates/[resolutionId]" options={{ title: 'Choose the branch' }} />
        <Stack.Screen name="unverified/[resolutionId]" options={{ title: 'Unverified result' }} />
      </Stack>
    </PlacesProvider>
  );
}

function OptionalClerkProvider({ children }: PropsWithChildren) {
  if (!isClerkConfigured) return children;

  return (
    <ClerkProvider publishableKey={config.clerkPublishableKey} tokenCache={tokenCache}>
      {children}
    </ClerkProvider>
  );
}

export default function RootLayout() {
  return (
    <OptionalClerkProvider>
      <AppStack />
    </OptionalClerkProvider>
  );
}
