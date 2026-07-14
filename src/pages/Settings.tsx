import React, { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';

export const Settings = () => {
  const { t } = useLanguage();
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    const { data } = await supabase.from('clinic_settings').select('*').limit(1).single();
    if (data) setSettings(data);
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    
    if (settings && settings.id) {
      const { error } = await supabase.from('clinic_settings').update(settings).eq('id', settings.id);
      if (error) {
        setMessage(t('Error saving settings.', 'መቼቶችን በማስቀመጥ ላይ ስህተት ተፈጥሯል።'));
      } else {
        setMessage(t('Settings saved successfully.', 'መቼቶች በተሳካ ሁኔታ ተቀምጠዋል።'));
        setTimeout(() => setMessage(''), 3000);
      }
    }
    setSaving(false);
  };

  if (loading) return <div className="p-8 text-center text-slate-500">{t('Loading...', 'በመጫን ላይ...')}</div>;
  if (!settings) return <div className="p-8 text-center text-slate-500">{t('Settings not found.', 'መቼቶች አልተገኙም።')}</div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-bold text-slate-800">{t('Clinic Settings', 'የክሊኒክ መቼቶች')}</h2>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <form onSubmit={handleSave} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">{t('Clinic Name', 'የክሊኒክ ስም')}</label>
              <input 
                type="text" 
                required
                value={settings.clinic_name}
                onChange={e => setSettings({ ...settings, clinic_name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" 
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t('Email', 'ኢሜል')}</label>
              <input 
                type="email" 
                required
                value={settings.clinic_email}
                onChange={e => setSettings({ ...settings, clinic_email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t('Phone Number', 'ስልክ ቁጥር')}</label>
              <input 
                type="tel" 
                required
                value={settings.clinic_phone}
                onChange={e => setSettings({ ...settings, clinic_phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" 
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">{t('Address', 'አድራሻ')}</label>
              <textarea 
                required
                value={settings.clinic_address}
                onChange={e => setSettings({ ...settings, clinic_address: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" 
                rows={2}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t('Slot Interval (Minutes)', 'የቀጠሮ ልዩነት (ደቂቃ)')}</label>
              <input 
                type="number" 
                min="5" step="5"
                required
                value={settings.slot_interval_minutes}
                onChange={e => setSettings({ ...settings, slot_interval_minutes: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t('Booking Notice (Hours)', 'ቅድመ ማስጠንቀቂያ (ሰዓት)')}</label>
              <input 
                type="number" 
                min="0"
                required
                value={settings.booking_notice_hours}
                onChange={e => setSettings({ ...settings, booking_notice_hours: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" 
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-slate-200 mt-6">
            <span className={`text-sm ${message.includes('Error') || message.includes('ስህተት') ? 'text-red-500' : 'text-emerald-600'}`}>
              {message}
            </span>
            <button 
              type="submit" 
              disabled={saving}
              className="bg-sky-600 hover:bg-sky-700 text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-50"
            >
              {saving ? t('Saving...', 'በማስቀመጥ ላይ...') : t('Save Changes', 'ለውጦችን አስቀምጥ')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
