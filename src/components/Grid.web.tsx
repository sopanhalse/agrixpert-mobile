import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';

/** As many equal columns as fit. `auto-fill` keeps one card from stretching across the page. */
export function Grid({ children, min = 260 }: { children: ReactNode; min?: number }) {
  const style = {
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${min}px), 1fr))`,
    gap: 16,
    alignItems: 'start',
  } as unknown as ViewStyle;
  return <View style={style}>{children}</View>;
}
