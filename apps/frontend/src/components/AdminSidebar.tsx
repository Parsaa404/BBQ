import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Flame, LogOut, Utensils, FolderOpen, Globe } from 'lucide-react';

interface AdminSidebarProps {
  userEmail?: string;
  activeTab: 'menu' | 'categories';
  onTabChange: (tab: 'menu' | 'categories') => void;
}

export default function AdminSidebar({ userEmail, activeTab, onTabChange }: AdminSidebarProps) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('bbq_admin_token');
    router.push('/admin/login');
  };

  return (
    <aside className="flex h-full w-64 flex-col border-r border-zinc-850 bg-zinc-950 p-5 shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-2 px-2 pb-6 border-b border-zinc-900">
        <Flame className="h-6 w-6 text-orange-500 fill-orange-500/10" />
        <span className="text-sm font-extrabold tracking-tight text-white uppercase">
          Smokey Admin
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 py-6">
        <button
          onClick={() => onTabChange('menu')}
          className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-xs font-bold transition-colors ${
            activeTab === 'menu'
              ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/10'
              : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
          }`}
        >
          <Utensils className="h-4.5 w-4.5" />
          Menu Items
        </button>

        <button
          onClick={() => onTabChange('categories')}
          className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-xs font-bold transition-colors ${
            activeTab === 'categories'
              ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/10'
              : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
          }`}
        >
          <FolderOpen className="h-4.5 w-4.5" />
          Categories
        </button>

        <div className="pt-4 border-t border-zinc-900 mt-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-xs font-bold text-zinc-400 hover:bg-zinc-900 hover:text-white transition-colors"
          >
            <Globe className="h-4.5 w-4.5" />
            Live Customer Menu
          </Link>
        </div>
      </nav>

      {/* User Session Details & Logout */}
      <div className="mt-auto border-t border-zinc-900 pt-4 px-2">
        {userEmail && (
          <div className="mb-3 truncate text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
            Signed in as:
            <p className="text-xs text-zinc-300 font-bold truncate mt-1 normal-case">{userEmail}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg bg-zinc-900 hover:bg-rose-500/10 border border-zinc-800 hover:border-rose-500/20 px-3.5 py-2 text-xs font-bold text-zinc-400 hover:text-rose-400 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
