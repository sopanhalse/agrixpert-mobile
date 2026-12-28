import '@/lib/i18n';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppFrame } from '@/components/AppFrame';
import i18n from '@/lib/i18n';
import { persistOptions, queryClient } from '@/lib/queryClient';
import { useSession } from '@/lib/session';
import { theme } from '@/theme';

export default function RootLayout() {
  const hydrate = useSession((s) => s.hydrate);
  const language = useSession((s) => s.language);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (language && i18n.language !== language) i18n.changeLanguage(language);
  }, [language]);

  return (
    <SafeAreaProvider>
      <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
        <PaperProvider theme={theme}>
          <StatusBar style="dark" />
          <AppFrame>
            <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />
          </AppFrame>
        </PaperProvider>
      </PersistQueryClientProvider>
    </SafeAreaProvider>
  );
}
