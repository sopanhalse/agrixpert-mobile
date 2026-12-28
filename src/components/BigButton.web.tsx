import { Button, type ButtonProps } from 'react-native-paper';

/** A normal-sized website button. The phone version is larger for touch. */
export function BigButton(props: ButtonProps) {
  return (
    <Button
      mode="contained"
      style={{ borderRadius: 8 }}
      contentStyle={{ minHeight: 44, paddingHorizontal: 8 }}
      labelStyle={{ fontSize: 15, fontWeight: '600' }}
      {...props}
    />
  );
}
