import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from 'react-native-paper';

interface Props {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Set on screens shown under a navigation header, which already covers the top inset. */
  belowHeader?: boolean;
}

/** Standard screen: large title, scrollable body, primary action pinned at the bottom. */
export function Screen({ title, subtitle, children, footer, belowHeader }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={belowHeader ? ['bottom', 'left', 'right'] : undefined}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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
