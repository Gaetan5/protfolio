import { create } from 'zustand';
import { SectionName } from '@/lib/types';

interface ActiveSectionState {
  activeSection: SectionName;
  setActiveSection: (section: SectionName) => void;
  timeOfLastClick: number;
  setTimeOfLastClick: (time: number) => void;
}

export const useActiveSectionStore = create<ActiveSectionState>((set) => ({
  activeSection: '#home',
  setActiveSection: (section) => set({ activeSection: section }),
  timeOfLastClick: 0,
  setTimeOfLastClick: (time) => set({ timeOfLastClick: time }),
}));

export function useActiveSectionContext() {
  const activeSection = useActiveSectionStore((state) => state.activeSection);
  const setActiveSection = useActiveSectionStore((state) => state.setActiveSection);
  const timeOfLastClick = useActiveSectionStore((state) => state.timeOfLastClick);
  const setTimeOfLastClick = useActiveSectionStore((state) => state.setTimeOfLastClick);

  return {
    activeSection,
    setActiveSection,
    timeOfLastClick,
    setTimeOfLastClick,
  };
}

export default useActiveSectionStore;
