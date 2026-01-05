import React, { useState } from 'react';
import { StudyPlan, Language, Focus, View, Duration, TimeAvailability, ExperienceLevel, UserPreferences } from '../types';
import { TRANSLATIONS } from '../constants';

interface DashboardProps {
  activePlan: StudyPlan | null;
  plans: StudyPlan[];
  lang: Language;
  activityDates: string[];
  onViewChange: (view: View) => void;
  onQuickStart: (prefs: UserPreferences) => void;
  onSelectPlan: (planId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ activePlan, plans, lang, activityDates, onViewChange, onQuickStart, onSelectPlan }) => {
  const t = TRANSLATIONS[lang];
  const [isFullCalendarOpen, setIsFullCalendarOpen] = useState(false);

  const featuredPlans = [
    {
      title: lang === Language.PT_BR ? "Jornada da Paz" : "Journey of Peace",
      description: lang === Language.PT_BR ? "Vencendo a ansiedade em 7 dias." : "Overcoming anxiety in 7 days.",
      icon: "fa-dove",
      color: "bg-emerald-50 text-emerald-600",
      prefs: {
        language: lang,
        focus: Focus.ANXIETY_PEACE,
        duration: Duration.SEVEN_DAYS,
        time: TimeAvailability.TEN_MIN,
        experience: ExperienceLevel.BEGINNER
      }
    },
    {
      title: lang === Language.PT_BR ? "Fé Inabalável" : "Unshakable Faith",
      description: lang === Language.PT_BR ? "20 dias para fortalecer sua confiança." : "20 days to strengthen your trust.",
      icon: "fa-cross",
      color: "bg-blue-50 text-blue-600",
      prefs: {
        language: lang,
        focus: Focus.FAITH,
        duration: Duration.TWENTY_DAYS,
        time: TimeAvailability.TEN_MIN,
        experience: ExperienceLevel.INTERMEDIATE
      }
    },
    {
      title: lang === Language.PT_BR ? "Coração Grato" : "Grateful Heart",
      description: lang === Language.PT_BR ? "Prática diária de gratidão profunda." : "Daily practice of deep gratitude.",
      icon: "fa-hands-praying",
      color: "bg-amber-50 text-amber-600",
      prefs: {
        language: lang,
        focus: Focus.GRATITUDE,
        duration: Duration.SEVEN_DAYS,
        time: TimeAvailability.FIVE_MIN,
        experience: ExperienceLevel.BEGINNER
      }
    }
  ];

  // Logic for Weekly Scrolling Calendar
  const renderWeeklyScroll = () => {
    const today = new Date();
    const days = [];
    const weekDays = lang === Language.PT_BR ? ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Generate 7 days starting from 2 days ago
    for (let i = -2; i < 5; i++) {
      const date = new Date();
      date.setDate(today.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const isActive = activityDates.includes(dateStr);
      const isToday = i === 0;
      const dayNum = date.getDate();
      const dayName = weekDays[date.getDay()];

      days.push(
        <div key={i} className={`shrink-0 flex flex-col items-center gap-2 transition-all ${isToday ? 'scale-110 px-2' : 'opacity-80'}`}>
          <span className={`text-[9px] font-black uppercase tracking-widest ${isToday ? 'text-amber-600' : 'text-emerald-900/40'}`}>
            {dayName}
          </span>
          <div
            className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center text-sm font-black transition-all relative ${isActive
              ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
              : isToday
                ? 'border-2 border-emerald-500 bg-emerald-50 text-emerald-950'
                : 'bg-white border border-emerald-50 text-emerald-900/20'
              }`}
          >
            {isActive ? <i className="fa-solid fa-fire text-lg animate-pulse"></i> : dayNum}
            {isActive && isToday && (
              <div className="absolute -bottom-2 text-[8px] bg-emerald-600 text-white px-1.5 py-0.5 rounded-full font-bold">HOJE</div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="relative group">
        <div className="flex gap-4 overflow-x-auto pb-6 pt-2 no-scrollbar px-2 mask-linear-edges justify-between md:justify-start">
          {days}
        </div>
      </div>
    );
  };

  // Logic for Full Monthly Calendar Modal
  const renderFullCalendarModal = () => {
    if (!isFullCalendarOpen) return null;

    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const weekDaysShort = lang === Language.PT_BR ? ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const monthName = today.toLocaleString(lang, { month: 'long' });

    const gridDays = [];
    for (let i = 0; i < firstDay; i++) {
      gridDays.push(<div key={`pad-${i}`} className="aspect-square"></div>);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isActive = activityDates.includes(dateStr);
      const isToday = d === today.getDate();
      gridDays.push(
        <div
          key={d}
          className={`aspect-square rounded-2xl flex items-center justify-center text-xs font-black transition-all relative ${isActive
            ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
            : isToday
              ? 'border-2 border-emerald-500 text-emerald-950'
              : 'bg-emerald-50/50 text-emerald-900/20'
            }`}
        >
          {isActive ? <i className="fa-solid fa-fire"></i> : d}
        </div>
      );
    }

    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-[#061a14]/60 backdrop-blur-md animate-in fade-in duration-300">
        <div className="bg-white w-full max-w-md rounded-[3rem] p-8 shadow-2xl relative overflow-hidden animate-in zoom-in slide-in-from-bottom-10 duration-500">
          <div className="absolute top-0 right-0 p-8">
            <button onClick={() => setIsFullCalendarOpen(false)} className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-900 flex items-center justify-center hover:bg-emerald-100 transition-colors">
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div className="mb-8">
            <h4 className="text-3xl font-black serif italic text-emerald-950 capitalize">{monthName}</h4>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800/40 mt-1">{year}</p>
          </div>

          <div className="grid grid-cols-7 gap-3">
            {weekDaysShort.map(wd => (
              <div key={wd} className="text-center text-[10px] font-black text-emerald-800/20 uppercase pb-2">{wd}</div>
            ))}
            {gridDays}
          </div>

          <div className="mt-10 pt-8 border-t border-emerald-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-lg bg-amber-500 flex items-center justify-center text-[8px] text-white"><i className="fa-solid fa-fire"></i></div>
              <span className="text-[10px] font-black uppercase text-emerald-950/40 tracking-widest">Dias com Fé</span>
            </div>
            <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full">
              {activityDates.length} dias de fogo
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-4xl font-black text-emerald-950 serif italic tracking-tight leading-none">{t.dashboard.welcome}</h2>
          <p className="text-emerald-700/40 font-bold uppercase tracking-[0.25em] text-[10px] mt-3">{t.tagline}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsFullCalendarOpen(true)}
            className="w-12 h-12 rounded-2xl bg-white border border-emerald-50 flex items-center justify-center text-emerald-600 shadow-xl shadow-emerald-900/5 hover:bg-emerald-950 hover:text-white transition-all hover:scale-105 active:scale-95"
          >
            <i className="fa-solid fa-calendar-days"></i>
          </button>
        </div>
      </header>

      {/* WEEKLY SCROLLING CALENDAR */}
      <section className="animate-in fade-in duration-700 delay-200">
        <div className="flex items-center justify-between mb-4 px-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800/40">Sua Jornada Diária</h3>
          <div className="flex gap-1">
            <div className="w-4 h-1 bg-emerald-500 rounded-full"></div>
            <div className="w-1 h-1 bg-emerald-100 rounded-full"></div>
          </div>
        </div>
        {renderWeeklyScroll()}
      </section>

      {/* Active Study Section */}
      <section className="animate-in slide-in-from-bottom-6 duration-700 delay-300">
        <div className="flex items-center justify-between mb-6 px-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800/40">{t.dashboard.myPlan}</h3>
          {activePlan && (
            <button onClick={() => onViewChange('study')} className="text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-500 transition-colors">
              Retomar Estudo
            </button>
          )}
        </div>

        {/* Plans Carousel if multiple plans */}
        {plans.length > 1 && (
          <div className="flex gap-4 overflow-x-auto pb-6 mb-4 no-scrollbar px-2">
            {plans.map((p) => (
              <button
                key={p.id}
                onClick={() => onSelectPlan(p.id)}
                className={`shrink-0 p-4 rounded-[2rem] border transition-all flex items-center gap-3 ${activePlan?.id === p.id
                  ? 'bg-emerald-950 text-white border-emerald-950 shadow-xl'
                  : 'bg-white border-emerald-50 text-emerald-900/40 hover:border-emerald-200'
                  }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs ${activePlan?.id === p.id ? 'bg-emerald-800 text-emerald-400' : 'bg-emerald-50 text-emerald-600'}`}>
                  <i className="fa-solid fa-book-open"></i>
                </div>
                <div className="text-left">
                  <p className="text-xs font-black serif italic">{p.title}</p>
                </div>
              </button>
            ))}

            <button
              onClick={() => onViewChange('generator')}
              className="shrink-0 w-12 h-16 rounded-[1.5rem] border border-dashed border-emerald-200 bg-emerald-50/50 flex items-center justify-center text-emerald-400 hover:bg-emerald-100 hover:text-emerald-600 transition-colors"
            >
              <i className="fa-solid fa-plus"></i>
            </button>
          </div>
        )}

        {activePlan ? (
          <div
            onClick={() => onViewChange('study')}
            className="group cursor-pointer bg-white border border-emerald-50 p-6 md:p-8 rounded-[3rem] shadow-xl shadow-emerald-900/5 hover:shadow-2xl hover:shadow-emerald-900/10 transition-all flex flex-col md:flex-row md:items-center justify-between gap-8 border-l-4 border-l-emerald-500"
          >
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-emerald-950 text-emerald-400 rounded-3xl flex items-center justify-center text-2xl shrink-0 shadow-lg group-hover:scale-105 transition-transform">
                <i className="fa-solid fa-book-open-reader"></i>
              </div>
              <div>
                <h4 className="text-xl md:text-2xl font-black text-emerald-950 serif italic mb-1">{activePlan.title}</h4>
                <p className="text-[10px] font-black text-emerald-700/40 uppercase tracking-[0.2em]">{activePlan.preferences.focus} • {activePlan.days.length} {t.day}s</p>
                <div className="mt-5 flex items-center gap-6">
                  <div className="flex-1 h-1.5 w-32 md:w-48 bg-emerald-50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-1000 shadow-[0_0_12px_rgba(16,185,129,0.4)]"
                      style={{ width: `${(activePlan.completedDays.length / activePlan.days.length) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-black text-emerald-600 uppercase tracking-tighter">
                    {activePlan.completedDays.length} / {activePlan.days.length}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6 border-t md:border-t-0 pt-6 md:pt-0">
              <div className="text-right">
                <div className="text-3xl font-black text-emerald-950 italic">{Math.round((activePlan.completedDays.length / activePlan.days.length) * 100)}%</div>
              </div>
              <div className="w-12 h-12 bg-emerald-50 text-emerald-900 rounded-2xl flex items-center justify-center group-hover:bg-emerald-950 group-hover:text-emerald-400 transition-all group-hover:scale-110">
                <i className="fa-solid fa-chevron-right"></i>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white border-2 border-dashed border-emerald-100 p-12 rounded-[4rem] text-center shadow-inner">
            <div className="w-20 h-20 bg-emerald-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 shadow-sm text-emerald-600 text-2xl">
              <i className="fa-solid fa-seedling"></i>
            </div>
            <p className="text-emerald-900/60 font-bold mb-6 text-sm uppercase tracking-widest">{t.dashboard.noPlan}</p>
            <button
              onClick={() => onViewChange('generator')}
              className="bg-emerald-950 text-emerald-50 px-10 py-4 rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-emerald-900/40 hover:bg-emerald-900 transition-all hover:scale-105 active:scale-95"
            >
              {t.nav.generator}
            </button>
          </div>
        )}
      </section>

      {/* Recommended Section */}
      <section className="animate-in slide-in-from-bottom-8 duration-700 delay-400">
        <div className="flex items-center gap-4 mb-6 px-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-800/40 whitespace-nowrap">
            {lang === Language.PT_BR ? "Planos em Destaque" : "Featured Plans"}
          </h3>
          <div className="h-px w-full bg-emerald-100/30"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {featuredPlans.map((featured, idx) => (
            <button
              key={idx}
              onClick={() => onQuickStart(featured.prefs)}
              className="flex items-center gap-5 p-5 bg-white border border-emerald-50 rounded-[2.5rem] hover:border-emerald-200 hover:shadow-2xl hover:shadow-emerald-900/5 transition-all text-left group"
            >
              <div className={`w-14 h-14 rounded-[1.25rem] ${featured.color} flex items-center justify-center text-xl shrink-0 group-hover:scale-110 transition-transform`}>
                <i className={`fa-solid ${featured.icon}`}></i>
              </div>
              <div className="flex-1">
                <h4 className="font-black text-emerald-950 text-md serif italic leading-none">{featured.title}</h4>
                <p className="text-[10px] font-black uppercase text-emerald-700/30 tracking-widest mt-2">{featured.prefs.duration} Dias</p>
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-all text-emerald-300 pr-2">
                <i className="fa-solid fa-arrow-right-long"></i>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Bible AI Section */}
      <section
        onClick={() => onViewChange('chat')}
        className="bg-[#0c221a] text-emerald-50 p-8 md:p-10 rounded-[3.5rem] relative overflow-hidden group cursor-pointer shadow-2xl shadow-emerald-950/20 border border-emerald-900/30"
      >
        <div className="relative z-10 max-w-sm">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center text-lg shadow-lg">
              <i className="fa-solid fa-sparkles"></i>
            </div>
            <h3 className="text-2xl font-black serif italic tracking-tight">{t.chat.title}</h3>
          </div>
          <p className="text-emerald-200/50 text-xs md:text-sm leading-relaxed mb-6 font-medium">
            Tire dúvidas teológicas ou peça orações com seu mentor espiritual digital.
          </p>
          <span className="inline-flex items-center gap-3 text-emerald-400 text-[9px] font-black uppercase tracking-[0.3em] group-hover:gap-5 transition-all">
            Falar agora <i className="fa-solid fa-arrow-right"></i>
          </span>
        </div>
        <div className="absolute right-[-40px] top-[-40px] text-[200px] text-emerald-400 opacity-[0.03] rotate-12 group-hover:rotate-6 transition-transform duration-1000 select-none">
          <i className="fa-solid fa-scroll"></i>
        </div>
      </section>

      {/* Calendar Modal */}
      {renderFullCalendarModal()}
    </div>
  );
};

export default Dashboard;
