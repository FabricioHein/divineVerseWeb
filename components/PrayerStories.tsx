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

    // View State
    const [filter, setFilter] = useState<PrayerCategory | 'All' | 'Mine'>('All');

    // Creator State
    const [isCreatorOpen, setIsCreatorOpen] = useState(false);
    const [editingPrayer, setEditingPrayer] = useState<PrayerRequest | undefined>(undefined);

    // UI States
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

    const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handlePray = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (prayingId === id) return;

        setPrayingId(id);

        // Optimistic Update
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
            const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
            if (diffMin < 1) return 'Agora';
            if (diffMin < 60) return `${diffMin}m`;
            if (diffHrs < 24) return `${diffHrs}h`;
            return `${Math.floor(diffHrs / 24)}d`;
        } catch (e) { return ''; }
    };

    return (
        <div className="h-[calc(100vh-80px)] w-full bg-[#f3f7f5] overflow-y-auto pb-24 custom-scrollbar">
            {/* Social Media Style Fixed Header */}
            <div className="sticky top-0 z-[100] bg-white/95 backdrop-blur-md px-6 py-4 flex items-center justify-between shadow-sm border-b border-emerald-100/50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
                        <i className="fa-solid fa-hands-praying text-xl"></i>
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-emerald-950 leading-none">{t.prayers.title}</h2>
                        <p className="text-[10px] font-bold text-emerald-600/60 uppercase tracking-widest mt-1">{t.prayers.subtitle}</p>
                    </div>
                </div>
                <button
                    onClick={() => { setEditingPrayer(undefined); setIsCreatorOpen(true); }}
                    className="flex items-center gap-2 bg-emerald-950 text-white px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-800 transition-all shadow-xl shadow-emerald-950/20"
                >
                    <i className="fa-solid fa-plus text-xs"></i>
                    <span className="hidden sm:inline">{t.prayers.create.title}</span>
                </button>
            </div>

            {/* Stories-like View Toggle (Categories as Pills) */}
            <div className="sticky top-[73px] z-[90] bg-[#f3f7f5]/80 backdrop-blur-sm border-b border-emerald-50">
                <div className="flex gap-2 p-4 px-6 overflow-x-auto no-scrollbar">
                    <button
                        onClick={() => setFilter('All')}
                        className={`shrink-0 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'All' ? 'bg-emerald-900 text-amber-400 shadow-xl shadow-emerald-900/40 border-emerald-900' : 'bg-white text-emerald-600 border border-emerald-100 shadow-sm'}`}
                    >
                        {t.prayers.categories.All}
                    </button>
                    <button
                        onClick={() => setFilter('Mine')}
                        className={`shrink-0 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'Mine' ? 'bg-emerald-100 text-emerald-900 border border-emerald-200' : 'bg-white text-emerald-600 border border-emerald-100 shadow-sm'}`}
                    >
                        {t.prayers.yours}
                    </button>
                    {CATEGORIES.filter(c => c !== 'All').map(cat => (
                        <button
                            key={cat}
                            onClick={() => setFilter(cat as PrayerCategory)}
                            className={`shrink-0 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${filter === cat ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-600/30' : 'bg-white text-emerald-600 border border-emerald-100 shadow-sm'}`}
                        >
                            {t.prayers.categories[cat as PrayerCategory]}
                        </button>
                    ))}
                </div>
            </div>

            {/* Vertical Social Feed */}
            <div className="max-w-2xl mx-auto px-4 pt-6 space-y-8 pb-32">
                {isLoading && prayers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-emerald-600/30">
                        <i className="fa-solid fa-circle-notch fa-spin text-4xl mb-6"></i>
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">{t.prayers.loading}</span>
                    </div>
                ) : filteredPrayers.length === 0 ? (
                    <div className="text-center py-32 px-10 bg-white rounded-[3rem] border border-emerald-100/50 shadow-sm">
                        <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-200 mx-auto mb-6">
                            <i className="fa-solid fa-hands-holding-circle text-4xl"></i>
                        </div>
                        <p className="text-emerald-900/40 font-medium text-sm tracking-wide">{t.prayers.emptyCategory}</p>
                    </div>
                ) : (
                    filteredPrayers.map((prayer) => (
                        <div key={prayer.id} className="bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.02)] border border-emerald-100/30 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700 relative hover:shadow-xl transition-all hover:scale-[1.01]">

                            {/* Card Header: Profile Info */}
                            <div className="p-6 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 flex items-center justify-center text-lg font-black text-emerald-700 shadow-inner overflow-hidden">
                                        {prayer.isAnonymous ? <i className="fa-solid fa-user-secret"></i> : (
                                            prayer.userAvatar ? <img src={prayer.userAvatar} alt="avatar" className="w-full h-full object-cover" /> : (prayer.userName?.[0] || 'U')
                                        )}
                                    </div>
                                    <div className="text-left">
                                        <h4 className="font-black text-sm text-emerald-950 uppercase tracking-tight leading-none mb-1.5 flex items-center gap-2">
                                            {prayer.isAnonymous ? t.prayers.create.anonymousLabel : (prayer.userName || 'User')}
                                            {prayer.userId === user.uid && <span className="bg-amber-400/20 text-amber-700 text-[8px] px-2 py-0.5 rounded-full font-black">VOCÊ</span>}
                                        </h4>
                                        <div className="flex items-center gap-3">
                                            <span className="bg-emerald-50 text-emerald-600 text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-tighter border border-emerald-100/50">{t.prayers.categories[prayer.category]}</span>
                                            <span className="text-[10px] font-bold text-emerald-300 uppercase letter-spacing-widest">{getRelativeTime(prayer.createdAt)}</span>
                                        </div>
                                    </div>
                                </div>

                                {user.uid === prayer.userId && (
                                    <div className="flex gap-2">
                                        <button onClick={(e) => { e.stopPropagation(); setEditingPrayer(prayer); setIsCreatorOpen(true); }} className="w-9 h-9 rounded-xl text-emerald-300 hover:text-emerald-600 hover:bg-emerald-50 transition-all flex items-center justify-center"><i className="fa-solid fa-pen text-sm"></i></button>
                                        <button onClick={(e) => handleDeleteClick(prayer.id, e)} className="w-9 h-9 rounded-xl text-red-100 hover:text-red-500 hover:bg-red-50 transition-all flex items-center justify-center"><i className="fa-solid fa-trash text-sm"></i></button>
                                    </div>
                                )}
                            </div>

                            {/* Card Body: Content Section with Spiritual Backdrop */}
                            <div className={`mx-6 rounded-[2rem] p-8 relative overflow-hidden bg-gradient-to-br ${prayer.colorTheme || 'from-emerald-800 to-emerald-950'} min-h-[220px] flex items-center justify-center group shadow-2xl`}>
                                <div className="absolute inset-0 bg-black/10 mix-blend-overlay opacity-30"></div>
                                <div className="absolute top-4 right-6 opacity-20 text-4xl text-white/40"><i className="fa-solid fa-quote-right"></i></div>
                                <p className="text-xl md:text-2xl font-serif italic text-white leading-[1.6] relative z-10 text-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] px-4">
                                    "{prayer.content}"
                                </p>
                                <div className="absolute bottom-4 left-6 opacity-20 text-4xl text-white/40"><i className="fa-solid fa-quote-left"></i></div>
                            </div>

                            {/* Card Footer: Interaction Section */}
                            <div className="p-6 px-8 flex items-center justify-between">
                                <div className="flex items-center gap-6">
                                    <button
                                        onClick={(e) => handlePray(prayer.id, e)}
                                        className={`group relative flex items-center gap-3 px-8 py-4 rounded-[1.5rem] transition-all duration-300 ${prayingId === prayer.id ? 'bg-amber-400 text-emerald-950 scale-105 shadow-2xl shadow-amber-400/40 ring-4 ring-amber-400/20' : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 hover:scale-[1.02]'}`}
                                    >
                                        <div className={`relative ${prayingId === prayer.id ? 'animate-bounce' : ''}`}>
                                            <i className={`fa-solid fa-hands-praying text-lg`}></i>
                                        </div>
                                        <span className="text-[11px] font-black uppercase tracking-[0.2em]">{t.prayers.prayButton}</span>

                                        {/* Particle burst effect simplified */}
                                        {prayingId === prayer.id && (
                                            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                                <div className="w-full h-full animate-ping rounded-full bg-amber-400/30 scale-150"></div>
                                            </div>
                                        )}
                                    </button>
                                </div>
                                <div className="text-right">
                                    <div className="flex items-center gap-2 justify-end mb-1">
                                        <div className="flex -space-x-2">
                                            {[...Array(3)].map((_, i) => (
                                                <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-emerald-100 flex items-center justify-center text-[8px] font-black text-emerald-600">
                                                    <i className="fa-solid fa-user"></i>
                                                </div>
                                            ))}
                                        </div>
                                        <span className="text-[10px] font-black text-emerald-950 uppercase tracking-widest leading-none">+{prayer.prayerCount}</span>
                                    </div>
                                    <p className="text-[9px] font-bold text-emerald-400 uppercase tracking-tighter opacity-70">{t.prayers.prayedCount}</p>
                                </div>
                            </div>

                            {/* Toast-like overlay inside card when praying */}
                            {prayingId === prayer.id && (
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 animate-in zoom-in fade-in duration-300 pointer-events-none">
                                    <div className="bg-emerald-950/90 backdrop-blur-md text-white px-6 py-3 rounded-2xl shadow-2xl border border-emerald-400/30 flex items-center gap-3">
                                        <i className="fa-solid fa-heart text-amber-400 animate-pulse"></i>
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">AMÉM!</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Float Action Overlay for Modals/Toasts */}
            {isCreatorOpen && <PrayerCreator lang={lang} user={user} onClose={() => setIsCreatorOpen(false)} onSubmit={handleCreateSubmit} initialData={editingPrayer} />}
            {showDeleteModal && (
                <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-emerald-950/40 backdrop-blur-lg animate-in fade-in duration-500">
                    <div className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-[0_50px_100px_rgba(0,0,0,0.3)] text-center border border-emerald-50">
                        <div className="w-20 h-20 bg-red-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-3xl text-red-500 shadow-inner">
                            <i className="fa-solid fa-trash-can"></i>
                        </div>
                        <h3 className="text-2xl font-black text-emerald-950 mb-3 tracking-tight">{t.prayers.deleteModal.title}</h3>
                        <p className="text-sm text-emerald-800/50 mb-10 leading-relaxed px-4">{t.prayers.deleteModal.message}</p>
                        <div className="flex gap-4">
                            <button onClick={() => { setShowDeleteModal(false); setPrayerToDeleteId(null); }} className="flex-1 py-5 bg-emerald-50 text-emerald-700 rounded-[1.5rem] font-black text-[11px] uppercase tracking-[0.2em] hover:bg-emerald-100 transition-all">{t.prayers.deleteModal.cancel}</button>
                            <button onClick={confirmDelete} className="flex-1 py-5 bg-red-500 text-white rounded-[1.5rem] font-black text-[11px] uppercase tracking-[0.2em] hover:bg-red-600 transition-all shadow-2xl shadow-red-500/40">{t.prayers.deleteModal.confirm}</button>
                        </div>
                    </div>
                </div>
            )}
            {toast && (
                <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[300] flex items-center gap-4 px-8 py-5 bg-emerald-950/95 backdrop-blur-xl border border-emerald-800/50 rounded-[2rem] shadow-2xl animate-in slide-in-from-bottom-12 fade-in duration-500">
                    <div className={`w-3 h-3 rounded-full ${toast.type === 'success' ? 'bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.6)]' : 'bg-red-500'}`}></div>
                    <span className="text-emerald-50 font-black text-[11px] uppercase tracking-[0.2em]">{toast.msg}</span>
                </div>
            )}
        </div>
    );
};

export default PrayerStories;
