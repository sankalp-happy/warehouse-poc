import React, { useState, useEffect } from 'react';
import { useInventory } from './utils/inventory';
import { getSession, logout } from './utils/auth';
import LoginView from './components/LoginView';
import InventoryView from './components/InventoryView';
import TransactionsView from './components/TransactionsView';
import LogsView from './components/LogsView';
import BottomNav from './components/BottomNav';
import { Loader2 } from 'lucide-react';

function App() {
  const { inventory, logs, loading, addTransaction, editTransaction } = useInventory();
  const [session, setSession] = useState(null);
  const [activeTab, setActiveTab] = useState('inventory');
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    const currentSession = getSession();
    if (currentSession) {
      setSession(currentSession);
    }
    setAuthChecking(false);
  }, []);

  const handleLogin = (newSession) => {
    setSession(newSession);
    setActiveTab('inventory');
  };

  const handleLogout = () => {
    logout();
    setSession(null);
  };

  if (loading || authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p className="font-mono text-xs uppercase tracking-wider">Loading System</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {activeTab === 'inventory' && <InventoryView inventory={inventory} />}
      
      {activeTab === 'transactions' && session.role !== 'viewer' && (
        <TransactionsView 
          inventory={inventory} 
          addTransaction={addTransaction} 
          session={session} 
        />
      )}
      
      {activeTab === 'logs' && session.role !== 'viewer' && (
        <LogsView 
          logs={logs} 
          session={session} 
          editTransaction={editTransaction} 
          inventory={inventory} 
        />
      )}

      <BottomNav 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userRole={session.role} 
        onLogout={handleLogout} 
      />
    </div>
  );
}

export default App;
