import React from 'react';
import { StudyPlan, Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface StudyProgressTrackerProps {
  plan: StudyPlan;
  lang: Language;
  onSelectDay: (day: number) => void;
  activeDay: number;
}

const StudyProgressTracker: React.FC<StudyProgressTrackerProps> = ({ plan, lang, onSelectDay, activeDay }) => {
  const t = TRANSLATIONS[lang];
  const progress = (plan.completedDays.length / plan.days.length) * 100;
  const focusName = t.focusOptions[plan.preferences.focus] || plan.preferences.focus;

  // Pluralization
  const daysLabel = lang === 'en' ? 'Day' : lang === 'es' ? 'Dí' : 'Dia';

  return (
    <div className="space-y-8 animate-in slide-in-from-top-4 duration-700">

      {/* Main Plan Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#061a14] via-emerald-900 to-emerald-950 p-8 rounded-[2rem] shadow-2xl shadow-emerald-900/30 text-emerald-50">
        {/* Texture Overlay */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '16px 16px' }}></div>

        {/* Decorative Cross/Icon */}
        <div className="absolute -right-8 -bottom-8 opacity-5 text-9xl transform -rotate-12 pointer-events-none">
          <i className="fa-solid fa-cross"></i>
        </div>

        <div className="flex justify-between items-start md:items-end mb-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-[10px] font-bold uppercase tracking-[0.2em] px-2 py-0.5 rounded-full backdrop-blur-sm">
                {focusName}
              </span>
            </div>
            <h2 className="text-3xl font-black serif italic tracking-tight leading-tight mb-2 text-white">
              {plan.title}
            </h2>
            <p className="text-emerald-200/60 text-xs font-medium">
              {plan.days.length} {t.durationOptions[7] ? '' : 'Dias'} • {t.dashboard.resume}
            </p>
          </div>
          <div className="text-right hidden md:block">
            <span className="text-5xl font-black leading-none text-white/90">{Math.round(progress)}%</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative z-10">
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-emerald-200/50 mb-2 md:hidden">
            <span>Progresso</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full h-3 bg-black/20 rounded-full overflow-hidden border border-white/5 backdrop-blur-sm">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-1000 ease-out rounded-full shadow-[0_0_15px_rgba(52,211,153,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Days Scroller */}
      <div>
        <div className="flex items-center justify-between mb-4 px-2">
          <h4 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">
            {t.dailyJourney}
          </h4>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar px-2 -mx-2 snap-x">
          {plan.days.map((study) => {
            const isCompleted = plan.completedDays.includes(study.day);
            const isActive = activeDay === study.day;

            return (
              <button
                key={study.day}
                onClick={() => onSelectDay(study.day)}
                className={`snap-center shrink-0 w-16 h-20 rounded-2xl flex flex-col items-center justify-center transition-all border relative group ${isActive
                  ? 'border-emerald-500 bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 scale-105 z-10'
                  : isCompleted
                    ? 'border-emerald-100 bg-emerald-50 text-emerald-800'
                    : 'border-white bg-white text-gray-400 hover:border-emerald-200 shadow-sm'
                  }`}
              >
                <span className={`text-[10px] uppercase font-bold tracking-tighter mb-1 ${isActive ? 'text-emerald-100' : 'text-current opacity-60'}`}>
                  {t.day}
                </span>
                <span className={`text-2xl font-black leading-none ${isActive ? 'text-white' : 'text-current'}`}>
                  {study.day}
                </span>

                {isCompleted && !isActive && (
                  <div className="absolute -top-2 -right-2 bg-emerald-500 text-white w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                    <i className="fa-solid fa-check text-[10px]"></i>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StudyProgressTracker;
