import React, { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';

export const BusinessHours = () => {
  const { t } = useLanguage();
  const [hours, setHours] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const days = [
    t('Sunday', 'እሁድ'),
    t('Monday', 'ሰኞ'),
    t('Tuesday', 'ማክሰኞ'),
    t('Wednesday', 'ረቡዕ'),
    t('Thursday', 'ሀሙስ'),
    t('Friday', 'አርብ'),
    t('Saturday', 'ቅዳሜ')
  ];

  useEffect(() => {
    fetchHours();
  }, []);

  const fetchHours = async () => {
    setLoading(true);
    const { data } = await supabase.from('business_hours').select('*').order('weekday');
    if (data) setHours(data);
    setLoading(false);
  };

  const handleUpdate = async (id: string, field: string, value: any) => {
    setHours(prev => prev.map(h => h.id === id ? { ...h, [field]: value } : h));
    await supabase.from('business_hours').update({ [field]: value }).eq('id', id);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-2xl font-bold text-slate-800">{t('Business Hours', 'የስራ ሰዓታት')}</h2>
      
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <p className="text-sm text-slate-500">{t('Changes are saved automatically.', 'ለውጦች በራስ-ሰር ይቀመጣሉ።')}</p>
        </div>
        
        <div className="divide-y divide-slate-100">
          {loading ? (
            <div className="p-8 text-center text-slate-500">{t('Loading...', 'በመጫን ላይ...')}</div>
          ) : (
            hours.map(h => (
              <div key={h.id} className="p-4 px-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4 min-w-[150px]">
                  <button 
                    onClick={() => handleUpdate(h.id, 'is_open', !h.is_open)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 ${h.is_open ? 'bg-sky-600' : 'bg-slate-200'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${h.is_open ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                  <span className={`font-medium ${h.is_open ? 'text-slate-800' : 'text-slate-400'}`}>
                    {days[h.weekday]}
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <input 
                    type="time" 
                    value={h.start_time}
                    onChange={(e) => handleUpdate(h.id, 'start_time', e.target.value)}
                    disabled={!h.is_open}
                    className="border border-slate-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
                  />
                  <span className="text-slate-400">to</span>
                  <input 
                    type="time" 
                    value={h.end_time}
                    onChange={(e) => handleUpdate(h.id, 'end_time', e.target.value)}
                    disabled={!h.is_open}
                    className="border border-slate-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-sky-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
