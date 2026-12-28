import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { NARROW } from '@/webTheme';

/** Main content on the left with the summary beside it; stacked, summary first, on a small window. */
export function Columns({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  const narrow = useWindowDimensions().width < NARROW;
  return (
    <View style={narrow ? styles.stack : styles.row}>
      <View style={narrow ? styles.stack : styles.aside}>{aside}</View>
      <View style={narrow ? styles.stack : styles.main}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  row: { flexDirection: 'row-reverse', gap: 32, alignItems: 'flex-start' },
  aside: { width: 340, gap: 16 },
  main: { flex: 1, minWidth: 0, gap: 16 },
});
