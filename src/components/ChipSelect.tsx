import { StyleSheet, View } from 'react-native';
import { Chip, Text } from 'react-native-paper';

interface Props<T extends string> {
  /** Heading above the chips; omit when the screen already shows one. */
  label?: string;
  options: readonly T[];
  value: T | undefined;
  onChange: (value: T | undefined) => void;
  /** Text shown for each option, usually a translation. */
  optionLabel: (value: T) => string;
  /** Allow tapping the selected chip again to clear it (for optional fields). */
  clearable?: boolean;
}

/** One-tap choice from a short list. Easier than a dropdown for low-literacy users (spec section 6). */
export function ChipSelect<T extends string>({ label, options, value, onChange, optionLabel, clearable }: Props<T>) {
  return (
    <View style={styles.wrap}>
      {label ? <Text variant="titleSmall">{label}</Text> : null}
      <View style={styles.chips}>
        {options.map((option) => (
          <Chip
            key={option}
            selected={value === option}
            showSelectedCheck
            mode={value === option ? 'flat' : 'outlined'}
            onPress={() => onChange(value === option && clearable ? undefined : option)}
            style={styles.chip}
          >
            {optionLabel(option)}
          </Chip>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 40, justifyContent: 'center' },
});
