import React from 'react';
import { useAppStore } from '@/src/lib/store';
import { toast } from 'sonner';
import { Save, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';

export default function Settings() {
  const analyses = useAppStore((state) => state.analyses);
  const remaining = Math.max(0, 5 - analyses.length);

  const clearStorage = () => {
    if (window.confirm('Delete all saved leads and analyses? This cannot be undone.')) {
      localStorage.removeItem('leadflow-storage');
      window.location.reload();
    }
  };

  return (
    <div className="max-w-2xl space-y-6 animate-in fade-in duration-300 pb-20">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your account and app preferences.</p>
      </div>

      <div className="space-y-6">
        
        {/* Tier Info */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center">
              <Zap className="w-5 h-5 mr-2 text-amber-500" />
              Subscription
            </h3>
            <span className="px-3 py-1 bg-slate-100 text-slate-700 font-medium text-xs rounded-full uppercase tracking-wider">Free Tier</span>
          </div>
          <p className="text-sm text-slate-600 mb-6">
            You are currently on the Free Tier which allows up to 5 URL analyses per account.
            <br/><br/>
            <strong>Usage:</strong> {analyses.length} / 5 used ({remaining} remaining)
          </p>
          
          <button className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition">
            Upgrade to Pro
          </button>
        </div>

        {/* Security & Data */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-900 flex items-center mb-4">
            <ShieldCheck className="w-5 h-5 mr-2 text-emerald-500" />
            Data & Privacy
          </h3>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            LeadFlow AI operates respectfully entirely on public logic and LLM reasoning. All leads and analyses are stored locally in your browser's offline storage (PWA), ensuring your data remains yours unless you decide to sync it.
          </p>

          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-sm font-medium text-rose-600 flex items-center mb-2">
              <AlertTriangle className="w-4 h-4 mr-1.5" /> Danger Zone
            </h4>
            <p className="text-xs text-slate-500 mb-3 ml-5.5">Permanently delete all your local CRM data, cached analyses, and settings.</p>
            <button 
              onClick={clearStorage}
              className="ml-5.5 border border-rose-200 text-rose-600 hover:bg-rose-50 px-4 py-2 rounded-lg text-xs font-semibold transition"
            >
              Clear All Data
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
