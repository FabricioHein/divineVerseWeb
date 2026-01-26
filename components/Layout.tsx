
import React from 'react';
import { Language, View } from '../types';
import { TRANSLATIONS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  lang: Language;
  currentView: View;
  onViewChange: (view: View) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, lang, currentView, onViewChange }) => {
  const t = TRANSLATIONS[lang];

  const navItems: { id: View; icon: string; label: string }[] = [
    { id: 'dashboard', icon: 'fa-house-chimney', label: t.nav.dashboard },
    { id: 'bible', icon: 'fa-book-bible', label: t.nav.bible },
    { id: 'chat', icon: 'fa-dove', label: t.nav.chat },
    { id: 'prayers', icon: 'fa-hands-praying', label: t.nav.prayers },
    { id: 'settings', icon: 'fa-sliders', label: t.nav.settings },
  ];

  const isChatView = currentView === 'chat';

  return (
    <div className="h-screen bg-[#dddddd] flex flex-col md:flex-row overflow-hidden">
      {/* Desktop Sidebar - Hidden on Chat View */}
      {!isChatView && (
        <aside className="hidden md:flex flex-col w-72 bg-[#061a14] text-emerald-50 h-screen sticky top-0 p-8 shadow-2xl z-50 transition-all duration-500">
          <div className="mb-12 px-2">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <i className="fa-solid fa-cross text-white"></i>
              </div>
              <h1 className="text-2xl font-bold serif italic tracking-tight">{t.appTitle}</h1>
            </div>
            <p className="text-[10px] text-emerald-400/60 font-bold uppercase tracking-[0.2em] leading-relaxed">{t.tagline}</p>
          </div>

          <nav className="flex-1 space-y-3">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${currentView === item.id
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.05)]'
                  : 'text-emerald-100/40 hover:text-emerald-100 hover:bg-white/5'
                  }`}
              >
                <i className={`fa-solid ${item.icon} w-5 text-lg transition-transform group-hover:scale-110`}></i>
                <span className="font-bold tracking-wide">{item.label}</span>
                {currentView === item.id && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
                )}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-8 border-t border-white/5 opacity-30 text-[9px] uppercase font-bold tracking-widest text-center">
            &copy; DivineVerse MMXXV
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative bg-[#F2F4F7] selection:bg-[#C5A059] selection:text-[#1A4D8C]">
        {/* Mobile Header - Hidden on Chat View */}
        {!isChatView && (
          <header
            className="md:hidden bg-white/80 backdrop-blur-2xl border-b border-emerald-100/10 px-6 py-5 flex items-center justify-between z-40 shadow-sm shrink-0"
            style={{ paddingTop: 'calc(1.25rem + env(safe-area-inset-top))' }}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-950 rounded-lg flex items-center justify-center shadow-md">
                <i className="fa-solid fa-cross text-white text-xs"></i>
              </div>
              <h1 className="text-xl font-black text-emerald-950 serif italic leading-none">{t.appTitle}</h1>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-100/50">
              <i className="fa-solid fa-bell text-emerald-800 text-sm"></i>
            </div>
          </header>
        )}

        <div className={`flex-1 overflow-y-auto w-full ${isChatView ? 'h-full bg-white' : 'max-w-5xl mx-auto p-5 md:p-10 lg:p-14 pb-32 md:pb-10'}`}>
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav - Hidden on Chat View */}
      {!isChatView && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50">
          <nav className="w-full bg-[#061a14] backdrop-blur-3xl border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
            <div className="flex justify-between items-center px-6 py-3">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  className={`relative flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all duration-300 ${currentView === item.id
                    ? 'text-emerald-400'
                    : 'text-emerald-100/40'
                    }`}
                >
                  <div className={`relative p-2 rounded-full transition-all duration-300 ${currentView === item.id ? 'bg-emerald-500/10' : ''}`}>
                    <i className={`fa-solid ${item.icon} text-lg transition-transform duration-300 ${currentView === item.id ? '-translate-y-1' : ''}`}></i>
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-tight transition-all duration-300 ${currentView === item.id ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 absolute bottom-0'}`}>
                    {item.label}
                  </span>
                  {currentView === item.id && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-1 bg-emerald-500 rounded-b-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                  )}
                </button>
              ))}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
};

export default Layout;
