import React, { useState } from 'react';
import { useAppStore, First500Plan } from '@/src/lib/store';
import { useNavigate } from 'react-router-dom';
import { Rocket, Target, Crown, Navigation, Search, CheckCircle2, MessageSquareText, FileText, Loader2, User, Megaphone, Download } from 'lucide-react';
import { geminiService } from '@/src/lib/gemini';
import { toast } from 'sonner';

export default function First500() {
  const plans = useAppStore((state) => state.first500Plans).filter(p => p && p.customerProfiles && Array.isArray(p.customerProfiles)); // filter out corrupted plans
  const addFirst500Plan = useAppStore((state) => state.addFirst500Plan);
  const deleteFirst500Plan = useAppStore((state) => state.deleteFirst500Plan);

  const [input, setInput] = useState('');
  const [targetMarket, setTargetMarket] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'profiles'|'platforms'|'action'|'outreach'|'guidance'|'ads'>('profiles');

  const latestPlan = plans[0]; // For MVP purposes, we'll display the latest generated plan

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input) return;

    try {
      setIsGenerating(true);
      toast.info('Strategizing your First 500 roadmap... (this may take up to 20 seconds)');

      const result = await geminiService.generateFirst500Plan(input, targetMarket);
      
      addFirst500Plan({
        input,
        targetMarket,
        customerProfiles: result.customerProfiles || [],
        platforms: result.platforms || [],
        searchQueries: result.searchQueries || [],
        actionPlan: result.actionPlan || { steps: [], details: '' },
        outreach: result.outreach || [],
        content: result.content || [],
        adCampaigns: result.adCampaigns || [],
        timePlan: result.timePlan || { aggressive: '', balanced: '', relaxed: '' },
        dailyGuidance: result.dailyGuidance || { task: '', checklist: [] },
      });

      toast.success('Your First 500 roadmap is ready!');
      setActiveTab('profiles');
    } catch (e) {
      console.error(e);
      toast.error('Failed to generate roadmap. Please check API key or try a simpler prompt.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportMarkdown = () => {
    if (!latestPlan) return;
    
    let content = `# First 500 Customers Plan\n**Input/Business:** ${latestPlan.input}\n\n`;
    
    content += `## 1. Custom Ads & Paid Verification\n`;
    latestPlan.adCampaigns?.forEach(ad => {
      content += `### Platform: ${ad.platform}\n`;
      content += `- **Target Audience:** ${ad.targetAudience}\n`;
      content += `- **Headline:** ${ad.headline}\n`;
      content += `- **Ad Copy:** ${ad.adCopy}\n\n`;
    });

    content += `## 2. Customer Profiles\n`;
    latestPlan.customerProfiles?.forEach(p => {
      content += `### ${p.name}\n`;
      content += `- **Demographics:** ${p.demographics}\n`;
      content += `- **Interests:** ${p.interests.join(', ')}\n`;
      content += `- **Pain Points:** ${p.painPoints.join(', ')}\n`;
      content += `- **Buying Triggers:** ${p.buyingTriggers.join(', ')}\n\n`;
    });

    content += `## 3. Recommended Platforms\n`;
    latestPlan.platforms?.forEach(p => {
       content += `### ${p.platform}\n`;
       content += `- **Why They're Here:** ${p.whyHere}\n`;
       content += `- **Targeting:** ${p.targetingApproach}\n\n`;
    });

    content += `## 4. Search Queries\n`;
    latestPlan.searchQueries?.forEach(s => {
       content += `### ${s.platform}\n`;
       content += `- **Queries:** \n  - ${s.queries.join('\n  - ')}\n`;
       if (s.jargonVariations?.length) content += `- **Jargon:** ${s.jargonVariations.join(', ')}\n`;
       if (s.negativeKeywords?.length) content += `- **Negative Keywords:** ${s.negativeKeywords.join(', ')}\n`;
       content += `\n`;
    });

    content += `## 5. Execution Strategy\n`;
    content += `**Overview:** ${latestPlan.actionPlan?.details}\n`;
    latestPlan.actionPlan?.steps?.forEach((step, idx) => {
      content += `${idx + 1}. ${step}\n`;
    });
    content += `\n`;

    content += `## 6. Outreach Templates\n`;
    latestPlan.outreach?.forEach(o => {
      content += `### ${o.type}\n`;
      content += `- **Strategy:** ${o.strategy}\n`;
      content += `- **Template:** \n\n${o.template}\n\n`;
    });

    content += `## 7. Organic Content Ideas\n`;
    latestPlan.content?.forEach(c => {
      content += `### ${c.type}\n`;
      if (c.format) content += `- **Format:** ${c.format}\n`;
      if (c.postingFrequency) content += `- **Frequency:** ${c.postingFrequency}\n`;
      content += `- **Idea:** ${c.idea}\n`;
      if (c.scriptOrOutline) content += `- **Script/Outline:** \n${c.scriptOrOutline}\n`;
      content += `\n`;
    });

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `First-500-Roadmap-Export.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded Roadmap successfully!');
  };

  const tabs = [
    { id: 'profiles', label: 'Customer Profiles', icon: User },
    { id: 'platforms', label: 'Platforms & Search', icon: Search },
    { id: 'action', label: 'Execution Plan', icon: Target },
    { id: 'outreach', label: 'Outreach & Content', icon: FileText },
    { id: 'ads', label: 'Custom Adverts', icon: Megaphone },
    { id: 'guidance', label: 'Daily Guidance', icon: CheckCircle2 },
  ] as const;

  if (!latestPlan && !isGenerating) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500 max-w-3xl mx-auto">
        <div className="bg-gradient-to-br from-indigo-900 to-indigo-700 p-8 rounded-3xl text-center text-white relative overflow-hidden shadow-xl">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none" />
          <div className="relative z-10">
            <div className="inline-flex items-center space-x-2 bg-white/20 text-white backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
              <Crown className="w-3.5 h-3.5" />
              <span>Premium Resource</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">Find Your First 500 Customers.</h1>
            <p className="text-indigo-100 text-lg md:text-xl max-w-xl mx-auto mb-8 font-medium">
              We generate a hyper-specific, actionable, and manual roadmap to acquire your first 500 real users using organic growth.
            </p>
            
            <form onSubmit={handleGenerate} className="bg-white p-2 rounded-2xl flex flex-col md:flex-row gap-2 max-w-2xl mx-auto shadow-2xl">
              <input
                type="text"
                placeholder="What is your business, product, or URL?"
                required
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="text"
                placeholder="Target Market (Optional)"
                value={targetMarket}
                onChange={(e) => setTargetMarket(e.target.value)}
                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={!input}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 rounded-xl font-bold transition disabled:opacity-50 flex items-center justify-center md:py-0 py-3"
              >
                <Rocket className="w-5 h-5 mr-2" /> Start
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center animate-in fade-in">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-slate-900">Masterminding the Plan...</h2>
        <p className="text-slate-500 mt-2 max-w-sm">Generating customer segments, search templates, action checklists, and outreach copy.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      {/* Header Info */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <div className="inline-flex items-center space-x-1.5 bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide mb-3">
            <Crown className="w-3.5 h-3.5" />
            <span>Premium Plan</span>
          </div>
          <h1 className="text-2xl font-bold">First 500 Roadmap</h1>
          <p className="text-indigo-100 mt-1">For: <span className="font-semibold text-white">{latestPlan.input}</span></p>
        </div>
        <div className="flex items-center gap-3 self-start md:self-auto flex-wrap">
          <button 
            onClick={handleExportMarkdown}
            className="flex items-center text-sm font-medium bg-indigo-500/30 hover:bg-indigo-500/50 text-white border border-indigo-400/50 px-4 py-2 rounded-lg transition"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Plan
          </button>
          <button 
            onClick={() => { setInput(''); setIsGenerating(false); deleteFirst500Plan(latestPlan.id); }}
            className="text-sm font-medium bg-white text-indigo-700 hover:bg-indigo-50 px-4 py-2 rounded-lg transition"
          >
            New Roadmap
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto space-x-2 border-b border-slate-200 pb-px hide-scrollbar">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${activeTab === tab.id ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <tab.icon className={`w-4 h-4 mr-2 ${activeTab === tab.id ? 'text-indigo-600' : 'text-slate-400'}`} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        
        {/* Customer Profiles Tab */}
        {activeTab === 'profiles' && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-900">Define Your Target (3-5 Segments)</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {latestPlan.customerProfiles.map((profile, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500" />
                  <h3 className="text-xl font-bold text-slate-900 mb-1 ml-4">{profile.name}</h3>
                  <p className="text-sm text-slate-500 mb-4 ml-4">{profile.demographics}</p>
                  
                  <div className="space-y-4 ml-4">
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Primary Pain Points</h4>
                      <ul className="space-y-1.5">
                        {profile.painPoints?.map((pp, idx) => (
                          <li key={idx} className="text-sm text-slate-700 flex items-start"><span className="text-rose-400 mr-2 mt-0.5">•</span> {pp}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Buying Triggers</h4>
                      <ul className="space-y-1.5">
                        {profile.buyingTriggers?.map((trig, idx) => (
                          <li key={idx} className="text-sm text-slate-700 flex items-start"><span className="text-emerald-500 mr-2 mt-0.5">•</span> {trig}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Platforms and Search Tab */}
        {activeTab === 'platforms' && (
          <div className="space-y-8">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Where to find them & How to search</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              {latestPlan.platforms?.map((platform, i) => {
                const queries = latestPlan.searchQueries?.find(q => q.platform.toLowerCase() === platform.platform.toLowerCase())?.queries || [];
                return (
                  <div key={i} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                    <div className="p-5 border-b border-slate-100 bg-slate-50">
                      <h3 className="font-bold text-slate-900 text-lg flex items-center">
                        <Search className="w-5 h-5 mr-2 text-indigo-500" />
                        {platform.platform}
                      </h3>
                      <p className="text-sm text-slate-600 mt-2"><strong className="text-slate-800">Why Here:</strong> {platform.whyHere}</p>
                      <p className="text-sm text-slate-600 mt-2"><strong className="text-slate-800">Targeting Approach:</strong> {platform.targetingApproach}</p>
                    </div>
                    <div className="p-5 bg-white flex-1">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Copy-Paste Search Queries</h4>
                      <div className="flex flex-col gap-2">
                        {queries.map((q, idx) => (
                          <div key={idx} className="text-sm font-mono bg-slate-100 text-slate-700 p-2 rounded-lg border border-slate-200 break-words hover:border-indigo-300 transition cursor-pointer select-all">
                            {q}
                          </div>
                        ))}
                      </div>

                      {(latestPlan.searchQueries?.find(q => q.platform.toLowerCase() === platform.platform.toLowerCase())?.jargonVariations?.length ?? 0) > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Industry Jargon & Trends</h4>
                          <div className="flex flex-wrap gap-2">
                            {latestPlan.searchQueries?.find(q => q.platform.toLowerCase() === platform.platform.toLowerCase())?.jargonVariations?.map((j, idx) => (
                              <span key={idx} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md border border-indigo-100">{j}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {(latestPlan.searchQueries?.find(q => q.platform.toLowerCase() === platform.platform.toLowerCase())?.negativeKeywords?.length ?? 0) > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Negative Keywords (Filter Out)</h4>
                          <div className="flex flex-wrap gap-2">
                            {latestPlan.searchQueries?.find(q => q.platform.toLowerCase() === platform.platform.toLowerCase())?.negativeKeywords?.map((n, idx) => (
                              <span key={idx} className="text-xs bg-rose-50 text-rose-700 px-2 py-1 rounded-md border border-rose-100 flex items-center">- {n.replace('-', '')}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Action Plan Tab */}
        {activeTab === 'action' && (
          <div className="space-y-8">
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 flex items-center mb-4">
                <Navigation className="w-5 h-5 mr-2" />
                Step-by-Step Manual System
              </h2>
              <p className="text-slate-700 mb-6 bg-indigo-50 p-4 rounded-xl border border-indigo-100">{latestPlan.actionPlan?.details}</p>
              
              <div className="space-y-4">
                {latestPlan.actionPlan?.steps?.map((step, i) => (
                  <div key={i} className="flex">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                      {i + 1}
                    </div>
                    <div className="ml-4 pt-1">
                      <p className="text-slate-800 font-medium">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
               <h2 className="text-lg font-bold text-slate-900 mb-4">Time to 500 Customers</h2>
               <div className="grid sm:grid-cols-3 gap-6">
                  <div className="p-4 rounded-xl border-2 border-rose-100 bg-rose-50/50">
                    <h3 className="font-bold text-rose-800 mb-2">Aggressive (7 days)</h3>
                    <p className="text-sm text-slate-700">{latestPlan.timePlan?.aggressive}</p>
                  </div>
                  <div className="p-4 rounded-xl border-2 border-indigo-100 bg-indigo-50/50">
                    <h3 className="font-bold text-indigo-800 mb-2">Balanced (14 days)</h3>
                    <p className="text-sm text-slate-700">{latestPlan.timePlan?.balanced}</p>
                  </div>
                  <div className="p-4 rounded-xl border-2 border-emerald-100 bg-emerald-50/50">
                    <h3 className="font-bold text-emerald-800 mb-2">Relaxed (30 days)</h3>
                    <p className="text-sm text-slate-700">{latestPlan.timePlan?.relaxed}</p>
                  </div>
               </div>
            </div>

          </div>
        )}

        {/* Outreach & Content Tab */}
        {activeTab === 'outreach' && (
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900 flex items-center">
                <MessageSquareText className="w-5 h-5 mr-2" />
                Proven Outreach Templates
              </h2>
              {latestPlan.outreach?.map((out, i) => (
                <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="font-bold text-slate-900 text-sm mb-1">{out.type}</h3>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">{out.strategy}</p>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm font-medium text-slate-700 whitespace-pre-wrap select-all focus:outline-indigo-500" tabIndex={0}>
                    {out.template}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900 flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Organic Content Ideas
              </h2>
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <ul className="divide-y divide-slate-100">
                  {latestPlan.content?.map((content, i) => (
                    <li key={i} className="p-5 hover:bg-slate-50 transition flex flex-col space-y-3">
                      <div>
                        <h4 className="font-bold text-slate-900 mb-1">{content.type}</h4>
                        <p className="text-sm text-slate-600">{content.idea}</p>
                      </div>
                      
                      {content.format && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md border border-emerald-100 font-medium">Format: {content.format}</span>
                          {content.postingFrequency && (
                            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md border border-slate-200">{content.postingFrequency}</span>
                          )}
                        </div>
                      )}

                      {content.scriptOrOutline && (
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 mt-2">
                          <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Detailed Outline / Script</h5>
                          <p className="text-sm text-slate-700 whitespace-pre-wrap font-medium">{content.scriptOrOutline}</p>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Daily Guidance Tab */}
        {activeTab === 'guidance' && (
          <div className="max-w-2xl">
            <div className="bg-gradient-to-b from-indigo-50/50 to-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500" />
               <h2 className="text-2xl font-bold text-slate-900 mb-2">What should I do today?</h2>
               <p className="text-indigo-700 font-medium mb-8 p-4 bg-indigo-50 rounded-xl">{latestPlan.dailyGuidance?.task}</p>

               <div className="space-y-3">
                 <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Daily Checklist</h3>
                 {latestPlan.dailyGuidance?.checklist?.map((item, i) => (
                   <label key={i} className="flex items-start p-4 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-indigo-400 hover:shadow-md transition group">
                     <div className="mt-0.5 flex-shrink-0 w-5 h-5 rounded border border-slate-300 flex items-center justify-center group-hover:border-indigo-500 bg-slate-50">
                       <CheckCircle2 className="w-4 h-4 text-transparent group-active:text-indigo-500" />
                     </div>
                     <span className="ml-3 text-sm font-medium text-slate-700">{item}</span>
                   </label>
                 ))}
               </div>
            </div>
          </div>
        )}

        {/* Ads Tab */}
        {activeTab === 'ads' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Custom Adverts & Paid Scalability</h2>
            <p className="text-slate-500 max-w-2xl">Use these AI-generated ad frameworks to set up and launch automated traffic campaigns on external platforms (Google Ads, Meta Ads). Expand your organic reach.</p>
            
            <div className="grid md:grid-cols-2 gap-6 mt-6">
              {latestPlan.adCampaigns?.map((ad, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-50 text-orange-700 border border-orange-100">
                      {ad.platform}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Target Audience</h4>
                    <p className="text-sm font-semibold text-slate-700">{ad.targetAudience}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Headline</h4>
                    <p className="text-lg font-bold text-slate-900 leading-tight">{ad.headline}</p>
                  </div>

                  <div className="flex-1 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Ad Copy</h4>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{ad.adCopy}</p>
                  </div>

                  <button 
                    onClick={() => {
                        toast.success(`Mock: Send to ${ad.platform} Ads Manager`);
                        // Simulation of export placeholder
                        const csvContent = "data:text/csv;charset=utf-8," + `Platform,Headline,Copy,Audience\n"${ad.platform}","${ad.headline}","${ad.adCopy}","${ad.targetAudience}"`;
                        const encodedUri = encodeURI(csvContent);
                        const link = document.createElement("a");
                        link.setAttribute("href", encodedUri);
                        link.setAttribute("download", `${ad.platform}-creative-export.csv`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                    }}
                    className="w-full flex items-center justify-center bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-lg transition"
                  >
                    <Download className="w-4 h-4 mr-2" /> Download Ad Creative CSV
                  </button>
                </div>
              ))}
              
              {(!latestPlan.adCampaigns || latestPlan.adCampaigns.length === 0) && (
                 <div className="md:col-span-2 bg-slate-50 border border-dashed border-slate-300 p-8 rounded-2xl text-center text-slate-500">
                   <Megaphone className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                   <p>No ad campaigns were generated for this run. Try generating a new roadmap.</p>
                 </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
