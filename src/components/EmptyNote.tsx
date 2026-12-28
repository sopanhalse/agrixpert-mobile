import { Text } from 'react-native-paper';

interface Props {
  children: string;
  /** Website only. */
  icon?: string;
}

/** Shown in place of an empty list. */
export function EmptyNote({ children }: Props) {
  return <Text variant="bodyLarge">{children}</Text>;
}
