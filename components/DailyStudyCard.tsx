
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
  onNext?: () => void;
  onPrev?: () => void;
  hasNext?: boolean;
  hasPrev?: boolean;
}

const DailyStudyCard: React.FC<DailyStudyCardProps> = ({ study, lang, isCompleted, onToggleComplete, voice, onNext, onPrev, hasNext, hasPrev }) => {
  const t = TRANSLATIONS[lang];
  const [playingSection, setPlayingSection] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);

  // Settings state (similar to BibleReader)
  const [showSettings, setShowSettings] = useState(false);
  const [fontSize, setFontSize] = useState(1);
  const [volume, setVolume] = useState(0.8);

  const [showCompletionMessage, setShowCompletionMessage] = useState(false);

  useEffect(() => {
    return () => stopTTS();
  }, []);

  const stopAudio = () => {
    stopTTS();
    setPlayingSection(null);
    setAudioLoading(false);
  };

  const handleToggleCompleteStudy = () => {
    onToggleComplete();

    if (!isCompleted) {
      setShowCompletionMessage(true);
      setTimeout(() => {
        setShowCompletionMessage(false);
        if (onNext) onNext();
      }, 3000);
    }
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
      await speakTTS(text, lang, voice); // Note: Volume/Rate logic might need updates in TTS service if we want to support it dynamically here
      setPlayingSection(null);
    } catch (e) {
      console.error(e);
      setPlayingSection(null);
    } finally {
      setAudioLoading(false);
    }
  };

  const playFullStudy = async () => {
    if (playingSection === 'all') {
      stopAudio();
      return;
    }
    stopAudio();
    setPlayingSection('all');
    setAudioLoading(true);

    const fullText = `
        Dia ${study.day}. ${study.title}.
        Passagem: ${study.passage.reference}. ${study.passage.text || ''}.
        Devocional: ${study.devotional}.
        Reflexão: ${study.reflectionQuestion}.
        Oração: ${study.prayerSuggestion}.
        Ação: ${study.dailyAction}.
      `;

    try {
      await speakTTS(fullText, lang, voice);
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
    <div className="pb-32 relative">
      <div className="bg-white rounded-[3rem] overflow-hidden border border-emerald-50 shadow-xl shadow-emerald-900/5 transition-all animate-in fade-in slide-in-from-bottom-4 duration-500">

        {/* Updated Header with Emerald Theme */}
        <div className="bg-[#061a14] text-emerald-50 p-6 shadow-xl shadow-emerald-900/20 relative overflow-hidden">
          {/* Decorative background element */}
          <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl transform rotate-12 pointer-events-none">
            <i className="fa-solid fa-book-open"></i>
          </div>

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-5">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black italic serif shadow-lg border-2 ${isCompleted ? 'bg-emerald-500 border-white text-white' : 'bg-emerald-800 border-emerald-700 text-emerald-200'}`}>
                {isCompleted && <div className="absolute -top-1 -right-1 bg-white text-emerald-600 w-5 h-5 rounded-full flex items-center justify-center text-[10px] shadow-sm"><i className="fa-solid fa-check"></i></div>}
                {study.day}
              </div>
              <div>
                <h3 className="font-black text-xl md:text-2xl text-white serif italic leading-tight mb-1">{study.title}</h3>
                <p className="text-[10px] uppercase font-bold text-emerald-200/60 tracking-[0.2em]">{t.day} {study.day}</p>
              </div>
            </div>
          </div>
        </div>

        <div className={`p-8 space-y-8 ${fontSize === 0 ? 'text-sm' : fontSize === 2 ? 'text-xl' : fontSize === 3 ? 'text-2xl' : 'text-base'}`}>
          <section className="bg-emerald-50/30 p-6 rounded-[2rem] border border-emerald-50 relative">
            <div className="flex justify-between items-start mb-3">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700/50 flex items-center gap-2">
                <i className="fa-solid fa-scroll text-emerald-400"></i> {t.passage}
              </h4>
              {renderPlayButton('passage', study.passage.reference + ". " + (study.passage.text || ""))}
            </div>
            <p className="font-black serif italic text-emerald-950 leading-relaxed opacity-90">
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
            <p
              style={{ textAlign: 'justify' }}
              className="text-[#1a2e28] leading-[1.8] font-medium">
              {study.devotional}
            </p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section className="bg-emerald-50/50 p-6 rounded-[2rem] border border-emerald-100/50 group hover:bg-emerald-100/50 transition-colors">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-800/40 mb-3">
                {t.reflection}
              </h4>
              <p className="text-emerald-900 italic font-black serif">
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
              <p
                style={{ textAlign: 'justify' }}
                className="text-blue-900 leading-relaxed font-medium">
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
              <p className="text-emerald-950 font-black leading-tight serif italic">
                {study.dailyAction}
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Completion Overlay */}
      {showCompletionMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-emerald-950/80 backdrop-blur-md animate-in fade-in duration-500">
          <div className="bg-white rounded-[3rem] p-8 md:p-12 text-center max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-500 border-4 border-emerald-100">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-600 text-3xl shadow-lg shadow-emerald-500/20">
              <i className="fa-solid fa-check-double animate-bounce"></i>
            </div>
            <h3 className="text-2xl font-black serif italic text-emerald-950 mb-3">{t.bible.completed}</h3>
            <p className="text-emerald-700/60 font-medium leading-relaxed mb-8">
              "{t.bible.completionQuote}"
              <br />
              <span className="text-xs uppercase font-black tracking-widest mt-2 block opacity-50">- {t.bible.completionReference}</span>
            </p>
            <div className="w-full bg-emerald-50 h-1.5 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 animate-[width_3s_linear_forwards] w-0"></div>
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-950/30 mt-4">
              {onNext ? t.bible.nextChapter : t.finishPlan}
            </p>
          </div>
        </div>
      )}

      {/* Floating Action Dock (Same as BibleReader) */}
      <div className="fixed bottom-[calc(90px+env(safe-area-inset-bottom))] left-4 right-4 z-40 md:w-auto md:left-1/2 md:-translate-x-1/2 md:bottom-10">
        <div className="bg-[#061a14]/90 backdrop-blur-xl p-2 rounded-2xl flex items-center justify-between gap-2 shadow-2xl shadow-emerald-900/20 border border-white/10 md:px-4">

          {/* Prev */}
          <button
            onClick={onPrev}
            disabled={!hasPrev || audioLoading}
            className="w-12 h-12 rounded-xl flex items-center justify-center text-emerald-100 disabled:opacity-30 hover:bg-white/10 transition-all"
          >
            <i className="fa-solid fa-chevron-left"></i>
          </button>

          <div className="h-8 w-px bg-white/10 mx-1"></div>

          {/* Play/Pause All */}
          <button
            onClick={playFullStudy}
            disabled={audioLoading && playingSection !== 'all'}
            className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all"
          >
            {playingSection === 'all' ? <i className="fa-solid fa-stop"></i> : <i className="fa-solid fa-play"></i>}
          </button>

          {/* Settings Toggle */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${showSettings ? 'bg-white text-emerald-900' : 'text-emerald-100 hover:bg-white/10'}`}
          >
            <i className="fa-solid fa-sliders"></i>
          </button>

          {/* Mark Read/Complete */}
          <button
            onClick={handleToggleCompleteStudy}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${isCompleted ? 'text-emerald-400 bg-emerald-500/20' : 'text-emerald-100/50 hover:bg-white/10'}`}
          >
            <i className={`fa-solid ${isCompleted ? 'fa-check-circle' : 'fa-circle-check'}`}></i>
          </button>

          <div className="h-8 w-px bg-white/10 mx-1"></div>

          {/* Next */}
          <button
            onClick={onNext}
            disabled={!hasNext || audioLoading}
            className="w-12 h-12 rounded-xl flex items-center justify-center text-emerald-100 disabled:opacity-30 hover:bg-white/10 transition-all"
          >
            <i className="fa-solid fa-chevron-right"></i>
          </button>
        </div>

        {/* Settings Popover */}
        {showSettings && (
          <div className="absolute bottom-full mb-4 left-0 right-0 p-4 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-emerald-100 animate-in slide-in-from-bottom-2 fade-in">
            <div className="space-y-4">
              {/* Font Size Control */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-emerald-900/40 tracking-widest">Tamanho do Texto</span>
                <div className="flex items-center gap-2 bg-emerald-50 rounded-lg p-1">
                  <button onClick={() => setFontSize(Math.max(0, fontSize - 1))} className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-white shadow-sm transition-all text-sm">A</button>
                  <button onClick={() => setFontSize(Math.min(3, fontSize + 1))} className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-white shadow-sm transition-all text-lg font-bold">A</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DailyStudyCard;
