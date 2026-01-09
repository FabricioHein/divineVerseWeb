import React, { useState, useRef, useEffect } from 'react';
import { Language, Message, Conversation } from '../types';
import { TRANSLATIONS } from '../constants';
import { chatWithBibleAI } from '../services/geminiService';

interface BibleChatProps {
  lang: Language;
  onBack: () => void;
  conversations: Conversation[];
  activeId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onUpdateConversation: (id: string, messages: Message[]) => void;
}

const BibleChat: React.FC<BibleChatProps> = ({
  lang,
  onBack,
  conversations = [],
  activeId,
  onSelectConversation,
  onNewConversation,
  onUpdateConversation
}) => {
  const t = TRANSLATIONS[lang];
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeConversation = conversations.find(c => c.id === activeId) || null;
  const history = activeConversation ? activeConversation.messages : [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleSend = async (text?: string) => {
    const finalInput = text || input;
    if (!finalInput.trim() || isLoading || !activeId) return;

    const userMsg: Message = { role: 'user', text: finalInput };
    const updatedHistory = [...history, userMsg];

    onUpdateConversation(activeId, updatedHistory);

    setInput('');
    setIsLoading(true);

    // CONTEXT LIMIT: Send only last 10 messages to save tokens and prevent huge context
    const contextMessages = updatedHistory.slice(-10);

    const response = await chatWithBibleAI(contextMessages, lang);
    onUpdateConversation(activeId, [...updatedHistory, { role: 'model', text: response }]);
    setIsLoading(false);
  };

  const quickActions = [
    { label: t.chat.actions.pray, icon: "fa-hands-praying" },
    { label: t.chat.actions.verse, icon: "fa-sun" },
    { label: t.chat.actions.explain, icon: "fa-book-open" },
    { label: t.chat.actions.help, icon: "fa-shield-heart" }
  ];

  return (
    <div className="flex h-screen w-full bg-[#fcfaf7] overflow-hidden relative">
      {/* SIDEBAR FOR HISTORY */}
      <div
        className={`fixed inset-y-0 left-0 w-72 md:w-80 bg-[#061a14] z-[100] transform transition-transform duration-500 ease-in-out shadow-2xl ${isHistoryOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-white font-black serif italic text-xl">{t.chat.history}</h3>
            <button onClick={() => setIsHistoryOpen(false)} className="text-white/40 hover:text-white transition-colors">
              <i className="fa-solid fa-xmark text-xl"></i>
            </button>
          </div>

          <button
            onClick={() => { onNewConversation(); setIsHistoryOpen(false); }}
            className="w-full bg-emerald-500 text-white p-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 mb-8 shrink-0"
          >
            <i className="fa-solid fa-plus"></i>
            {t.chat.newChat}
          </button>

          <div className="flex-1 overflow-y-auto space-y-2 no-scrollbar">
            {conversations.map(conv => (
              <button
                key={conv.id}
                onClick={() => { onSelectConversation(conv.id); setIsHistoryOpen(false); }}
                className={`w-full text-left p-4 rounded-2xl transition-all border ${conv.id === activeId
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-white/5 border-transparent text-white/60 hover:bg-white/10 hover:text-white'}`}
              >
                <div className="flex flex-col">
                  <span className="text-sm font-bold truncate">{conv.title}</span>
                  <span className="text-[8px] font-black uppercase tracking-widest opacity-40 mt-1">
                    {new Date(conv.lastMessageAt).toLocaleDateString()}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* FIXED IMMERSIVE HEADER */}
        <div className="bg-[#061a14] p-4 md:p-6 text-white flex items-center justify-between shrink-0 shadow-2xl z-50">
          <div className="flex items-center gap-4 md:gap-6">
            <button
              onClick={onBack}
              className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all border border-white/5"
            >
              <i className="fa-solid fa-house text-emerald-400"></i>
            </button>
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all border border-white/5"
            >
              <i className="fa-solid fa-clock-rotate-left text-emerald-400"></i>
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/40 rotate-3 hidden sm:flex">
                <i className="fa-solid fa-dove text-xl"></i>
              </div>
              <div>
                <h3 className="font-black serif italic text-lg md:text-2xl tracking-tight leading-none">{t.chat.title}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                  <span className="text-[9px] md:text-[11px] text-emerald-400 font-black uppercase tracking-widest">{t.chat.activeMentor}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-white/40">{t.chat.protection}</p>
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
                  {t.chat.welcomeQuestion}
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
                    <span className="text-[9px] font-black uppercase tracking-widest text-emerald-200">{t.chat.wordOfLife}</span>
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
                <span className="text-[11px] font-black text-emerald-700 uppercase tracking-widest ml-3">{t.chat.consulting}</span>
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
            {t.chat.footer}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BibleChat;
