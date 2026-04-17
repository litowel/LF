import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface DiscoveryPlan {
  platforms: string[];
  keywords: string[];
  communities: string[];
  strategies: string[];
}

export interface CustomerSegment {
  name: string;
  demographics: string;
  interests: string[];
  painPoints: string[];
  whereToFind: string;
}

export interface AnalysisResult {
  id: string;
  url: string;
  businessType: string;
  industry: string;
  valueProposition: string;
  segments: CustomerSegment[];
  discoveryPlan: DiscoveryPlan;
  createdAt: number;
}

export interface Lead {
  id: string;
  name: string;
  platform: string;
  interest: string;
  estimatedValue: string;
  status: 'new' | 'contacted' | 'converted';
  notes: string;
  analysisId?: string;
  createdAt: number;
}

export interface CampaignMessage {
  id: string;
  leadId: string;
  platform: string;
  content: string;
  status: 'draft' | 'sent';
  followUp?: {
    delayDays: number;
    content: string;
    status: 'pending' | 'sent';
  };
  createdAt: number;
}

export interface First500Plan {
  id: string;
  input: string;
  targetMarket: string;
  customerProfiles: { name: string; demographics: string; interests: string[]; painPoints: string[]; buyingTriggers: string[] }[];
  platforms: { platform: string; whyHere: string; targetingApproach: string }[];
  searchQueries: { platform: string; queries: string[]; negativeKeywords?: string[]; jargonVariations?: string[] }[];
  actionPlan: { steps: string[]; details: string };
  outreach: { type: string; strategy: string; template: string }[];
  content: { type: string; idea: string; format?: string; scriptOrOutline?: string; postingFrequency?: string }[];
  adCampaigns?: { platform: string; targetAudience: string; headline: string; adCopy: string }[];
  timePlan: { aggressive: string; balanced: string; relaxed: string };
  dailyGuidance: { task: string; checklist: string[] };
  createdAt: number;
}

interface AppState {
  analyses: AnalysisResult[];
  leads: Lead[];
  campaigns: CampaignMessage[];
  first500Plans: First500Plan[];
  addAnalysis: (analysis: Omit<AnalysisResult, 'id' | 'createdAt'>) => string;
  addLead: (lead: Omit<Lead, 'id' | 'createdAt'>) => string;
  updateLeadStatus: (id: string, status: Lead['status']) => void;
  updateLeadNotes: (id: string, notes: string) => void;
  addCampaignMessage: (message: Omit<CampaignMessage, 'id' | 'createdAt'>) => string;
  updateCampaignStatus: (id: string, status: CampaignMessage['status']) => void;
  updateCampaignFollowUp: (id: string, followUp: CampaignMessage['followUp']) => void;
  deleteLead: (id: string) => void;
  addFirst500Plan: (plan: Omit<First500Plan, 'id' | 'createdAt'>) => string;
  deleteFirst500Plan: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      analyses: [],
      leads: [],
      campaigns: [],
      first500Plans: [],

      addAnalysis: (analysisData) => {
        const id = crypto.randomUUID();
        const newAnalysis = { ...analysisData, id, createdAt: Date.now() };
        set((state) => ({ analyses: [newAnalysis, ...state.analyses] }));
        return id;
      },

      addLead: (leadData) => {
        const id = crypto.randomUUID();
        const newLead = { ...leadData, id, createdAt: Date.now() };
        set((state) => ({ leads: [newLead, ...state.leads] }));
        return id;
      },

      updateLeadStatus: (id, status) => {
        set((state) => ({
          leads: state.leads.map((l) => (l.id === id ? { ...l, status } : l)),
        }));
      },
      
      updateLeadNotes: (id, notes) => {
        set((state) => ({
          leads: state.leads.map((l) => (l.id === id ? { ...l, notes } : l)),
        }));
      },

      addCampaignMessage: (msgData) => {
        const id = crypto.randomUUID();
        const newMsg = { ...msgData, id, createdAt: Date.now() };
        set((state) => ({ campaigns: [newMsg, ...state.campaigns] }));
        return id;
      },

      updateCampaignStatus: (id, status) => {
        set((state) => ({
          campaigns: state.campaigns.map((c) =>
            c.id === id ? { ...c, status } : c
          ),
        }));
      },

      updateCampaignFollowUp: (id, followUp) => {
        set((state) => ({
          campaigns: state.campaigns.map((c) =>
            c.id === id ? { ...c, followUp } : c
          ),
        }));
      },

      deleteLead: (id) => {
        set((state) => ({
          leads: state.leads.filter((l) => l.id !== id),
          campaigns: state.campaigns.filter((c) => c.leadId !== id),
        }));
      },

      addFirst500Plan: (planData) => {
        const id = crypto.randomUUID();
        const newPlan = { ...planData, id, createdAt: Date.now() };
        set((state) => ({ first500Plans: [newPlan, ...state.first500Plans] }));
        return id;
      },

      deleteFirst500Plan: (id) => {
        set((state) => ({
          first500Plans: state.first500Plans.filter((p) => p.id !== id),
        }));
      },
    }),
    {
      name: 'leadflow-storage',
    }
  )
);
