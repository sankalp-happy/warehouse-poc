import React, { useState } from 'react';
import { Camera, Edit2, Check, X } from 'lucide-react';

export default function LogsView({ logs, session, editTransaction, inventory }) {
  const [editingLog, setEditingLog] = useState(null);
  const [editItems, setEditItems] = useState([]);

  const startEdit = (log) => {
    setEditingLog(log.id);
    // Copy the original items so they can be modified
    setEditItems(log.items.map(item => ({ ...item })));
  };

  const cancelEdit = () => {
    setEditingLog(null);
    setEditItems([]);
  };

  const updateEditItemQty = (id, newQty) => {
    setEditItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, quantityChange: Math.max(1, newQty) };
      }
      return item;
    }));
  };

  const saveEdit = (logId) => {
    // Only superadmin can edit, and edits must be positive numbers
    editTransaction(logId, editItems, session.username);
    setEditingLog(null);
    setEditItems([]);
  };

  return (
    <div className="pb-24">
      <header className="bg-white brutal-border-b p-4 sticky top-0 z-10">
        <h1 className="text-xl font-bold uppercase tracking-tight">Audit Logs</h1>
        <p className="font-mono text-[10px] text-gray-500 uppercase tracking-widest mt-1">Immutable Transaction History</p>
      </header>

      <main className="p-4 max-w-3xl mx-auto mt-2 space-y-4">
        {logs.length === 0 ? (
          <div className="text-center p-12 brutal-border bg-white text-gray-400">
            <p className="font-mono text-xs uppercase tracking-widest">No Transactions</p>
          </div>
        ) : (
          logs.map(log => (
            <div key={log.id} className="brutal-border bg-white p-4">
              <div className="flex justify-between items-start mb-4 border-b border-gray-100 pb-3">
                <div>
                  <div className={`font-bold text-sm uppercase tracking-wider ${
                    log.type === 'INCOMING' ? 'text-green-700' : 
                    log.type === 'DISPATCH' ? 'text-red-700' : 'text-blue-700'
                  }`}>
                    {log.type}
                  </div>
                  <div className="font-mono text-[9px] text-gray-500 mt-1">
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xs uppercase font-bold">{log.user}</div>
                  <div className="font-mono text-[9px] text-gray-500 mt-1">ID: {log.id.slice(-6)}</div>
                </div>
              </div>

              {log.notes && (
                <div className="mb-4 font-mono text-xs bg-gray-50 p-2 border border-gray-200">
                  <span className="font-bold uppercase mr-2">Notes:</span> {log.notes}
                </div>
              )}

              <div className="space-y-2 mb-4">
                {log.type === 'EDIT' ? (
                  // Display edit log diff
                  log.items.map((item, idx) => {
                    const oldQty = log.oldItems.find(i => i.id === item.id)?.quantityChange || 0;
                    return (
                      <div key={idx} className="flex justify-between items-center text-xs font-mono border-b border-gray-100 pb-1">
                        <span className="truncate pr-2">{item.name}</span>
                        <span className="whitespace-nowrap">
                          <span className="line-through text-gray-400 mr-2">{oldQty}</span>
                          <span className="font-bold">{item.quantityChange} pcs</span>
                        </span>
                      </div>
                    );
                  })
                ) : (
                  // Display normal log items
                  log.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs font-mono border-b border-gray-100 pb-1">
                      <span className="truncate pr-2">{item.name}</span>
                      <span className="font-bold whitespace-nowrap">
                        {editingLog === log.id ? (
                          <input 
                            type="number" 
                            min="1"
                            value={editItems.find(i => i.id === item.id)?.quantityChange || 1}
                            onChange={(e) => updateEditItemQty(item.id, parseInt(e.target.value) || 1)}
                            className="w-16 p-1 border border-black text-center ml-2 inline-block"
                          />
                        ) : (
                          `${item.quantityChange} pcs`
                        )}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="flex justify-between items-center pt-2">
                <div className="flex items-center gap-1 text-gray-500">
                  {log.photo ? (
                    <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 border border-gray-200">
                      <Camera size={12} />
                      <span className="font-mono text-[9px] uppercase">Proof Attached</span>
                    </div>
                  ) : null}
                </div>

                {session.role === 'superadmin' && log.type !== 'EDIT' && (
                  editingLog === log.id ? (
                    <div className="flex gap-2">
                      <button onClick={cancelEdit} className="p-2 border border-black hover:bg-gray-100">
                        <X size={14} />
                      </button>
                      <button onClick={() => saveEdit(log.id)} className="p-2 border border-black bg-black text-white hover:bg-gray-800">
                        <Check size={14} />
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => startEdit(log)} className="flex items-center gap-1 px-3 py-1 border border-black hover:bg-black hover:text-white transition-colors">
                      <Edit2 size={12} />
                      <span className="font-mono text-[10px] uppercase font-bold">Edit</span>
                    </button>
                  )
                )}
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  );
}
