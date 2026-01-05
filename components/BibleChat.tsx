
import React, { useState, useRef, useEffect } from 'react';
import { Language, Message } from '../types';
import { TRANSLATIONS } from '../constants';
import { chatWithBibleAI } from '../services/geminiService';

interface BibleChatProps {
  lang: Language;
  onBack: () => void;
  history: Message[];
  onUpdateHistory: (messages: Message[]) => void;
}

const BibleChat: React.FC<BibleChatProps> = ({ lang, onBack, history, onUpdateHistory }) => {
  const t = TRANSLATIONS[lang];
  // messages state removed, use history prop
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleSend = async (text?: string) => {
    const finalInput = text || input;
    if (!finalInput.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', text: finalInput };
    const updatedHistory = [...history, userMsg];
    onUpdateHistory(updatedHistory);
    setInput('');
    setIsLoading(true);

    const response = await chatWithBibleAI(updatedHistory, lang);
    onUpdateHistory([...updatedHistory, { role: 'model', text: response }]);
    setIsLoading(false);
  };

  const quickActions = [
    { label: lang === 'pt-BR' ? "Ore por mim" : "Pray for me", icon: "fa-hands-praying" },
    { label: lang === 'pt-BR' ? "Versículo do Dia" : "Verse of the Day", icon: "fa-sun" },
    { label: lang === 'pt-BR' ? "Explicar Versículo" : "Explain a Verse", icon: "fa-book-open" },
    { label: lang === 'pt-BR' ? "Socorro na Aflição" : "Help in Affliction", icon: "fa-shield-heart" }
  ];

  return (
    <div className="flex flex-col h-screen w-full bg-[#fcfaf7] overflow-hidden">
      {/* FIXED IMMERSIVE HEADER */}
      <div className="bg-[#061a14] p-4 md:p-6 text-white flex items-center justify-between shrink-0 shadow-2xl z-50">
        <div className="flex items-center gap-4 md:gap-6">
          <button
            onClick={onBack}
            className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all border border-white/5"
          >
            <i className="fa-solid fa-house text-emerald-400"></i>
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/40 rotate-3 hidden sm:flex">
              <i className="fa-solid fa-dove text-xl"></i>
            </div>
            <div>
              <h3 className="font-black serif italic text-lg md:text-2xl tracking-tight leading-none">{t.chat.title}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                <span className="text-[9px] md:text-[11px] text-emerald-400 font-black uppercase tracking-widest">Mentor Espiritual Ativo</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end">
            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-white/40">Sob a Proteção do Altíssimo</p>
          </div>
          <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-emerald-400">
            <i className="fa-solid fa-shield-halved"></i>
          </div>
        </div>
      </div>

      {/* SCROLLABLE MESSAGE STREAM */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-12 space-y-8 no-scrollbar bg-gradient-to-b from-white to-[#fcfaf7]"
      >
        {history.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-full text-center max-w-lg mx-auto space-y-10 py-10 animate-in fade-in duration-1000">
            <div className="relative">
              <div className="w-28 h-28 bg-white rounded-[3.5rem] flex items-center justify-center text-emerald-600/10 text-5xl shadow-2xl shadow-emerald-900/5 rotate-6">
                <i className="fa-solid fa-scroll"></i>
              </div>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-xl animate-bounce">
                <i className="fa-solid fa-sparkles"></i>
              </div>
            </div>
            <div className="space-y-6">
              <h4 className="text-2xl md:text-4xl font-black serif italic text-emerald-950 px-4">
                {lang === 'pt-BR' ? "Como posso edificar sua vida hoje?" : "How can I build up your life today?"}
              </h4>
              <p className="text-emerald-950/40 text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] leading-relaxed px-6">
                {t.chat.intro}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full px-4">
              {quickActions.map((action, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(action.label)}
                  className="p-5 bg-white border border-emerald-50 rounded-[2rem] text-[10px] font-black uppercase tracking-widest text-emerald-900 hover:border-emerald-500 hover:shadow-2xl hover:shadow-emerald-900/10 transition-all flex items-center gap-4 group text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all shrink-0">
                    <i className={`fa-solid ${action.icon} text-lg`}></i>
                  </div>
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {history.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4 duration-500`}>
            <div className={`max-w-[85%] md:max-w-[75%] px-6 md:px-8 py-5 md:py-6 rounded-[2.5rem] text-md md:text-xl leading-relaxed shadow-xl ${m.role === 'user'
              ? 'bg-emerald-950 text-white rounded-tr-none shadow-emerald-950/10 font-bold'
              : 'bg-white text-[#1a2e28] rounded-tl-none border border-emerald-50 serif italic text-lg md:text-2xl shadow-emerald-900/5'
              }`}>
              {m.text}
              {m.role === 'model' && (
                <div className="mt-4 pt-4 border-t border-emerald-50 flex justify-between items-center">
                  <span className="text-[9px] font-black uppercase tracking-widest text-emerald-200">Palavra de Vida</span>
                  <i className="fa-solid fa-hands-praying text-emerald-100 text-xs"></i>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/80 backdrop-blur-sm border border-emerald-50 px-8 py-5 rounded-[2.5rem] rounded-tl-none animate-pulse flex gap-3 items-center shadow-lg">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-150"></div>
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-300"></div>
              </div>
              <span className="text-[11px] font-black text-emerald-700 uppercase tracking-widest ml-3">Consultando as Escrituras</span>
            </div>
          </div>
        )}
      </div>

      {/* FIXED IMMERSIVE INPUT AREA */}
      <div className="p-4 md:p-10 bg-white/90 backdrop-blur-3xl border-t border-emerald-100/50 shrink-0 shadow-[0_-20px_40px_rgba(0,0,0,0.02)]">
        <div className="relative max-w-4xl mx-auto flex items-center gap-3 md:gap-4">
          <div className="absolute left-6 text-emerald-200 hidden sm:block">
            <i className="fa-solid fa-feather-pointed"></i>
          </div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={t.chat.placeholder}
            className="flex-1 bg-white border-2 border-emerald-50 pl-6 sm:pl-14 pr-6 py-5 md:py-6 rounded-[2.5rem] focus:outline-none focus:ring-8 focus:ring-emerald-500/5 focus:border-emerald-500 transition-all text-md md:text-lg font-medium shadow-2xl shadow-emerald-900/5 placeholder:text-emerald-900/20"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="w-16 h-16 md:w-20 md:h-20 bg-emerald-950 text-white rounded-full flex items-center justify-center disabled:opacity-50 transition-all hover:scale-105 active:scale-95 shadow-[0_15px_30px_rgba(6,26,20,0.3)] hover:bg-emerald-900 shrink-0"
          >
            <i className="fa-solid fa-paper-plane text-lg md:text-xl"></i>
          </button>
        </div>
        <p className="text-center mt-4 md:mt-6 text-[8px] md:text-[9px] font-black text-emerald-900/20 uppercase tracking-[0.4em]">
          {lang === 'pt-BR' ? "Respostas fundamentadas na Rocha Inabalável" : "Responses grounded on the Unshakable Rock"}
        </p>
      </div>
    </div>
  );
};

export default BibleChat;
