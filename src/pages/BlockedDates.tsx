import React, { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Trash2 } from 'lucide-react';

export const BlockedDates = () => {
  const { t } = useLanguage();
  const [blockedDates, setBlockedDates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ blocked_date: '', reason: '' });

  useEffect(() => {
    fetchBlockedDates();
  }, []);

  const fetchBlockedDates = async () => {
    setLoading(true);
    const { data } = await supabase.from('blocked_dates').select('*').order('blocked_date', { ascending: true });
    if (data) setBlockedDates(data);
    setLoading(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.blocked_date) return;
    
    const { data } = await supabase.from('blocked_dates').insert([formData]).select();
    if (data) {
      setBlockedDates(prev => [...prev, data[0]].sort((a,b) => new Date(a.blocked_date).getTime() - new Date(b.blocked_date).getTime()));
      setFormData({ blocked_date: '', reason: '' });
    }
  };

  const handleDelete = async (id: string) => {
    setBlockedDates(prev => prev.filter(d => d.id !== id));
    await supabase.from('blocked_dates').delete().eq('id', id);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h2 className="text-2xl font-bold text-slate-800">{t('Blocked Dates', 'የተዘጉ ቀናት')}</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Add Form */}
        <div className="md:col-span-1">
          <form onSubmit={handleAdd} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-semibold text-slate-800 mb-4">{t('Block a Date', 'ቀን ዝጋ')}</h3>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t('Date', 'ቀን')}</label>
              <input 
                type="date" 
                required
                value={formData.blocked_date}
                onChange={e => setFormData({ ...formData, blocked_date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t('Reason (Optional)', 'ምክንያት (አማራጭ)')}</label>
              <input 
                type="text" 
                placeholder={t('e.g. National Holiday', 'ምሳሌ፡ በዓል')}
                value={formData.reason}
                onChange={e => setFormData({ ...formData, reason: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" 
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg font-medium transition"
            >
              {t('Add to Blocked Dates', 'ወደ ተዘጉ ቀናት ጨምር')}
            </button>
          </form>
        </div>

        {/* List */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-semibold text-slate-800">{t('Upcoming Blocked Dates', 'የሚመጡ የተዘጉ ቀናት')}</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {loading ? (
                <div className="p-8 text-center text-slate-500">{t('Loading...', 'በመጫን ላይ...')}</div>
              ) : blockedDates.length === 0 ? (
                <div className="p-8 text-center text-slate-500">{t('No blocked dates.', 'ምንም የተዘጋ ቀን የለም።')}</div>
              ) : (
                blockedDates.map(d => (
                  <div key={d.id} className="p-4 px-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div>
                      <p className="font-semibold text-slate-800">{d.blocked_date}</p>
                      <p className="text-sm text-slate-500">{d.reason || t('No reason provided', 'ምክንያት አልተገለጸም')}</p>
                    </div>
                    <button 
                      onClick={() => handleDelete(d.id)}
                      className="text-slate-400 hover:text-red-500 transition p-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow"
                      title={t('Remove', 'አጥፋ')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
