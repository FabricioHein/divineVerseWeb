import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { TRANSLATIONS } from '../constants';
import { Language, PrayerRequest, PrayerCategory } from '../types';
import PrayerCreator from './PrayerCreator';
import { prayerService } from '../services/prayerService';

interface PrayerStoriesProps {
    lang: Language;
    user: { uid: string; displayName: string | null; photoURL: string | null };
}

const CATEGORIES: (PrayerCategory | 'All')[] = ['All', 'Family', 'Health', 'Finance', 'Spiritual', 'Gratitude', 'Other'];

const PrayerStories: React.FC<PrayerStoriesProps> = ({ lang, user }) => {
    const t = TRANSLATIONS[lang];
    const [prayers, setPrayers] = useState<PrayerRequest[]>([]);
    const [filter, setFilter] = useState<PrayerCategory | 'All' | 'Mine'>('All');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isCreatorOpen, setIsCreatorOpen] = useState(false);
    const [editingPrayer, setEditingPrayer] = useState<PrayerRequest | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [prayerToDeleteId, setPrayerToDeleteId] = useState<string | null>(null);
    const [toast, setToast] = useState<{ msg: string, type: 'success' | 'error' } | null>(null);
    const [prayingId, setPrayingId] = useState<string | null>(null);

    const loadPrayers = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await prayerService.getPrayers('All');
            setPrayers(data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadPrayers();
    }, [loadPrayers]);

    const filteredPrayers = useMemo(() => {
        let result = [...prayers];
        if (filter === 'Mine') {
            result = result.filter(p => p.userId === user.uid);
        } else if (filter !== 'All') {
            result = result.filter(p => p.category === filter);
        }
        return result;
    }, [prayers, filter, user.uid]);

    useEffect(() => {
        setCurrentIndex(0);
    }, [filter]);

    const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handlePray = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (prayingId === id) return;

        setPrayingId(id);
        setPrayers(prev => prev.map(p =>
            p.id === id ? { ...p, prayerCount: p.prayerCount + 1 } : p
        ));

        await prayerService.incrementPrayerCount(id);
        setTimeout(() => setPrayingId(null), 1200);
    };

    const handleCreateSubmit = async (data: any) => {
        setIsLoading(true);
        try {
            if (editingPrayer) {
                await prayerService.updatePrayer(editingPrayer.id, data.content, data.category, data.colorTheme, data.isAnonymous);
                showToast(t.prayers.actions.updateSuccess);
                setEditingPrayer(undefined);
            } else {
                await prayerService.addPrayer({ ...data, userId: user.uid, userName: user.displayName, userAvatar: user.photoURL });
                showToast(t.prayers.actions.createSuccess);
            }
            await loadPrayers();
            setIsCreatorOpen(false);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteClick = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setPrayerToDeleteId(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!prayerToDeleteId) return;
        setIsLoading(true);
        try {
            await prayerService.deletePrayer(prayerToDeleteId);
            setPrayers(prev => prev.filter(p => p.id !== prayerToDeleteId));
            showToast(t.prayers.actions.deleteSuccess);
            if (currentIndex >= filteredPrayers.length - 1) {
                setCurrentIndex(Math.max(0, filteredPrayers.length - 2));
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
            setShowDeleteModal(false);
            setPrayerToDeleteId(null);
        }
    };

    const getRelativeTime = (dateStr: string) => {
        try {
            const date = new Date(dateStr);
            const now = new Date();
            const diffMs = now.getTime() - date.getTime();
            const diffMin = Math.floor(diffMs / (1000 * 60));
            if (diffMin < 60) return `${diffMin}m`;
            const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
            if (diffHrs < 24) return `${diffHrs}h`;
            return `${Math.floor(diffHrs / 24)}d`;
        } catch (e) { return ''; }
    };

    const handleNext = () => {
        if (currentIndex < filteredPrayers.length - 1) setCurrentIndex(prev => prev + 1);
    };

    const handlePrev = () => {
        if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
    };

    const currentPrayer = filteredPrayers[currentIndex];

    return (
        <div className="fixed inset-0 z-[50] bg-gradient-to-br from-emerald-50 via-white to-emerald-50 flex flex-col font-sans">
            {/* Header */}
            <div className="pt-6 pb-4 px-6 flex-none bg-white/80 backdrop-blur-xl border-b border-emerald-100/50">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-3xl font-black text-emerald-900">{t.prayers.title}</h1>
                    <button
                        onClick={() => { setEditingPrayer(undefined); setIsCreatorOpen(true); }}
                        className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/50 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                    >
                        <i className="fa-solid fa-plus"></i>
                        <span>{t.prayers.create.title}</span>
                    </button>
                </div>

                {/* Filters */}
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                    <button
                        onClick={() => setFilter('All')}
                        className={`shrink-0 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${filter === 'All' ? 'bg-emerald-900 text-white shadow-lg' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
                    >
                        {t.prayers.categories.All}
                    </button>
                    <button
                        onClick={() => setFilter('Mine')}
                        className={`shrink-0 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${filter === 'Mine' ? 'bg-emerald-900 text-white shadow-lg' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
                    >
                        {t.prayers.yours}
                    </button>
                    {CATEGORIES.filter(c => c !== 'All').map(cat => (
                        <button
                            key={cat}
                            onClick={() => setFilter(cat as PrayerCategory)}
                            className={`shrink-0 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${filter === cat ? 'bg-emerald-900 text-white shadow-lg' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
                        >
                            {t.prayers.categories[cat as PrayerCategory]}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex items-center justify-center p-6 relative">
                {isLoading ? (
                    <div className="flex flex-col items-center gap-4 text-emerald-400 animate-pulse">
                        <i className="fa-solid fa-praying-hands text-5xl"></i>
                        <span className="text-sm font-bold uppercase tracking-widest">{t.prayers.loading}</span>
                    </div>
                ) : filteredPrayers.length === 0 ? (
                    <div className="w-full max-w-md">
                        <div
                            onClick={() => setIsCreatorOpen(true)}
                            className="bg-white rounded-3xl shadow-2xl border-4 border-dashed border-emerald-200 p-12 text-center cursor-pointer hover:bg-emerald-50 hover:border-emerald-300 transition-all group"
                        >
                            <div className="w-24 h-24 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center text-emerald-500 mx-auto mb-6 group-hover:scale-110 transition-transform">
                                <i className="fa-solid fa-plus text-4xl"></i>
                            </div>
                            <h3 className="text-2xl font-black text-emerald-900 mb-3">{t.prayers.beFirst}</h3>
                            <p className="text-emerald-600 mb-6">{t.prayers.emptyCategory}</p>
                            <span className="inline-block px-8 py-4 bg-emerald-900 text-white rounded-2xl text-sm font-black uppercase tracking-widest shadow-xl">
                                {t.prayers.create.title}
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="w-full max-w-2xl relative">
                        {/* Card */}
                        <div className="relative aspect-[3/4] max-h-[70vh]">
                            {currentPrayer && (
                                <div className="absolute inset-0 bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-300">
                                    {/* Header */}
                                    <div className={`h-1/3 bg-gradient-to-br ${currentPrayer.colorTheme || 'from-emerald-600 to-emerald-800'} relative p-6 flex flex-col justify-between`}>
                                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>

                                        <div className="flex justify-between items-start relative z-10">
                                            <div className="flex items-center gap-3 bg-black/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                                                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold overflow-hidden">
                                                    {currentPrayer.isAnonymous ? <i className="fa-solid fa-user-secret"></i> : (currentPrayer.userAvatar ? <img src={currentPrayer.userAvatar} className="w-full h-full object-cover" /> : (currentPrayer.userName?.[0] || 'U'))}
                                                </div>
                                                <div>
                                                    <p className="text-white font-bold text-sm">
                                                        {currentPrayer.isAnonymous ? t.prayers.create.anonymousLabel : currentPrayer.userName}
                                                    </p>
                                                    <p className="text-white/70 text-xs">{getRelativeTime(currentPrayer.createdAt)}</p>
                                                </div>
                                            </div>

                                            {user.uid === currentPrayer.userId && (
                                                <div className="flex gap-2">
                                                    <button onClick={(e) => { e.stopPropagation(); setEditingPrayer(currentPrayer); setIsCreatorOpen(true); }} className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-white/20 transition-all">
                                                        <i className="fa-solid fa-pen text-sm"></i>
                                                    </button>
                                                    <button onClick={(e) => handleDeleteClick(currentPrayer.id, e)} className="w-10 h-10 rounded-full bg-red-500/30 backdrop-blur-md text-white flex items-center justify-center hover:bg-red-500 transition-all">
                                                        <i className="fa-solid fa-trash text-sm"></i>
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        <div className="relative z-10">
                                            <span className="inline-block px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-white text-xs font-bold uppercase tracking-wider border border-white/20">
                                                {t.prayers.categories[currentPrayer.category]}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 p-8 flex flex-col">
                                        <div className="flex-1 flex items-center justify-center overflow-y-auto custom-scrollbar">
                                            <p className="text-2xl font-serif italic text-emerald-900 leading-relaxed text-center">
                                                "{currentPrayer.content}"
                                            </p>
                                        </div>

                                        {/* Actions */}
                                        <div className="mt-6 space-y-4">
                                            <button
                                                onClick={(e) => handlePray(currentPrayer.id, e)}
                                                className={`w-full py-5 rounded-2xl font-bold text-sm uppercase tracking-wider transition-all relative overflow-hidden ${prayingId === currentPrayer.id ? 'bg-amber-400 text-emerald-900 scale-95' : 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-lg hover:shadow-xl hover:scale-105'}`}
                                            >
                                                {prayingId === currentPrayer.id && <div className="absolute inset-0 bg-white/20 animate-pulse"></div>}
                                                <i className={`fa-solid fa-hands-praying mr-2 ${prayingId === currentPrayer.id ? 'animate-bounce' : ''}`}></i>
                                                {t.prayers.prayButton}
                                            </button>

                                            <div className="flex items-center justify-center gap-2 text-emerald-600">
                                                <i className="fa-solid fa-users"></i>
                                                <span className="font-bold text-sm">{currentPrayer.prayerCount} {t.prayers.prayedCount}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Feedback Overlay */}
                                    {prayingId === currentPrayer.id && (
                                        <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none bg-emerald-900/10 backdrop-blur-sm">
                                            <div className="bg-white px-8 py-6 rounded-3xl shadow-2xl flex flex-col items-center gap-3 animate-in zoom-in fade-in duration-300">
                                                <i className="fa-solid fa-heart text-amber-500 text-4xl animate-bounce"></i>
                                                <span className="text-sm font-black text-emerald-900 uppercase tracking-widest">Amém!</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Navigation */}
                        {filteredPrayers.length > 1 && (
                            <>
                                <button
                                    onClick={handlePrev}
                                    disabled={currentIndex === 0}
                                    className="absolute left-2 md:left-0 md:-translate-x-16 top-1/2 -translate-y-1/2 w-12 h-12 md:w-14 md:h-14 rounded-full bg-white/90 backdrop-blur-md shadow-xl text-emerald-900 disabled:opacity-20 disabled:cursor-not-allowed hover:scale-110 active:scale-95 transition-all flex items-center justify-center z-20"
                                >
                                    <i className="fa-solid fa-chevron-left text-lg"></i>
                                </button>
                                <button
                                    onClick={handleNext}
                                    disabled={currentIndex === filteredPrayers.length - 1}
                                    className="absolute right-2 md:right-0 md:translate-x-16 top-1/2 -translate-y-1/2 w-12 h-12 md:w-14 md:h-14 rounded-full bg-white/90 backdrop-blur-md shadow-xl text-emerald-900 disabled:opacity-20 disabled:cursor-not-allowed hover:scale-110 active:scale-95 transition-all flex items-center justify-center z-20"
                                >
                                    <i className="fa-solid fa-chevron-right text-lg"></i>
                                </button>

                                {/* Pagination */}
                                <div className="absolute -bottom-8 md:-bottom-12 left-0 right-0 flex justify-center gap-2">
                                    {filteredPrayers.map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setCurrentIndex(i)}
                                            className={`h-2 rounded-full transition-all ${i === currentIndex ? 'w-8 bg-emerald-600' : 'w-2 bg-emerald-200 hover:bg-emerald-300'}`}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Modals */}
            {isCreatorOpen && <PrayerCreator lang={lang} user={user} onClose={() => setIsCreatorOpen(false)} onSubmit={handleCreateSubmit} initialData={editingPrayer} />}

            {showDeleteModal && (
                <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-sm rounded-3xl p-10 shadow-2xl text-center">
                        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl text-red-500">
                            <i className="fa-solid fa-trash-can"></i>
                        </div>
                        <h3 className="text-2xl font-black text-emerald-900 mb-3">{t.prayers.deleteModal.title}</h3>
                        <p className="text-emerald-600 mb-8">{t.prayers.deleteModal.message}</p>
                        <div className="flex gap-3">
                            <button onClick={() => { setShowDeleteModal(false); setPrayerToDeleteId(null); }} className="flex-1 py-4 bg-emerald-100 text-emerald-700 rounded-2xl font-bold text-sm hover:bg-emerald-200 transition-all">
                                {t.prayers.deleteModal.cancel}
                            </button>
                            <button onClick={confirmDelete} className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-bold text-sm hover:bg-red-600 transition-all shadow-lg">
                                {t.prayers.deleteModal.confirm}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[300] flex items-center gap-3 px-6 py-4 bg-emerald-900 text-white rounded-2xl shadow-2xl animate-in slide-in-from-top-4 fade-in duration-300">
                    <i className={`fa-solid ${toast.type === 'success' ? 'fa-check' : 'fa-circle-exclamation'}`}></i>
                    <span className="font-bold text-sm">{toast.msg}</span>
                </div>
            )}
        </div>
    );
};

export default PrayerStories;
