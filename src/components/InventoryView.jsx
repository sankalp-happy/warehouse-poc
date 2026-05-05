import React, { useState, useMemo } from 'react';
import { Search, PackageX } from 'lucide-react';

export default function InventoryView({ inventory }) {
  const [searchTerm, setSearchTerm] = useState('');

  const displayItems = useMemo(() => {
    let filtered = inventory;
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      filtered = inventory.filter(item => 
        item.id.toLowerCase().includes(lowerSearch) || 
        item.name.toLowerCase().includes(lowerSearch)
      );
    }
    // Push zero stock to bottom
    return filtered.sort((a, b) => {
      if (a.quantity === 0 && b.quantity > 0) return 1;
      if (a.quantity > 0 && b.quantity === 0) return -1;
      return 0;
    });
  }, [inventory, searchTerm]);

  return (
    <div className="pb-24">
      <header className="bg-white brutal-border-b p-4 sticky top-0 z-10">
        <h1 className="text-xl font-bold uppercase tracking-tight mb-4">Live Inventory</h1>
        <div className="relative group">
          <input 
            type="text" 
            placeholder="Search ID or Description" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full brutal-input pl-10 pr-4 py-3 font-mono text-sm uppercase placeholder-gray-400"
          />
          <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
        </div>
      </header>

      <main className="p-4 max-w-3xl mx-auto mt-2">
        <div className="space-y-3">
          {displayItems.length === 0 ? (
            <div className="text-center p-12 brutal-border bg-white text-gray-400">
              <PackageX size={32} className="mx-auto mb-4" />
              <p className="font-mono text-xs uppercase tracking-widest">No Matches</p>
            </div>
          ) : (
            displayItems.map((item) => (
              <div 
                key={item.id} 
                className={`p-4 bg-white brutal-border flex flex-col transition-opacity
                  ${item.quantity === 0 ? 'opacity-50' : 'opacity-100'}
                `}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="text-[10px] font-mono text-gray-500 tracking-widest">{item.id}</div>
                  <div className={`px-2 py-0.5 border ${item.status === 'Available' ? 'border-black' : 'border-dashed border-gray-400'} font-mono text-[9px] uppercase tracking-widest`}>
                    {item.status}
                  </div>
                </div>
                
                <div className={`font-semibold uppercase tracking-tight text-sm mb-4 ${item.quantity === 0 ? 'line-through decoration-black decoration-1' : ''}`}>
                  {item.name}
                </div>
                
                <div className="flex justify-end items-baseline gap-2 border-t border-gray-100 pt-3">
                  <span className="font-mono font-medium text-2xl">{item.quantity}</span>
                  <span className="font-mono text-[10px] text-gray-500 uppercase tracking-widest">{item.uom}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
