
import React from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface SpiritualJourneyModalProps {
    lang: Language;
    activityDays: number;
    onClose: () => void;
}

const SpiritualJourneyModal: React.FC<SpiritualJourneyModalProps> = ({ lang, activityDays, onClose }) => {
    const t = TRANSLATIONS[lang];

    const stages = [
        { day: 1, title: t.journey.day1.title, desc: t.journey.day1.desc, icon: "fa-seedling" },
        { day: 7, title: t.journey.day7.title, desc: t.journey.day7.desc, icon: "fa-plant-wilt" },
        { day: 30, title: t.journey.day30.title, desc: t.journey.day30.desc, icon: "fa-tree" },
        { day: 90, title: t.journey.day90.title, desc: t.journey.day90.desc, icon: "fa-apple-whole" },
        { day: 180, title: t.journey.day180.title, desc: t.journey.day180.desc, icon: "fa-leaf" },
        { day: 365, title: t.journey.day365.title, desc: t.journey.day365.desc, icon: "fa-crown" }
    ];

    const currentStageIndex = stages.findIndex(s => activityDays < s.day);
    const activeStage = currentStageIndex === -1 ? stages[stages.length - 1] : stages[Math.max(0, currentStageIndex - 1)];

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-6 bg-[#020a08]/90 backdrop-blur-xl animate-in fade-in duration-500 overflow-y-auto">
            <div className="bg-[#051c14] w-full max-w-lg rounded-[3rem] md:rounded-[4rem] p-6 md:p-10 shadow-[0_0_80px_rgba(16,185,129,0.05)] relative animate-in zoom-in slide-in-from-bottom-10 duration-700 border border-emerald-800/30 overflow-hidden">

                {/* Background Decor - Ambient Glows */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[100px] -z-10"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/5 rounded-full blur-[100px] -z-10"></div>

                <div className="relative z-10 flex flex-col">
                    <div className="text-center mb-8 shrink-0">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-[2rem] bg-gradient-to-br from-emerald-800 to-emerald-950 text-amber-400 mb-5 shadow-2xl shadow-emerald-950/50 border border-emerald-700/50 rotate-3 transition-transform">
                            <i className="fa-solid fa-crown text-3xl drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]"></i>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-black serif italic text-emerald-50 mb-2 leading-tight tracking-tight">{t.journey.title}</h2>
                        <div className="inline-block bg-emerald-900/40 px-4 py-2 rounded-2xl border border-emerald-800/50 backdrop-blur-md">
                            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-emerald-300 flex items-center gap-3">
                                <i className="fa-solid fa-fire text-amber-400 animate-pulse"></i> {activityDays} {t.dashboard.streak}
                            </span>
                        </div>
                    </div>

                    {/* Trail Container */}
                    <div className="space-y-0 relative pl-4 mt-2 mb-8">
                        {/* Connecting Line - Dark Base */}
                        <div className="absolute left-[23px] top-6 bottom-6 w-1 bg-emerald-900/50 rounded-full"></div>
                        {/* Active Progress Line - Glowing Emerald */}
                        <div className="absolute left-[23px] top-6 w-1 bg-gradient-to-b from-amber-400 to-emerald-500 rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(16,185,129,0.3)]" style={{ height: `${Math.min((activityDays / 365) * 100, 100)}%` }}></div>

                        {stages.map((stage, idx) => {
                            const isCompleted = activityDays >= stage.day;
                            const isNext = !isCompleted && (idx === 0 || activityDays >= stages[idx - 1].day);

                            return (
                                <div key={stage.day} className={`relative pl-12 pb-8 md:pb-10 last:pb-0 group transition-all duration-500 ${isCompleted || isNext ? 'opacity-100' : 'opacity-50'}`}>

                                    {/* Timeline Node */}
                                    <div className={`absolute left-0 w-12 h-12 rounded-2xl border flex items-center justify-center z-10 transition-all duration-500 ${isCompleted
                                        ? 'bg-emerald-900 border-emerald-700 text-amber-400 shadow-xl shadow-emerald-950'
                                        : isNext
                                            ? 'bg-amber-500 border-amber-300 text-emerald-950 animate-pulse shadow-[0_0_20px_rgba(245,158,11,0.3)] scale-110'
                                            : 'bg-[#0a261d] border-emerald-900/50 text-emerald-700'
                                        }`}>
                                        <i className={`fa-solid ${isCompleted ? 'fa-fire' : stage.icon} ${isCompleted ? 'drop-shadow-[0_0_5px_rgba(251,191,36,0.6)]' : ''} text-sm`}></i>
                                    </div>

                                    {/* Trail Card - Glass Design */}
                                    <div className={`p-5 rounded-[2.5rem] border transition-all duration-300 ${isNext
                                        ? 'bg-gradient-to-br from-emerald-900/40 to-emerald-950/60 border-amber-500/30 ring-1 ring-amber-500/10 shadow-2xl'
                                        : 'bg-emerald-900/20 border-emerald-800/30 shadow-inner'
                                        }`}>
                                        <div className="flex justify-between items-center mb-2">
                                            <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-xl ${isCompleted ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20' : 'bg-emerald-800/50 text-emerald-400 border border-emerald-700/30'
                                                }`}>
                                                {t.day} {stage.day}
                                            </span>
                                            {isCompleted && <i className="fa-solid fa-circle-check text-amber-400 text-sm shadow-amber-400/20"></i>}
                                        </div>
                                        <h4 className={`font-black text-base leading-tight mb-1.5 ${isCompleted || isNext ? 'text-emerald-50' : 'text-emerald-300/80'}`}>{stage.title}</h4>
                                        <p className={`text-[11px] md:text-xs font-medium leading-relaxed ${isCompleted || isNext ? 'text-emerald-100/60' : 'text-emerald-500/60'}`}>{stage.desc}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="shrink-0 pt-2">
                        <button
                            onClick={onClose}
                            className="w-full py-5 bg-gradient-to-b from-emerald-800 to-emerald-950 text-amber-400 rounded-[2rem] font-black text-xs uppercase tracking-[0.4em] hover:from-emerald-700 hover:to-emerald-900 transition-all shadow-2xl shadow-emerald-950/50 hover:scale-[1.02] active:scale-95 border border-emerald-700/50"
                        >
                            {t.journey.continue}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SpiritualJourneyModal;
