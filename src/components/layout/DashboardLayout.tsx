import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Search, Users, Send, Settings, Sparkles, Navigation } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Toaster } from 'sonner';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Search, label: 'Analysis Results', path: '/results' },
  { icon: Users, label: 'Lead CRM', path: '/leads' },
  { icon: Send, label: 'Campaigns', path: '/campaigns' },
  { icon: Navigation, label: 'First 500 Plan', path: '/first-500', premium: true },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export default function DashboardLayout() {
  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <Toaster position="top-right" />
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-slate-200">
          <Sparkles className="w-6 h-6 text-indigo-600 mr-2" />
          <span className="font-bold text-xl tracking-tight text-slate-800">LeadFlow<span className="text-indigo-600">AI</span></span>
        </div>
        
        <div className="p-4 text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
          Powered by Upfrica
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )
              }
            >
              <div className="flex items-center">
                <item.icon className="w-5 h-5 mr-3 shrink-0" />
                {item.label}
              </div>
              {item.premium && (
                <span className="text-[10px] uppercase font-bold tracking-wider bg-gradient-to-r from-amber-200 to-amber-300 text-amber-900 px-1.5 py-0.5 rounded-sm">Pro</span>
              )}
            </NavLink>
          ))}
        </nav>
        
        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
              U
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-slate-700">Free Tier</p>
              <p className="text-xs text-slate-500">Upgrade to Pro</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:hidden">
          <div className="flex items-center">
            <Sparkles className="w-5 h-5 text-indigo-600 mr-2" />
            <span className="font-bold text-lg tracking-tight">LeadFlowAI</span>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
