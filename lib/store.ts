import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Profile, Transaction, Goal, Nudge, Category, VulnerabilityScore } from './database.types';

interface User {
  id: string;
  email: string;
  full_name?: string;
}

interface FinancialStore {
  // Auth state
  user: User | null;
  isLoading: boolean;
  
  // Data
  profile: Profile | null;
  transactions: Transaction[];
  goals: Goal[];
  nudges: Nudge[];
  categories: Category[];
  vulnerabilityScore: VulnerabilityScore | null;
  
  // UI State
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  
  // Actions
  setUser: (user: User | null) => void;
  setProfile: (profile: Profile | null) => void;
  setTransactions: (transactions: Transaction[]) => void;
  setGoals: (goals: Goal[]) => void;
  setNudges: (nudges: Nudge[]) => void;
  setCategories: (categories: Category[]) => void;
  setVulnerabilityScore: (score: VulnerabilityScore | null) => void;
  setIsLoading: (loading: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  reset: () => void;
}

const initialState = {
  user: null,
  isLoading: true,
  profile: null,
  transactions: [],
  goals: [],
  nudges: [],
  categories: [],
  vulnerabilityScore: null,
  sidebarOpen: true,
  theme: 'dark' as const,
};

export const useFinancialStore = create<FinancialStore>()(
  persist(
    (set) => ({
      ...initialState,
      
      setUser: (user) => set({ user }),
      setProfile: (profile) => set({ profile }),
      setTransactions: (transactions) => set({ transactions }),
      setGoals: (goals) => set({ goals }),
      setNudges: (nudges) => set({ nudges }),
      setCategories: (categories) => set({ categories }),
      setVulnerabilityScore: (vulnerabilityScore) => set({ vulnerabilityScore }),
      setIsLoading: (isLoading) => set({ isLoading }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ 
        theme: state.theme === 'light' ? 'dark' : 'light' 
      })),
      reset: () => set(initialState),
    }),
    {
      name: 'financial-coach-storage',
      partialize: (state) => ({ 
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);
