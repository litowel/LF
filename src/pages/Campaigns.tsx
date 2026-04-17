import React, { useState, useEffect } from 'react';
import { useAppStore } from '@/src/lib/store';
import { geminiService } from '@/src/lib/gemini';
import { Send, Loader2, Copy, CheckCircle2, MessageSquareText, AlertCircle, Clock, CalendarClock } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

export default function Campaigns() {
  const [searchParams] = useSearchParams();
  const preselectedLeadId = searchParams.get('lead');

  const leads = useAppStore((state) => state.leads);
  const campaigns = useAppStore((state) => state.campaigns);
  const addCampaignMessage = useAppStore((state) => state.addCampaignMessage);
  const updateLeadStatus = useAppStore((state) => state.updateLeadStatus);
  const updateCampaignFollowUp = useAppStore((state) => state.updateCampaignFollowUp);

  const [selectedLead, setSelectedLead] = useState<string>(preselectedLeadId || '');
  const [businessProp, setBusinessProp] = useState('');
  const [goal, setGoal] = useState('Book a 15-minute call');
  
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Keep track of the currently "active" campaign message in this view
  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null);
  const activeCampaign = campaigns.find(c => c.id === activeCampaignId);
  const [generatedMsg, setGeneratedMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // Follow-up state
  const [isGeneratingFollowUp, setIsGeneratingFollowUp] = useState(false);
  const [followUpDays, setFollowUpDays] = useState<number>(3);
  const [followUpMsg, setFollowUpMsg] = useState('');
  const [copiedFollowUp, setCopiedFollowUp] = useState(false);

  // Auto-fill business proposition if available from last analysis
  const analyses = useAppStore(s => s.analyses);
  useEffect(() => {
    if (analyses.length > 0 && !businessProp) {
      setBusinessProp(analyses[0].valueProposition || '');
    }
  }, [analyses]);

  // Sync state if active campaign changes
  useEffect(() => {
    if (activeCampaign) {
      setGeneratedMsg(activeCampaign.content);
      if (activeCampaign.followUp) {
        setFollowUpMsg(activeCampaign.followUp.content);
        setFollowUpDays(activeCampaign.followUp.delayDays);
      } else {
        setFollowUpMsg('');
      }
    }
  }, [activeCampaign]);

  const handleGenerate = async () => {
    if (!selectedLead || !businessProp) {
      toast.error("Please select a lead and provide your value proposition.");
      return;
    }

    const lead = leads.find(l => l.id === selectedLead);
    if (!lead) return;

    try {
      setIsGenerating(true);
      toast.info('Generating personalized outreach...');
      
      const leadDetails = `Name: ${lead.name}, Interest: ${lead.interest}, Notes: ${lead.notes}`;
      const msg = await geminiService.generateOutreach(lead.platform, leadDetails, businessProp, goal);
      
      setGeneratedMsg(msg);
      // Reset follow up in UI
      setFollowUpMsg('');
      
      const newCampaignId = addCampaignMessage({
        leadId: lead.id,
        platform: lead.platform,
        content: msg,
        status: 'draft'
      });
      setActiveCampaignId(newCampaignId);
      
      toast.success('Message generated!');
    } catch (e) {
      console.error(e);
      toast.error('Failed to generate outreach. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateFollowUp = async () => {
    if (!selectedLead || !businessProp || !activeCampaignId || !generatedMsg) {
       toast.error("Generate an initial message first before scheduling a follow-up.");
       return;
    }

    const lead = leads.find(l => l.id === selectedLead);
    if (!lead) return;

    try {
      setIsGeneratingFollowUp(true);
      toast.info(`Generating ${followUpDays}-day smart follow-up...`);

      const leadDetails = `Name: ${lead.name}, Interest: ${lead.interest}, Notes: ${lead.notes}`;
      const msg = await geminiService.generateFollowUp(leadDetails, businessProp, generatedMsg, followUpDays);

      setFollowUpMsg(msg);
      updateCampaignFollowUp(activeCampaignId, {
         delayDays: followUpDays,
         content: msg,
         status: 'pending'
      });
      toast.success('Automated Follow-up Scheduled!');
    } catch (e) {
      console.error(e);
      toast.error('Failed to generate follow-up.');
    } finally {
      setIsGeneratingFollowUp(false);
    }
  };

  const handleCopy = () => {
    if (!generatedMsg) return;
    navigator.clipboard.writeText(generatedMsg);
    setCopied(true);
    toast.success('Copied to clipboard');
    
    // Mark lead as contacted
    if (selectedLead) {
      updateLeadStatus(selectedLead, 'contacted');
    }
    
    setTimeout(() => setCopied(false), 2000);
  };
  
  const handleCopyFollowUp = () => {
    if (!followUpMsg) return;
    navigator.clipboard.writeText(followUpMsg);
    setCopiedFollowUp(true);
    toast.success('Follow-up copied');
    setTimeout(() => setCopiedFollowUp(false), 2000);
  }

  return (
    <div className="max-w-5xl space-y-6 animate-in fade-in duration-300 pb-20">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Outreach Campaigns</h1>
        <p className="text-slate-500 text-sm mt-1">Generate personalized, non-spammy messages and schedule smart follow-ups.</p>
      </div>

      <div className="grid md:grid-cols-12 gap-6">
        {/* Left Col: Setup */}
        <div className="space-y-4 md:col-span-5">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">1. Select Lead</label>
              <select 
                value={selectedLead}
                onChange={(e) => {
                  setSelectedLead(e.target.value);
                  // Optional: find existing campaign for this lead to reactivate
                  const existing = campaigns.find(c => c.leadId === e.target.value);
                  if (existing) {
                    setActiveCampaignId(existing.id);
                  } else {
                    setActiveCampaignId(null);
                    setGeneratedMsg('');
                    setFollowUpMsg('');
                  }
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">-- Choose a lead --</option>
                {leads.map(l => (
                  <option key={l.id} value={l.id}>{l.name} ({l.platform})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">2. Your Value Proposition</label>
              <textarea 
                rows={3}
                value={businessProp}
                onChange={(e) => setBusinessProp(e.target.value)}
                placeholder="What exactly do you offer them? Why should they care?"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">3. Goal of Message</label>
              <select 
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Book a 15-minute call">Book a 15-minute call</option>
                <option value="Get permission to send a resource/link">Ask permission to send link/resource</option>
                <option value="Ask a qualifying open-ended question">Ask a qualifying question</option>
                <option value="Soft introduction, no hard pitch">Soft introduction (no pitch)</option>
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !selectedLead || !businessProp}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center mt-2 shadow-sm"
            >
              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <MessageSquareText className="w-5 h-5 mr-2" />}
              {isGenerating ? 'Drafting Message...' : 'Generate Initial Message'}
            </button>
          </div>
          
          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-amber-800 text-xs flex items-start leading-relaxed">
            <AlertCircle className="w-4 h-4 mr-2 shrink-0 mt-0.5" />
            <p>
              <strong>Best Practice:</strong> Personalization increases response rates by up to 3x. Always review the AI-generated message and tweak it to fit your voice before sending. Avoid mass-sending identical messages.
            </p>
          </div>
        </div>

        {/* Right Col: Output */}
        <div className="md:col-span-7 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden relative">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 flex items-center">
                <Send className="w-4 h-4 mr-2 text-indigo-500" />
                Initial Outreach Draft
              </h3>
              {generatedMsg && (
                <button 
                  onClick={handleCopy}
                  className="flex items-center text-xs font-medium text-slate-600 hover:text-indigo-600 transition tracking-wide bg-white px-2.5 py-1.5 rounded-md border border-slate-200 shadow-sm"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
                  {copied ? 'COPIED' : 'COPY TEXT'}
                </button>
              )}
            </div>
            
            <div className="p-5 flex-1 bg-white relative min-h-[220px]">
              {!generatedMsg ? (
                <div className="absolute inset-0 flex flex-col justify-center items-center text-slate-400 p-8 text-center">
                  <MessageSquareText className="w-10 h-10 mb-3 opacity-20" />
                  <p className="text-sm">Select a lead and generate to view your personalized draft here.</p>
                </div>
              ) : (
                <textarea
                  className="w-full h-full min-h-[180px] resize-none outline-none text-slate-700 text-sm leading-relaxed"
                  value={generatedMsg}
                  onChange={(e) => setGeneratedMsg(e.target.value)}
                />
              )}
            </div>
          </div>

          {/* Follow-up Section */}
          {generatedMsg && (
            <div className="bg-gradient-to-r from-slate-50 to-white rounded-xl border border-indigo-100 shadow-sm flex flex-col overflow-hidden relative">
              <div className="p-4 border-b border-indigo-50 bg-indigo-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center">
                  <CalendarClock className="w-4 h-4 mr-2 text-indigo-600" />
                  <h3 className="text-sm font-semibold text-slate-800">Automated Follow-up</h3>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Delay:</span>
                  <select 
                    value={followUpDays}
                    onChange={(e) => setFollowUpDays(Number(e.target.value))}
                    disabled={isGeneratingFollowUp}
                    className="bg-white border border-slate-200 rounded-md px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value={2}>2 Days</option>
                    <option value={3}>3 Days</option>
                    <option value={5}>5 Days</option>
                    <option value={7}>7 Days</option>
                    <option value={14}>14 Days</option>
                  </select>
                  <button 
                    onClick={handleGenerateFollowUp}
                    disabled={isGeneratingFollowUp}
                    className="ml-2 flex items-center bg-indigo-100 hover:bg-indigo-200 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
                  >
                     {isGeneratingFollowUp ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Clock className="w-3.5 h-3.5 mr-1.5" />}
                     {followUpMsg ? 'Regenerate' : 'Schedule Draft'}
                  </button>
                </div>
              </div>

              {followUpMsg && (
                <div className="p-5 flex-1 bg-white relative min-h-[160px] flex flex-col">
                   <div className="flex justify-between items-start mb-3">
                     <span className="inline-flex items-center bg-indigo-50 text-indigo-600 text-xs font-bold px-2.5 py-1 rounded-full border border-indigo-100">
                      Pending in {followUpDays} Days
                     </span>
                     <button 
                      onClick={handleCopyFollowUp}
                      className="flex items-center text-xs font-medium text-slate-600 hover:text-indigo-600 transition tracking-wide bg-white px-2.5 py-1.5 rounded-md border border-slate-200 shadow-sm"
                     >
                      {copiedFollowUp ? <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
                      {copiedFollowUp ? 'COPIED' : 'COPY TEXT'}
                     </button>
                   </div>
                   <textarea
                     className="w-full flex-1 min-h-[100px] resize-none outline-none text-slate-700 text-sm leading-relaxed"
                     value={followUpMsg}
                     onChange={(e) => setFollowUpMsg(e.target.value)}
                   />
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
