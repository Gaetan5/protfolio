'use client';

import React from 'react';
import { useActiveSectionContext as useZustandActiveSection } from '@/lib/store';

export default function ActiveSectionContextProvider({ children }: { children: React.ReactNode }) {
  // Le provider devient un wrapper transparent puisque l'état est maintenant géré par Zustand
  return <>{children}</>;
}

export const useActiveSectionContext = useZustandActiveSection;
