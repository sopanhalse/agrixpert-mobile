import { Platform } from 'react-native';
import { Redirect, Stack } from 'expo-router';
import { useMe } from '@/lib/useMe';

/** Farmer screens. Inner screens get a back arrow; each screen shows its own large title. */
export default function FarmerLayout() {
  const me = useMe();
  // Someone logged in with the other role belongs on their own home.
  if (me.data?.role && me.data.role !== 'FARMER') return <Redirect href="/" />;
  return (
    <Stack
      screenOptions={{
        // The website has its own top bar and back link.
        headerShown: Platform.OS !== 'web',
        headerTitle: '',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: '#FAFAF5' },
        headerTintColor: '#2E7D32',
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}
