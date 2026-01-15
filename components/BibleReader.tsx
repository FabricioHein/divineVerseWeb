import React, { useState, useEffect, useRef } from 'react';
import { Language, BibleBook, BibleChapter, BibleContent, Verse, BibleVersion } from '../types';
import { TRANSLATIONS } from '../constants';
import { getBibleId, getBibleBooks, getBookChapters, getChapterContent, getTestament, getAvailableBibles, BIBLE_BOOK_CHAPTER_COUNTS } from '../services/bibleApiService';
import { speakTTS, stopTTS, getBrowserVoices, TTSVoice } from '../services/ttsService';

interface BibleReaderProps {
  lang: Language;
  onActivity?: () => void;
  readChapters: string[];
  onToggleRead: (chapterId: string) => void;
  voice?: string;
  lastRead?: { book: BibleBook; chapter: BibleChapter } | null;
  onUpdateLastRead?: (book: BibleBook, chapter: BibleChapter) => void;
}

const READ_CHAPTERS_KEY = 'DivineVerse_read_chapters'; // We can remove this later or ignore it

const BibleReader: React.FC<BibleReaderProps> = ({ lang, onActivity, readChapters, onToggleRead, voice, lastRead, onUpdateLastRead }) => {
  const t = TRANSLATIONS[lang];
  // const bibleId = getBibleId(lang); // Replaced by state

  const [availableBibles, setAvailableBibles] = useState<BibleVersion[]>([]);
  const [selectedBibleVersion, setSelectedBibleVersion] = useState<string | null>(null);

  const [books, setBooks] = useState<BibleBook[]>([]);
  const [selectedBook, setSelectedBook] = useState<BibleBook | null>(null);
  const [chapters, setChapters] = useState<BibleChapter[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<BibleChapter | null>(null);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.8);
  const [fontSize, setFontSize] = useState(1);

  const [showSettings, setShowSettings] = useState(false);

  const [showCompletionMessage, setShowCompletionMessage] = useState(false);
  const [voices, setVoices] = useState<TTSVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');

  useEffect(() => {
    const loadVoices = async () => {
      const allVoices = await getBrowserVoices();
      // Filter by language roughly
      const langPrefix = lang === Language.PT_BR ? 'pt' : lang === Language.ES ? 'es' : 'en';
      const filtered = allVoices.filter(v => v.lang.toLowerCase().startsWith(langPrefix));
      setVoices(filtered);

      // Select default if not set or invalid
      if (filtered.length > 0 && (!selectedVoiceURI || !filtered.find(v => v.voiceURI === selectedVoiceURI))) {
        setSelectedVoiceURI(filtered[0].voiceURI);
      }
    };

    loadVoices();
    // Some browsers need a little kick or wait for onvoiceschanged which handles internal logic
  }, [lang, showSettings]);

  useEffect(() => {
    return () => stopTTS();
  }, []);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        const bibles = await getAvailableBibles();
        setAvailableBibles(bibles);

        // Default selection strategy
        const defaultId = getBibleId(lang);
        const found = bibles.find(b => b.id === defaultId);
        if (found) {
          setSelectedBibleVersion(found.id);
        } else if (bibles.length > 0) {
          // Try to find one matching current language
          const langCode = lang === Language.PT_BR ? 'por' : lang === Language.ES ? 'spa' : 'eng';
          const match = bibles.find(b => b.language.id === langCode);
          setSelectedBibleVersion(match ? match.id : bibles[0].id);
        } else {
          // Fallback if API fails to list bibles but we have the static ID
          setSelectedBibleVersion(defaultId);
        }

      } catch (e) {
        console.error("Failed to init bibles", e);
        setSelectedBibleVersion(getBibleId(lang));
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [lang]);

  useEffect(() => {
    if (!selectedBibleVersion) return;

    const loadBooks = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getBibleBooks(selectedBibleVersion);
        setBooks(data);
      } catch (err) {
        setError("Error loading books.");
      } finally {
        setIsLoading(false);
      }
    };
    loadBooks();
  }, [selectedBibleVersion]);

  const toggleReadStatus = (chapterId: string) => {
    const isCurrentlyRead = readChapters.includes(chapterId);
    onToggleRead(chapterId);

    if (!isCurrentlyRead) {
      // User just marked as read, show encouragement and advance
      setShowCompletionMessage(true);
      setTimeout(() => {
        setShowCompletionMessage(false);
        handleNextChapter();
      }, 3000);
    }
  };

  const parseVerses = (htmlContent: string): Verse[] => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');
    const verseElements = doc.querySelectorAll('.v');
    const parsed: Verse[] = [];

    verseElements.forEach(el => {
      const verseNum = el.textContent?.trim() || '';
      let text = '';
      let next = el.nextSibling;
      while (next && !(next instanceof Element && next.classList.contains('v'))) {
        text += next.textContent || '';
        next = next.nextSibling;
      }
      if (verseNum && text) {
        parsed.push({ number: verseNum, text: text.trim() });
      }
    });

    if (parsed.length === 0) {
      const text = doc.body.textContent || '';
      return [{ number: '1', text }];
    }

    return parsed;
  };

  const handleSelectBook = async (book: BibleBook) => {
    if (!selectedBibleVersion) return;
    setSelectedBook(book);
    setSelectedChapter(null);
    setVerses([]);
    setIsLoading(true);
    try {
      const data = await getBookChapters(selectedBibleVersion, book.id);
      setChapters(data);
    } catch (err) {
      setError("Error loading chapters.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectChapter = async (chapter: BibleChapter, overrideBook?: BibleBook) => {
    if (!selectedBibleVersion) return;
    stopAudio();
    setSelectedChapter(chapter);
    setIsLoading(true);
    try {
      const data = await getChapterContent(selectedBibleVersion, chapter.id);
      const parsed = parseVerses(data.content);
      setVerses(parsed);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const currentBook = overrideBook || selectedBook;
      if (currentBook && onUpdateLastRead) {
        onUpdateLastRead(currentBook, chapter);
      }
    } catch (err) {
      setError("Error loading content.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResumeReading = async () => {
    if (lastRead && lastRead.book && lastRead.chapter) {
      setSelectedBook(lastRead.book);
      // We need to load chapters for this book first to ensure consistency
      setIsLoading(true);
      try {
        const data = await getBookChapters(selectedBibleVersion!, lastRead.book.id);
        setChapters(data);
        handleSelectChapter(lastRead.chapter, lastRead.book);
      } catch (err) {
        setError("Error resuming reading.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleNextChapter = () => {
    if (!selectedChapter || chapters.length === 0) return;
    const currentIndex = chapters.findIndex(c => c.id === selectedChapter.id);
    if (currentIndex < chapters.length - 1) {
      handleSelectChapter(chapters[currentIndex + 1]);
    }
  };

  const handlePrevChapter = () => {
    if (!selectedChapter || chapters.length === 0) return;
    const currentIndex = chapters.findIndex(c => c.id === selectedChapter.id);
    if (currentIndex > 0) {
      handleSelectChapter(chapters[currentIndex - 1]);
    }
  };

  const stopAudio = () => {
    stopTTS();
    setAudioLoading(false);
  };

  const playAudio = async (text: string) => {
    stopAudio();
    setAudioLoading(true);

    try {
      await speakTTS(text, lang, selectedVoiceURI || voice);
    } catch (e) {
      console.error(e);
    } finally {
      setAudioLoading(false);
    }
  };

  const playFullChapter = () => {
    const fullText = verses.map(v => v.text).join(' ');
    playAudio(fullText);
  };

  const oldTestament = books.filter(b => getTestament(b.id) === 'old');
  const newTestament = books.filter(b => getTestament(b.id) === 'new');

  const currentIndex = selectedChapter ? chapters.findIndex(c => c.id === selectedChapter.id) : -1;
  const hasNext = currentIndex < chapters.length - 1;
  const hasPrev = currentIndex > 0;

  const isBookCompleted = (bookId: string) => {
    const totalChapters = BIBLE_BOOK_CHAPTER_COUNTS[bookId];
    if (!totalChapters) return false;
    const countRead = readChapters.filter(id => id.startsWith(bookId + '.')).length;
    return countRead >= totalChapters;
  };

  if (selectedChapter && verses.length > 0) {
    const isRead = readChapters.includes(selectedChapter.id);
    return (
      <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Fixed Header */}
        <header className="sticky top-0 bg-[#dddddd]/95 backdrop-blur-xl py-4 z-40 px-2 lg:px-0 border-b border-emerald-900/10 shadow-sm transition-all">
          <div className="flex items-center justify-between max-w-5xl mx-auto w-full">
            <div className="flex items-center gap-4">
              <button
                onClick={() => { stopAudio(); setSelectedChapter(null); setVerses([]); }}
                className="w-10 h-10 rounded-2xl bg-white border border-emerald-50 flex items-center justify-center text-emerald-900 shadow-sm hover:bg-emerald-100 transition-colors"
              >
                <i className="fa-solid fa-arrow-left"></i>
              </button>
              <div>
                <h2 className="text-xl font-black serif italic text-emerald-950 leading-tight">
                  {selectedBook?.name} <span className="text-emerald-700 ml-1">{selectedChapter.number}</span>
                </h2>
                <p className="text-[10px] uppercase font-black text-emerald-900 tracking-[0.2em]">{selectedChapter.reference}</p>
              </div>
            </div>

            {/* Minimal Header Controls */}
            <div className="flex items-center gap-2">
              {/* Title Only, buttons moved to bottom dock */}
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto w-full px-2 lg:px-0 pb-32 pt-8">
          {/* Audio Controls Removed (moved to Settings) */}

          {/* Chapter Content - Full Width & Stronger Contrast */}
          <div className="bg-white rounded-3xl md:rounded-[2rem] p-3 md:p-12 space-y-4 md:space-y-6 shadow-sm border border-emerald-50">
            {verses.map((verse) => (
              <div
                key={verse.number}
                className="group p-2 md:p-5 rounded-2xl md:rounded-3xl hover:bg-white transition-all duration-300 flex gap-3 md:gap-6 border border-transparent hover:border-emerald-50 hover:shadow-xl hover:shadow-emerald-900/5 items-start"
              >
                <span className="text-[10px] font-black text-emerald-600/50 w-6 md:w-8 pt-1.5 md:pt-2.5 text-right font-mono italic shrink-0">{verse.number}</span>
                <p
                  style={{ textAlign: 'justify' }}
                  className={`flex-1 text-[#1a2e28] transition-all duration-300 serif tracking-wide group-hover:text-black selection:bg-emerald-100 ${fontSize === 0 ? 'text-base leading-relaxed' :
                    fontSize === 1 ? 'text-lg leading-relaxed' :
                      fontSize === 2 ? 'text-xl leading-loose' :
                        'text-2xl leading-loose'
                    }`}>
                  {verse.text}
                </p>
                <button
                  onClick={() => playAudio(verse.text)}
                  className="opacity-0 group-hover:opacity-100 transition-all w-8 h-8 md:w-10 md:h-10 rounded-xl md:rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-600 hover:text-white shrink-0"
                >
                  <i className="fa-solid fa-headphones-simple text-[10px] md:text-xs"></i>
                </button>
              </div>
            ))}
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
                {t.bible.nextChapter}
              </p>
            </div>
          </div>
        )}

        {/* Floating Action Dock */}
        <div className="fixed bottom-[calc(90px+env(safe-area-inset-bottom))] left-4 right-4 z-40 md:w-auto md:left-1/2 md:-translate-x-1/2 md:bottom-10">
          <div className="bg-[#061a14]/90 backdrop-blur-xl p-2 rounded-2xl flex items-center justify-between gap-2 shadow-2xl shadow-emerald-900/20 border border-white/10 md:px-4">

            {/* Prev */}
            <button
              onClick={handlePrevChapter}
              disabled={!hasPrev || isLoading}
              className="w-12 h-12 rounded-xl flex items-center justify-center text-emerald-100 disabled:opacity-30 hover:bg-white/10 transition-all"
            >
              <i className="fa-solid fa-chevron-left"></i>
            </button>

            <div className="h-8 w-px bg-white/10 mx-1"></div>

            {/* Play/Pause */}
            <button
              onClick={playFullChapter}
              disabled={audioLoading}
              className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all"
            >
              {audioLoading ? <i className="fa-solid fa-stop"></i> : <i className="fa-solid fa-play"></i>}
            </button>

            {/* Settings Toggle */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${showSettings ? 'bg-white text-emerald-900' : 'text-emerald-100 hover:bg-white/10'}`}
            >
              <i className="fa-solid fa-sliders"></i>
            </button>

            {/* Mark Read */}
            <button
              onClick={() => toggleReadStatus(selectedChapter.id)}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${isRead ? 'text-emerald-400 bg-emerald-500/20' : 'text-emerald-100/50 hover:bg-white/10'}`}
            >
              <i className={`fa-solid ${isRead ? 'fa-check-circle' : 'fa-circle-check'}`}></i>
            </button>

            <div className="h-8 w-px bg-white/10 mx-1"></div>

            {/* Next */}
            <button
              onClick={handleNextChapter}
              disabled={!hasNext || isLoading}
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
                  <span className="text-xs font-black uppercase text-emerald-900/40 tracking-widest">{t.bible.textSize}</span>
                  <div className="flex items-center gap-2 bg-emerald-50 rounded-lg p-1">
                    <button onClick={() => setFontSize(Math.max(0, fontSize - 1))} className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-white shadow-sm transition-all text-sm">A</button>
                    <button onClick={() => setFontSize(Math.min(3, fontSize + 1))} className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-white shadow-sm transition-all text-lg font-bold">A</button>
                  </div>
                </div>

                {/* Voice Selection */}
                {voices.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-black uppercase text-emerald-900/40 tracking-widest block">{t.bible.voiceLabel}</span>
                    <select
                      value={selectedVoiceURI}
                      onChange={(e) => setSelectedVoiceURI(e.target.value)}
                      className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-2 text-xs font-bold text-emerald-900 focus:outline-none"
                    >
                      {voices.map(v => (
                        <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Volume Control */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-black uppercase text-emerald-900/40 tracking-widest">
                    <span>{t.bible.voiceVolume}</span>
                    <span>{Math.round(volume * 100)}%</span>
                  </div>
                  <input
                    type="range" min="0" max="1" step="0.1" value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="w-full h-2 bg-emerald-100 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-emerald-600"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

    );
  }

  if (selectedBook) {
    return (
      <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header className="flex items-center gap-5">
          <button
            onClick={() => setSelectedBook(null)}
            className="w-12 h-12 rounded-2xl bg-white border border-emerald-100 flex items-center justify-center text-emerald-800 shadow-sm hover:bg-emerald-50 transition-colors"
          >
            <i className="fa-solid fa-arrow-left"></i>
          </button>
          <div>
            <h2 className="text-3xl font-black serif italic text-emerald-950">{selectedBook.name}</h2>
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600/50">{t.bible.selectChapter}</p>
          </div>
        </header>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-32 gap-6 bg-white rounded-[3rem] border border-emerald-50">
            <div className="w-16 h-16 rounded-full border-4 border-emerald-50 border-t-emerald-600 animate-spin"></div>
            <p className="text-xs font-black text-emerald-900/40 tracking-[0.3em] uppercase">{t.bible.fetchingManuscripts}</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-4">
            {chapters.map((c) => {
              const isRead = readChapters.includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => handleSelectChapter(c)}
                  className={`aspect-square rounded-3xl flex flex-col items-center justify-center transition-all border-2 relative overflow-hidden group hover:scale-105 ${isRead
                    ? 'bg-emerald-100 border-emerald-200 text-emerald-800 shadow-xl shadow-emerald-900/5'
                    : 'bg-white border-white text-emerald-950 hover:border-emerald-500 shadow-sm'
                    }`}
                >
                  <span className="font-black text-lg group-hover:scale-110 transition-transform">{c.number}</span>
                  {isRead && (
                    <div className="absolute top-2 right-2 text-emerald-500">
                      <i className="fa-solid fa-check-circle text-[10px]"></i>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black text-emerald-950 serif italic leading-tight">{t.bible.title}</h2>
          <p className="text-emerald-700/50 font-bold uppercase tracking-[0.2em] text-[11px] mt-2">{t.bible.selectBook}</p>
        </div>
        <div className="w-16 h-16 rounded-[2rem] bg-emerald-50 flex items-center justify-center text-emerald-800 text-2xl shadow-inner border border-white">
          <i className="fa-solid fa-scroll"></i>
        </div>
      </header>

      {/* Bible Version Selector */}
      <div className="bg-white border border-emerald-50 p-4 md:p-6 rounded-3xl md:rounded-[2rem] shadow-sm mb-6 md:mb-8 animate-in delay-200 fade-in">
        <label className="block text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700/40 mb-2 md:mb-3">{t.bible.versionLabel}</label>
        <div className="relative">
          <select
            value={selectedBibleVersion || ''}
            onChange={(e) => setSelectedBibleVersion(e.target.value)}
            className="w-full bg-emerald-50/50 border border-emerald-100 rounded-2xl p-3 md:p-4 text-sm md:text-base text-emerald-900 font-bold appearance-none focus:outline-none focus:ring-2 focus:ring-emerald-500/20 truncate pr-10"
          >
            {availableBibles.map(b => (
              <option key={b.id} value={b.id} className="text-emerald-950 font-medium">
                {b.nameLocal || b.name} ({b.language.nameLocal || b.language.name})
              </option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-400">
            <i className="fa-solid fa-chevron-down"></i>
          </div>
        </div>
        {availableBibles.length === 0 && !isLoading && (
          <p className="text-[10px] text-orange-400 mt-2 font-bold flex items-center gap-2">
            <i className="fa-solid fa-circle-exclamation"></i>
            {t.bible.offlineFallback}
          </p>
        )}
      </div>

      {/* Resume Reading Section */}
      {lastRead && lastRead.book && lastRead.chapter && !selectedBook && (
        <div className="bg-emerald-950 text-white p-6 md:p-8 rounded-[3.5rem] shadow-2xl relative overflow-hidden group cursor-pointer border border-emerald-500/20"
          onClick={handleResumeReading}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-emerald-500/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-emerald-400 border border-emerald-500/30">
                <i className="fa-solid fa-bookmark text-xl"></i>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-400/80 mb-1 block">{t.bible.resumeReading}</span>
                <h4 className="text-xl font-black serif italic">{lastRead.book.name} {lastRead.chapter.number}</h4>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-emerald-200 group-hover:bg-white group-hover:text-emerald-900 transition-all">
              <i className="fa-solid fa-arrow-right"></i>
            </div>
          </div>
        </div>
      )}


      {isLoading && books.length === 0 ? (
        <div className="text-center p-32 space-y-6 bg-white rounded-[4rem] border border-emerald-50">
          <div className="w-16 h-16 rounded-full border-4 border-emerald-50 border-t-emerald-600 animate-spin mx-auto"></div>
          <p className="text-emerald-900/40 font-black tracking-widest uppercase text-xs">{t.bible.loadingBooks}</p>
        </div>
      ) : (
        <div className="space-y-14">
          <section>
            <div className="flex items-center gap-4 mb-6 px-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-800/40 whitespace-nowrap">{t.bible.oldTestament}</h3>
              <div className="h-px w-full bg-emerald-100/50"></div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {oldTestament.map((book) => {
                const isCompleted = isBookCompleted(book.id);
                return (
                  <button
                    key={book.id}
                    onClick={() => handleSelectBook(book)}
                    className={`p-6 rounded-3xl text-left font-black transition-all shadow-sm flex justify-between items-center group relative overflow-hidden border-2
                      ${isCompleted
                        ? 'bg-emerald-100 border-emerald-200 text-emerald-800 shadow-xl shadow-emerald-900/5'
                        : 'bg-white border-transparent text-[#1a2e28] hover:border-emerald-500 hover:shadow-2xl hover:shadow-emerald-900/10'
                      }`}
                  >
                    <div className="flex flex-col z-10">
                      <span className="truncate pr-2">{book.name}</span>
                      {isCompleted && (
                        <span className="text-[8px] uppercase tracking-widest text-emerald-600 mt-1">
                          <i className="fa-solid fa-circle-check mr-1"></i> {t.completed}
                        </span>
                      )}
                    </div>
                    <i className={`fa-solid fa-chevron-right text-[10px] transition-colors z-10 ${isCompleted ? 'text-emerald-500' : 'text-emerald-100 group-hover:text-emerald-500'}`}></i>
                    <div className={`absolute -right-2 -bottom-2 text-6xl -rotate-12 group-hover:rotate-0 transition-transform ${isCompleted ? 'text-emerald-500/10' : 'opacity-[0.02]'}`}>
                      <i className="fa-solid fa-book-open"></i>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6 px-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-800/40 whitespace-nowrap">{t.bible.newTestament}</h3>
              <div className="h-px w-full bg-emerald-100/50"></div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {newTestament.map((book) => {
                const isCompleted = isBookCompleted(book.id);
                return (
                  <button
                    key={book.id}
                    onClick={() => handleSelectBook(book)}
                    className={`p-6 rounded-3xl text-left font-black transition-all shadow-sm flex justify-between items-center group relative overflow-hidden border-2
                      ${isCompleted
                        ? 'bg-emerald-100 border-emerald-200 text-emerald-800 shadow-xl shadow-emerald-900/5'
                        : 'bg-white border-transparent text-[#1a2e28] hover:border-emerald-500 hover:shadow-2xl hover:shadow-emerald-900/10'
                      }`}
                  >
                    <div className="flex flex-col z-10">
                      <span className="truncate pr-2">{book.name}</span>
                      {isCompleted && (
                        <span className="text-[8px] uppercase tracking-widest text-emerald-600 mt-1">
                          <i className="fa-solid fa-circle-check mr-1"></i> {t.completed}
                        </span>
                      )}
                    </div>
                    <i className={`fa-solid fa-chevron-right text-[10px] transition-colors z-10 ${isCompleted ? 'text-emerald-500' : 'text-emerald-100 group-hover:text-emerald-500'}`}></i>
                    <div className={`absolute -right-2 -bottom-2 text-6xl -rotate-12 group-hover:rotate-0 transition-transform ${isCompleted ? 'text-emerald-500/10' : 'opacity-[0.02]'}`}>
                      <i className="fa-solid fa-dove"></i>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {error && (
        <div className="p-6 bg-red-50 text-red-700 rounded-3xl text-center text-sm font-bold border border-red-100 animate-bounce">
          <i className="fa-solid fa-circle-exclamation mr-2"></i> {error}
        </div>
      )}
    </div>
  );
};

export default BibleReader;
