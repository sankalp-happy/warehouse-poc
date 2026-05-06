import React, { useState } from 'react';
import { Plus, Minus, Search, X, Camera } from 'lucide-react';

export default function TransactionsView({ inventory, addTransaction, session }) {
  const [activeForm, setActiveForm] = useState(null); // 'INCOMING' or 'DISPATCH'
  const [selectedItems, setSelectedItems] = useState([]); // { id, name, quantityChange, max }
  const [searchTerm, setSearchTerm] = useState('');
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState(null);

  const resetForm = () => {
    setActiveForm(null);
    setSelectedItems([]);
    setSearchTerm('');
    setNotes('');
    setPhoto(null);
  };

  const handleAddItem = (item) => {
    if (selectedItems.find(i => i.id === item.id)) return;
    setSelectedItems([...selectedItems, { 
      id: item.id, 
      name: item.name, 
      quantityChange: 1,
      max: activeForm === 'DISPATCH' ? item.quantity : Infinity
    }]);
    setSearchTerm('');
  };

  const updateItemQty = (id, val) => {
    setSelectedItems(prev => prev.map(item => {
      if (item.id === id) {
        if (val === '') {
          return { ...item, quantityChange: '' };
        }
        let validQty = parseInt(val, 10);
        if (isNaN(validQty)) return item;
        
        if (activeForm === 'DISPATCH') {
          validQty = Math.min(validQty, item.max);
        }
        return { ...item, quantityChange: validQty };
      }
      return item;
    }));
  };

  const removeItem = (id) => {
    setSelectedItems(prev => prev.filter(i => i.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) return alert("Add at least one item.");
    
    // Validate quantities
    const hasInvalidQty = selectedItems.some(i => !i.quantityChange || i.quantityChange < 1);
    if (hasInvalidQty) return alert("All items must have a quantity of 1 or more.");

    if (!photo) return alert("Photo proof is mandatory.");
    
    addTransaction(activeForm, selectedItems, notes, photo, session.username);
    resetForm();
    alert("Transaction completed successfully.");
  };

  if (!activeForm) {
    return (
      <div className="p-4 max-w-3xl mx-auto h-[80vh] flex flex-col justify-center gap-6">
        <button 
          onClick={() => setActiveForm('INCOMING')}
          className="brutal-btn p-8 flex flex-col items-center justify-center gap-4 bg-white hover:bg-black hover:text-white transition-colors"
        >
          <Plus size={48} strokeWidth={1} />
          <span className="text-xl font-bold uppercase tracking-widest">New Incoming</span>
        </button>
        <button 
          onClick={() => setActiveForm('DISPATCH')}
          className="brutal-btn p-8 flex flex-col items-center justify-center gap-4 bg-white hover:bg-black hover:text-white transition-colors"
        >
          <Minus size={48} strokeWidth={1} />
          <span className="text-xl font-bold uppercase tracking-widest">New Dispatch</span>
        </button>
      </div>
    );
  }

  const searchResults = searchTerm 
    ? inventory.filter(i => 
        (i.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
         i.id.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (activeForm === 'INCOMING' || i.quantity > 0)
      ).slice(0, 5)
    : [];

  return (
    <div className="pb-24">
      <header className="bg-black text-white p-4 sticky top-0 z-10 flex justify-between items-center">
        <h1 className="text-lg font-bold uppercase tracking-tight">
          {activeForm === 'INCOMING' ? 'Receive Goods' : 'Dispatch Goods'}
        </h1>
        <button onClick={resetForm} className="p-2 border border-white hover:bg-white hover:text-black transition-colors">
          <X size={16} />
        </button>
      </header>

      <main className="p-4 max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="brutal-border p-4 bg-white">
            <label className="block font-mono text-[10px] uppercase tracking-widest mb-2 font-bold">Add Items to Batch</label>
            <div className="relative mb-4">
              <input 
                type="text" 
                placeholder="Search inventory..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full brutal-input p-3 font-mono text-sm"
              />
              <Search className="absolute right-3 top-3 text-gray-400" size={16} />
              
              {searchTerm && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white brutal-border border-t-0 z-20 max-h-48 overflow-y-auto">
                  {searchResults.map(item => (
                    <div 
                      key={item.id} 
                      onClick={() => handleAddItem(item)}
                      className="p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer flex justify-between items-center"
                    >
                      <div className="truncate pr-4">
                        <div className="font-mono text-[9px] text-gray-500">{item.id}</div>
                        <div className="text-xs uppercase font-bold truncate">{item.name}</div>
                      </div>
                      <div className="font-mono text-[10px] whitespace-nowrap">
                        Stock: {item.quantity}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              {selectedItems.length === 0 ? (
                <div className="text-center p-4 border border-dashed border-gray-300 font-mono text-[10px] text-gray-400 uppercase tracking-widest">
                  Cart is empty
                </div>
              ) : (
                selectedItems.map(item => (
                  <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 border border-gray-200 bg-gray-50 gap-2">
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="text-xs font-bold uppercase truncate">{item.name}</div>
                      <div className="font-mono text-[9px] text-gray-500">{item.id}</div>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <input 
                        type="number" 
                        min="1"
                        max={item.max}
                        value={item.quantityChange}
                        onChange={(e) => updateItemQty(item.id, e.target.value)}
                        className="w-20 brutal-input p-2 font-mono text-sm text-center"
                      />
                      <span className="font-mono text-[9px] text-gray-500 mr-2 uppercase">PCS</span>
                      <button type="button" onClick={() => removeItem(item.id)} className="p-2 border border-black hover:bg-black hover:text-white">
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="brutal-border p-4 bg-white">
            <label className="block font-mono text-[10px] uppercase tracking-widest mb-2 font-bold">Details</label>
            <textarea 
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full brutal-input p-3 font-mono text-sm min-h-[80px]"
              placeholder={activeForm === 'INCOMING' ? 'Receiver name, truck details...' : 'Destination, dispatch info...'}
              required
            />
          </div>

          <div className="brutal-border p-4 bg-white">
            <label className="block font-mono text-[10px] uppercase tracking-widest mb-2 font-bold">Proof of Transaction *</label>
            <div className="relative">
              <input 
                type="file" 
                accept="image/*" 
                onChange={e => setPhoto(e.target.files[0])}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                required
              />
              <div className={`p-6 border-2 border-dashed flex flex-col items-center justify-center gap-2 ${photo ? 'border-black bg-black text-white' : 'border-gray-300 bg-gray-50 text-gray-500'}`}>
                <Camera size={24} />
                <span className="font-mono text-xs uppercase tracking-widest">
                  {photo ? photo.name : 'Tap to take/upload photo'}
                </span>
              </div>
            </div>
          </div>

          <button type="submit" className="w-full brutal-btn p-4 font-bold uppercase tracking-widest bg-black text-white hover:bg-white hover:text-black">
            Submit Transaction
          </button>
        </form>
      </main>
    </div>
  );
}
