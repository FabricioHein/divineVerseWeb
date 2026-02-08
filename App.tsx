
import React, { useState, useEffect } from 'react';
import { UserPreferences, StudyPlan, Language, Focus, Duration, TimeAvailability, ExperienceLevel, View, BibleBook, BibleChapter, Conversation, Message } from './types';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import StudyPlanSelector from './components/StudyPlanSelector';
import DailyStudyCard from './components/DailyStudyCard';
import StudyProgressTracker from './components/StudyProgressTracker';
import BibleChat from './components/BibleChat';
import BibleReader from './components/BibleReader';
import ContentHub from './components/ContentHub';
import Login from './components/Login';
import Paywall from './components/Paywall';
import OnboardingFlow from './components/OnboardingFlow';
import PrayerStories from './components/PrayerStories';
import { generateStudyPlan } from './services/geminiService';
import { TRANSLATIONS } from './constants';
import { auth, db, onAuthStateChanged, User } from './services/firebase';
import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";
import { getBrowserVoices, TTSVoice } from './services/ttsService';
import { StripeService } from './services/stripeService';
import { useOnboarding } from './hooks/useOnboarding';
import { PaywallSystemProvider, usePaywallSystem } from './contexts/PaywallSystemContext';
import { PaywallLogic } from './services/paywallLogic';
import TimerWidget from './components/TimerWidget';
import FeatureLockOverlay from './components/FeatureLockOverlay';
import SpiritualJourneyModal from './components/SpiritualJourneyModal';
import PrivacyPolicy from './components/PrivacyPolicy';
import DataDeletion from './components/DataDeletion';
import { captureUserDeviceData } from './services/trackingService';

const AppContent: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>(() => {
    if (window.location.pathname === '/politica-privacidade') return 'privacy';
    if (window.location.pathname === '/exclusao-dados') return 'data_deletion';
    return 'dashboard';
  });

  const [prefs, setPrefs] = useState<UserPreferences>({
    language: Language.PT_BR,
    focus: Focus.SPIRITUAL_GROWTH,
    duration: Duration.SEVEN_DAYS,
    time: TimeAvailability.TEN_MIN,
    experience: ExperienceLevel.BEGINNER,
    userName: ''
  });

  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [activeDay, setActiveDay] = useState<number>(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activityDates, setActivityDates] = useState<string[]>([]);
  const [readChapters, setReadChapters] = useState<string[]>([]);

  const [chatHistory, setChatHistory] = useState<any[]>([]);
  const [availableVoices, setAvailableVoices] = useState<TTSVoice[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [lastRead, setLastRead] = useState<{ book: BibleBook; chapter: BibleChapter } | null>(null);

  const [isPremium, setIsPremium] = useState(false);
  const [isCheckingSubscription, setIsCheckingSubscription] = useState(true);
  const [showPaywall, setShowPaywall] = useState(false);

  // Hook de onboarding
  const { needsOnboarding, markAsCompleted, isLoading: onboardingLoading } = useOnboarding(user?.uid || null);

  useEffect(() => {
    getBrowserVoices().then(voices => setAvailableVoices(voices));
  }, []);

  // Paywall System Hook - MOVED TO TOP to fix Hook Rules
  const {
    showPaywall: systemShowPaywall,
    currentVariant,
    closePaywall: closeSystemPaywall,
    eventId,
    setPremiumStatus,
    setTrialStartDate,
    isFeatureLocked,
    triggerLockPaywall
  } = usePaywallSystem();

  // Sync Paywall Context with App State
  useEffect(() => {
    setPremiumStatus(isPremium);
  }, [isPremium, setPremiumStatus]);

  useEffect(() => {
    if (user && user.metadata.creationTime) {
      setTrialStartDate(user.metadata.creationTime);
    }
  }, [user, setTrialStartDate]);

  const t = TRANSLATIONS[prefs.language];

  // Combine manual and system paywall states
  const isTrialExpired = user && !isPremium && !isCheckingSubscription && user.metadata.creationTime && (
    (Date.now() - new Date(user.metadata.creationTime).getTime()) > 7 * 24 * 60 * 60 * 1000
  );

  const isPaywallVisible = !needsOnboarding && (showPaywall || systemShowPaywall || isTrialExpired);
  const activeReviewContent = isTrialExpired ? {
    title: t.paywall.trialEndedTitle,
    subtitle: t.paywall.trialEndedSubtitle,
    cta: t.paywall.plans.monthly
  } : (systemShowPaywall ? PaywallLogic.getVariantContent(currentVariant) : undefined);

  const [showPlanConflictModal, setShowPlanConflictModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showJourneyModal, setShowJourneyModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ type: 'quickStart', prefs: UserPreferences } | { type: 'navigate' } | null>(null);

  const handleClosePaywall = () => {
    // if (isTrialExpired) return; // Allow closing for now to prevent lockout
    setShowPaywall(false);
    closeSystemPaywall();
  };

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      console.log("👤 AUTH: Estado alterado:", currentUser ? `Logado (${currentUser.email || (currentUser.isAnonymous ? 'Anônimo' : 'Sem Email')})` : "Deslogado");
      setUser(currentUser);
      setAuthLoading(false);

      if (currentUser) {
        // Capture device data on login
        captureUserDeviceData(currentUser.uid);
        // Só mudar para dashboard se não estiver vindo de um redirecionamento de sucesso
        const urlParams = new URLSearchParams(window.location.search);
        if (!urlParams.get('success')) {
          if (window.location.pathname === '/politica-privacidade') {
            setCurrentView('privacy');
          } else if (window.location.pathname === '/exclusao-dados') {
            setCurrentView('data_deletion');
          } else {
            setCurrentView('dashboard');
          }
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Check subscription status
  useEffect(() => {
    console.log('🚀 APP: Verificando status de assinatura...');

    // Check URL params for successful payment
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    const success = urlParams.get('success');

    if (success === 'true' && sessionId) {
      console.log('✅ APP: Pagamento confirmado! Session:', sessionId);
      console.log('🎉 APP: Ativando Premium...');
      setIsPremium(true);
      setShowPaywall(false);
      // Limpar URL
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    if (user) {
      setIsCheckingSubscription(true);
      // Check if user has active subscription
      StripeService.checkSubscription(user.uid).then(hasSubscription => {
        console.log('👤 APP: Status Premium:', hasSubscription ? 'ATIVO ✅' : 'INATIVO ❌');
        setIsPremium(hasSubscription);
        setIsCheckingSubscription(false);

        // NÃO mostrar paywall aqui - deixar o onboarding controlar
        if (!hasSubscription) {
          console.log('📱 APP: Usuário não é Premium');
          console.log('🎯 APP: Onboarding irá controlar o fluxo...');
        } else {
          console.log('✨ APP: Usuário já é Premium - Acesso liberado');
        }
      }).catch(() => setIsCheckingSubscription(false));
    } else {
      // Not logged in
      setIsPremium(false);
      setIsCheckingSubscription(false);
    }
  }, [user]);

  // 2. Data Sync from Firestore
  useEffect(() => {
    if (!user) return;

    const userDocRef = doc(db, "users", user.uid);

    // Initial fetch
    getDoc(userDocRef).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.prefs) setPrefs(data.prefs);

        // Handle migration from single plan to multiple plans
        if (data.plans) {
          setPlans(data.plans);
          if (data.activePlanId) setActivePlanId(data.activePlanId);
          else if (data.plans.length > 0) setActivePlanId(data.plans[0].id);
        } else if (data.plan) {
          setPlans([data.plan]);
          setActivePlanId(data.plan.id);
        }

        if (data.activityDates) setActivityDates(data.activityDates);
        if (data.readChapters) setReadChapters(data.readChapters);
        if (data.chatHistory) setChatHistory(data.chatHistory);
        if (data.lastRead) setLastRead(data.lastRead);

        if (data.conversations) {
          setConversations(data.conversations);
          if (data.activeConversationId) setActiveConversationId(data.activeConversationId);
          else if (data.conversations.length > 0) setActiveConversationId(data.conversations[0].id);
        } else if (data.chatHistory && data.chatHistory.length > 0) {
          // Migrate chatHistory to first conversation
          const migratedConv: Conversation = {
            id: 'legacy-chat',
            title: 'Conversa Anterior',
            messages: data.chatHistory,
            lastMessageAt: Date.now()
          };
          setConversations([migratedConv]);
          setActiveConversationId(migratedConv.id);
        }
      }
    });

    // Real-time listener for multi-device sync
    const unsubSnap = onSnapshot(userDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.plans) {
          setPlans(data.plans);
          if (data.activePlanId && !activePlanId) setActivePlanId(data.activePlanId);
        } else if (data.plan) {
          setPlans([data.plan]);
          if (!activePlanId) setActivePlanId(data.plan.id);
        }
        if (data.activityDates) setActivityDates(data.activityDates);
        if (data.readChapters) setReadChapters(data.readChapters);
        if (data.lastRead) setLastRead(data.lastRead);
        if (data.conversations) setConversations(data.conversations);
      }
    });

    return () => unsubSnap();
  }, [user]);

  // Effect to ensure an active conversation exists when entering chat
  useEffect(() => {
    if (currentView === 'chat' && conversations.length === 0) {
      handleNewConversation();
    } else if (currentView === 'chat' && !activeConversationId && conversations.length > 0) {
      setActiveConversationId(conversations[0].id);
    }
  }, [currentView, conversations.length, activeConversationId]);

  // Effect to set active day when active plan changes
  useEffect(() => {
    if (activePlanId && plans.length > 0) {
      const currentPlan = plans.find(p => p.id === activePlanId);
      if (currentPlan) {
        const incompleteDay = currentPlan.days.find(d => !currentPlan.completedDays.includes(d.day));
        setActiveDay(incompleteDay ? incompleteDay.day : currentPlan.days.length);
      }
    }
  }, [activePlanId, plans]);

  // 3. Auto-save to Firestore
  const saveUserData = async (updates: any) => {
    if (!user) return;
    const userDocRef = doc(db, "users", user.uid);
    try {
      await setDoc(userDocRef, updates, { merge: true });
    } catch (e) {
      console.error("Error saving to Firebase:", e);
    }
  };

  const logActivity = () => {
    const today = new Date().toISOString().split('T')[0];
    if (!activityDates.includes(today)) {
      const newDates = [...activityDates, today];
      setActivityDates(newDates);
      saveUserData({ activityDates: newDates });
    }
  };

  const handleToggleReadChapter = (chapterId: string) => {
    const newReadChapters = readChapters.includes(chapterId)
      ? readChapters.filter(id => id !== chapterId)
      : [...readChapters, chapterId];

    setReadChapters(newReadChapters);
    saveUserData({ readChapters: newReadChapters });

    if (!readChapters.includes(chapterId)) {
      logActivity();
    }
  };

  const handleUpdateChat = (newMessages: any[]) => {
    setChatHistory(newMessages);
    saveUserData({ chatHistory: newMessages });

    // Also update current conversation if exists
    if (activeConversationId) {
      handleUpdateConversation(activeConversationId, newMessages);
    }
  };

  const handleUpdateConversation = (id: string, messages: Message[]) => {
    const updated = conversations.map(c => {
      if (c.id === id) {
        let title = c.title;
        // If it's the first real user message, update the title
        if (c.messages.length === 0 && messages.length > 0) {
          title = messages[0].text.substring(0, 30) + (messages[0].text.length > 30 ? '...' : '');
        }
        return { ...c, messages, title, lastMessageAt: Date.now() };
      }
      return c;
    });
    setConversations(updated);
    saveUserData({ conversations: updated });
  };

  const handleNewConversation = () => {
    const newConv: Conversation = {
      id: Math.random().toString(36).substr(2, 9),
      title: `Conversa ${new Date().toLocaleDateString(prefs.language)}`,
      messages: [],
      lastMessageAt: Date.now()
    };
    const updated = [newConv, ...conversations];
    setConversations(updated);
    setActiveConversationId(newConv.id);
    saveUserData({ conversations: updated, activeConversationId: newConv.id });
  };

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
    saveUserData({ activeConversationId: id });
  };

  const handleUpdateLastRead = (book: BibleBook, chapter: BibleChapter) => {
    const data = { book, chapter };
    setLastRead(data);
    saveUserData({ lastRead: data });
  };

  const handleGenerate = async (customPrefs?: UserPreferences) => {
    const targetPrefs = customPrefs || prefs;
    setIsGenerating(true);
    setError(null);
    try {
      const newPlan = await generateStudyPlan(targetPrefs);
      // Append new plan
      const updatedPlans = [...plans, newPlan];
      setPlans(updatedPlans);
      setActivePlanId(newPlan.id);
      setCurrentView('study');

      // Post-plan creation: Show Journey to encourage the user
      setShowJourneyModal(true);

      saveUserData({
        plans: updatedPlans,
        activePlanId: newPlan.id,
        prefs: targetPrefs
      });
    } catch (e) {
      setError(t.errorGen);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuickStart = (selectedPrefs: UserPreferences) => {
    // Check if equivalent plan exists
    const existingPlan = plans.find(p => p.preferences.focus === selectedPrefs.focus);

    if (existingPlan) {
      setActivePlanId(existingPlan.id);
      saveUserData({ activePlanId: existingPlan.id });
      setCurrentView('study');
      return;
    }

    // Force creation directly (Skip conflict modal for QuickStart as requested)
    setPrefs(selectedPrefs);
    handleGenerate(selectedPrefs);
  };

  const handleNavigationRequest = (view: View) => {
    if (view === 'generator' && plans.length > 0) {
      setPendingAction({ type: 'navigate' });
      setShowPlanConflictModal(true);
    } else {
      setCurrentView(view);
    }
  };

  const handleConfirmNewPlan = () => {
    setShowPlanConflictModal(false);
    if (pendingAction?.type === 'quickStart') {
      setPrefs(pendingAction.prefs);
      handleGenerate(pendingAction.prefs);
    } else if (pendingAction?.type === 'navigate') {
      setCurrentView('generator');
    }
    setPendingAction(null);
  };

  const handleContinueExisting = () => {
    setShowPlanConflictModal(false);
    setPendingAction(null);
    setCurrentView('dashboard'); // Or 'study'
  };

  const handleToggleDay = (day: number) => {
    if (!activePlanId) return;
    const currentPlanIndex = plans.findIndex(p => p.id === activePlanId);
    if (currentPlanIndex === -1) return;

    const currentPlan = plans[currentPlanIndex];
    const alreadyCompleted = currentPlan.completedDays.includes(day);
    if (!alreadyCompleted) logActivity();

    const newCompleted = alreadyCompleted
      ? currentPlan.completedDays.filter(d => d !== day)
      : [...currentPlan.completedDays, day];

    const updatedPlan = { ...currentPlan, completedDays: newCompleted };
    const updatedPlans = [...plans];
    updatedPlans[currentPlanIndex] = updatedPlan;

    setPlans(updatedPlans);
    saveUserData({ plans: updatedPlans });
  };

  const handleSetActivePlan = (planId: string) => {
    setActivePlanId(planId);
    saveUserData({ activePlanId: planId });
    // setCurrentView('study'); // Optional: automatically go to study or stay on dashboard
  };

  // Handle direct access to Public Pages (Privacy Policy & Data Deletion)
  if (window.location.pathname === '/politica-privacidade' || window.location.pathname === '/politica-privacidade/' ||
    window.location.pathname === '/exclusao-dados' || window.location.pathname === '/exclusao-dados/') {
    // If loading auth, show spinner just to be sure we have user state correct for back button
    if (authLoading) {
      return (
        <div className="h-screen w-screen flex items-center justify-center bg-[#061a14]">
          <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      );
    }

    if (window.location.pathname.startsWith('/exclusao-dados')) {
      return (
        <DataDeletion
          lang={prefs.language}
          onBack={() => {
            if (user) {
              setCurrentView('dashboard');
              window.history.pushState({}, '', '/');
            } else {
              window.location.href = '/';
            }
          }}
        />
      );
    }

    return (
      <PrivacyPolicy
        lang={prefs.language}
        onBack={() => {
          // If logged in, navigate internally. If not, reload/redirect to root to show Login.
          if (user) {
            setCurrentView('dashboard');
            window.history.pushState({}, '', '/');
          } else {
            window.location.href = '/';
          }
        }}
      />
    );
  }

  if (authLoading || onboardingLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#061a14]">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Login lang={prefs.language} initialShowPrivacy={window.location.pathname === '/politica-privacidade'} />;
  }

  // Mostrar onboarding para novos usuários
  if (needsOnboarding) {
    console.log('🎯 APP: Usuário precisa de onboarding - Mostrando fluxo completo...');
    return (
      <OnboardingFlow
        userId={user.uid}
        onComplete={(data) => {
          console.log('✅ APP: Onboarding completo!', data);
          console.log('🌍 APP: Idioma selecionado:', data.language);
          console.log('🎯 APP: Interesses:', data.interests);

          // Atualizar preferências com dados do onboarding
          setPrefs({
            ...prefs,
            language: data.language as Language
          });

          markAsCompleted(data);
        }}
      />
    );
  }

  const activePlan = plans.find(p => p.id === activePlanId) || null;
  const currentStudy = activePlan?.days.find(d => d.day === activeDay);

  const renderView = () => {
    if (isGenerating) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-12 animate-in fade-in zoom-in duration-1000">
          <div className="relative">
            <div className="w-32 h-32 bg-emerald-100 text-emerald-900 rounded-[3rem] flex items-center justify-center text-5xl animate-[spin_3s_linear_infinite] shadow-2xl">
              <i className="fa-solid fa-circle-notch"></i>
            </div>
            <div className="absolute inset-0 flex items-center justify-center text-2xl text-emerald-600">
              <i className="fa-solid fa-cross"></i>
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-black text-emerald-950 serif italic leading-tight">{t.generating}</h2>
            <p className="text-emerald-700/40 font-bold uppercase tracking-[0.3em] text-[10px] mt-4">{t.loadingMessage}</p>
          </div>
        </div>
      );
    }

    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            activePlan={activePlan}
            plans={plans}
            lang={prefs.language}
            activityDates={activityDates}
            readChapters={readChapters}
            onViewChange={handleNavigationRequest}
            onQuickStart={handleQuickStart}
            onSelectPlan={handleSetActivePlan}
            onShowJourney={() => setShowJourneyModal(true)}
          />
        );
      case 'chat':
        return <BibleChat
          lang={prefs.language}
          onBack={() => setCurrentView('dashboard')}
          conversations={conversations}
          activeId={activeConversationId}
          onSelectConversation={handleSelectConversation}
          onNewConversation={handleNewConversation}
          onUpdateConversation={handleUpdateConversation}
        />;
      case 'bible':
        return <BibleReader
          lang={prefs.language}
          onActivity={logActivity}
          readChapters={readChapters}
          onToggleRead={handleToggleReadChapter}
          voice={prefs.voice}
          lastRead={lastRead}
          onUpdateLastRead={handleUpdateLastRead}
        />;
      case 'content':
        return <ContentHub lang={prefs.language} voice={prefs.voice} />;
      case 'prayers':
        return user ? <PrayerStories lang={prefs.language} user={user} /> : null;
      case 'generator':
        return (
          <div className="space-y-6">
            <header className="text-center mb-8">
              <h2 className="text-4xl font-black text-emerald-950 serif italic">{t.nav.generator}</h2>
              <p className="text-emerald-700/40 font-bold uppercase tracking-[0.3em] text-[10px] mt-2">{t.tagline}</p>
            </header>
            <StudyPlanSelector
              preferences={prefs}
              onChange={(p) => { setPrefs(p); saveUserData({ prefs: p }); }}
              onGenerate={() => handleGenerate()}
              isGenerating={isGenerating}
            />
            {error && <div className="p-4 bg-red-50 text-red-700 rounded-xl text-center text-sm font-medium">{error}</div>}
          </div>
        );
      case 'study':
        return activePlan ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-700">
            <StudyProgressTracker plan={activePlan} lang={prefs.language} activeDay={activeDay} onSelectDay={setActiveDay} />
            {currentStudy ? (
              <DailyStudyCard
                study={currentStudy} lang={prefs.language}
                isCompleted={activePlan.completedDays.includes(activeDay)}
                onToggleComplete={() => handleToggleDay(activeDay)}
                voice={prefs.voice}
                onNext={() => setActiveDay(Math.min(activePlan.days.length, activeDay + 1))}
                onPrev={() => setActiveDay(Math.max(1, activeDay - 1))}
                hasNext={activeDay < activePlan.days.length}
                hasPrev={activeDay > 1}
              />
            ) : (
              <div className="bg-emerald-50 p-12 rounded-[4rem] text-center border-2 border-dashed border-emerald-200 shadow-inner">
                <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 text-4xl shadow-xl">
                  <i className="fa-solid fa-crown"></i>
                </div>
                <h3 className="text-3xl font-black serif italic text-emerald-950 mb-6">{t.finishPlan}</h3>
                <button
                  onClick={() => setCurrentView('dashboard')}
                  className="px-12 py-5 bg-emerald-950 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] shadow-2xl shadow-emerald-950/20 hover:scale-105 active:scale-95 transition-all"
                >
                  {t.nav.dashboard}
                </button>
              </div>
            )}
          </div>
        ) : (
          <Dashboard
            activePlan={null}
            plans={plans}
            lang={prefs.language}
            activityDates={activityDates}
            onViewChange={handleNavigationRequest}
            onQuickStart={handleQuickStart}
            onSelectPlan={handleSetActivePlan}
            onShowJourney={() => setShowJourneyModal(true)}
          />
        );
      case 'privacy':
        return <PrivacyPolicy lang={prefs.language} onBack={() => setCurrentView('settings')} />;
      case 'data_deletion':
        return <DataDeletion lang={prefs.language} onBack={() => setCurrentView('settings')} />;
      case 'settings':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header>
              <h2 className="text-4xl font-black text-emerald-950 serif italic">{t.nav.settings}</h2>
            </header>

            {/* JOURNEY BUTTON REMOVED (Moved to Dashboard) */}

            <section className="bg-white p-10 rounded-[3rem] space-y-8 shadow-xl shadow-emerald-900/5 border border-emerald-50">
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.2em] text-emerald-700/40 mb-3">{t.settings.nameLabel}</label>
                <input
                  type="text"
                  value={prefs.userName || user?.displayName || ''}
                  onChange={(e) => setPrefs({ ...prefs, userName: e.target.value })}
                  className="w-full bg-emerald-50/50 border border-emerald-50 p-5 rounded-[1.5rem] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none font-bold"
                  placeholder="Seu nome..." // Needs translation in placeholder? "Your name..."
                />
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.2em] text-emerald-700/40 mb-3">{t.language}</label>
                <select
                  value={prefs.language}
                  onChange={(e) => setPrefs({ ...prefs, language: e.target.value as Language })}
                  className="w-full bg-emerald-50/50 border border-emerald-50 p-5 rounded-[1.5rem] focus:ring-4 focus:ring-emerald-500/10 focus:outline-none font-bold appearance-none"
                >
                  <option value={Language.PT_BR}>Português</option>
                  <option value={Language.EN}>English</option>
                  <option value={Language.ES}>Español</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-[0.2em] text-emerald-700/40 mb-3">{t.settings.readingVoice}</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                  {availableVoices.filter(v => v.lang.startsWith(prefs.language.split('-')[0])).map(v => (
                    <button
                      key={v.voiceURI}
                      onClick={() => setPrefs({ ...prefs, voice: v.voiceURI })}
                      className={`p-4 rounded-2xl font-bold text-xs text-left transition-all border-2 ${prefs.voice === v.voiceURI
                        ? 'bg-emerald-950 text-white border-emerald-950 shadow-lg'
                        : 'bg-white border-emerald-50 text-emerald-700 hover:border-emerald-200'
                        }`}
                    >
                      <div className="flex flex-col">
                        <span>{v.name}</span>
                      </div>
                    </button>
                  ))}
                  {availableVoices.filter(v => v.lang.startsWith(prefs.language.split('-')[0])).length === 0 && (
                    <p className="text-xs text-emerald-800/50 p-2 col-span-2 text-center border-2 border-dashed border-emerald-100 rounded-xl">
                      {t.settings.noVoice} ({prefs.language})
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-[0.2em] text-emerald-700/40 mb-3">{t.settings.subscription}</label>
                <div className="bg-emerald-50/50 border border-emerald-50 p-5 rounded-[1.5rem] flex items-center justify-between">
                  <div>
                    <span className="block font-bold text-emerald-950">{isPremium ? t.settings.premiumActive : t.settings.freePlan}</span>
                    <span className="text-[10px] text-emerald-600">{isPremium ? t.settings.fullAccess : t.settings.limitedFeatures}</span>
                  </div>
                  {!isPremium && (
                    <button onClick={() => setShowPaywall(true)} className="px-5 py-2 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20">
                      {t.settings.upgrade}
                    </button>
                  )}
                  {isPremium && (
                    <button className="px-5 py-2 bg-emerald-900/10 text-emerald-900 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-emerald-900/20 transition-colors">
                      {t.settings.manage}
                    </button>
                  )}
                </div>
              </div>

              <button
                onClick={() => { saveUserData({ prefs }); setCurrentView('dashboard'); }}
                className="w-full py-5 bg-emerald-950 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] hover:bg-emerald-900 transition-all shadow-2xl shadow-emerald-950/20"
              >
                {t.settings.save}
              </button>

              <a
                href="/politica-privacidade"
                className="w-full py-4 text-emerald-800/60 font-bold text-[10px] uppercase tracking-widest hover:text-emerald-800 hover:bg-emerald-50/50 rounded-xl transition-all block text-center"
              >
                Política de Privacidade
              </a>
              <a
                href="/exclusao-dados"
                className="w-full py-2 text-red-800/60 font-bold text-[10px] uppercase tracking-widest hover:text-red-800 hover:bg-red-50/50 rounded-xl transition-all block text-center"
              >
                Solicitar Exclusão de Dados
              </a>
            </section>

            <button
              onClick={() => setShowLogoutModal(true)}
              className="w-full text-red-400 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-50 py-4 rounded-2xl transition-colors"
            >
              <i className="fa-solid fa-right-from-bracket"></i> {t.settings.logout}
            </button>
          </div>
        );
      default:
        return null;
    }
  };



  return (
    <Layout lang={prefs.language} currentView={currentView} onViewChange={handleNavigationRequest}>
      {renderView()}

      {/* Paywall Modal (System or Manual) */}
      {isPaywallVisible && (
        <Paywall
          lang={prefs.language}
          onDismiss={handleClosePaywall}
          variantContent={activeReviewContent}
          onLogout={() => auth.signOut()}
          onPurchaseSuccess={() => {
            console.log('🎊 APP: Callback de sucesso recebido do Paywall');
            console.log('🔓 APP: Ativando status Premium...');
            setIsPremium(true);
            console.log('🚪 APP: Fechando Paywall...');
            handleClosePaywall();
            if (eventId) PaywallLogic.logClick(eventId);
            console.log('✅ APP: Assinatura finalizada com sucesso! Usuário agora tem acesso Premium');
          }}
        />
      )}

      {/* Spiritual Journey Modal */}
      {showJourneyModal && (
        <SpiritualJourneyModal
          lang={prefs.language}
          activityDays={activityDates.length}
          onClose={() => setShowJourneyModal(false)}
        />
      )}

      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-divine-blue-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in slide-in-from-bottom-10 duration-500 text-center relative overflow-hidden ring-4 ring-white/10">
            {/* Decorative background */}
            <div className="absolute top-0 left-0 w-full h-32 bg-divine-blue-50/50 rounded-b-[2.5rem] -z-10"></div>

            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl text-red-500 shadow-lg shadow-red-500/10 border border-red-50">
              <i className="fa-solid fa-right-from-bracket"></i>
            </div>

            <h3 className="text-2xl font-black serif italic text-divine-blue-900 mb-3">
              {t.settings.logout}
            </h3>
            <p className="text-xs font-bold text-divine-blue-400/80 mb-8 leading-relaxed px-4">
              {t.settings.confirmLogout}
            </p>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="py-4 bg-divine-blue-50 text-divine-blue-700 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-divine-blue-100 transition-colors"
              >
                {t.settings.cancel || "Cancelar"}
              </button>
              <button
                onClick={() => { setShowLogoutModal(false); auth.signOut(); }}
                className="py-4 bg-red-50 text-red-500 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-red-100 transition-colors border border-red-100 shadow-sm"
              >
                {t.settings.logout}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPlanConflictModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-divine-blue-900/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in slide-in-from-bottom-10 duration-500 text-center">
            <div className="w-16 h-16 bg-amber-50 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 text-2xl text-amber-500 shadow-sm">
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <h3 className="text-2xl font-black serif italic text-emerald-950 mb-3">
              {t.plans.conflictTitle}
            </h3>
            <p className="text-xs font-bold text-emerald-800/50 mb-8 leading-relaxed">
              {t.plans.conflictMsg}
            </p>

            <div className="space-y-3">
              <button
                onClick={handleContinueExisting}
                className="w-full py-4 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-emerald-100 transition-colors"
              >
                {t.plans.continue}
              </button>
              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-emerald-100"></div>
                <span className="flex-shrink-0 mx-4 text-[9px] font-black text-emerald-200 uppercase tracking-widest">{t.plans.or}</span>
                <div className="flex-grow border-t border-emerald-100"></div>
              </div>
              <button
                onClick={handleConfirmNewPlan}
                className="w-full py-4 bg-emerald-950 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-emerald-900 shadow-xl shadow-emerald-900/10 transition-all hover:scale-[1.02]"
              >
                {t.plans.createNew}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

import { Toaster } from 'react-hot-toast';

const App: React.FC = () => {
  return (
    <PaywallSystemProvider>
      <AppContent />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#064e3b',
            color: '#fff',
            zIndex: 99999,
          },
          success: {
            iconTheme: {
              primary: '#34d399',
              secondary: '#fff',
            },
          },
        }}
        containerStyle={{
          zIndex: 99999,
        }}
      />
    </PaywallSystemProvider>
  );
}

export default App;
