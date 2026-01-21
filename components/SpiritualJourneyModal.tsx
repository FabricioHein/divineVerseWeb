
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

    // Find current active stage based on days
    const currentStageIndex = stages.findIndex(s => activityDays < s.day);
    const activeStageIndex = currentStageIndex === -1 ? stages.length - 1 : Math.max(0, currentStageIndex - 1);

    // State for viewing other stages (defaults to active one)
    const [viewingIndex, setViewingIndex] = React.useState(activeStageIndex);
    const viewedStage = stages[viewingIndex];

    const isLocked = viewingIndex > activeStageIndex;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#020a08]/95 backdrop-blur-xl animate-in fade-in duration-500 font-sans">
            {/* Main Container - Mobile First, Fixed Height, No Scroll */}
            <div className="w-full h-full md:h-auto md:max-w-lg md:aspect-[9/16] md:max-h-[90vh] bg-[#051c14] md:rounded-[3rem] relative overflow-hidden flex flex-col shadow-2xl shadow-emerald-900/40 border-x md:border border-emerald-800/20">

                {/* Background Ambient Effects */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-amber-500/5 rounded-full blur-[100px] pointer-events-none translate-y-1/3 -translate-x-1/3"></div>

                {/* Close Button */}
                <button onClick={onClose} className="absolute top-6 right-6 z-50 w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-md flex items-center justify-center text-white/50 hover:text-white transition-all active:scale-95 border border-white/5">
                    <i className="fa-solid fa-xmark text-lg"></i>
                </button>

                {/* HEADER Section */}
                <div className="relative z-10 pt-12 px-8 pb-4 text-center shrink-0">
                    <h2 className="text-2xl font-black serif italic text-white mb-2 tracking-tight">{t.journey.title}</h2>
                    <p className="text-emerald-400/60 text-xs font-medium uppercase tracking-[0.2em]">{t.journey.subtitle}</p>

                    {/* Streak Badge */}
                    <div className="mt-6 inline-flex items-center gap-3 bg-white/5 border border-white/5 rounded-full px-5 py-2 backdrop-blur-xl shadow-lg">
                        <i className="fa-solid fa-fire text-amber-500 animate-pulse text-sm"></i>
                        <span className="text-xs font-black uppercase tracking-widest text-emerald-100">
                            {activityDays} {t.dashboard.streak}
                        </span>
                    </div>
                </div>

                {/* MAIN CONTENT - The Stage Card */}
                <div className="flex-1 relative flex flex-col items-center justify-center p-6 w-full max-w-sm mx-auto">
                    <div className="relative w-full aspect-[4/5] max-h-[400px]">
                        {/* Animated Card Background */}
                        <div className={`absolute inset-0 rounded-[2.5rem] transition-all duration-700 ${isLocked
                            ? 'bg-gradient-to-b from-[#0a261d] to-[#051510] border border-white/5 opacity-80 grayscale'
                            : 'bg-gradient-to-b from-emerald-900/40 to-emerald-950/80 border border-emerald-500/30'
                            } backdrop-blur-md shadow-2xl flex flex-col items-center justify-center p-8 text-center group`}>

                            {/* Icon Ring */}
                            <div className={`w-24 h-24 mb-8 rounded-3xl flex items-center justify-center text-4xl shadow-2xl transition-all duration-500 relative
                                ${isLocked
                                    ? 'bg-white/5 text-white/20'
                                    : 'bg-gradient-to-br from-amber-400 to-amber-600 text-[#061a14] scale-110 shadow-amber-500/20'
                                }`}>
                                <i className={`fa-solid ${viewedStage.icon}`}></i>
                                {isLocked && <i className="fa-solid fa-lock absolute -bottom-2 -right-2 w-8 h-8 bg-black rounded-full flex items-center justify-center text-xs border border-white/10 text-white/50"></i>}
                            </div>

                            {/* Stage Info */}
                            <div className="space-y-4">
                                <span className={`text-[10px] font-black uppercase tracking-[0.3em] py-1 px-3 rounded-full border ${isLocked ? 'text-white/20 border-white/5' : 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'}`}>
                                    {t.day} {viewedStage.day}
                                </span>
                                <h3 className={`text-2xl md:text-3xl font-black serif italic leading-none transition-colors ${isLocked ? 'text-white/30' : 'text-white'}`}>
                                    {viewedStage.title}
                                </h3>
                                <p className={`text-sm leading-relaxed max-w-[200px] mx-auto transition-colors ${isLocked ? 'text-white/20' : 'text-emerald-200/70'}`}>
                                    {viewedStage.desc}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* FOOTER - Timeline Navigation */}
                <div className="relative z-10 p-8 pb-10 bg-gradient-to-t from-[#051c14] to-transparent shrink-0">
                    <div className="flex justify-between items-center relative">
                        {/* Connecting Line */}
                        <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-white/5 -z-10"></div>

                        {/* Progress Line */}
                        <div className="absolute top-1/2 left-4 h-0.5 bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500 -z-10"
                            style={{ width: `${(activeStageIndex / (stages.length - 1)) * 100}%` }}></div>

                        {stages.map((stage, idx) => {
                            const isAchieved = idx <= activeStageIndex;
                            const isSelected = idx === viewingIndex;

                            return (
                                <button
                                    key={stage.day}
                                    onClick={() => setViewingIndex(idx)}
                                    className={`relative group transition-all duration-300 outline-none ${isSelected ? 'scale-125' : 'scale-100 hover:scale-110'}`}
                                >
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all duration-300 relative z-10
                                        ${isSelected
                                            ? 'bg-amber-400 border-amber-400 text-[#061a14] shadow-[0_0_15px_rgba(251,191,36,0.5)]'
                                            : isAchieved
                                                ? 'bg-[#061a14] border-emerald-500 text-emerald-500'
                                                : 'bg-[#061a14] border-white/10 text-white/20'
                                        }`}>
                                        {isAchieved && !isSelected ? <i className="fa-solid fa-check text-[8px]"></i> : stage.day}
                                    </div>

                                    {/* Tooltip Label */}
                                    {isSelected && (
                                        <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[9px] font-black uppercase tracking-wider text-emerald-400 whitespace-nowrap animate-in fade-in slide-in-from-top-1">
                                            {stage.title.split(' ')[0]}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default SpiritualJourneyModal;
