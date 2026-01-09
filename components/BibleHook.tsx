import React from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface BibleHookProps {
    readChapters: string[];
    lang: Language;
}

const OT_BOOKS = [
    'GEN', 'EXO', 'LEV', 'NUM', 'DEU', 'JOS', 'JDG', 'RUT', '1SA', '2SA', '1KI', '2KI', '1CH', '2CH', 'EZR', 'NEH', 'EST', 'JOB', 'PSA', 'PRO', 'ECC', 'SNG', 'ISA', 'JER', 'LAM', 'EZK', 'DAN', 'HOS', 'JOL', 'AMO', 'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'HAG', 'ZEC', 'MAL'
];

const BibleHook: React.FC<BibleHookProps> = ({ readChapters, lang }) => {
    const t = TRANSLATIONS[lang];

    // Total numbers
    const TOTAL_OT = 929;
    const TOTAL_NT = 260;

    // Calculate progress
    const otRead = readChapters.filter(id => {
        const bookId = id.split('.')[0];
        return OT_BOOKS.includes(bookId);
    }).length;

    const ntRead = readChapters.filter(id => {
        const bookId = id.split('.')[0];
        return !OT_BOOKS.includes(bookId); // Assuming all others are NT for this simple hook
    }).length;

    const otPercent = Math.min(100, Math.round((otRead / TOTAL_OT) * 100));
    const ntPercent = Math.min(100, Math.round((ntRead / TOTAL_NT) * 100));

    return (
        <div className="w-full py-8">
            <div className="max-w-4xl mx-auto px-4">
                <div className="relative group perspective-1000">
                    {/* The Book Container */}
                    <div className="flex flex-col md:flex-row items-stretch justify-center gap-0 bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-emerald-50/50">

                        {/* Left Page (Novo Testamento as requested) */}
                        <div className="flex-1 p-8 md:p-12 bg-gradient-to-br from-white to-[#fcfaf7] relative border-r border-emerald-50/50">
                            <div className="absolute top-0 bottom-0 right-0 w-8 bg-gradient-to-l from-emerald-950/5 to-transparent pointer-events-none"></div>

                            <div className="flex flex-col h-full items-center text-center space-y-6">
                                <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white">
                                    <i className="fa-solid fa-dove"></i>
                                </div>
                                <div>
                                    <h4 className="text-xl font-black text-emerald-950 serif italic leading-none mb-2">
                                        {t.bible.newTestament}
                                    </h4>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-800/40">
                                        {ntRead} / {TOTAL_NT} {t.nav.bible}
                                    </p>
                                </div>

                                {/* Progress Ring */}
                                <div className="relative w-32 h-32 flex items-center justify-center">
                                    <svg className="w-full h-full -rotate-90">
                                        <circle
                                            cx="64" cy="64" r="54"
                                            fill="transparent"
                                            stroke="currentColor"
                                            strokeWidth="8"
                                            className="text-emerald-50"
                                        />
                                        <circle
                                            cx="64" cy="64" r="54"
                                            fill="transparent"
                                            stroke="currentColor"
                                            strokeWidth="8"
                                            strokeDasharray={339.29}
                                            strokeDashoffset={339.29 - (339.29 * ntPercent) / 100}
                                            strokeLinecap="round"
                                            className="text-emerald-500 transition-all duration-1000"
                                        />
                                    </svg>
                                    <div className="absolute flex flex-col items-center">
                                        <span className="text-3xl font-black text-emerald-950">{ntPercent}%</span>
                                        <span className="text-[8px] font-black uppercase text-emerald-400 tracking-widest">{t.completed}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Center Seam / Spine Visual */}
                        <div className="hidden md:block w-px bg-emerald-100 relative z-10 shadow-[0_0_15px_rgba(6,26,20,0.1)]"></div>

                        {/* Right Page (Antigo Testamento as requested) */}
                        <div className="flex-1 p-8 md:p-12 bg-gradient-to-bl from-white to-[#fcfaf7] relative">
                            <div className="absolute top-0 bottom-0 left-0 w-8 bg-gradient-to-r from-emerald-950/5 to-transparent pointer-events-none"></div>

                            <div className="flex flex-col h-full items-center text-center space-y-6">
                                <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white">
                                    <i className="fa-solid fa-scroll"></i>
                                </div>
                                <div>
                                    <h4 className="text-xl font-black text-emerald-950 serif italic leading-none mb-2">
                                        {t.bible.oldTestament}
                                    </h4>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-800/40">
                                        {otRead} / {TOTAL_OT} {t.nav.bible}
                                    </p>
                                </div>

                                {/* Progress Ring */}
                                <div className="relative w-32 h-32 flex items-center justify-center">
                                    <svg className="w-full h-full -rotate-90">
                                        <circle
                                            cx="64" cy="64" r="54"
                                            fill="transparent"
                                            stroke="currentColor"
                                            strokeWidth="8"
                                            className="text-amber-50"
                                        />
                                        <circle
                                            cx="64" cy="64" r="54"
                                            fill="transparent"
                                            stroke="currentColor"
                                            strokeWidth="8"
                                            strokeDasharray={339.29}
                                            strokeDashoffset={339.29 - (339.29 * otPercent) / 100}
                                            strokeLinecap="round"
                                            className="text-amber-500 transition-all duration-1000"
                                        />
                                    </svg>
                                    <div className="absolute flex flex-col items-center">
                                        <span className="text-3xl font-black text-emerald-950">{otPercent}%</span>
                                        <span className="text-[8px] font-black uppercase text-amber-500 tracking-widest">{t.completed}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Decorative Shadow underneath to give height */}
                    <div className="absolute -bottom-4 left-10 right-10 h-8 bg-emerald-900/10 blur-2xl rounded-full -z-10"></div>
                </div>
            </div>
        </div>
    );
};

export default BibleHook;
