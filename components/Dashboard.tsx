import React, { useState } from 'react';
import { StudyPlan, Language, Focus, View, Duration, TimeAvailability, ExperienceLevel, UserPreferences } from '../types';
import { TRANSLATIONS } from '../constants';
import FeatureLockOverlay from './FeatureLockOverlay';
import BibleHook from './BibleHook';

interface DashboardProps {
  activePlan: StudyPlan | null;
  plans: StudyPlan[];
  lang: Language;
  activityDates: string[];
  onViewChange: (view: View) => void;
  onQuickStart: (prefs: UserPreferences) => void;
  onSelectPlan: (planId: string) => void;
  isFeatureLocked?: boolean;
  onUnlockFeature?: () => void;
  onShowJourney: () => void;
  readChapters: string[];
}

const Dashboard: React.FC<DashboardProps> = ({
  activePlan,
  plans,
  lang,
  activityDates,
  onViewChange,
  onQuickStart,
  onSelectPlan,
  isFeatureLocked = false,
  onUnlockFeature = () => { },
  onShowJourney,
  readChapters
}) => {
  const t = TRANSLATIONS[lang];
  const [isFullCalendarOpen, setIsFullCalendarOpen] = useState(false);

  const featuredPlansData = [
    {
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
      icon: "fa-hands-praying",
      color: "bg-amber-50 text-amber-600",
      prefs: {
        language: lang,
        focus: Focus.GRATITUDE,
        duration: Duration.SEVEN_DAYS,
        time: TimeAvailability.FIVE_MIN,
        experience: ExperienceLevel.BEGINNER
      }
    },
    {
      icon: "fa-book-bible",
      color: "bg-purple-50 text-purple-600",
      prefs: {
        language: lang,
        focus: Focus.SPIRITUAL_GROWTH,
        duration: Duration.TWENTY_DAYS,
        time: TimeAvailability.TEN_MIN,
        experience: ExperienceLevel.INTERMEDIATE
      }
    },
    {
      icon: "fa-mountain-sun",
      color: "bg-orange-50 text-orange-600",
      prefs: {
        language: lang,
        focus: Focus.PURPOSE,
        duration: Duration.THIRTY_DAYS,
        time: TimeAvailability.TWENTY_MIN,
        experience: ExperienceLevel.ADVANCED
      }
    },
    {
      icon: "fa-people-roof",
      color: "bg-rose-50 text-rose-600",
      prefs: {
        language: lang,
        focus: Focus.FAMILY,
        duration: Duration.SEVEN_DAYS,
        time: TimeAvailability.TEN_MIN,
        experience: ExperienceLevel.BEGINNER
      }
    }
  ];

  const featuredPlans = featuredPlansData.map((data, idx) => ({
    ...data,
    title: t.featuredPlans[idx].title,
    description: t.featuredPlans[idx].description
  }));

  // Logic for Weekly Scrolling Calendar
  const renderWeeklyScroll = () => {
    const today = new Date();
    const days = [];
    const weekDays = t.weekDays;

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
              <div className="absolute -bottom-2 text-[8px] bg-emerald-600 text-white px-1.5 py-0.5 rounded-full font-bold">{t.dashboard.today}</div>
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
    const weekDaysShort = t.weekDaysShort;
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
            {weekDaysShort.map((wd: string) => (
              <div key={wd} className="text-center text-[10px] font-black text-emerald-800/20 uppercase pb-2">{wd}</div>
            ))}
            {gridDays}
          </div>

          <div className="mt-10 pt-8 border-t border-emerald-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-lg bg-amber-500 flex items-center justify-center text-[8px] text-white"><i className="fa-solid fa-fire"></i></div>
              <span className="text-[10px] font-black uppercase text-emerald-950/40 tracking-widest">{t.dashboard.faithDays}</span>
            </div>
            <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full">
              {activityDates.length} {t.dashboard.streak}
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
          <p className="text-emerald-900 font-bold uppercase tracking-[0.25em] text-[10px] mt-3">{t.tagline}</p>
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

        {/* JOURNEY BUTTON - PROMINENT */}
        <button
          onClick={onShowJourney}
          className="w-full mb-8 bg-gradient-to-r from-emerald-900 to-emerald-950 text-white p-5 rounded-[2.5rem] shadow-xl shadow-emerald-900/10 flex items-center justify-between group hover:scale-[1.02] transition-all relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3"></div>

          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-amber-400 backdrop-blur-md border border-white/10">
              <i className="fa-solid fa-map-location-dot text-xl"></i>
            </div>
            <div className="text-left">
              <h4 className="font-bold text-base text-emerald-50 leading-tight">{t.journey.title}</h4>
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400/80 mt-1">
                {t.journey.current}: <span className="text-amber-400">{activityDates.length} {t.day}s</span>
              </p>
            </div>
          </div>

          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-emerald-200 group-hover:bg-white group-hover:text-emerald-900 transition-all">
            <i className="fa-solid fa-arrow-right text-xs"></i>
          </div>
        </button>

        <div className="flex items-center justify-between mb-4 px-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-900">{t.dashboard.dailyJourney}</h3>
          <div className="flex gap-1">
            <div className="w-4 h-1 bg-emerald-500 rounded-full"></div>
            <div className="w-1 h-1 bg-emerald-100 rounded-full"></div>
          </div>
        </div>

        {/* METRICS GRID - NEW ADDITION */}
        <div className="grid grid-cols-2 gap-3 mb-6 px-2">
          <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-emerald-900/40 mb-1">{t.dashboard.streak}</p>
              <span className="text-2xl font-black text-amber-500">{activityDates.length}</span>
            </div>
            <div className="w-10 h-10 bg-amber-100 text-amber-500 rounded-full flex items-center justify-center text-sm">
              <i className="fa-solid fa-fire"></i>
            </div>
          </div>
          <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-emerald-900/40 mb-1">{t.prayers.prayedCount}</p>
              <span className="text-2xl font-black text-emerald-600">12</span> {/* Mocked for now until connected to context */}
            </div>
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-sm">
              <i className="fa-solid fa-hands-praying"></i>
            </div>
          </div>
        </div>

        {renderWeeklyScroll()}
      </section>

      {/* Active Study Section */}
      <section className="animate-in slide-in-from-bottom-6 duration-700 delay-300">
        <div className="flex items-center justify-between mb-6 px-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-900">{t.dashboard.myPlan}</h3>
          {activePlan && (
            <button onClick={() => onViewChange('study')} className="text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-500 transition-colors">
              {t.dashboard.resume}
            </button>
          )}
        </div>

        <FeatureLockOverlay isLocked={isFeatureLocked} onUnlock={onUnlockFeature} blurStrength="md">
          {plans.length > 0 ? (
            <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-8 pt-2 px-1 [scrollbar-width:none] -mx-2 px-4 md:mx-0 md:px-0">
              {plans.map(plan => {
                const isActive = plan.id === activePlan?.id;
                return (
                  <div key={plan.id} className="min-w-[85%] md:min-w-[45%] snap-center">
                    <div
                      onClick={() => { onSelectPlan(plan.id); onViewChange('study'); }}
                      className={`relative overflow-hidden rounded-[2.5rem] p-8 shadow-2xl shadow-emerald-900/20 cursor-pointer group transition-all h-full
                        ${isActive
                          ? 'bg-[#061a14] text-white ring-4 ring-emerald-500/10 scale-100'
                          : 'bg-white text-emerald-900 border border-emerald-50 scale-95 opacity-90 hover:opacity-100'
                        }`}
                    >
                      {/* Background decorations only for active */}
                      {isActive && (
                        <>
                          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                          <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-900/50 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4"></div>
                        </>
                      )}

                      <div className="relative z-10 flex items-start justify-between">
                        <div className={`px-4 py-2 backdrop-blur-md rounded-xl inline-flex items-center gap-2 ${isActive ? 'bg-white/10 border border-white/10' : 'bg-emerald-50 border border-emerald-100'}`}>
                          <i className={`fa-solid fa-fire text-xs animation-pulse ${isActive ? 'text-amber-400' : 'text-amber-500'}`}></i>
                          <span className="text-[10px] font-bold uppercase tracking-widest">{t.day} {plan.completedDays.length + 1}</span>
                        </div>

                        {isActive && (
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                        )}
                      </div>

                      <div className="mt-6">
                        <h4 className={`text-xl font-black serif italic mb-1 leading-tight ${isActive ? 'text-emerald-50' : 'text-emerald-950'}`}>{plan.title}</h4>
                        <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${isActive ? 'text-emerald-800' : 'text-emerald-400'}`}>
                          {plan.preferences.focus} • {plan.days.length} {t.day}s
                        </p>

                        <div className="mt-5 flex items-center gap-6">
                          <div className={`flex-1 h-1.5 w-full rounded-full overflow-hidden ${isActive ? 'bg-emerald-50/10' : 'bg-emerald-100'}`}>
                            <div
                              className={`h-full rounded-full transition-all duration-1000 ${isActive ? 'bg-emerald-400' : 'bg-emerald-500'}`}
                              style={{ width: `${(plan.completedDays.length / plan.days.length) * 100}%` }}
                            ></div>
                          </div>
                          <span className={`text-xs font-bold ${isActive ? 'text-emerald-400' : 'text-emerald-600'}`}>
                            {Math.round((plan.completedDays.length / plan.days.length) * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* "Create New" Button at end of carousel */}
              <div className="min-w-[15%] snap-center flex items-center justify-center">
                <button onClick={() => onViewChange('generator')} className="w-14 h-14 rounded-full bg-white border-2 border-dashed border-emerald-200 text-emerald-400 flex items-center justify-center hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-600 transition-all shadow-sm hover:scale-110">
                  <i className="fa-solid fa-plus text-xl"></i>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border-2 border-dashed border-emerald-100 p-12 rounded-[4rem] text-center shadow-inner">
              <div className="w-20 h-20 bg-emerald-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 shadow-sm text-emerald-800 text-2xl">
                <i className="fa-solid fa-seedling"></i>
              </div>
              <p className="text-emerald-900 font-bold mb-6 text-sm uppercase tracking-widest">{t.dashboard.noPlan}</p>
              <button
                onClick={() => onViewChange('generator')}
                className="bg-emerald-950 text-emerald-50 px-10 py-4 rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-emerald-900/40 hover:bg-emerald-900 transition-all hover:scale-105 active:scale-95"
              >
                {t.plans.createNew}
              </button>
            </div>
          )}
        </FeatureLockOverlay>
      </section>

      {/* Recommended Section - Also Locked */}
      <section className="animate-in slide-in-from-bottom-8 duration-700 delay-400">
        <div className="flex items-center gap-4 mb-6 px-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-900 whitespace-nowrap">
            {t.dashboard.featured}
          </h3>
          <div className="h-px w-full bg-emerald-100/30"></div>
        </div>
        <FeatureLockOverlay isLocked={isFeatureLocked} onUnlock={onUnlockFeature} blurStrength="md">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featuredPlans.map((featured, idx) => (
              <button
                key={idx}
                onClick={() => onQuickStart(featured.prefs)}
                className="flex items-center gap-5 p-5 bg-white border border-emerald-50 rounded-[2.5rem] hover:border-emerald-200 hover:shadow-2xl hover:shadow-emerald-900/5 transition-all text-left group w-full"
              >
                <div className={`w-14 h-14 rounded-[1.25rem] ${featured.color} flex items-center justify-center text-xl shrink-0 group-hover:scale-110 transition-transform`}>
                  <i className={`fa-solid ${featured.icon}`}></i>
                </div>
                <div className="flex-1">
                  <h4 className="font-black text-emerald-950 text-md serif italic leading-none">{featured.title}</h4>
                  <p className="text-[10px] font-black uppercase text-emerald-800 tracking-widest mt-2">{featured.prefs.duration} {t.day}s</p>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-all text-emerald-300 pr-2">
                  <i className="fa-solid fa-arrow-right-long"></i>
                </div>
              </button>
            ))}
          </div>
        </FeatureLockOverlay>
      </section>

      {/* Bible Study Progress Hook */}
      <section className="animate-in slide-in-from-bottom-8 duration-700 delay-400">
        <div className="flex items-center gap-4 mb-6 px-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-900 whitespace-nowrap">
            {t.dashboard.bibleStudy}
          </h3>
          <div className="h-px w-full bg-emerald-100/30"></div>
        </div>
        <FeatureLockOverlay isLocked={isFeatureLocked} onUnlock={onUnlockFeature} blurStrength="sm">
          <BibleHook readChapters={readChapters} lang={lang} />
        </FeatureLockOverlay>
      </section>

      {/* Bible AI Section */}
      <section className="animate-in slide-in-from-bottom-10 duration-700 delay-500">
        <FeatureLockOverlay isLocked={isFeatureLocked} onUnlock={onUnlockFeature} blurStrength="sm">
          <div
            onClick={() => onViewChange('chat')}
            className="bg-[#0c221a] text-emerald-50 p-8 md:p-10 rounded-[3.5rem] relative overflow-hidden group cursor-pointer shadow-2xl shadow-emerald-950/20 border border-emerald-900/30 w-full text-left"
          >
            <div className="relative z-10 max-w-sm">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center text-lg shadow-lg">
                  <i className="fa-solid fa-dove"></i>
                </div>
                <h3 className="text-2xl font-black serif italic tracking-tight">{t.chat.title}</h3>
              </div>
              <p className="text-emerald-200/50 text-xs md:text-sm leading-relaxed mb-6 font-medium">
                {t.chat.subtitle}
              </p>
              <span className="inline-flex items-center gap-3 text-emerald-400 text-[9px] font-black uppercase tracking-[0.3em] group-hover:gap-5 transition-all">
                {t.chat.action} <i className="fa-solid fa-arrow-right"></i>
              </span>
            </div>
            <div className="absolute right-[-40px] top-[-40px] text-[200px] text-emerald-400 opacity-[0.03] rotate-12 group-hover:rotate-6 transition-transform duration-1000 select-none">
              <i className="fa-solid fa-scroll"></i>
            </div>
          </div>
        </FeatureLockOverlay>
      </section>

      {/* Calendar Modal */}
      {renderFullCalendarModal()}
    </div>
  );
};

export default Dashboard;
