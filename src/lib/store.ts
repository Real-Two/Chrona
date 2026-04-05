import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface TranscriptSegment {
  id: string;
  text: string;
  confidence: number;
  timestamp: number;
  tags: string[];
}

export interface DistressEvent {
  score: number;
  timestamp: number;
  emotion?: string;
  vocalTone?: string;
}

export interface EvidenceItem {
  id: string;
  name: string;
  type: string;
  hash: string;
  timestamp: number;
}

export interface WitnessTestimony {
  id: string;
  name: string;
  relationship: string;
  statement: string;
  timestamp: number;
}

export interface Case {
  id: string;
  survivorName: string;
  caseTitle: string;
  status: 'Active' | 'Inactive' | 'Archived' | 'Draft';
  timestamp: number;
  transcript: TranscriptSegment[];
  distressHistory: DistressEvent[];
  evidence: EvidenceItem[];
  witnesses: WitnessTestimony[];
}

interface ChronaState {
  cases: Case[];
  activeCaseId: string | null;
  searchQuery: string;
  
  // Case Actions
  createCase: (data: Partial<Case>) => void;
  deleteCase: (id: string) => void;
  updateCaseStatus: (id: string, status: Case['status']) => void;
  setActiveCase: (id: string) => void;
  
  // Data Actions (Targeting Active Case)
  addTranscript: (seg: TranscriptSegment) => void;
  addDistressEvent: (event: DistressEvent) => void;
  addEvidence: (item: EvidenceItem) => void;
  addWitness: (witness: WitnessTestimony) => void;
  
  // UI Actions
  setSearchQuery: (q: string) => void;
}

export const useChronaStore = create<ChronaState>()(
  persist(
    (set) => ({
      cases: [],
      activeCaseId: null,
      searchQuery: '',
      
      createCase: (data) => set((state) => {
        const newCase: Case = {
          id: 'CH-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
          survivorName: data.survivorName || 'Unknown Survivor',
          caseTitle: data.caseTitle || 'Unfinished Brief',
          status: 'Active',
          timestamp: Date.now(),
          transcript: [],
          distressHistory: [],
          evidence: [],
          witnesses: [],
        };
        return { 
          cases: [...state.cases, newCase],
          activeCaseId: newCase.id
        };
      }),

      deleteCase: (id) => set((state) => ({
        cases: state.cases.filter(c => c.id !== id),
        activeCaseId: state.activeCaseId === id ? null : state.activeCaseId
      })),

      updateCaseStatus: (id, status) => set((state) => ({
        cases: state.cases.map(c => 
          c.id === id ? { ...c, status } : c
        )
      })),

      setActiveCase: (id) => set({ activeCaseId: id }),

      addTranscript: (seg) => set((state) => ({
        cases: state.cases.map(c => 
          c.id === state.activeCaseId 
            ? { ...c, transcript: [...c.transcript, seg] } 
            : c
        )
      })),
      
      addDistressEvent: (event) => set((state) => ({
        cases: state.cases.map(c => 
          c.id === state.activeCaseId 
            ? { ...c, distressHistory: [...c.distressHistory, event] } 
            : c
        )
      })),
      
      addEvidence: (item) => set((state) => ({
        cases: state.cases.map(c => 
          c.id === state.activeCaseId 
            ? { ...c, evidence: [...c.evidence, item] } 
            : c
        )
      })),
      
      addWitness: (witness) => set((state) => ({
        cases: state.cases.map(c => 
          c.id === state.activeCaseId 
            ? { ...c, witnesses: [...c.witnesses, witness] } 
            : c
        )
      })),

      setSearchQuery: (q) => set({ searchQuery: q }),
    }),
    {
      name: 'chrona-multi-case-storage',
    }
  )
);
