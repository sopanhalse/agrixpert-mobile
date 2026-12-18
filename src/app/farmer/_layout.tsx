import { Stack } from 'expo-router';

/** Farmer screens. Inner screens get a back arrow; each screen shows its own large title. */
export default function FarmerLayout() {
  return (
    <Stack
      screenOptions={{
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
