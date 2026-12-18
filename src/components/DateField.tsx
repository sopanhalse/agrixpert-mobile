import { useState } from 'react';
import { Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTranslation } from 'react-i18next';
import { TextInput } from 'react-native-paper';
import { formatDate, fromIsoDate, toIsoDate } from '@/lib/dates';

interface Props {
  label: string;
  /** YYYY-MM-DD, or undefined when not chosen. */
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  minimumDate?: string;
  maximumDate?: string;
  clearable?: boolean;
}

/** Read-only text field that opens the system date picker. */
export function DateField({ label, value, onChange, minimumDate, maximumDate, clearable }: Props) {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <TextInput
        mode="outlined"
        label={label}
        value={value ? formatDate(value, i18n.language) : ''}
        showSoftInputOnFocus={false}
        caretHidden
        onPressIn={() => setOpen(true)}
        right={
          clearable && value ? (
            <TextInput.Icon icon="close" onPress={() => onChange(undefined)} />
          ) : (
            <TextInput.Icon icon="calendar" onPress={() => setOpen(true)} />
          )
        }
      />
      {open ? (
        <DateTimePicker
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          value={value ? fromIsoDate(value) : new Date()}
          minimumDate={minimumDate ? fromIsoDate(minimumDate) : undefined}
          maximumDate={maximumDate ? fromIsoDate(maximumDate) : undefined}
          onValueChange={(_, date) => {
            setOpen(false);
            onChange(toIsoDate(date));
          }}
          onDismiss={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
