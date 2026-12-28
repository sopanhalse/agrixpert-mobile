import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { web } from '@/webTheme';

/** Shown in place of an empty list: a panel, so the page does not look unfinished. */
export function EmptyNote({ children, icon = 'sprout' }: { children: string; icon?: string }) {
  return (
    <View style={styles.panel}>
      <Icon source={icon} size={36} color={web.green} />
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 40,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: web.line,
    backgroundColor: '#FFFFFF',
  },
  text: { fontSize: 16, lineHeight: 24, textAlign: 'center', color: web.muted, maxWidth: 420 },
});
