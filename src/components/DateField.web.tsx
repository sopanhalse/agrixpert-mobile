import { createElement } from 'react';
import { View } from 'react-native';
import { IconButton, Text, useTheme } from 'react-native-paper';

interface Props {
  label: string;
  /** YYYY-MM-DD, or undefined when not chosen. */
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  minimumDate?: string;
  maximumDate?: string;
  clearable?: boolean;
}

/** Web version of DateField: the browser's own date input (the native picker has no web build). */
export function DateField({ label, value, onChange, minimumDate, maximumDate, clearable }: Props) {
  const theme = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
        {label}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {createElement('input', {
          type: 'date',
          'aria-label': label,
          value: value ?? '',
          min: minimumDate,
          max: maximumDate,
          onChange: (e: { target: { value: string } }) => onChange(e.target.value || undefined),
          style: {
            flex: 1,
            fontFamily: 'system-ui, sans-serif',
            fontSize: 16,
            boxSizing: 'border-box',
            height: 52,
            padding: 12,
            borderRadius: 4,
            border: `1px solid ${theme.colors.outline}`,
            color: theme.colors.onSurface,
            background: theme.colors.surface,
          },
        })}
        {clearable && value ? <IconButton icon="close" onPress={() => onChange(undefined)} /> : null}
      </View>
    </View>
  );
}
