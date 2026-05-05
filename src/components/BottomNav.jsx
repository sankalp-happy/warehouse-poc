import React from 'react';
import { Package, PlusSquare, FileText, LogOut } from 'lucide-react';

export default function BottomNav({ activeTab, setActiveTab, userRole, onLogout }) {
  const tabs = [
    { id: 'inventory', label: 'Inventory', icon: Package, roles: ['superadmin', 'admin', 'viewer'] },
    { id: 'transactions', label: 'Actions', icon: PlusSquare, roles: ['superadmin', 'admin'] },
    { id: 'logs', label: 'Audit', icon: FileText, roles: ['superadmin', 'admin'] }
  ];

  const visibleTabs = tabs.filter(t => t.roles.includes(userRole));

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-black z-50">
      <div className="max-w-md mx-auto flex">
        {visibleTabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-4 flex flex-col items-center justify-center border-r-2 border-black last:border-r-0 transition-colors ${
                isActive ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              <Icon size={20} className="mb-1" strokeWidth={isActive ? 2.5 : 2} />
              <span className="font-mono text-[9px] uppercase tracking-widest">{tab.label}</span>
            </button>
          );
        })}
        <button
          onClick={onLogout}
          className="flex-1 py-4 flex flex-col items-center justify-center bg-white text-black hover:bg-gray-100 transition-colors"
        >
          <LogOut size={20} className="mb-1" />
          <span className="font-mono text-[9px] uppercase tracking-widest">Logout</span>
        </button>
      </div>
    </nav>
  );
}
