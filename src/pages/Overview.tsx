import React, { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Calendar, CalendarCheck, Clock, XCircle, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

export const Overview = () => {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0
  });
  const [recentAppointments, setRecentAppointments] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const [allRes, todayRes, recentRes] = await Promise.all([
        supabase.from('appointments').select('status', { count: 'exact' }),
        supabase.from('appointments').select('id', { count: 'exact' }).eq('appointment_date', today),
        supabase.from('appointments').select('id, full_name, appointment_date, start_time, status').order('created_at', { ascending: false }).limit(5)
      ]);

      if (allRes.data) {
        const counts = allRes.data.reduce((acc, curr) => {
          acc.total++;
          acc[curr.status as keyof typeof acc]++;
          return acc;
        }, { total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0 });

        setStats({
          ...counts,
          today: todayRes.count || 0
        });
      }

      if (recentRes.data) {
        setRecentAppointments(recentRes.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const statCards = [
    { title: t('Total', 'ጠቅላላ ቀጠሮዎች'), value: stats.total, icon: Calendar, color: 'text-sky-600', bg: 'bg-sky-100' },
    { title: t('Today', 'የዛሬ ቀጠሮዎች'), value: stats.today, icon: Clock, color: 'text-indigo-600', bg: 'bg-indigo-100' },
    { title: t('Pending', 'የሚጠባበቁ'), value: stats.pending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100' },
    { title: t('Confirmed', 'የተረጋገጡ'), value: stats.confirmed, icon: CalendarCheck, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { title: t('Completed', 'ያለቁ'), value: stats.completed, icon: CheckCircle, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: t('Cancelled', 'የተሰረዙ'), value: stats.cancelled, icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-100' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">{t('Overview', 'አጠቃላይ እይታ')}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className={`p-3 rounded-lg ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.title}</p>
              <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800">{t('Recent Activity', 'የቅርብ ጊዜ እንቅስቃሴዎች')}</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {recentAppointments.length === 0 ? (
            <div className="p-6 text-center text-slate-500">{t('No recent activity', 'ምንም የቅርብ ጊዜ እንቅስቃሴ የለም')}</div>
          ) : (
            recentAppointments.map((apt) => (
              <div key={apt.id} className="p-4 px-6 flex items-center justify-between hover:bg-slate-50">
                <div>
                  <p className="font-medium text-slate-800">{apt.full_name}</p>
                  <p className="text-sm text-slate-500">{apt.appointment_date} at {apt.start_time?.substring(0,5)}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize
                  ${apt.status === 'pending' ? 'bg-amber-100 text-amber-800' : ''}
                  ${apt.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : ''}
                  ${apt.status === 'completed' ? 'bg-blue-100 text-blue-800' : ''}
                  ${apt.status === 'cancelled' ? 'bg-rose-100 text-rose-800' : ''}
                `}>
                  {apt.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
