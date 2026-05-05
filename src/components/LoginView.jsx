import React, { useState } from 'react';
import { login } from '../utils/auth';

export default function LoginView({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const session = login(username, password);
    if (session) {
      onLogin(session);
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-white text-black">
      <div className="max-w-sm w-full p-8 brutal-border">
        <h1 className="text-2xl font-bold tracking-tight uppercase mb-2">System Login</h1>
        <p className="font-mono text-[10px] text-gray-500 uppercase tracking-widest mb-8">Authentication Required</p>
        
        {error && (
          <div className="bg-black text-white p-3 mb-6 font-mono text-xs uppercase tracking-wide">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-xs uppercase tracking-widest mb-2">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full brutal-input p-3 font-mono text-sm"
              placeholder="admin"
              required
            />
          </div>
          
          <div>
            <label className="block font-mono text-xs uppercase tracking-widest mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full brutal-input p-3 font-mono text-sm"
              placeholder="password"
              required
            />
          </div>

          <button type="submit" className="w-full brutal-btn p-4 mt-4 font-bold uppercase tracking-wide">
            Login
          </button>
        </form>

        <div className="mt-8 pt-4 border-t border-gray-200">
          <p className="font-mono text-[9px] text-gray-400 uppercase tracking-widest leading-loose">
            Test Accounts:<br/>
            superadmin / password<br/>
            admin / password<br/>
            viewer / password
          </p>
        </div>
      </div>
    </div>
  );
}
