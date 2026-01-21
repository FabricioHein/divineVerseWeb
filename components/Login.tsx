import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { signInWithGoogle, signInWithEmail, signUpWithEmail } from '../services/firebase';
import { logLoginError } from '../services/errorLogger';
import logo from '../assets/logo.png';
import PrivacyPolicy from './PrivacyPolicy';

interface LoginProps {
  lang: Language;
  initialShowPrivacy?: boolean;
}

const BG_IMAGES = [
  "https://images.unsplash.com/photo-1544427928-c49cdfebf194?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?q=80&w=1920&auto=format&fit=crop"
];

const Login: React.FC<LoginProps> = ({ lang, initialShowPrivacy = false }) => {
  const [currentImg, setCurrentImg] = useState(0);
  const [currentVerse, setCurrentVerse] = useState(0);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(initialShowPrivacy);

  // Email/Password states
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImg(prev => (prev + 1) % BG_IMAGES.length);
      setCurrentVerse(prev => (prev + 1) % t.login.verses.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [t.login.verses.length]);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      await signInWithGoogle();
    } catch (error: any) {
      console.error("Login failed:", error);

      // Log error to database
      await logLoginError(error, 'google');

      setErrorMsg(error.message || t.login.errorConnection);
      setIsLoggingIn(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      if (authMode === 'login') {
        await signInWithEmail(email, password);
      } else {
        if (!name) throw new Error(t.settings.nameLabel);
        await signUpWithEmail(email, password, name);
      }
    } catch (error: any) {
      console.error("Auth failed:", error);

      // Log error to database
      await logLoginError(error, 'email', email);

      setErrorMsg(error.message);
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black font-sans">
      {/* Background Slider */}
      {BG_IMAGES.map((img, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-[3000ms] ease-in-out ${idx === currentImg ? 'opacity-40' : 'opacity-0'}`}
          style={{ backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        />
      ))}

      {/* Divine Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#051c14] via-[#051c14]/80 to-transparent" />

      <div className="relative z-10 w-full max-w-md p-8 flex flex-col items-center text-center animate-in fade-in zoom-in duration-1000">

        {/* Header Section */}
        <div className="mb-8 space-y-4">
          <img src={logo} alt="DivineVerse Logo" className="w-24 h-24 mx-auto object-contain mb-4" />
          <h1 className="text-4xl font-black text-white serif italic tracking-tighter">
            {t.appTitle}
          </h1>
          <p className="text-emerald-400 font-bold uppercase tracking-[0.4em] text-[8px]">
            {t.tagline}
          </p>
        </div>

        {/* Auth Box - Modern Glassmorphism (No Border) */}
        <div className="w-full bg-white/5 backdrop-blur-3xl rounded-[2.5rem] p-8 shadow-2xl space-y-6 ring-1 ring-white/5">

          <button
            onClick={handleGoogleLogin}
            disabled={isLoggingIn}
            className="w-full py-5 bg-white text-emerald-950 rounded-2xl font-black text-xs min-h-[56px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-4 shadow-xl hover:shadow-2xl hover:bg-emerald-50 hover:scale-[1.02] active:scale-95"
          >
            <i className="fa-brands fa-google text-lg"></i>
            {t.login.signInGoogle}
          </button>

          <div className="flex items-center gap-4 py-2">
            <div className="h-px bg-white/10 flex-1"></div>
            <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">{t.login.orContinueWith}</span>
            <div className="h-px bg-white/10 flex-1"></div>
          </div>


          <form onSubmit={handleEmailAuth} className="space-y-4">
            {errorMsg && (
              <div className="bg-red-500/20 border border-red-500/30 text-red-100 text-[10px] font-black uppercase tracking-widest p-4 rounded-2xl animate-in shake duration-300">
                <i className="fa-solid fa-circle-exclamation mr-2 text-red-400"></i> {errorMsg}
              </div>
            )}

            {authMode === 'signup' && (
              <div className="relative group">
                <i className="fa-solid fa-user absolute left-5 top-1/2 -translate-y-1/2 text-white/30 text-xs"></i>
                <input
                  type="text"
                  placeholder={t.login.namePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white rounded-2xl py-4 pl-12 pr-4 text-xs font-bold focus:outline-none focus:border-emerald-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                />
              </div>
            )}

            <div className="relative group">
              <i className="fa-solid fa-envelope absolute left-5 top-1/2 -translate-y-1/2 text-white/30 text-xs"></i>
              <input
                type="email"
                placeholder={t.login.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-2xl py-4 pl-12 pr-4 text-xs font-bold focus:outline-none focus:border-emerald-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
              />
            </div>

            <div className="relative group">
              <i className="fa-solid fa-lock absolute left-5 top-1/2 -translate-y-1/2 text-white/30 text-xs"></i>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={t.login.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-2xl py-4 pl-12 pr-12 text-xs font-bold focus:outline-none focus:border-emerald-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 p-2 transition-colors"
              >
                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-xs`}></i>
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 hover:bg-emerald-400 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center h-[56px]"
            >
              {isLoggingIn ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                authMode === 'login' ? t.login.signInEmail : t.login.signUpEmail
              )}
            </button>
          </form>

          <button
            onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
            className="w-full text-[10px] text-emerald-400 font-black uppercase tracking-widest hover:text-emerald-300 transition-colors pt-2"
          >
            {authMode === 'login' ? t.login.toggleToSignUp : t.login.toggleToSignIn}
          </button>
        </div>

        {/* Footer Scripture */}
        <div className="mt-8 min-h-[80px] flex flex-col justify-center px-4 max-w-xs">
          <p className="text-emerald-50/60 italic text-sm serif leading-relaxed transition-all duration-1000">
            "{t.login.verses[currentVerse].text}"
          </p>
          <p className="text-amber-500/60 font-black uppercase tracking-widest text-[8px] mt-3">
            {t.login.verses[currentVerse].ref}
          </p>

          <div className="mt-6 flex flex-col gap-3 items-center">
            <a
              href="/politica-privacidade"
              className="text-white/30 text-[9px] hover:text-white/60 transition-colors uppercase tracking-widest underline decoration-white/10 underline-offset-4"
            >
              Política de Privacidade
            </a>
            <a
              href="/exclusao-dados"
              className="text-white/30 text-[9px] hover:text-red-400/60 transition-colors uppercase tracking-widest underline decoration-white/10 underline-offset-4"
            >
              Exclusão de Dados
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
