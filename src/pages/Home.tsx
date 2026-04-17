import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2, Globe, TrendingUp, Target, ListChecks } from 'lucide-react';
import { useAppStore } from '@/src/lib/store';
import { geminiService } from '@/src/lib/gemini';
import { toast } from 'sonner';

export default function Home() {
  const [url, setUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const navigate = useNavigate();
  const addAnalysis = useAppStore((state) => state.addAnalysis);
  const analyses = useAppStore((state) => state.analyses);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    // Free tier limitation logic
    if (analyses.length >= 5) {
      toast.error('Free tier limit reached! You have used your 5 free analyses. Upgrade to Pro for unlimited access.', { duration: 5000 });
      return;
    }

    try {
      setIsAnalyzing(true);
      toast.info('Analyzing URL with Gemini AI...');
      
      const result = await geminiService.analyzeUrl(url);
      
      const id = addAnalysis({
        url,
        businessType: result.businessType || 'Unknown',
        industry: result.industry || 'Unknown',
        valueProposition: result.valueProposition || 'Unknown',
        segments: result.segments || [],
        discoveryPlan: result.discoveryPlan || { platforms: [], keywords: [], communities: [], strategies: [] }
      });
      
      toast.success('Analysis complete!');
      navigate(`/results`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to analyze URL. Please check your API key or try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center space-y-6">
        <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-2">
          <SparklesIcon className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">AI Customer Discovery</h1>
          <p className="text-slate-500 mt-2 max-w-lg mx-auto">
            Analyze any website, social profile, or product to instantly identify your target audience and where to find them.
          </p>
        </div>

        <form onSubmit={handleAnalyze} className="w-full max-w-2xl relative mt-4">
          <div className="relative flex items-center">
            <Globe className="absolute left-4 text-slate-400 w-5 h-5" />
            <input
              type="url"
              placeholder="https://example.com or TikTok profile URL..."
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full pl-12 pr-32 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-slate-900 placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={isAnalyzing || !url}
              className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center"
            >
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Analyze'}
            </button>
          </div>
          <p className="text-xs text-slate-400 text-left mt-3 ml-2 flex items-center">
            <ListChecks className="w-3 h-3 mr-1" />
            No intrusive scraping. We use public visible data and LLM reasoning.
          </p>
        </form>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <FeatureCard 
          icon={<Target />}
          title="Identify Customers"
          desc="AI breaks down exactly who is most likely to buy from the provided URL."
        />
        <FeatureCard 
          icon={<Search />}
          title="Discover Platforms"
          desc="Find out exactly which platforms, subreddits, and keywords to use."
        />
        <FeatureCard 
          icon={<TrendingUp />}
          title="Generate Outreach"
          desc="Create highly customized, non-spammy messages that actually convert."
        />
      </div>
      
      {analyses.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-semibold mb-4 text-slate-800">Recent Analyses</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {analyses.slice(0, 3).map((a) => (
              <div 
                key={a.id} 
                onClick={() => navigate('/results')}
                className="bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="text-sm font-medium text-slate-900 break-all truncate group-hover:text-indigo-600">
                  {a.url}
                </div>
                <div className="text-xs text-slate-500 mt-1">{a.businessType}</div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-semibold px-2 py-1 bg-indigo-50 text-indigo-700 rounded-md">
                    {a.segments.length} segments
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(a.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SparklesIcon(props: any) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="M5 3v4"/>
      <path d="M19 17v4"/>
      <path d="M3 5h4"/>
      <path d="M17 19h4"/>
    </svg>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center">
      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
        {React.cloneElement(icon as React.ReactElement, { className: 'w-6 h-6' })}
      </div>
      <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
    </div>
  );
}
