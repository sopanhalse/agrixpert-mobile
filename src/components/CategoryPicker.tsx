import { Platform, StyleSheet, View } from 'react-native';
import { Icon, Text, TouchableRipple, useTheme } from 'react-native-paper';
import { useLocalName } from '@/lib/expertData';
import { categoryIcon, type ProblemCategory } from '@/lib/problemData';

interface Props {
  categories: ProblemCategory[];
  value: string | undefined;
  onChange: (id: string) => void;
}

/** Problem categories as large icon tiles: quicker to find than a list of words. */
export function CategoryPicker({ categories, value, onChange }: Props) {
  const { colors } = useTheme();
  const name = useLocalName();
  return (
    <View style={styles.grid} role="radiogroup">
      {categories.map((c) => {
        const selected = c.id === value;
        return (
          <TouchableRipple
            key={c.id}
            role="radio"
            aria-checked={selected}
            onPress={() => onChange(c.id)}
            style={[
              styles.tile,
              { borderColor: selected ? colors.primary : '#C9D2C6' },
              selected && { backgroundColor: colors.primaryContainer },
            ]}
          >
            <View style={styles.content}>
              <Icon source={categoryIcon(c.code)} size={30} color={colors.primary} />
              <Text variant="labelLarge" style={styles.label}>
                {name(c.names)}
              </Text>
            </View>
          </TouchableRipple>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: {
    // Three tiles in a row on a phone.
    ...(Platform.OS === 'web' ? { width: 138, maxWidth: '47%' } : { flexBasis: '30%', flexGrow: 1 }),
    minHeight: 92,
    borderWidth: 1.5,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 6, paddingVertical: 10 },
  label: { textAlign: 'center' },
});
