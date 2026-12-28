import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from 'react-native-paper';

export interface ScreenProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Set on screens shown under a navigation header, which already covers the top inset. */
  belowHeader?: boolean;
  /** Website only (Screen.web.tsx): a wide page, a form in a panel (default), or the login page. */
  layout?: 'page' | 'form' | 'auth';
}

/** Standard screen: large title, scrollable body, primary action pinned at the bottom. */
export function Screen({ title, subtitle, children, footer, belowHeader }: ScreenProps) {
  const headerHeight = useHeaderHeight();
  return (
    <SafeAreaView style={styles.safe} edges={belowHeader ? ['bottom', 'left', 'right'] : undefined}>
      {/* Android draws edge to edge and no longer shrinks the window for the keyboard, so both platforms need this. */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={belowHeader ? headerHeight : 0}
      >
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text variant="headlineMedium" style={styles.title}>
            {title}
          </Text>
          {subtitle ? (
            <Text variant="bodyLarge" style={styles.subtitle}>
              {subtitle}
            </Text>
          ) : null}
          {children}
        </ScrollView>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAF5' },
  flex: { flex: 1 },
  body: { padding: 20, gap: 16 },
  title: { fontWeight: '700', marginTop: 4 },
  subtitle: { color: '#4A5A4A', marginBottom: 8 },
  footer: { padding: 20, paddingTop: 8, gap: 8 },
});
