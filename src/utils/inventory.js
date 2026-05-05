import { useState, useEffect } from 'react';
import Papa from 'papaparse';

const INVENTORY_KEY = 'warehouse_inventory';
const LOGS_KEY = 'warehouse_logs';

export function useInventory() {
  const [inventory, setInventory] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      // Load inventory
      const storedInv = localStorage.getItem(INVENTORY_KEY);
      if (storedInv) {
        setInventory(JSON.parse(storedInv));
      } else {
        try {
          const response = await fetch('/material_serial_mappings.csv');
          const csvText = await response.text();
          
          Papa.parse(csvText, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
              const parsedData = results.data.map(item => ({
                id: item['Serial Number'],
                name: item['Material Description'],
                quantity: Math.floor(Math.random() * 21), // Random stock 0-20
                uom: 'Pieces',
                status: 'Available'
              })).filter(item => item.id && item.name); // basic validation
              
              localStorage.setItem(INVENTORY_KEY, JSON.stringify(parsedData));
              setInventory(parsedData);
            }
          });
        } catch (error) {
          console.error("Error loading CSV:", error);
        }
      }

      // Load logs
      const storedLogs = localStorage.getItem(LOGS_KEY);
      if (storedLogs) {
        setLogs(JSON.parse(storedLogs));
      } else {
        localStorage.setItem(LOGS_KEY, JSON.stringify([]));
        setLogs([]);
      }
      setLoading(false);
    };

    loadData();

    // Listen for cross-tab changes
    const handleStorage = (e) => {
      if (e.key === INVENTORY_KEY) {
        setInventory(JSON.parse(e.newValue));
      }
      if (e.key === LOGS_KEY) {
        setLogs(JSON.parse(e.newValue));
      }
    };
    
    // Listen for same-tab changes (custom event)
    const handleLocalUpdate = () => {
      const storedInv = localStorage.getItem(INVENTORY_KEY);
      if (storedInv) {
        setInventory(JSON.parse(storedInv));
      }
      const storedLogs = localStorage.getItem(LOGS_KEY);
      if (storedLogs) {
        setLogs(JSON.parse(storedLogs));
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('inventory_updated', handleLocalUpdate);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('inventory_updated', handleLocalUpdate);
    };
  }, []);

  const addTransaction = (type, items, notes, photo, user) => {
    // items is an array of { id, quantityChange, name }
    const timestamp = new Date().toISOString();
    
    setInventory(prev => {
      const updated = prev.map(invItem => {
        const changedItem = items.find(i => i.id === invItem.id);
        if (changedItem) {
          let newQty = invItem.quantity;
          if (type === 'INCOMING') newQty += changedItem.quantityChange;
          if (type === 'DISPATCH') newQty -= changedItem.quantityChange;
          return { ...invItem, quantity: Math.max(0, newQty) };
        }
        return invItem;
      });
      localStorage.setItem(INVENTORY_KEY, JSON.stringify(updated));
      return updated;
    });

    setLogs(prev => {
      const newLog = {
        id: Date.now().toString(),
        timestamp,
        type,
        user,
        items, // e.g. [{id, name, quantityChange}]
        notes,
        photo: photo ? '[PROOF_ATTACHED.jpg]' : null
      };
      const updatedLogs = [newLog, ...prev];
      localStorage.setItem(LOGS_KEY, JSON.stringify(updatedLogs));
      window.dispatchEvent(new Event('inventory_updated'));
      return updatedLogs;
    });
  };

  const editTransaction = (logId, updatedItems, user) => {
    // Superadmin edit
    const targetLog = logs.find(l => l.id === logId);
    if (!targetLog) return;
    
    // Reverse old changes and apply new ones
    setInventory(prev => {
      const updated = prev.map(invItem => {
        const oldItem = targetLog.items.find(i => i.id === invItem.id);
        const newItem = updatedItems.find(i => i.id === invItem.id);
        
        if (oldItem || newItem) {
          let currentQty = invItem.quantity;
          
          // Reverse old
          if (oldItem) {
            if (targetLog.type === 'INCOMING') currentQty -= oldItem.quantityChange;
            if (targetLog.type === 'DISPATCH') currentQty += oldItem.quantityChange;
          }
          
          // Apply new
          if (newItem) {
            if (targetLog.type === 'INCOMING') currentQty += newItem.quantityChange;
            if (targetLog.type === 'DISPATCH') currentQty -= newItem.quantityChange;
          }
          
          return { ...invItem, quantity: Math.max(0, currentQty) };
        }
        return invItem;
      });
      localStorage.setItem(INVENTORY_KEY, JSON.stringify(updated));
      return updated;
    });

    setLogs(prev => {
      const editLog = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        type: 'EDIT',
        user,
        refLogId: logId,
        oldItems: targetLog.items,
        items: updatedItems,
        notes: `Edited transaction ${logId}`
      };
      const updatedLogs = [editLog, ...prev];
      localStorage.setItem(LOGS_KEY, JSON.stringify(updatedLogs));
      window.dispatchEvent(new Event('inventory_updated'));
      return updatedLogs;
    });
  };

  return { inventory, logs, loading, addTransaction, editTransaction };
}
