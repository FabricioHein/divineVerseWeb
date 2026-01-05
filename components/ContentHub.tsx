
import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { speakTTS, stopTTS } from '../services/ttsService';
import { getStoriesForLanguage, Story } from '../services/storiesData';

const UI_LABELS = {
    [Language.PT_BR]: {
        featured: 'Destaque',
        watch: 'Assistir',
        details: 'Detalhes',
        listen: 'Ouvir História',
        stop: 'Parar',
        moralTitle: 'Moral da História',
        duration: 'min'
    },
    [Language.EN]: {
        featured: 'Featured',
        watch: 'Watch',
        details: 'Details',
        listen: 'Listen to Story',
        stop: 'Stop',
        moralTitle: 'Moral of the Story',
        duration: 'min'
    },
    [Language.ES]: {
        featured: 'Destacado',
        watch: 'Ver',
        details: 'Detalles',
        listen: 'Escuchar Historia',
        stop: 'Detener',
        moralTitle: 'Moraleja',
        duration: 'min'
    }
};

interface ContentHubProps {
    lang: Language;
    voice?: string;
}

const ContentHub: React.FC<ContentHubProps> = ({ lang, voice }) => {
    const [stories, setStories] = useState<Story[]>([]);
    const ui = UI_LABELS[lang] || UI_LABELS[Language.PT_BR];

    useEffect(() => {
        setStories(getStoriesForLanguage(lang));
    }, [lang]);

    // Safety check if stories are empty (shouldn't happen with our service)
    const featuredStory = stories.length > 0 ? stories[0] : null;
    const [selectedStory, setSelectedStory] = useState<Story | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    // Group stories by category
    const categories = Array.from(new Set(stories.map(s => s.category)));

    const handlePlay = async (text: string) => {
        if (isPlaying) {
            stopTTS();
            setIsPlaying(false);
        } else {
            setIsPlaying(true);
            try {
                await speakTTS(text, lang, voice);
            } catch (e) {
                console.error(e);
            } finally {
                setIsPlaying(false);
            }
        }
    };

    const handleCloseModal = () => {
        stopTTS();
        setIsPlaying(false);
        setSelectedStory(null);
    };

    if (!featuredStory) return null;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            {/* Hero Section */}
            <div
                className={`relative h-[50vh] rounded-[3rem] overflow-hidden shadow-2xl group cursor-pointer bg-cover bg-center`}
                onClick={() => setSelectedStory(featuredStory)}
                style={{
                    backgroundImage: featuredStory.imageUrl ? `url(${featuredStory.imageUrl})` : undefined
                }}
            >
                {/* Fallback Gradient if no image (or overlay) */}
                <div className={`absolute inset-0 bg-gradient-to-br ${featuredStory.imageGradient} ${featuredStory.imageUrl ? 'opacity-30 mix-blend-overlay' : 'opacity-90'}`}></div>
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/40 to-transparent"></div>

                <div className="absolute bottom-0 left-0 p-10 md:p-14 w-full md:w-2/3 space-y-4">
                    <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white/90 text-[10px] font-black uppercase tracking-widest border border-white/10">
                        {ui.featured}
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black text-white serif italic drop-shadow-lg leading-tight">
                        {featuredStory.title}
                    </h1>
                    <p className="text-white/80 font-medium text-lg line-clamp-2 md:line-clamp-3 leading-relaxed max-w-xl">
                        {featuredStory.description}
                    </p>
                    <div className="flex items-center gap-4 pt-4">
                        <button className="px-8 py-4 bg-white text-emerald-950 rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center gap-3 hover:bg-emerald-50 transition-colors shadow-xl">
                            <i className="fa-solid fa-play"></i> {ui.watch}
                        </button>
                        <button className="px-8 py-4 bg-white/10 backdrop-blur-md text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center gap-3 hover:bg-white/20 transition-colors border border-white/10">
                            <i className="fa-solid fa-circle-info"></i> {ui.details}
                        </button>
                    </div>
                </div>
            </div>

            {/* Categories Rows */}
            {categories.map(cat => (
                <section key={cat} className="space-y-4">
                    <h3 className="text-xl font-black text-emerald-950 serif italic px-4">{cat}</h3>

                    <div className="flex gap-4 overflow-x-auto pb-8 px-4 snap-x custom-scrollbar">
                        {stories.filter(s => s.category === cat).map(story => (
                            <div
                                key={story.id}
                                onClick={() => setSelectedStory(story)}
                                className="flex-shrink-0 w-64 md:w-80 group cursor-pointer snap-start"
                            >
                                <div
                                    className={`aspect-video rounded-[2rem] bg-gradient-to-br ${story.imageGradient} relative overflow-hidden shadow-lg shadow-emerald-900/5 transition-all duration-300 group-hover:scale-105 group-hover:shadow-xl bg-cover bg-center`}
                                    style={{
                                        backgroundImage: story.imageUrl ? `url(${story.imageUrl})` : undefined
                                    }}
                                >
                                    {/* Overlay for legibility if image exists */}
                                    <div className={`absolute inset-0 ${story.imageUrl ? 'bg-black/30' : 'bg-black/10'} group-hover:bg-transparent transition-colors`}></div>

                                    <div className="absolute bottom-4 left-4 right-4 z-10">
                                        <h4 className="text-white font-black text-lg drop-shadow-md truncate">{story.title}</h4>
                                        <p className="text-white/70 text-xs font-bold uppercase tracking-widest">{story.duration}</p>
                                    </div>
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                        <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white text-xl border border-white/30">
                                            <i className="fa-solid fa-play"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            ))}

            {/* Story Detail Modal */}
            {selectedStory && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-[#061a14]/90 backdrop-blur-xl animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-4xl h-[85vh] rounded-[3rem] overflow-hidden flex flex-col shadow-2xl relative animate-in zoom-in slide-in-from-bottom-8 duration-500">

                        <button
                            onClick={handleCloseModal}
                            className="absolute top-6 right-6 z-10 w-10 h-10 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-white/40 transition-colors"
                        >
                            <i className="fa-solid fa-xmark"></i>
                        </button>

                        {/* Header / Hero of Modal */}
                        <div
                            className={`h-64 md:h-80 shrink-0 relative bg-gradient-to-br ${selectedStory.imageGradient} bg-cover bg-center`}
                            style={{
                                backgroundImage: selectedStory.imageUrl ? `url(${selectedStory.imageUrl})` : undefined
                            }}
                        >
                            <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/60 to-transparent"></div>
                            <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full z-10">
                                <span className="text-emerald-200 text-xs font-black uppercase tracking-[0.2em] mb-2 block">{selectedStory.category}</span>
                                <h2 className="text-3xl md:text-5xl font-black text-white serif italic mb-4">{selectedStory.title}</h2>
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => handlePlay(selectedStory.content)}
                                        className="px-6 py-3 bg-white text-emerald-950 rounded-xl font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2 hover:bg-emerald-50 transition-colors shadow-lg"
                                    >
                                        {isPlaying ? <><i className="fa-solid fa-stop"></i> {ui.stop}</> : <><i className="fa-solid fa-play"></i> {ui.listen}</>}
                                    </button>
                                    <span className="px-4 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl font-bold text-xs border border-white/10 flex items-center gap-2">
                                        <i className="fa-regular fa-clock"></i> {selectedStory.duration}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Content Scrolling */}
                        <div className="flex-1 overflow-y-auto p-8 md:p-12 custom-scrollbar">
                            <p className="text-emerald-900 text-lg md:text-xl leading-loose font-medium serif">
                                <span className="float-left text-5xl md:text-6xl font-black text-emerald-300 pr-4 pt-2 -mt-2 italic serif">"</span>
                                {selectedStory.content}
                            </p>

                            <div className="mt-12 p-8 bg-emerald-50 rounded-[2rem] border border-emerald-100 flex flex-col md:flex-row gap-6 items-center text-center md:text-left">
                                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center text-3xl shrink-0">
                                    <i className="fa-solid fa-lightbulb"></i>
                                </div>
                                <div>
                                    <h4 className="text-emerald-950 font-black text-lg mb-2">{ui.moralTitle}</h4>
                                    <p className="text-emerald-800/80 text-sm font-medium leading-relaxed">
                                        {selectedStory.moral}
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default ContentHub;
