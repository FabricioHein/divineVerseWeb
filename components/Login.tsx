import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { signInWithGoogle } from '../services/firebase';

interface LoginProps {
  lang: Language;
}

const BG_IMAGES = [
  "https://images.unsplash.com/photo-1544427928-c49cdfebf194?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?q=80&w=1920&auto=format&fit=crop"
];

const Login: React.FC<LoginProps> = ({ lang }) => {
  const [currentImg, setCurrentImg] = useState(0);
  const [currentVerse, setCurrentVerse] = useState(0);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImg(prev => (prev + 1) % BG_IMAGES.length);
      setCurrentVerse(prev => (prev + 1) % t.login.verses.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [t.login.verses.length]);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      await signInWithGoogle();
      // If successful, App.tsx onAuthStateChanged will handle the transition
    } catch (error: any) {
      console.error("Login failed:", error);
      let message = t.login.errorConnection;

      if (error.code === 'auth/popup-blocked') {
        message += t.login.errorPopup;
      } else if (error.code === 'auth/unauthorized-domain') {
        message += t.login.errorDomain;
      } else {
        message += error.message || "";
      }

      setErrorMsg(message);
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black font-sans">
      {/* Background Slider */}
      {BG_IMAGES.map((img, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-[2000ms] ease-in-out ${idx === currentImg ? 'opacity-50' : 'opacity-0'}`}
          style={{ backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        />
      ))}

      {/* Divine Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#061a14] via-[#061a14]/60 to-transparent" />

      <div className="relative z-10 w-full max-w-md p-8 flex flex-col items-center text-center space-y-10 animate-in fade-in zoom-in duration-1000">
        <div className="space-y-4">
          <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/20 rotate-3">
            <i className="fa-solid fa-cross text-white text-3xl"></i>
          </div>
          <h1 className="text-5xl font-black text-white serif italic tracking-tighter">
            {t.appTitle}
          </h1>
          <p className="text-emerald-400 font-bold uppercase tracking-[0.4em] text-[10px]">
            {t.tagline}
          </p>
        </div>

        <div className="min-h-[120px] flex flex-col justify-center px-4">
          <p className="text-emerald-50/80 italic text-xl serif leading-relaxed transition-all duration-1000">
            "{t.login.verses[currentVerse].text}"
          </p>
          <p className="text-amber-500 font-black uppercase tracking-widest text-[9px] mt-4">
            {t.login.verses[currentVerse].ref}
          </p>
        </div>

        <div className="w-full space-y-4">
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-200 text-[10px] font-black uppercase tracking-widest p-4 rounded-xl mb-4 animate-bounce">
              <i className="fa-solid fa-circle-exclamation mr-2"></i> {errorMsg}
            </div>
          )}

          <button
            onClick={handleGoogleLogin}
            disabled={isLoggingIn}
            className="w-full py-5 bg-white text-emerald-950 rounded-2xl font-black text-xs uppercase tracking-[0.3em] shadow-2xl hover:bg-emerald-50 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4 border border-emerald-100/20"
          >
            {isLoggingIn ? (
              <div className="w-5 h-5 border-2 border-emerald-950/20 border-t-emerald-950 rounded-full animate-spin" />
            ) : (
              <>
                <i className="fa-brands fa-google text-lg"></i>
                {t.login.signInGoogle}
              </>
            )}
          </button>

          <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest">
            {t.login.syncJourney}
          </p>
        </div>

        <footer className="text-[9px] text-emerald-100/20 font-bold uppercase tracking-widest pt-8">
          {t.login.footer}
        </footer>
      </div>
    </div>
  );
};

export default Login;
