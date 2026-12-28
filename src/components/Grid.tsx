import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Website only: narrowest a column may get, in pixels, before items wrap. */
  min?: number;
}

/** Puts fields or cards side by side on the website. Phones keep one column. */
export function Grid({ children }: Props) {
  return <>{children}</>;
}
