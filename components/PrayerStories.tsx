import React, { useState, useEffect, useCallback } from 'react';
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
    const [viewMode, setViewMode] = useState<'feed' | 'story'>('feed');
    const [activeIndex, setActiveIndex] = useState(0);

    // Creator State
    const [isCreatorOpen, setIsCreatorOpen] = useState(false);
    const [editingPrayer, setEditingPrayer] = useState<PrayerRequest | undefined>(undefined);

    // UI States
    const [isLoading, setIsLoading] = useState(true);
    const [hasPrayedCurrent, setHasPrayedCurrent] = useState(false);
    const [showPrayedAnimation, setShowPrayedAnimation] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [prayerToDelete, setPrayerToDelete] = useState<string | null>(null);
    const [toast, setToast] = useState<{ msg: string, type: 'success' | 'error' } | null>(null);

    const loadPrayers = useCallback(async () => {
        setIsLoading(true);
        const data = await prayerService.getPrayers('All');
        setPrayers(data);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadPrayers();
    }, [loadPrayers]);

    // Active Story Logic
    const activeStory = prayers[activeIndex];

    const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleOpenStory = (index: number) => {
        setActiveIndex(index);
        setViewMode('story');
        setHasPrayedCurrent(false);
    };

    const handleReturnToFeed = () => {
        setViewMode('feed');
    };

    const handleNext = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (activeIndex < prayers.length - 1) {
            setActiveIndex(prev => prev + 1);
            setHasPrayedCurrent(false);
        } else {
            setActiveIndex(0);
            setHasPrayedCurrent(false);
        }
    };

    const handlePrev = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (activeIndex > 0) {
            setActiveIndex(prev => prev - 1);
            setHasPrayedCurrent(false);
        }
    };

    const handlePray = async () => {
        if (hasPrayedCurrent || !activeStory) return;

        setShowPrayedAnimation(true);
        setTimeout(() => setShowPrayedAnimation(false), 2000);

        setHasPrayedCurrent(true);

        const updated = [...prayers];
        updated[activeIndex] = {
            ...activeStory,
            prayerCount: activeStory.prayerCount + 1
        };
        setPrayers(updated);

        await prayerService.incrementPrayerCount(activeStory.id);
    };

    const handleCreateSubmit = async (data: any) => {
        setIsLoading(true);
        try {
            if (editingPrayer) {
                await prayerService.updatePrayer(editingPrayer.id, data.content, data.category, data.colorTheme, data.isAnonymous);
                showToast(t.prayers.actions.updateSuccess);
                setEditingPrayer(undefined);
            } else {
                await prayerService.addPrayer(data);
                showToast(t.prayers.actions.createSuccess);
            }
            await loadPrayers();
            setIsCreatorOpen(false);
        } catch (e) {
            console.error(e);
            setIsLoading(false);
        }
    };

    const handleDeleteClick = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setPrayerToDelete(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!prayerToDelete) return;
        setIsLoading(true);
        try {
            await prayerService.deletePrayer(prayerToDelete);
            await loadPrayers();
            if (viewMode === 'story') setViewMode('feed');
            showToast(t.prayers.actions.deleteSuccess);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
            setShowDeleteModal(false);
            setPrayerToDelete(null);
        }
    };

    const handleEdit = (prayer: PrayerRequest, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingPrayer(prayer);
        setIsCreatorOpen(true);
    };

    const getRelativeTime = (dateStr: string) => {
        try {
            const date = new Date(dateStr);
            const now = new Date();
            const diffMs = now.getTime() - date.getTime();
            const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
            if (Math.floor(diffMs / (1000 * 60)) < 60) return `${Math.floor(diffMs / (1000 * 60))}m`;
            if (diffHrs < 24) return `${diffHrs}h`;
            return `${Math.floor(diffHrs / 24)}d`;
        } catch (e) { return ''; }
    };

    // Shared Components for Overlays
    const renderOverlays = () => (
        <>
            {/* Creator Modal */}
            {isCreatorOpen && (
                <PrayerCreator
                    lang={lang}
                    user={user}
                    onClose={() => setIsCreatorOpen(false)}
                    onSubmit={handleCreateSubmit}
                    initialData={editingPrayer}
                />
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-sm rounded-[2rem] p-8 shadow-2xl animate-in zoom-in slide-in-from-bottom-10 duration-500 text-center">
                        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl text-red-500 border border-red-100">
                            <i className="fa-solid fa-trash-can"></i>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{t.prayers.deleteModal.title}</h3>
                        <p className="text-sm text-gray-500 mb-8 leading-relaxed">{t.prayers.deleteModal.message}</p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-gray-200 transition-colors"
                            >
                                {t.prayers.deleteModal.cancel}
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-red-600 transition-colors shadow-lg shadow-red-500/30"
                            >
                                {t.prayers.deleteModal.confirm}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toast && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-6 py-3 bg-white/90 backdrop-blur-md border border-emerald-100 rounded-full shadow-xl animate-in slide-in-from-bottom-10 fade-in duration-300">
                    <div className={`w-2 h-2 rounded-full ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                    <span className="text-emerald-950 font-bold text-xs">{toast.msg}</span>
                </div>
            )}
        </>
    );

    // --- RENDER FEED ---
    if (viewMode === 'feed') {
        const renderCategorySection = (cat: PrayerCategory | 'All') => {
            const categoryPrayers = cat === 'All' ? prayers : prayers.filter(p => p.category === cat);
            if (categoryPrayers.length === 0) return null;

            return (
                <div key={cat} className="mb-8 pl-4 animate-in slide-in-from-right-4 duration-500">
                    <div className="flex items-center justify-between pr-4 mb-3">
                        <h3 className="text-emerald-950 font-bold text-lg flex items-center gap-2">
                            {t.prayers.categories[cat]}
                            <span className="bg-emerald-100 text-emerald-600 text-[10px] px-2 py-0.5 rounded-full">{categoryPrayers.length}</span>
                        </h3>
                    </div>

                    <div className="flex gap-4 overflow-x-auto pb-4 pr-4 no-scrollbar snap-x">
                        {categoryPrayers.map((prayer) => (
                            <button
                                key={prayer.id}
                                onClick={() => handleOpenStory(prayers.indexOf(prayer))}
                                className={`shrink-0 w-40 h-64 rounded-2xl relative overflow-hidden shadow-lg snap-center group hover:scale-105 transition-transform bg-gradient-to-br ${prayer.colorTheme}`}
                            >
                                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors"></div>
                                <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
                                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 text-[10px] font-bold text-white">
                                        {prayer.isAnonymous ? <i className="fa-solid fa-user-secret"></i> : (prayer.userName?.[0] || 'U')}
                                    </div>
                                </div>

                                <div className="absolute inset-0 flex items-center justify-center p-4">
                                    <p className="text-white text-xs font-serif font-medium text-center line-clamp-4 leading-relaxed drop-shadow-md opacity-90">
                                        "{prayer.content}"
                                    </p>
                                </div>

                                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white/80">
                                    <span className="text-[10px] font-bold">{getRelativeTime(prayer.createdAt)}</span>
                                    <div className="flex items-center gap-1 text-[10px]">
                                        <i className="fa-solid fa-hands-praying"></i> {prayer.prayerCount}
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            );
        };

        return (
            <div className="h-[calc(100vh-80px)] w-full bg-stone-50 overflow-y-auto pb-20 custom-scrollbar">
                {/* Feed Header */}
                <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md p-4 border-b border-stone-200 flex justify-between items-center shadow-sm">
                    <div>
                        <h2 className="text-xl font-bold text-emerald-900">{t.prayers.title}</h2>
                        <p className="text-xs text-stone-500">{t.prayers.subtitle}</p>
                    </div>
                    <button
                        onClick={() => { setEditingPrayer(undefined); setIsCreatorOpen(true); }}
                        className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg hover:bg-emerald-500 transition-colors"
                    >
                        <i className="fa-solid fa-plus"></i>
                    </button>
                </div>

                {isLoading && prayers.length === 0 ? (
                    <div className="h-64 flex flex-col items-center justify-center text-emerald-500 animate-pulse">
                        <i className="fa-solid fa-circle-notch fa-spin text-3xl mb-4"></i>
                        <span className="text-xs uppercase tracking-widest">{t.prayers.loading}</span>
                    </div>
                ) : prayers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-6 text-center text-gray-500">
                        <i className="fa-solid fa-hands-praying text-5xl mb-4 opacity-50"></i>
                        <p>{t.prayers.emptyCategory}</p>
                        <button onClick={() => setIsCreatorOpen(true)} className="mt-4 text-emerald-500 font-bold text-sm">
                            {t.prayers.beFirst}
                        </button>
                    </div>
                ) : (
                    <div className="pt-6">
                        {CATEGORIES.map(cat => renderCategorySection(cat))}
                    </div>
                )}

                {renderOverlays()}
            </div>
        );
    }

    // --- RENDER STORY VIEW ---
    return (
        <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center animate-in fade-in duration-200">
            {/* Close Button */}
            <button
                onClick={handleReturnToFeed}
                className="absolute top-4 left-4 z-[60] w-10 h-10 rounded-full bg-black/20 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-colors"
            >
                <i className="fa-solid fa-arrow-left"></i>
            </button>

            {/* Background blurred for depth */}
            <div className={`absolute inset-0 bg-gradient-to-br ${activeStory?.colorTheme} opacity-40 blur-3xl scale-110 transition-colors duration-1000`}></div>

            {/* Main Story Container (Responsive) */}
            <div className="w-full h-full md:w-[380px] md:h-[680px] md:max-h-[85vh] md:rounded-[2.5rem] relative bg-gray-900 shadow-2xl overflow-hidden flex flex-col mx-auto border-[8px] border-white/5 md:border-white/10">

                {activeStory && (
                    <>
                        {/* Dynamic Background of Card */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${activeStory.colorTheme} opacity-100 transition-colors duration-700`}></div>
                        <div className="absolute inset-0 bg-black/20"></div> {/* Overlay for text contrast */}

                        {/* Content Layer */}
                        <div className="relative z-20 flex-1 flex flex-col p-6 pt-12 text-white">

                            {/* Header: User Info */}
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    {activeStory.isAnonymous ? (
                                        <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                                            <i className="fa-solid fa-user-secret text-lg"></i>
                                        </div>
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-white/20 overflow-hidden border border-white/30">
                                            {activeStory.userAvatar
                                                ? <img src={activeStory.userAvatar} alt="User" />
                                                : <div className="w-full h-full flex items-center justify-center font-bold bg-white/10">{(activeStory.userName || 'U')[0]}</div>
                                            }
                                        </div>
                                    )}
                                    <div>
                                        <h4 className="font-bold text-sm shadow-black/50 drop-shadow-md flex items-center gap-2">
                                            {activeStory.isAnonymous ? t.prayers.create.anonymousLabel : (activeStory.userName || t.prayers.userFallback)}
                                            <span className="text-[10px] font-normal opacity-70">• {getRelativeTime(activeStory.createdAt)}</span>
                                        </h4>
                                        <div className="flex items-center gap-2">
                                            <span className="bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider">
                                                {t.prayers.categories[activeStory.category]}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="bg-black/30 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-2 border border-white/10">
                                        <i className="fa-solid fa-hands-praying text-emerald-400 text-xs"></i>
                                        <span className="text-xs font-bold">{activeStory.prayerCount}</span>
                                    </div>

                                    {/* Edit/Delete Actions for Owner */}
                                    {user.uid === activeStory.userId && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={(e) => handleEdit(activeStory, e)}
                                                className="w-8 h-8 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center hover:bg-white/20 transition-colors"
                                            >
                                                <i className="fa-solid fa-pen text-xs"></i>
                                            </button>
                                            <button
                                                onClick={(e) => handleDeleteClick(activeStory.id, e)}
                                                className="w-8 h-8 rounded-full bg-red-500/20 backdrop-blur-md flex items-center justify-center hover:bg-red-500/40 transition-colors text-red-200"
                                            >
                                                <i className="fa-solid fa-trash text-xs"></i>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Main Text */}
                            <div className="flex-1 flex items-center justify-center px-4">
                                <p className="text-xl md:text-2xl font-serif font-medium leading-relaxed text-center drop-shadow-xl animate-in zoom-in-95 duration-700">
                                    "{activeStory.content}"
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="mt-auto space-y-6 pb-8">

                                {/* Pray Button */}
                                <div className="flex flex-col items-center gap-4">
                                    {!hasPrayedCurrent ? (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handlePray(); }}
                                            className="w-full py-4 bg-white/20 backdrop-blur-xl hover:bg-white/30 transition-all rounded-[2rem] font-bold text-sm border border-white/40 flex items-center justify-center gap-3 group active:scale-95 shadow-lg shadow-black/20 block"
                                        >
                                            <i className="fa-solid fa-hands-praying text-xl group-hover:-translate-y-1 transition-transform"></i>
                                            {t.prayers.prayButton}
                                        </button>
                                    ) : (
                                        <div className="py-4 px-6 bg-emerald-500/20 backdrop-blur-xl border border-emerald-400/30 rounded-[2rem] text-emerald-100 font-bold text-sm flex items-center gap-3 animate-in fade-in zoom-in">
                                            <i className="fa-solid fa-check"></i> {t.prayers.prayed}
                                        </div>
                                    )}
                                </div>

                                <div className="text-center">
                                    <p className="text-[10px] opacity-50 uppercase tracking-[0.2em] font-bold">
                                        {activeStory.prayerCount} {t.prayers.prayedCount}
                                    </p>
                                </div>

                            </div>
                        </div>
                    </>
                )}

                {/* Touch Navigation Zones */}
                <div onClick={handlePrev} className="absolute inset-y-0 left-0 w-1/3 z-10"></div>
                <div onClick={handleNext} className="absolute inset-y-0 right-0 w-1/3 z-10"></div>

                {/* Prayed Animation Overlay */}
                {showPrayedAnimation && (
                    <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
                        <i className="fa-solid fa-hands-praying text-9xl text-white opacity-0 animate-[ping_1s_ease-out_forwards]"></i>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <i className="fa-solid fa-hands-praying text-9xl text-emerald-300 animate-[bounce_1s_infinite]"></i>
                        </div>
                    </div>
                )}
            </div>

            {renderOverlays()}
        </div>
    );
};

export default PrayerStories;
