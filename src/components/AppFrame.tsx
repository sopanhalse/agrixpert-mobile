import type { ReactNode } from 'react';

/** What surrounds every screen. Nothing on phones; the website adds its top bar (AppFrame.web.tsx). */
export function AppFrame({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
