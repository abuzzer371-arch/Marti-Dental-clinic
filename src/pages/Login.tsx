import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../contexts/LanguageContext';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { t, language, setLanguage } = useLanguage();
  const { user, isAdmin, loading: authLoading } = useAuth();

  if (authLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (user && isAdmin) return <Navigate to="/" replace />;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    
    // AuthContext will handle checking admin status
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="absolute top-4 right-4 space-x-2">
        <button 
          onClick={() => setLanguage('en')} 
          className={`px-3 py-1 rounded ${language === 'en' ? 'bg-sky-600 text-white' : 'bg-white text-slate-600'}`}
        >
          English
        </button>
        <button 
          onClick={() => setLanguage('am')} 
          className={`px-3 py-1 rounded ${language === 'am' ? 'bg-sky-600 text-white' : 'bg-white text-slate-600'}`}
        >
          አማርኛ
        </button>
      </div>
      
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-slate-200">
        <h2 className="text-2xl font-bold text-center text-sky-700 mb-2">
          {t('Admin Login', 'የአድሚን መግቢያ')}
        </h2>
        <p className="text-slate-500 text-center mb-6">
          {t('Please enter your credentials to access the dashboard.', 'እባክዎ ወደ ዳሽቦርዱ ለመግባት መረጃዎን ያስገቡ።')}
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('Email', 'ኢሜል')}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('Password', 'የይለፍ ቃል')}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              required
            />
          </div>

          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          {!error && !loading && user && !isAdmin && (
             <p className="text-red-500 text-sm mt-2">
               {t('Unauthorized', 'የአድሚን ፍቃድ የለዎትም')}
             </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sky-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-sky-700 transition disabled:opacity-50"
          >
            {loading ? t('Signing in...', 'በመግባት ላይ...') : t('Sign In', 'ግባ')}
          </button>
        </form>
      </div>
    </div>
  );
};
