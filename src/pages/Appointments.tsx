import React, { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Search } from 'lucide-react';

export const Appointments = () => {
  const { t } = useLanguage();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('appointments')
      .select('*, services(name)')
      .order('appointment_date', { ascending: false });
      
    if (data) setAppointments(data);
    setLoading(false);
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    // Optimistic UI update
    setAppointments(prev => prev.map(apt => apt.id === id ? { ...apt, status: newStatus } : apt));
    
    await supabase.from('appointments').update({ status: newStatus }).eq('id', id);
  };

  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = apt.full_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">{t('Appointments', 'የቀጠሮዎች መቆጣጠሪያ')}</h2>

      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder={t('Search by name...', 'በስም ፈልግ...')} 
            className="pl-10 pr-4 py-2 w-full border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">{t('All Status', 'ሁሉም')}</option>
          <option value="pending">{t('Pending', 'የሚጠባበቁ')}</option>
          <option value="confirmed">{t('Confirmed', 'የተረጋገጡ')}</option>
          <option value="completed">{t('Completed', 'ያለቁ')}</option>
          <option value="cancelled">{t('Cancelled', 'የተሰረዙ')}</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-semibold tracking-wider">
              <th className="p-4">{t('Patient', 'ታካሚ')}</th>
              <th className="p-4">{t('Service', 'አገልግሎት')}</th>
              <th className="p-4">{t('Date & Time', 'ቀን እና ሰዓት')}</th>
              <th className="p-4">{t('Contact', 'ስልክ/ኢሜል')}</th>
              <th className="p-4">{t('Status', 'ሁኔታ')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr><td colSpan={5} className="p-8 text-center text-slate-500">{t('Loading...', 'በመጫን ላይ...')}</td></tr>
            ) : filteredAppointments.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-slate-500">{t('No appointments found', 'ምንም ቀጠሮ አልተገኘም')}</td></tr>
            ) : (
              filteredAppointments.map(apt => (
                <tr key={apt.id} className="hover:bg-slate-50">
                  <td className="p-4 font-medium text-slate-800">{apt.full_name}</td>
                  <td className="p-4 text-slate-600">{apt.services?.name || 'N/A'}</td>
                  <td className="p-4 text-slate-600">
                    <div>{apt.appointment_date}</div>
                    <div className="text-sm text-slate-500">{apt.start_time?.substring(0,5)}</div>
                  </td>
                  <td className="p-4 text-slate-600">
                    <div>{apt.phone}</div>
                    <div className="text-sm text-slate-500">{apt.email}</div>
                  </td>
                  <td className="p-4">
                    <select
                      className={`text-sm font-medium rounded-full px-3 py-1 border-0 cursor-pointer focus:ring-2 focus:ring-sky-500
                        ${apt.status === 'pending' ? 'bg-amber-100 text-amber-800' : ''}
                        ${apt.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : ''}
                        ${apt.status === 'completed' ? 'bg-blue-100 text-blue-800' : ''}
                        ${apt.status === 'cancelled' ? 'bg-rose-100 text-rose-800' : ''}
                      `}
                      value={apt.status}
                      onChange={(e) => handleStatusChange(apt.id, e.target.value)}
                    >
                      <option value="pending">{t('Pending', 'የሚጠባበቅ')}</option>
                      <option value="confirmed">{t('Confirmed', 'የተረጋገጠ')}</option>
                      <option value="completed">{t('Completed', 'ያለቀ')}</option>
                      <option value="cancelled">{t('Cancelled', 'የተሰረዘ')}</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
