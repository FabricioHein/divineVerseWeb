
import React, { useState, useEffect } from 'react';
import { DailyStudy, Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { speakTTS, stopTTS } from '../services/ttsService';

interface DailyStudyCardProps {
  study: DailyStudy;
  lang: Language;
  isCompleted: boolean;
  onToggleComplete: () => void;
  voice?: string;
}

const DailyStudyCard: React.FC<DailyStudyCardProps> = ({ study, lang, isCompleted, onToggleComplete, voice }) => {
  const t = TRANSLATIONS[lang];
  const [playingSection, setPlayingSection] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);

  useEffect(() => {
    return () => stopTTS();
  }, []);

  const stopAudio = () => {
    stopTTS();
    setPlayingSection(null);
    setAudioLoading(false);
  };

  const playAudio = async (section: string, text: string) => {
    if (playingSection === section) {
      stopAudio();
      return;
    }

    stopAudio();
    setPlayingSection(section);
    setAudioLoading(true);

    try {
      await speakTTS(text, lang, voice);
      setPlayingSection(null);
    } catch (e) {
      console.error(e);
      setPlayingSection(null);
    } finally {
      setAudioLoading(false);
    }
  };

  const renderPlayButton = (section: string, text: string) => (
    <button
      onClick={() => playAudio(section, text)}
      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${playingSection === section
        ? 'bg-emerald-950 text-white animate-pulse'
        : 'bg-emerald-100/50 text-emerald-600 hover:bg-emerald-200 hover:scale-110'
        }`}
    >
      {playingSection === section
        ? <i className="fa-solid fa-stop text-xs"></i>
        : <i className="fa-solid fa-volume-high text-xs"></i>
      }
    </button>
  );

  return (
    <div className="bg-white rounded-[3rem] overflow-hidden border border-emerald-50 shadow-xl shadow-emerald-900/5 transition-all animate-in fade-in slide-in-from-bottom-4 duration-500 border-l-8 border-l-emerald-600">
      <div className={`px-8 py-6 flex items-center justify-between border-b border-emerald-50/50 ${isCompleted ? 'bg-emerald-50' : 'bg-white'}`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black italic serif ${isCompleted ? 'bg-emerald-600 text-white shadow-lg' : 'bg-emerald-50 text-emerald-900 shadow-inner'}`}>
            {study.day}
          </div>
          <div>
            <h3 className="font-black text-xl text-emerald-950 serif italic leading-tight">{study.title}</h3>
            <p className="text-[9px] uppercase font-black text-emerald-700/40 tracking-widest">{t.day} {study.day}</p>
          </div>
        </div>
        <button
          onClick={onToggleComplete}
          className={`w-12 h-12 rounded-2xl transition-all flex items-center justify-center ${isCompleted
            ? 'bg-emerald-100 text-emerald-600'
            : 'bg-emerald-50 text-emerald-200 hover:text-emerald-500 hover:bg-emerald-100/50'
            }`}
        >
          {isCompleted ? <i className="fa-solid fa-check-double text-lg"></i> : <i className="fa-regular fa-circle text-lg"></i>}
        </button>
      </div>

      <div className="p-8 space-y-8">
        <section className="bg-emerald-50/30 p-6 rounded-[2rem] border border-emerald-50 relative">
          <div className="flex justify-between items-start mb-3">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700/50 flex items-center gap-2">
              <i className="fa-solid fa-scroll text-emerald-400"></i> {t.passage}
            </h4>
            {renderPlayButton('passage', study.passage.reference + ". " + (study.passage.text || ""))}
          </div>
          <p className="text-2xl serif italic text-emerald-950 font-black leading-relaxed">
            "{study.passage.reference}"
          </p>
        </section>

        <section className="px-2">
          <div className="flex justify-between items-start mb-3">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700/50 flex items-center gap-2">
              <i className="fa-solid fa-feather-pointed text-emerald-400"></i> {t.devotional}
            </h4>
            {renderPlayButton('devotional', study.devotional)}
          </div>
          <p className="text-[#1a2e28] leading-[1.8] text-lg font-medium">
            {study.devotional}
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <section className="bg-emerald-50/50 p-6 rounded-[2rem] border border-emerald-100/50 group hover:bg-emerald-100/50 transition-colors">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-800/40 mb-3">
              {t.reflection}
            </h4>
            <p className="text-md text-emerald-900 italic font-black serif">
              {study.reflectionQuestion}
            </p>
          </section>

          <section className="bg-blue-50/50 p-6 rounded-[2rem] border border-blue-100/50 group hover:bg-blue-100/50 transition-colors relative">
            <div className="flex justify-between items-start">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-800/40 mb-3">
                {t.prayer}
              </h4>
              {renderPlayButton('prayer', study.prayerSuggestion)}
            </div>
            <p className="text-md text-blue-900 leading-relaxed font-medium">
              {study.prayerSuggestion}
            </p>
          </section>
        </div>

        <section className="pt-8 border-t border-emerald-50 flex items-start gap-5">
          <div className="w-14 h-14 rounded-[1.5rem] bg-[#061a14] text-emerald-400 flex items-center justify-center shrink-0 shadow-xl shadow-emerald-950/20">
            <i className="fa-solid fa-leaf text-xl"></i>
          </div>
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700/40 mb-1.5">
              {t.action}
            </h4>
            <p className="text-emerald-950 font-black text-lg leading-tight serif italic">
              {study.dailyAction}
            </p>
          </div>
        </section>

        <button
          onClick={onToggleComplete}
          className={`w-full py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] transition-all shadow-2xl active:scale-95 ${isCompleted
            ? 'bg-emerald-100 text-emerald-700 shadow-emerald-900/5'
            : 'bg-emerald-950 text-white hover:bg-emerald-900 shadow-emerald-950/20'
            }`}
        >
          {isCompleted ? (
            <span className="flex items-center justify-center gap-3">
              <i className="fa-solid fa-crown text-emerald-500"></i> {t.completed}
            </span>
          ) : t.markComplete}
        </button>
      </div>
    </div>
  );
};

export default DailyStudyCard;
