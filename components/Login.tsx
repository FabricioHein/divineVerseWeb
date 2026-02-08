import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { signInWithGoogle, signInWithEmail, signUpWithEmail, resetPassword } from '../services/firebase';
import { logLoginError } from '../services/errorLogger';
import logo from '../assets/logo.png';

interface LoginProps {
  lang: Language;
  initialShowPrivacy?: boolean;
}

// Depoimentos de usuários reais
const TESTIMONIALS = [
  {
    name: "Maria Silva",
    avatar: "MS",
    rating: 5,
    text: "Transformou minha rotina de estudos bíblicos!",
  },
  {
    name: "João Santos",
    avatar: "JS",
    rating: 5,
    text: "Melhor app de estudo bíblico que já usei.",
  },
  {
    name: "Ana Costa",
    avatar: "AC",
    rating: 5,
    text: "Os planos personalizados são incríveis!",
  },
];

const Login: React.FC<LoginProps> = ({ lang }) => {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Email/Password states
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot-password'>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const t = TRANSLATIONS[lang];

  // Rotação de depoimentos
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTestimonial(prev => (prev + 1) % TESTIMONIALS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const getErrorMessage = (error: any) => {
    if (!error) return 'Ocorreu um erro desconhecido.';
    // Handle text-based errors (e.g. from manual throws)
    if (typeof error === 'string') return error;

    switch (error.code) {
      case 'auth/invalid-email': return 'E-mail inválido.';
      case 'auth/user-disabled': return 'Usuário desativado.';
      case 'auth/user-not-found': return 'Usuário não encontrado.';
      case 'auth/wrong-password': return 'Senha incorreta.';
      case 'auth/email-already-in-use': return 'E-mail já cadastrado.';
      case 'auth/weak-password': return 'Senha muito fraca.';
      case 'auth/too-many-requests': return 'Muitas tentativas. Tente novamente mais tarde.';
      case 'auth/network-request-failed': return 'Erro de conexão.';
      case 'auth/invalid-credential': return 'Credenciais inválidas.';
      default: return error.message || 'Ocorreu um erro.';
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    try {
      await signInWithGoogle();
      toast.success('Login realizado com sucesso!');
    } catch (error: any) {
      console.error("Login failed:", error);
      await logLoginError(error, 'google');
      toast.error(getErrorMessage(error));
      setIsLoggingIn(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Digite seu e-mail.');
      return;
    }
    setIsLoggingIn(true);
    try {
      await resetPassword(email);
      toast.success('E-mail de recuperação enviado! Verifique sua caixa de entrada.');
      setIsLoggingIn(false);
    } catch (error: any) {
      console.error("Reset failed:", error);
      toast.error(getErrorMessage(error));
      setIsLoggingIn(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    try {
      if (authMode === 'login') {
        await signInWithEmail(email, password);
        toast.success('Bem-vindo de volta!');
        // Do not reset loggingIn here immediately to avoid flash of button before unmount
        // But if unmount is delayed, user might see spinner. Let's keep it spinning until unmount or navigation.
      } else if (authMode === 'signup') {
        if (!name) throw new Error(t.settings.nameLabel);
        await signUpWithEmail(email, password, name);
        toast.success('Conta criada com sucesso!');
      }
    } catch (error: any) {
      console.error("Auth failed:", error);
      await logLoginError(error, 'email', email);
      toast.error(getErrorMessage(error));
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 flex items-center justify-center p-4 font-sans overflow-hidden">

      <div className="w-full max-w-md">

        {/* Header Compacto */}
        <div className="text-center mb-4 animate-in zoom-in duration-700">
          <img
            src={logo}
            alt="Divine Verse Logo"
            className="w-16 h-16 mx-auto object-contain mb-2 drop-shadow-2xl"
          />
          <h1 className="text-2xl font-black text-white tracking-tight mb-0.5">
            {t.appTitle}
          </h1>
          <p className="text-emerald-300 text-xs font-semibold">
            {t.tagline}
          </p>
        </div>

        {/* Stats Compactos */}
        <div className="grid grid-cols-3 gap-2 mb-4 animate-in slide-in-from-bottom duration-700 delay-100">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-2 text-center border border-white/20">
            <div className="text-lg font-black text-white">50k+</div>
            <div className="text-[9px] text-emerald-200 font-bold uppercase">Usuários</div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-2 text-center border border-white/20">
            <div className="text-lg font-black text-white flex items-center justify-center gap-0.5">
              4.9 <i className="fa-solid fa-star text-amber-400 text-xs"></i>
            </div>
            <div className="text-[9px] text-emerald-200 font-bold uppercase">Avaliação</div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-2 text-center border border-white/20">
            <div className="text-lg font-black text-white">100k+</div>
            <div className="text-[9px] text-emerald-200 font-bold uppercase">Estudos</div>
          </div>
        </div>

        {/* Depoimento Compacto */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-3 border border-white/20 shadow-xl mb-4 animate-in fade-in duration-700 delay-200">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-black text-xs flex-shrink-0">
              {TESTIMONIALS[currentTestimonial].avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-white font-bold text-xs truncate">
                  {TESTIMONIALS[currentTestimonial].name}
                </h3>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <i key={i} className="fa-solid fa-star text-amber-400 text-[8px]"></i>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <p className="text-white/90 text-xs leading-snug italic">
            "{TESTIMONIALS[currentTestimonial].text}"
          </p>
        </div>

        {/* Card de Login */}
        <div className="bg-white rounded-2xl p-5 shadow-2xl animate-in slide-in-from-bottom duration-700 delay-300">

          {/* Título Compacto */}
          <div className="text-center mb-4">
            <h2 className="text-xl font-black text-emerald-950 mb-1">
              {authMode === 'login' && 'Bem-vindo!'}
              {authMode === 'signup' && 'Criar Conta'}
              {authMode === 'forgot-password' && 'Recuperar Senha'}
            </h2>
            <p className="text-emerald-700 text-xs">
              {authMode === 'login' && 'Continue sua jornada'}
              {authMode === 'signup' && 'Comece agora'}
              {authMode === 'forgot-password' && 'Digite seu e-mail para receber o link'}
            </p>
          </div>

          {authMode !== 'forgot-password' && (
            <>
              <button
                onClick={handleGoogleLogin}
                disabled={isLoggingIn}
                className="w-full py-3 bg-white border-2 border-emerald-200 text-emerald-950 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 hover:border-emerald-400 hover:shadow-md hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mb-3"
              >
                <i className="fa-brands fa-google text-lg"></i>
                {t.login.signInGoogle}
              </button>

              <div className="flex items-center gap-2 my-3">
                <div className="h-px bg-emerald-200 flex-1"></div>
                <span className="text-[10px] text-emerald-600 font-semibold">ou</span>
                <div className="h-px bg-emerald-200 flex-1"></div>
              </div>
            </>
          )}

          <form onSubmit={authMode === 'forgot-password' ? handleResetPassword : handleEmailAuth} className="space-y-3">

            {/* Input Name only for Signup */}
            {authMode === 'signup' && (
              <div className="relative">
                <i className="fa-solid fa-user absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 text-sm"></i>
                <input
                  type="text"
                  placeholder={t.login.namePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-emerald-50 border-2 border-emerald-200 text-emerald-950 rounded-xl py-2.5 pl-10 pr-3 text-sm font-semibold focus:outline-none focus:border-emerald-500 focus:bg-white transition-all placeholder:text-emerald-400"
                />
              </div>
            )}

            <div className="relative">
              <i className="fa-solid fa-envelope absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 text-sm"></i>
              <input
                type="email"
                placeholder={t.login.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-emerald-50 border-2 border-emerald-200 text-emerald-950 rounded-xl py-2.5 pl-10 pr-3 text-sm font-semibold focus:outline-none focus:border-emerald-500 focus:bg-white transition-all placeholder:text-emerald-400"
              />
            </div>

            {authMode !== 'forgot-password' && (
              <div className="relative">
                <i className="fa-solid fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 text-sm"></i>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t.login.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-emerald-50 border-2 border-emerald-200 text-emerald-950 rounded-xl py-2.5 pl-10 pr-10 text-sm font-semibold focus:outline-none focus:border-emerald-500 focus:bg-white transition-all placeholder:text-emerald-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-400 hover:text-emerald-600 transition-colors"
                >
                  <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                </button>
              </div>
            )}

            {authMode === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('forgot-password');
                  }}
                  className="text-[10px] text-emerald-600 hover:text-emerald-800 font-bold"
                >
                  Esqueci minha senha
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoggingIn ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {authMode === 'login' && t.login.signInEmail}
                  {authMode === 'signup' && t.login.signUpEmail}
                  {authMode === 'forgot-password' && 'Enviar Email'}
                  <i className="fa-solid fa-arrow-right text-xs"></i>
                </>
              )}
            </button>
          </form>

          {/* Toggle */}
          <button
            onClick={() => {
              if (authMode === 'forgot-password') {
                setAuthMode('login');
              } else {
                setAuthMode(authMode === 'login' ? 'signup' : 'login');
              }
            }}
            className="w-full text-xs text-emerald-600 font-bold hover:text-emerald-800 transition-colors pt-3 text-center"
          >
            {authMode === 'login' ? t.login.toggleToSignUp :
              authMode === 'signup' ? t.login.toggleToSignIn :
                'Voltar para Login'}
          </button>
        </div>

        {/* Footer Compacto */}
        <div className="flex justify-center gap-4 mt-4 animate-in fade-in duration-700 delay-400">
          <a
            href="/politica-privacidade"
            className="text-white/50 text-[10px] hover:text-white transition-colors"
          >
            Privacidade
          </a>
          <span className="text-white/30">•</span>
          <a
            href="/exclusao-dados"
            className="text-white/50 text-[10px] hover:text-red-300 transition-colors"
          >
            Excluir Dados
          </a>
        </div>

      </div>
    </div>
  );
};

export default Login;
