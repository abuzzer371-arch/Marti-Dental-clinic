import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { Calendar, Users, Settings, Clock, CalendarOff, Activity, LogOut } from 'lucide-react';

export const DashboardLayout = () => {
  const { t, language, setLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const navItems = [
    { to: "/", icon: Activity, label: t('Overview', 'አጠቃላይ እይታ') },
    { to: "/appointments", icon: Calendar, label: t('Appointments', 'የቀጠሮዎች መቆጣጠሪያ') },
    { to: "/services", icon: Users, label: t('Services', 'የአገልግሎቶች መቆጣጠሪያ') },
    { to: "/business-hours", icon: Clock, label: t('Business Hours', 'የስራ ሰዓታት') },
    { to: "/blocked-dates", icon: CalendarOff, label: t('Blocked Dates', 'የተዘጉ ቀናት') },
    { to: "/settings", icon: Settings, label: t('Settings', 'የክሊኒክ መቼቶች') },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-sky-700">Marti Dental</h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => 
                `flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${
                  isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-4">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setLanguage('en')}
              className={`flex-1 text-sm py-1 rounded-md transition-colors ${language === 'en' ? 'bg-white shadow-sm font-medium' : 'text-slate-500'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('am')}
              className={`flex-1 text-sm py-1 rounded-md transition-colors ${language === 'am' ? 'bg-white shadow-sm font-medium' : 'text-slate-500'}`}
            >
              አማ
            </button>
          </div>
          
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-slate-600 hover:text-red-600 w-full px-2 py-1 transition-colors font-medium"
          >
            <LogOut className="w-5 h-5" />
            {t('Logout', 'ውጣ')}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
