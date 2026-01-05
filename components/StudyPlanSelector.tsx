
import React, { useState, useEffect } from 'react';
import { UserPreferences, Language, Focus, Duration, TimeAvailability, ExperienceLevel, BibleBook } from '../types';
import { TRANSLATIONS } from '../constants';
import { getBibleId, getBibleBooks } from '../services/bibleApiService';

interface StudyPlanSelectorProps {
  preferences: UserPreferences;
  onChange: (prefs: UserPreferences) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

const StudyPlanSelector: React.FC<StudyPlanSelectorProps> = ({ preferences, onChange, onGenerate, isGenerating }) => {
  const t = TRANSLATIONS[preferences.language];
  const [books, setBooks] = useState<BibleBook[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(false);

  useEffect(() => {
    const loadBooks = async () => {
      setLoadingBooks(true);
      try {
        const bibleId = getBibleId(preferences.language);
        const data = await getBibleBooks(bibleId);
        setBooks(data);
      } catch (err) {
        console.error("Error loading books in selector:", err);
      } finally {
        setLoadingBooks(false);
      }
    };
    loadBooks();
  }, [preferences.language]);

  const update = <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
    onChange({ ...preferences, [key]: value });
  };

  const focusOptions = Object.values(Focus);
  const durationOptions = [Duration.SEVEN_DAYS, Duration.TWENTY_DAYS, Duration.THIRTY_DAYS];
  const timeOptions = [TimeAvailability.FIVE_MIN, TimeAvailability.TEN_MIN, TimeAvailability.TWENTY_MIN];
  const levelOptions = Object.values(ExperienceLevel);
  const langOptions = [
    { code: Language.EN, name: "English", flag: "🇺🇸" },
    { code: Language.PT_BR, name: "Português", flag: "🇧🇷" },
    { code: Language.ES, name: "Español", flag: "🇪🇸" }
  ];

  const handleSurprise = () => {
    const randomFocus = focusOptions[Math.floor(Math.random() * focusOptions.length)];
    const randomDuration = durationOptions[Math.floor(Math.random() * durationOptions.length)];
    const randomTime = timeOptions[Math.floor(Math.random() * timeOptions.length)];
    const randomLevel = levelOptions[Math.floor(Math.random() * levelOptions.length)];
    
    let randomBook = null;
    if (books.length > 0) {
      randomBook = books[Math.floor(Math.random() * books.length)];
    }

    onChange({
      ...preferences,
      focus: randomFocus,
      duration: randomDuration,
      time: randomTime,
      experience: randomLevel,
      selectedBookId: randomBook?.id,
      selectedBookName: randomBook?.name
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-xl mx-auto px-4 sm:px-0 pb-20 sm:pb-0">
      {/* Surprise / Random Button */}
      <div className="flex justify-center">
        <button 
          onClick={handleSurprise}
          className="group flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 rounded-full text-sm font-bold uppercase tracking-widest hover:from-amber-200 hover:to-orange-200 transition-all shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
        >
          <i className="fa-solid fa-dice text-lg group-hover:rotate-180 transition-transform duration-500"></i>
          <span>{preferences.language === Language.PT_BR ? "Surpreenda-me" : "Surprise Me"}</span>
        </button>
      </div>

      <section className="bg-white/80 backdrop-blur-sm p-5 sm:p-8 rounded-[2rem] border border-white shadow-xl shadow-gray-200/50 space-y-8">
        
        {/* Language Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 ml-1">
            {t.language}
          </label>
          <div className="grid grid-cols-3 gap-3">
            {langOptions.map((l) => (
              <button
                key={l.code}
                onClick={() => update('language', l.code)}
                className={`relative p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${
                  preferences.language === l.code 
                  ? 'border-amber-500 bg-amber-50/50 text-amber-900 shadow-md scale-[1.02]' 
                  : 'border-transparent bg-gray-50 text-gray-500 hover:bg-gray-100'
                }`}
              >
                <span className="text-2xl drop-shadow-sm">{l.flag}</span>
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-tight">{l.name}</span>
                {preferences.language === l.code && (
                  <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Book Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 ml-1">
            {t.generator.selectBookOptional}
          </label>
          <div className="relative group">
            <select 
              disabled={loadingBooks}
              value={preferences.selectedBookId || ""}
              onChange={(e) => {
                const book = books.find(b => b.id === e.target.value);
                onChange({
                  ...preferences,
                  selectedBookId: book?.id,
                  selectedBookName: book?.name
                });
              }}
              className="w-full p-4 pl-5 bg-gray-50 border-2 border-transparent hover:border-gray-200 rounded-2xl text-gray-700 font-medium focus:border-amber-500 focus:bg-white focus:outline-none transition-all appearance-none cursor-pointer text-sm sm:text-base shadow-inner"
            >
              <option value="">{t.generator.allBooks}</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.name}
                </option>
              ))}
            </select>
            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 group-hover:text-amber-500 transition-colors">
              {loadingBooks ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-chevron-down"></i>}
            </div>
          </div>
        </div>

        {/* Focus Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 ml-1">
            {t.focus}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {focusOptions.map((f) => (
              <button
                key={f}
                onClick={() => update('focus', f)}
                className={`p-4 rounded-2xl border-2 transition-all text-sm font-semibold flex items-center justify-center gap-2 ${
                  preferences.focus === f 
                  ? 'border-amber-500 bg-amber-50/50 text-amber-900 shadow-md' 
                  : 'border-transparent bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {t.focusOptions[f]}
              </button>
            ))}
          </div>
        </div>

        {/* Duration and Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 ml-1">
              {t.duration}
            </label>
            <div className="flex flex-row gap-2">
              {durationOptions.map((d) => (
                <button
                  key={d}
                  onClick={() => update('duration', d)}
                  className={`flex-1 p-3 sm:p-4 rounded-2xl border-2 transition-all text-sm font-bold ${
                    preferences.duration === d 
                    ? 'border-amber-500 bg-amber-50/50 text-amber-900 shadow-md transform scale-[1.02]' 
                    : 'border-transparent bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {t.durationOptions[d]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 ml-1">
              {t.time}
            </label>
            <div className="flex flex-row gap-2">
              {timeOptions.map((tm) => (
                <button
                  key={tm}
                  onClick={() => update('time', tm)}
                  className={`flex-1 p-3 sm:p-4 rounded-2xl border-2 transition-all text-sm font-bold ${
                    preferences.time === tm 
                    ? 'border-amber-500 bg-amber-50/50 text-amber-900 shadow-md transform scale-[1.02]' 
                    : 'border-transparent bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {t.timeOptions[tm]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Experience Level */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 ml-1">
            {t.experience}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {levelOptions.map((l) => (
              <button
                key={l}
                onClick={() => update('experience', l)}
                className={`p-4 rounded-2xl border-2 transition-all text-sm font-bold uppercase tracking-wide ${
                  preferences.experience === l 
                  ? 'border-amber-500 bg-amber-50/50 text-amber-900 shadow-md' 
                  : 'border-transparent bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {t.levelOptions[l]}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Action */}
        <div className="sticky bottom-4 sm:static pt-4">
          <button 
            onClick={onGenerate}
            disabled={isGenerating}
            className={`w-full py-5 rounded-3xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1 active:translate-y-0 ${
              isGenerating 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none' 
              : 'bg-gradient-to-r from-emerald-900 to-emerald-800 text-white shadow-emerald-900/20'
            }`}
          >
            <div className="flex items-center justify-center gap-3">
              {isGenerating ? (
                <>
                  <i className="fa-solid fa-circle-notch animate-spin"></i>
                  {t.generating}
                </>
              ) : (
                <>
                  <i className="fa-solid fa-wand-magic-sparkles"></i>
                  {t.generatePlan}
                </>
              )}
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};

export default StudyPlanSelector;
