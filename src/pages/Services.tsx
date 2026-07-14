import React, { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Plus, Edit2 } from 'lucide-react';

export const Services = () => {
  const { t } = useLanguage();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration_minutes: 30,
    price: 0,
    is_active: true
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    const { data } = await supabase.from('services').select('*').order('created_at', { ascending: false });
    if (data) setServices(data);
    setLoading(false);
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    // Optimistic Update
    setServices(prev => prev.map(s => s.id === id ? { ...s, is_active: !currentStatus } : s));
    await supabase.from('services').update({ is_active: !currentStatus }).eq('id', id);
  };

  const openModal = (service: any = null) => {
    if (service) {
      setEditingService(service);
      setFormData({
        name: service.name,
        description: service.description || '',
        duration_minutes: service.duration_minutes || 30,
        price: service.price || 0,
        is_active: service.is_active
      });
    } else {
      setEditingService(null);
      setFormData({ name: '', description: '', duration_minutes: 30, price: 0, is_active: true });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingService) {
      const { data } = await supabase.from('services').update(formData).eq('id', editingService.id).select();
      if (data) setServices(prev => prev.map(s => s.id === editingService.id ? data[0] : s));
    } else {
      const { data } = await supabase.from('services').insert([formData]).select();
      if (data) setServices(prev => [data[0], ...prev]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">{t('Services', 'የአገልግሎቶች መቆጣጠሪያ')}</h2>
        <button 
          onClick={() => openModal()}
          className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          {t('Add Service', 'አዲስ አገልግሎት ጨምር')}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-semibold tracking-wider">
              <th className="p-4">{t('Service Name', 'የአገልግሎቱ ስም')}</th>
              <th className="p-4">{t('Duration', 'ቆይታ')}</th>
              <th className="p-4">{t('Price', 'ዋጋ')}</th>
              <th className="p-4">{t('Status', 'ሁኔታ')}</th>
              <th className="p-4 text-right">{t('Actions', 'ድርጊቶች')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr><td colSpan={5} className="p-8 text-center text-slate-500">{t('Loading...', 'በመጫን ላይ...')}</td></tr>
            ) : services.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-slate-500">{t('No services found', 'ምንም አገልግሎት አልተገኘም')}</td></tr>
            ) : (
              services.map(service => (
                <tr key={service.id} className="hover:bg-slate-50">
                  <td className="p-4">
                    <div className="font-medium text-slate-800">{service.name}</div>
                    <div className="text-sm text-slate-500 truncate max-w-xs">{service.description}</div>
                  </td>
                  <td className="p-4 text-slate-600">{service.duration_minutes} min</td>
                  <td className="p-4 text-slate-600">ETB {service.price}</td>
                  <td className="p-4">
                    <button 
                      onClick={() => handleToggleActive(service.id, service.is_active)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 ${service.is_active ? 'bg-sky-600' : 'bg-slate-200'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${service.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                    <span className="ml-2 text-sm text-slate-600">
                      {service.is_active ? t('Active', 'ገባሪ') : t('Inactive', 'የማይሰራ')}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => openModal(service)}
                      className="text-slate-400 hover:text-sky-600 transition p-2"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-800">
                {editingService ? t('Edit Service', 'አገልግሎት አስተካክል') : t('Add Service', 'አዲስ አገልግሎት ጨምር')}
              </h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('Name', 'ስም')}</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('Description', 'ማብራሪያ')}</label>
                <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" rows={3}></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('Duration (min)', 'ቆይታ (ደቂቃ)')}</label>
                  <input required type="number" min="0" value={formData.duration_minutes} onChange={e => setFormData({...formData, duration_minutes: parseInt(e.target.value)})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('Price (ETB)', 'ዋጋ')}</label>
                  <input required type="number" min="0" value={formData.price} onChange={e => setFormData({...formData, price: parseInt(e.target.value)})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none" />
                </div>
              </div>
              
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-200 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition">
                  {t('Cancel', 'ሰርዝ')}
                </button>
                <button type="submit" className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-medium transition">
                  {t('Save', 'አስቀምጥ')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
