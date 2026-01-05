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

  // Translate focus name
  const focusName = t.focusOptions[plan.preferences.focus] || plan.preferences.focus;

  // Naive pluralization for supported languages (EN, ES, PT)
  const daysLabel = t.day + "s";

  return (
    <div className="space-y-6">
      <div className="bg-amber-900 text-amber-50 p-6 rounded-3xl shadow-xl shadow-amber-900/20">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h2 className="text-2xl font-bold serif leading-tight mb-1">{plan.title}</h2>
            <p className="text-amber-200/80 text-xs uppercase font-semibold tracking-wider">
              {focusName} • {plan.days.length} {daysLabel}
            </p>
          </div>
          <div className="text-right">
            <span className="text-3xl font-bold leading-none">{Math.round(progress)}%</span>
          </div>
        </div>

        <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-400 transition-all duration-1000 ease-out rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-2 px-2">
        {plan.days.map((study) => {
          const isCompleted = plan.completedDays.includes(study.day);
          const isActive = activeDay === study.day;

          return (
            <button
              key={study.day}
              onClick={() => onSelectDay(study.day)}
              className={`shrink-0 w-14 h-14 rounded-2xl flex flex-col items-center justify-center transition-all border-2 ${isActive
                  ? 'border-amber-600 bg-amber-600 text-white shadow-lg scale-110 z-10'
                  : isCompleted
                    ? 'border-green-100 bg-green-50 text-green-700'
                    : 'border-gray-100 bg-white text-gray-400 hover:border-amber-200'
                }`}
            >
              <span className="text-[10px] uppercase font-bold tracking-tighter opacity-70">
                {t.day}
              </span>
              <span className="text-lg font-bold leading-none">
                {study.day}
              </span>
              {isCompleted && !isActive && (
                <div className="absolute -top-1 -right-1 bg-green-500 text-white w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                  <i className="fa-solid fa-check text-[8px]"></i>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default StudyProgressTracker;
