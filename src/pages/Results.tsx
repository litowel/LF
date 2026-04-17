import React, { useState } from 'react';
import { useAppStore, AnalysisResult, CustomerSegment } from '@/src/lib/store';
import { useNavigate } from 'react-router-dom';
import { Target, Users, MapPin, Hash, PlusCircle, ArrowRight, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';

export default function Results() {
  const analyses = useAppStore((state) => state.analyses);
  const addLead = useAppStore((state) => state.addLead);
  const navigate = useNavigate();

  // Show the most recent analysis by default
  const latestAnalysis = analyses[0];

  if (!latestAnalysis) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
          <Target className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-semibold text-slate-900">No analyses yet</h2>
        <p className="text-slate-500 mt-2 max-w-md">Head over to the dashboard and analyze a URL to see your customer profiles here.</p>
        <button 
          onClick={() => navigate('/')}
          className="mt-6 text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  const handleSaveSegmentAsLead = (segment: CustomerSegment) => {
    addLead({
      name: `Ideal: ${segment.name}`,
      platform: segment.whereToFind.split(',')[0] || 'Unknown',
      interest: segment.interests[0] || 'General',
      estimatedValue: 'High',
      status: 'new',
      notes: `Target Demographics: ${segment.demographics}. Pain points: ${segment.painPoints.join(', ')}`,
      analysisId: latestAnalysis.id
    });
    toast.success('Lead template added to your CRM!');
    navigate('/leads');
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      {/* Header Info */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-indigo-600 font-semibold mb-2">
              <span className="bg-indigo-100 px-3 py-1 rounded-full text-xs uppercase tracking-wider">Analysis Complete</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 break-all">{latestAnalysis.url}</h1>
            <p className="text-slate-600 mt-2"><span className="font-medium text-slate-900">Business:</span> {latestAnalysis.businessType} &bull; {latestAnalysis.industry}</p>
          </div>
        </div>
        <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900 mb-1 flex items-center">
            <Lightbulb className="w-4 h-4 mr-2 text-amber-500" />
            Core Value Proposition
          </h3>
          <p className="text-slate-700 text-sm leading-relaxed">{latestAnalysis.valueProposition}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Segments */}
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Ideal Customer Profiles
          </h2>
          {latestAnalysis.segments.map((idx, i) => (
             <SegmentCard key={i} segment={idx} onSave={() => handleSaveSegmentAsLead(idx)} />
          ))}
        </div>

        {/* Discovery Plan */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Discovery Plan
          </h2>
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-6">
            
            <PlanSection title="Platforms to Target" icon={<MapPin className="w-4 h-4 text-indigo-500" />} items={latestAnalysis.discoveryPlan?.platforms || []} />
            
            <div className="h-px bg-slate-100 w-full" />
            
            <PlanSection title="Search Keywords" icon={<Hash className="w-4 h-4 text-emerald-500" />} items={latestAnalysis.discoveryPlan?.keywords || []} />
            
            <div className="h-px bg-slate-100 w-full" />
            
            <PlanSection title="Communities" icon={<Users className="w-4 h-4 text-blue-500" />} items={latestAnalysis.discoveryPlan?.communities || []} />

          </div>
        </div>
      </div>
    </div>
  );
}

const SegmentCard: React.FC<{ segment: CustomerSegment, onSave: () => void }> = ({ segment, onSave }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-indigo-200 transition-colors">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{segment.name}</h3>
          <p className="text-sm text-slate-500 mt-1">{segment.demographics}</p>
        </div>
        <button 
          onClick={onSave}
          className="text-xs font-semibold flex items-center text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors"
        >
          <PlusCircle className="w-3.5 h-3.5 mr-1" />
          Track as Lead
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <div>
          <h4 className="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-wider pb-1 mb-2">Interests</h4>
          <ul className="space-y-1">
            {segment.interests.map((int, i) => (
              <li key={i} className="text-sm text-slate-700 flex items-start">
                <span className="text-indigo-400 mr-2">•</span> {int}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-wider pb-1 mb-2">Pain Points</h4>
          <ul className="space-y-1">
            {segment.painPoints.map((pp, i) => (
              <li key={i} className="text-sm text-slate-700 flex items-start">
                <span className="text-rose-400 mr-2">•</span> {pp}
              </li>
            ))}
          </ul>
        </div>
      </div>
      
      <div className="mt-5 p-3 bg-slate-50 rounded-lg text-sm flex items-start border border-slate-100">
        <MapPin className="w-4 h-4 text-slate-400 mt-0.5 mr-2 shrink-0" />
        <span className="text-slate-600"><strong className="text-slate-800">Found on:</strong> {segment.whereToFind}</span>
      </div>
    </div>
  );
}

const PlanSection: React.FC<{ title: string, icon: React.ReactNode, items: string[] }> = ({ title, icon, items }) => {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold flex items-center text-slate-800 mb-3">
        {icon}
        <span className="ml-2">{title}</span>
      </h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <span key={i} className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs rounded-md border border-slate-200">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
