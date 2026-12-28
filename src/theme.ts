import { Platform } from 'react-native';
import { configureFonts, MD3LightTheme, type MD3Theme } from 'react-native-paper';

const isWeb = Platform.OS === 'web';

/** The website replaces the library's purple tints with greens. */
const webColors = {
  outline: '#A3B0A1',
  secondaryContainer: '#D3EAD2',
  onSecondaryContainer: '#16361A',
  elevation: { ...MD3LightTheme.colors.elevation, level1: '#FFFFFF', level2: '#F1F5EE', level3: '#EDF3EA' },
};

export const theme: MD3Theme = {
  ...MD3LightTheme,
  // The website uses the computer's own font, which also covers Hindi and Marathi.
  fonts: isWeb
    ? configureFonts({ config: { fontFamily: 'system-ui, "Segoe UI", "Nirmala UI", sans-serif' } })
    : MD3LightTheme.fonts,
  roundness: 3,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#2E7D32',
    onPrimary: '#FFFFFF',
    primaryContainer: '#C8E6C9',
    secondary: '#6D4C41',
    // Fields are filled with this colour; on the website they sit on white panels.
    background: isWeb ? '#FFFFFF' : '#FAFAF5',
    surface: '#FFFFFF',
    error: '#B3261E',
    ...(isWeb ? webColors : {}),
  },
};
