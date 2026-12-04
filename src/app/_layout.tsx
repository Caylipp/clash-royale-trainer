import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { StoreProvider } from '../state/store';
import { colors } from '../theme/colors';

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

export default function RootLayout() {
  return (
    <StoreProvider>
      <ThemeProvider value={theme}>
        <StatusBar style="light" />
        <Stack screenOptions={{ contentStyle: { backgroundColor: colors.bg } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="practice" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
          <Stack.Screen name="cycle" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
          <Stack.Screen name="daily" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
          <Stack.Screen name="trade" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
          <Stack.Screen name="stats" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
          <Stack.Screen name="train" options={{ headerShown: false, gestureEnabled: false, presentation: 'fullScreenModal' }} />
        </Stack>
      </ThemeProvider>
    </StoreProvider>
  );
}
