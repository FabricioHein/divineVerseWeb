import React, { useState, useEffect } from 'react';
import { TRANSLATIONS } from '../constants';
import { Language, PrayerCategory, PrayerRequest } from '../types';

interface PrayerCreatorProps {
    lang: Language;
    onClose: () => void;
    onSubmit: (request: Omit<PrayerRequest, 'id' | 'createdAt' | 'prayerCount' | 'reactions'>) => void;
    user: { uid: string; displayName: string | null; photoURL: string | null };
    initialData?: PrayerRequest;
}

const CATEGORIES: PrayerCategory[] = ['Family', 'Health', 'Finance', 'Spiritual', 'Gratitude', 'Other'];

const THEMES = [
    'from-indigo-500 via-purple-500 to-pink-500',
    'from-cyan-500 to-blue-500',
    'from-emerald-500 to-teal-500',
    'from-orange-500 to-amber-500',
    'from-rose-500 to-red-500',
    'from-slate-800 to-gray-900',
    'from-violet-600 to-indigo-600',
    'from-blue-600 via-indigo-600 to-violet-600',
    'from-emerald-600 via-teal-600 to-cyan-600'
];

const PrayerCreator: React.FC<PrayerCreatorProps> = ({ lang, onClose, onSubmit, user, initialData }) => {
    const t = TRANSLATIONS[lang];
    const [content, setContent] = useState(initialData?.content || '');
    const [isAnonymous, setIsAnonymous] = useState(initialData?.isAnonymous || false);
    const [category, setCategory] = useState<PrayerCategory>(initialData?.category || 'Spiritual');
    const [colorTheme, setColorTheme] = useState(initialData?.colorTheme || THEMES[0]);
    const [step, setStep] = useState<'compose' | 'preview'>('compose');

    const handleSubmit = async () => {
        if (!content.trim()) return;

        // If editing, we normally call a different function to update, 
        // but here we pass the data back to parent which handles logic based on ID presence or similar.
        // Actually, to keep it simple, we pass the data structure expected by add/update.

        onSubmit({
            userId: user.uid,
            userName: user.displayName || 'User',
            userAvatar: user.photoURL || undefined,
            content,
            isAnonymous,
            category,
            colorTheme
        });
        onClose();
    };

    const isEditing = !!initialData;

    return (
        <div className="fixed inset-0 z-[500] bg-black/80 backdrop-blur-md flex items-end md:items-center justify-center p-0 md:p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full md:w-[400px] h-[90vh] md:h-[700px] md:max-h-[90vh] md:rounded-[2.5rem] rounded-t-[2rem] flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-500">

                {/* Header */}
                <div className="p-6 border-b border-emerald-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 to-white z-10">
                    <button onClick={onClose} className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 hover:bg-emerald-200 transition-colors">
                        <i className="fa-solid fa-xmark text-lg"></i>
                    </button>
                    <h3 className="font-black text-xl text-emerald-900">
                        {step === 'compose'
                            ? (isEditing ? t.prayers.create.editTitle : t.prayers.newRequest)
                            : t.prayers.create.preview}
                    </h3>
                    {step === 'compose' ? (
                        <button
                            onClick={() => setStep('preview')}
                            disabled={!content.trim()}
                            className="text-emerald-700 font-bold text-sm uppercase tracking-wider disabled:opacity-30 hover:text-emerald-900 transition-colors"
                        >
                            {t.prayers.create.next} <i className="fa-solid fa-arrow-right ml-1"></i>
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-full font-bold text-sm shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-105 active:scale-95 transition-all"
                        >
                            {isEditing ? t.prayers.create.save : t.prayers.create.submit}
                        </button>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto relative no-scrollbar">
                    {step === 'compose' ? (
                        <div className="p-8 space-y-8">
                            {/* Category Selector */}
                            <div className="space-y-3">
                                <label className="text-xs font-black uppercase tracking-widest text-emerald-900/60">{t.prayers.create.selectCategory}</label>
                                <div className="flex flex-wrap gap-2">
                                    {CATEGORIES.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => setCategory(cat)}
                                            className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${category === cat
                                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                                                : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-200 hover:text-emerald-700'
                                                }`}
                                        >
                                            {t.prayers.categories[cat]}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Theme Selector */}
                            <div className="space-y-3">
                                <label className="text-xs font-black uppercase tracking-widest text-emerald-900/60">{t.prayers.create.colorLabel}</label>
                                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                                    {THEMES.map((theme) => (
                                        <button
                                            key={theme}
                                            onClick={() => setColorTheme(theme)}
                                            className={`w-12 h-12 shrink-0 rounded-full bg-gradient-to-br ${theme} ${colorTheme === theme ? 'ring-4 ring-emerald-500 ring-offset-2 shadow-xl' : 'opacity-70 hover:opacity-100 hover:scale-110'} transition-all border-2 border-white`}
                                        >
                                            {colorTheme === theme && <i className="fa-solid fa-check text-white text-xs drop-shadow-md"></i>}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Text Input */}
                            <div className="space-y-3">
                                <textarea
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    placeholder={t.prayers.create.placeholder}
                                    className="w-full h-48 bg-gray-50 border border-gray-200 rounded-2xl p-5 text-xl font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all resize-none font-serif leading-relaxed"
                                    maxLength={300}
                                />
                                <div className="text-right text-xs font-bold text-gray-400">
                                    {content.length}/300
                                </div>
                            </div>

                            {/* Anonymous Toggle */}
                            <div
                                onClick={() => setIsAnonymous(!isAnonymous)}
                                className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer active:scale-[0.98] transition-all ${isAnonymous ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
                            >
                                <div className={`w-12 h-6 rounded-full relative transition-colors ${isAnonymous ? 'bg-emerald-600' : 'bg-gray-300'}`}>
                                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${isAnonymous ? 'left-7' : 'left-1'}`}></div>
                                </div>
                                <span className={`font-bold ${isAnonymous ? 'text-emerald-900' : 'text-gray-600'}`}>{t.prayers.create.anonymous}</span>
                            </div>
                        </div>
                    ) : (
                        // PREVIEW MODE
                        <div className="h-full w-full bg-gray-900 flex items-center justify-center p-6">
                            <div className={`w-full h-full max-h-[600px] rounded-3xl bg-gradient-to-br ${colorTheme} relative flex flex-col shadow-2xl overflow-hidden p-8 text-white transition-colors duration-500`}>
                                {/* Mimic Story Layout */}
                                <div className="flex items-center gap-3 mb-6">
                                    {isAnonymous ? (
                                        <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                            <i className="fa-solid fa-user-secret"></i>
                                        </div>
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-white/20 overflow-hidden">
                                            {user.photoURL ? <img src={user.photoURL} alt="User" /> : <div className="w-full h-full flex items-center justify-center bg-emerald-500">{(user.displayName || 'U')[0]}</div>}
                                        </div>
                                    )}
                                    <div>
                                        <h4 className="font-bold text-sm shadow-black/10 drop-shadow-md">{isAnonymous ? t.prayers.create.anonymousLabel : (user.displayName || t.prayers.userFallback)}</h4>
                                        <p className="text-[10px] opacity-80">{t.prayers.categories[category]}</p>
                                    </div>
                                </div>

                                <div className="flex-1 flex items-center justify-center">
                                    <p className="text-2xl md:text-3xl font-serif font-medium leading-relaxed text-center drop-shadow-lg">
                                        "{content}"
                                    </p>
                                </div>

                                <div className="mt-auto pt-6 text-center space-y-4">
                                    <button disabled className="w-full py-4 bg-white/20 backdrop-blur-md rounded-full font-bold text-sm border border-white/30 flex items-center justify-center gap-2">
                                        <i className="fa-solid fa-hands-praying"></i> {t.prayers.prayButton}
                                    </button>
                                </div>

                                <div className="absolute top-0 right-0 p-32 opacity-20 pointer-events-none mix-blend-overlay">
                                    <i className="fa-solid fa-hands-praying text-9xl"></i>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PrayerCreator;
