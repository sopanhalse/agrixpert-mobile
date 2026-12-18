import { StyleSheet, View } from 'react-native';
import { Chip, Text } from 'react-native-paper';

interface Option {
  value: string;
  label: string;
}

interface Props {
  label?: string;
  options: readonly Option[];
  values: readonly string[];
  onChange: (values: string[]) => void;
  max?: number;
}

/** Pick several items from a short list by tapping chips. */
export function MultiChipSelect({ label, options, values, onChange, max }: Props) {
  function toggle(value: string) {
    if (values.includes(value)) onChange(values.filter((v) => v !== value));
    else if (!max || values.length < max) onChange([...values, value]);
  }
  return (
    <View style={styles.wrap}>
      {label ? <Text variant="titleSmall">{label}</Text> : null}
      <View style={styles.chips}>
        {options.map((o) => {
          const selected = values.includes(o.value);
          return (
            <Chip
              key={o.value}
              selected={selected}
              showSelectedCheck
              mode={selected ? 'flat' : 'outlined'}
              onPress={() => toggle(o.value)}
              style={styles.chip}
            >
              {o.label}
            </Chip>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 40, justifyContent: 'center' },
});
