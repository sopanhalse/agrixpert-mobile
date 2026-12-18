import { Button, type ButtonProps } from 'react-native-paper';

/** Large tap target (spec section 6: usability for low-literacy users). */
export function BigButton(props: ButtonProps) {
  return (
    <Button
      mode="contained"
      contentStyle={{ minHeight: 56 }}
      labelStyle={{ fontSize: 18 }}
      {...props}
    />
  );
}
