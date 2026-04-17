import React, { useState } from 'react';
import { useAppStore, Lead } from '@/src/lib/store';
import { UserPlus, Search, Edit2, Trash2, Mail, MoreVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '@/src/lib/utils';

export default function Leads() {
  const leads = useAppStore((state) => state.leads);
  const deleteLead = useAppStore((state) => state.deleteLead);
  const addLead = useAppStore((state) => state.addLead);
  const updateLeadStatus = useAppStore((state) => state.updateLeadStatus);
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'new' | 'contacted' | 'converted'>('all');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const filteredLeads = leads.filter(l => {
    const matchesSearch = l.name.toLowerCase().includes(searchTerm.toLowerCase()) || l.interest.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || l.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleDelete = (id: string) => {
    // A real app would use a proper confirmation dialog
    if (window.confirm('Are you sure you want to delete this lead?')) {
      deleteLead(id);
      toast.success('Lead deleted');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Lead CRM</h1>
          <p className="text-slate-500 text-sm mt-1">Manage and track your potential customers.</p>
        </div>
        <button 
          onClick={() => setIsAddOpen(!isAddOpen)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition flex items-center justify-center"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Add Manual Lead
        </button>
      </div>

      {isAddOpen && (
        <AddLeadForm onClose={() => setIsAddOpen(false)} onAdd={(lead) => {
          addLead(lead);
          setIsAddOpen(false);
          toast.success("Lead added successfully");
        }} />
      )}

      {/* Filters and Search */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search leads..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
        <div className="flex space-x-1 p-1 bg-slate-50 rounded-lg overflow-x-auto">
          {['all', 'new', 'contacted', 'converted'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "px-4 py-1.5 rounded-md text-sm font-medium capitalize whitespace-nowrap transition-colors",
                filter === f ? "bg-white text-slate-900 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden text-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <th className="px-6 py-4 font-medium">Lead Info</th>
                <th className="px-6 py-4 font-medium">Platform</th>
                <th className="px-6 py-4 font-medium">Interest/Niche</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No leads found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{lead.name}</div>
                      <div className="text-xs text-slate-500 mt-1 max-w-[200px] truncate">{lead.notes || 'No notes'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-1 rounded-md bg-slate-100 text-slate-600 text-xs border border-slate-200">
                        {lead.platform}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 truncate max-w-[150px]">
                      {lead.interest}
                    </td>
                    <td className="px-6 py-4">
                      <select 
                        value={lead.status}
                        onChange={(e) => updateLeadStatus(lead.id, e.target.value as any)}
                        className={cn(
                          "text-xs font-semibold rounded-full px-2.5 py-1 appearance-none cursor-pointer outline-none border",
                          lead.status === 'new' && "bg-blue-50 text-blue-700 border-blue-200",
                          lead.status === 'contacted' && "bg-amber-50 text-amber-700 border-amber-200",
                          lead.status === 'converted' && "bg-emerald-50 text-emerald-700 border-emerald-200",
                        )}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="converted">Converted</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end space-x-2">
                        <button 
                          title="Generate Outreach"
                          onClick={() => navigate(`/campaigns?lead=${lead.id}`)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md transition"
                        >
                          <Mail className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(lead.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-md transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AddLeadForm({ onClose, onAdd }: { onClose: () => void, onAdd: (l: Omit<Lead, 'id'|'createdAt'>) => void }) {
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState('');
  const [interest, setInterest] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !platform) return;
    onAdd({
      name,
      platform,
      interest,
      estimatedValue: 'Medium',
      status: 'new',
      notes
    });
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-6 animate-in slide-in-from-top-4">
      <h3 className="font-bold text-slate-800 mb-4">Add New Lead</h3>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Lead Name / Profile identifier</label>
          <input required value={name} onChange={e=>setName(e.target.value)} type="text" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. John Doe or @johndoes_x" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Platform (Where found?)</label>
          <input required value={platform} onChange={e=>setPlatform(e.target.value)} type="text" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. LinkedIn, Twitter, Reddit" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Interest / Niche</label>
          <input value={interest} onChange={e=>setInterest(e.target.value)} type="text" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. SaaS Founders" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-500 mb-1">Notes</label>
          <input value={notes} onChange={e=>setNotes(e.target.value)} type="text" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Any relevant details..." />
        </div>
        <div className="sm:col-span-2 flex justify-end space-x-2 mt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
          <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg">Save Lead</button>
        </div>
      </form>
    </div>
  );
}
