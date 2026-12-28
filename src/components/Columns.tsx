import type { ReactNode } from 'react';

interface Props {
  /** Summary details: first on phones, a side column on the website. */
  aside: ReactNode;
  children: ReactNode;
}

export function Columns({ aside, children }: Props) {
  return (
    <>
      {aside}
      {children}
    </>
  );
}
