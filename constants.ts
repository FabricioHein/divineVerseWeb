
import React from 'react';
import { Language, Focus, Duration, TimeAvailability, ExperienceLevel } from './types';

export const TRANSLATIONS: Record<Language, any> = {
  [Language.EN]: {
    appTitle: "DivineVerse",
    tagline: "Your spiritual companion",
    nav: {
      dashboard: "Home",
      chat: "Bible AI",
      settings: "Settings",
      prayers: "Prayers",
      bible: "Read Bible"
    },
    prayers: {
      title: "Prayer Circle",
      subtitle: "Share burdens, pray together",
      newRequest: "New Prayer Request",
      prayButton: "Pray for this",
      prayed: "You prayed for this 🙏",
      prayedCount: "prayed",
      loading: "Loading Prayers...",
      emptyCategory: "No prayers in this category yet.",
      beFirst: "Be the first to share a request.",
      shareRequest: "Share Request",
      deleteConfirm: "Delete this prayer request?",
      categories: {
        All: "All",
        Family: "Family",
        Health: "Health",
        Finance: "Finance",
        Spiritual: "Spiritual",
        Gratitude: "Gratitude",
        Other: "Other"
      },
      actions: {
        updateSuccess: "Prayer updated successfully.",
        deleteSuccess: "Prayer deleted.",
        createSuccess: "Prayer request shared."
      },
      deleteModal: {
        title: "Delete Prayer?",
        message: "Are you sure you want to delete this prayer request? This cannot be undone.",
        confirm: "Delete",
        cancel: "Cancel"
      },
      create: {
        placeholder: "Share your prayer request...",
        anonymous: "Post anonymously",
        selectCategory: "Select Category",
        submit: "Share Request",
        preview: "Preview",
        next: "Next",
        anonymousLabel: "Anonymous",
        editTitle: "Edit Prayer",
        save: "Save Changes",
        colorLabel: "Theme"
      },
      yours: "Your Request",
      recent: "Just now",
      userFallback: "User"
    },
    dashboard: {
      welcome: "Welcome back",
      myPlan: "Current Study",
      explore: "Explore Topics",
      noPlan: "No active plan yet",
      today: "TODAY",
      dailyJourney: "Your Daily Journey",
      resume: "Resume Study",
      featured: "Featured Plans",
      faithDays: "Faith Days",
      streak: "fire days",
      month: "Month"
    },
    chat: {
      title: "Bible Assistant",
      placeholder: "Ask about a verse or topic...",
      intro: "I'm here to help you understand the Scriptures. How can I pray for or guide you today?",
      subtitle: "Ask theological questions or request prayers with your digital spiritual mentor.",
      action: "Talk now",
      welcomeQuestion: "How can I build up your life today?",
      activeMentor: "Active Spiritual Mentor",
      protection: "Under the Protection of the Most High",
      wordOfLife: "Word of Life",
      consulting: "Consulting the Scriptures",
      footer: "Responses grounded on the Unshakable Rock",
      actions: {
        pray: "Pray for me",
        verse: "Verse of the Day",
        explain: "Explain a Verse",
        help: "Help in Affliction"
      }
    },
    bible: {
      title: "Holy Bible",
      loadingBooks: "Loading books...",
      loadingContent: "Loading chapter...",
      selectBook: "Select a book",
      backToBooks: "All Books",
      oldTestament: "Old Testament",
      newTestament: "New Testament",
      markAsRead: "Mark as Read",
      completed: "Completed",
      selectChapter: "Select Chapter",
      fetchingManuscripts: "Fetching Manuscripts",
      versionLabel: "Bible Version",
      offlineFallback: "Using default offline version",
      textSize: "Text Size",
      voiceVolume: "Voice Volume",
      voiceLabel: "Voice",
      nextChapter: "Next Chapter...",
      completionQuote: "Thy word is a lamp unto my feet, and a light unto my path.",
      completionReference: "Psalm 119:105"
    },
    generator: {
      selectBookOptional: "Target Bible Book (Optional)",
      allBooks: "Any Book",
      randomEssence: "Creating a unique plan based on your selection...",
      surpriseMe: "Surprise Me"
    },
    settings: {
      profile: "Profile",
      preferences: "Preferences",
      nameLabel: "Your Name",
      save: "Save Settings",
      readingVoice: "Reading Voice",
      noVoice: "No voice found for this language",
      subscription: "Subscription",
      premiumActive: "Premium Active",
      freePlan: "Free Plan",
      fullAccess: "Full access unlocked",
      limitedFeatures: "Limited features",
      upgrade: "Upgrade",
      manage: "Manage",
      confirmLogout: "Do you really want to sign out?",
      logout: "Sign Out"
    },
    login: {
      signInGoogle: "Sign in with Google",
      syncJourney: "Sync your journey across any device",
      footer: "God's Glory in every step • DivineVerse 2025",
      errorConnection: "Connection failed. ",
      errorPopup: "The browser blocked the popup.",
      errorDomain: "Domain not authorized.",
      verses: [
        { text: "I can do all things through Christ who strengthens me.", ref: "Philippians 4:13" },
        { text: "The Lord is my shepherd; I shall not want.", ref: "Psalm 23:1" },
        { text: "For with God nothing shall be impossible.", ref: "Luke 1:37" }
      ]
    },
    paywall: {
      title: "DivineVerse Premium",
      subtitle: "Unlock the full power of divine wisdom. Unlimited access to stories, in-depth studies, and AI chat.",
      securePayment: "Secure Payment via Stripe • Terms of Use • Privacy",
      redirecting: "Redirecting to secure payment...",
      features: [
        "Unlimited access to +100 Bible Stories",
        "Personalized AI Studies",
        "Unlimited Chat with Bible Expert",
        "Premium Neural Audio Narration"
      ],
      plans: {
        monthly: "Premium Monthly",
        annual: "Premium Annual",
        month: "month",
        year: "year",
        save: "Save 45%",
        cancel: "Cancel anytime",
        lifetime: "One-time payment"
      }
    },
    plans: {
      conflictTitle: "Active Plans",
      conflictMsg: "You already have active plans. Do you want to continue with your current studies or create a new plan?",
      continue: "Continue Existing",
      createNew: "Create New Plan",
      or: "OR"
    },
    startJourney: "Start Journey",
    resetPlan: "Reset Plan",
    generatePlan: "Generate Plan",
    generating: "Seeking wisdom...",
    loadingMessage: "Weaving words of eternal life for you...",
    language: "Language",
    focus: "Focus",
    duration: "Duration",
    time: "Daily Time",
    experience: "Level",
    day: "Day",
    completed: "Done",
    markComplete: "Complete",
    passage: "Scripture",
    devotional: "Devotional",
    reflection: "Reflection",
    prayer: "Prayer",
    action: "Action",
    congrats: "Praise God!",
    errorGen: "An error occurred while generating your plan. Please try again.",
    finishPlan: "You've finished your plan!",
    focusOptions: {
      [Focus.FAITH]: "Faith", [Focus.PRAYER]: "Prayer", [Focus.ANXIETY_PEACE]: "Peace",
      [Focus.FAMILY]: "Family", [Focus.PURPOSE]: "Purpose", [Focus.GRATITUDE]: "Gratitude",
      [Focus.LEADERSHIP]: "Leadership", [Focus.REPENTANCE]: "Repentance", [Focus.SPIRITUAL_GROWTH]: "Growth"
    },
    durationOptions: { [7]: "7 Days", [20]: "20 Days", [30]: "30 Days" },
    timeOptions: { [5]: "5m", [10]: "10m", [20]: "20m" },
    levelOptions: { [ExperienceLevel.BEGINNER]: "Beginner", [ExperienceLevel.INTERMEDIATE]: "Intermediate", [ExperienceLevel.ADVANCED]: "Advanced" },
    featuredPlans: [
      { title: "Journey of Peace", description: "Overcoming anxiety in 7 days." },
      { title: "Unshakable Faith", description: "20 days to strengthen your trust." },
      { title: "Grateful Heart", description: "Daily practice of deep gratitude." },
      { title: "Wisdom of Proverbs", description: "Dive deep into divine wisdom." },
      { title: "Discovering Purpose", description: "30 days to find your calling." },
      { title: "Family Harmony", description: "Restoring love at home." }
    ],
    weekDays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    weekDaysShort: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    journey: {
      title: "Your Spiritual Journey",
      subtitle: "A path deep into God's heart.",
      current: "Current Stage",
      continue: "Continue Journey",
      day1: { title: "The Seed", desc: "Commitment establishes the start." },
      day7: { title: "The Root", desc: "First habit roots your faith." },
      day30: { title: "The Stem", desc: "Consistency strengthens your core." },
      day90: { title: "The Fruit", desc: "Maturity bears fruit for others." },
      day180: { title: "The Branch", desc: "Your faith reaches and supports those around you." },
      day365: { title: "The Harvest", desc: "A year of walking with God, a life transformed." }
    }
  },
  [Language.PT_BR]: {
    appTitle: "DivineVerse",
    tagline: "Seu companheiro espiritual",
    nav: {
      dashboard: "Início",
      chat: "Bíblia AI",
      settings: "Ajustes",
      prayers: "Orações",
      bible: "Bíblia"
    },
    prayers: {
      title: "Círculo de Oração",
      subtitle: "Compartilhe cargas, ore junto",
      newRequest: "Novo Pedido",
      prayButton: "Orar por este",
      prayed: "Você orou por este pedido 🙏",
      prayedCount: "oraram",
      loading: "Carregando Orações...",
      emptyCategory: "Sem orações nesta categoria.",
      beFirst: "Seja o primeiro a compartilhar.",
      shareRequest: "Compartilhar Pedido",
      deleteConfirm: "Apagar este pedido de oração?",
      categories: {
        All: "Todos",
        Family: "Família",
        Health: "Saúde",
        Finance: "Financeiro",
        Spiritual: "Espiritual",
        Gratitude: "Gratidão",
        Other: "Outro"
      },
      actions: {
        updateSuccess: "Oração atualizada com sucesso.",
        deleteSuccess: "Oração excluída.",
        createSuccess: "Pedido de oração compartilhado."
      },
      deleteModal: {
        title: "Excluir Oração?",
        message: "Tem certeza que deseja excluir este pedido? Isso não pode ser desfeito.",
        confirm: "Excluir",
        cancel: "Cancelar"
      },
      create: {
        placeholder: "Compartilhe seu pedido de oração...",
        anonymous: "Postar como anônimo",
        selectCategory: "Selecione a Categoria",
        submit: "Compartilhar",
        preview: "Pré-visualizar",
        next: "Próximo",
        anonymousLabel: "Anônimo",
        editTitle: "Editar Oração",
        save: "Salvar Alterações",
        colorLabel: "Tema"
      },
      yours: "Seu Pedido",
      recent: "Agora mesmo",
      userFallback: "Usuário"
    },
    dashboard: {
      welcome: "Bem-vindo",
      myPlan: "Estudo Atual",
      explore: "Explorar Temas",
      noPlan: "Nenhum plano ativo",
      today: "HOJE",
      dailyJourney: "Sua Jornada Diária",
      resume: "Retomar Estudo",
      featured: "Planos em Destaque",
      faithDays: "Dias com Fé",
      streak: "dias de fogo",
      month: "Mês"
    },
    chat: {
      title: "Assistente Bíblico",
      placeholder: "Pergunte sobre um versículo...",
      intro: "Estou aqui para ajudar você a entender as Escrituras. Como posso te guiar hoje?",
      subtitle: "Tire dúvidas teológicas ou peça orações com seu mentor espiritual digital.",
      action: "Falar agora",
      welcomeQuestion: "Como posso edificar sua vida hoje?",
      activeMentor: "Mentor Espiritual Ativo",
      protection: "Sob a Proteção do Altíssimo",
      wordOfLife: "Palavra de Vida",
      consulting: "Consultando as Escrituras",
      footer: "Respostas fundamentadas na Rocha Inabalável",
      actions: {
        pray: "Ore por mim",
        verse: "Versículo do Dia",
        explain: "Explicar Versículo",
        help: "Socorro na Aflição"
      }
    },
    bible: {
      title: "Bíblia Sagrada",
      loadingBooks: "Carregando livros...",
      loadingContent: "Carregando capítulo...",
      selectBook: "Selecione um livro",
      backToBooks: "Todos os Livros",
      oldTestament: "Antigo Testamento",
      newTestament: "Novo Testamento",
      markAsRead: "Marcar como Lido",
      completed: "Concluído",
      selectChapter: "Selecione o Capítulo",
      fetchingManuscripts: "Buscando Manuscritos",
      versionLabel: "Versão da Bíblia",
      offlineFallback: "Usando versão padrão offline",
      textSize: "Tamanho do Texto",
      voiceVolume: "Volume da Narracão",
      voiceLabel: "Voz",
      nextChapter: "Próximo Capítulo...",
      completionQuote: "Lâmpada para os meus pés é a tua palavra e luz para os meus caminhos.",
      completionReference: "Salmos 119:105"
    },
    generator: {
      selectBookOptional: "Livro da Bíblia Alvo (Opcional)",
      allBooks: "Qualquer Livro",
      randomEssence: "Criando um plano único baseado na sua seleção...",
      surpriseMe: "Surpreenda-me"
    },
    settings: {
      profile: "Perfil",
      preferences: "Preferencias",
      nameLabel: "Seu Nome",
      save: "Salvar Ajustes",
      readingVoice: "Voz da Leitura",
      noVoice: "Nenhuma voz encontrada para este idioma",
      subscription: "Assinatura",
      premiumActive: "Premium Ativo",
      freePlan: "Plano Gratuito",
      fullAccess: "Acesso total liberado",
      limitedFeatures: "Funcionalidades limitadas",
      upgrade: "Upgrade",
      manage: "Gerenciar",
      confirmLogout: "Deseja mesmo sair?",
      logout: "Sair da Conta",
      cancel: "Cancelar"
    },
    login: {
      signInGoogle: "Entrar com Google",
      syncJourney: "Sincronize sua jornada em qualquer dispositivo",
      footer: "A Glória de Deus em cada passo • DivineVerse 2025",
      errorConnection: "Falha na conexão. ",
      errorPopup: "O navegador bloqueou o pop-up.",
      errorDomain: "Domínio não autorizado no Firebase Console.",
      verses: [
        { text: "Tudo posso naquele que me fortalece.", ref: "Filipenses 4:13" },
        { text: "O Senhor é o meu pastor, nada me faltará.", ref: "Salmo 23:1" },
        { text: "Porque para Deus nada é impossível.", ref: "Lucas 1:37" }
      ]
    },
    paywall: {
      title: "DivineVerse Premium",
      subtitle: "Desbloqueie todo o poder da sabedoria divina. Acesso ilimitado a histórias, estudos aprofundados e chat com IA.",
      securePayment: "Pagamento Seguro via Stripe • Termos de Uso • Privacidade",
      redirecting: "Redirecionando para pagamento seguro...",
      features: [
        "Acesso ilimitado a +100 Histórias Bíblicas",
        "Estudos Personalizados com IA",
        "Chat Ilimitado com Especialista Bíblico",
        "Narrações em Áudio Neural Premium"
      ],
      plans: {
        monthly: "Premium Mensal",
        annual: "Premium Anual",
        month: "mês",
        year: "ano",
        save: "Economize 45%",
        cancel: "Cancele quando quiser",
        lifetime: "Pagamento único"
      }
    },
    plans: {
      conflictTitle: "Estudos em Andamento",
      conflictMsg: "Você já possui estudos ativos. Deseja continuar com seus estudos atuais ou criar um novo plano?",
      continue: "Continuar Existente",
      createNew: "Criar Novo Plano",
      or: "OU"
    },
    startJourney: "Iniciar Jornada",
    resetPlan: "Reiniciar",
    generatePlan: "Gerar Plano",
    generating: "Buscando sabedoria...",
    loadingMessage: "Tecendo palavras de vida eterna para você...",
    language: "Idioma",
    focus: "Foco",
    duration: "Duração",
    time: "Tempo",
    experience: "Nível",
    day: "Dia",
    completed: "Concluído",
    markComplete: "Concluir",
    passage: "Escritura",
    devotional: "Devocional",
    reflection: "Reflexão",
    prayer: "Oração",
    action: "Ação",
    congrats: "Glória a Deus!",
    errorGen: "Ocorreu um erro ao gerar seu plano. Por favor, tente novamente.",
    finishPlan: "Você concluiu seu plano!",
    focusOptions: {
      [Focus.FAITH]: "Fé", [Focus.PRAYER]: "Oração", [Focus.ANXIETY_PEACE]: "Paz",
      [Focus.FAMILY]: "Família", [Focus.PURPOSE]: "Propósito", [Focus.GRATITUDE]: "Gratidão",
      [Focus.LEADERSHIP]: "Liderança", [Focus.REPENTANCE]: "Arrependimento", [Focus.SPIRITUAL_GROWTH]: "Crescimento"
    },
    durationOptions: { [7]: "7 Dias", [20]: "20 Dias", [30]: "30 Dias" },
    timeOptions: { [5]: "5m", [10]: "10m", [20]: "20m" },
    levelOptions: { [ExperienceLevel.BEGINNER]: "Iniciante", [ExperienceLevel.INTERMEDIATE]: "Intermediário", [ExperienceLevel.ADVANCED]: "Avançado" },
    featuredPlans: [
      { title: "Jornada da Paz", description: "Vencendo a ansiedade em 7 dias." },
      { title: "Fé Inabalável", description: "20 dias para fortalecer sua confiança." },
      { title: "Coração Grato", description: "Prática diária de gratidão profunda." },
      { title: "Sabedoria de Provérbios", description: "Mergulhe na sabedoria divina." },
      { title: "Descobrindo Propósito", description: "30 dias para achar seu chamado." },
      { title: "Harmonia Familiar", description: "Restaurando o amor no lar." }
    ],
    weekDays: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    weekDaysShort: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
    journey: {
      title: "Sua Jornada Espiritual",
      subtitle: "Um caminho para o coração de Deus.",
      current: "Fase Atual",
      continue: "Continuar Jornada",
      day1: { title: "A Semente", desc: "O compromisso estabelece o início." },
      day7: { title: "A Raiz", desc: "O primeiro hábito enraíza a fé." },
      day30: { title: "O Caule", desc: "Constância fortalece seu interior." },
      day90: { title: "O Fruto", desc: "Maturidade gera frutos para outros." },
      day180: { title: "O Ramo", desc: "Sua fé alcança e apoia aqueles ao seu redor." },
      day365: { title: "A Colheita", desc: "Um ano caminhando com Deus, uma vida transformada." }
    }
  },
  [Language.ES]: {
    appTitle: "DivineVerse",
    tagline: "Tu compañero espiritual",
    nav: {
      dashboard: "Inicio",
      chat: "Biblia AI",
      settings: "Ajustes",
      prayers: "Oraciones",
      bible: "Leer Biblia"
    },
    prayers: {
      title: "Círculo de Oración",
      subtitle: "Comparte cargas, oren juntos",
      newRequest: "Nuevo Pedido",
      prayButton: "Orar por esto",
      prayed: "Oraste por este pedido 🙏",
      prayedCount: "oraron",
      loading: "Cargando Oraciones...",
      emptyCategory: "No hay oraciones en esta categoría.",
      beFirst: "Sé el primero en compartir.",
      shareRequest: "Compartir Pedido",
      deleteConfirm: "¿Borrar este pedido de oración?",
      categories: {
        All: "Todos",
        Family: "Familia",
        Health: "Salud",
        Finance: "Finanzas",
        Spiritual: "Espiritual",
        Gratitude: "Gratitud",
        Other: "Otro"
      },
      actions: {
        updateSuccess: "Oración actualizada con éxito.",
        deleteSuccess: "Oración eliminada.",
        createSuccess: "Pedido de oración compartido."
      },
      deleteModal: {
        title: "¿Eliminar Oración?",
        message: "¿Estás seguro de que deseas eliminar este pedido? Esto no se puede deshacer.",
        confirm: "Eliminar",
        cancel: "Cancelar"
      },
      create: {
        placeholder: "Comparte tu petición de oración...",
        anonymous: "Publicar como anónimo",
        selectCategory: "Seleccionar Categoría",
        submit: "Compartir",
        preview: "Vista previa",
        next: "Siguiente",
        anonymousLabel: "Anónimo",
        editTitle: "Editar Oración",
        save: "Guardar Cambios",
        colorLabel: "Tema"
      },
      yours: "Tu Pedido",
      recent: "Ahora mismo",
      userFallback: "Usuario"
    },
    dashboard: {
      welcome: "Bienvenido",
      myPlan: "Estudio Actual",
      explore: "Explorar Temas",
      noPlan: "Sin plan activo",
      today: "HOY",
      dailyJourney: "Tu Jornada Diaria",
      resume: "Reanudar Estudio",
      featured: "Planes Destacados",
      faithDays: "Días de Fe",
      streak: "dias de fuego",
      month: "Mes"
    },
    chat: {
      title: "Asistente Bíblico",
      placeholder: "Pregunta sobre un verso...",
      intro: "¿Cómo puedo ayudarte a entender las Escrituras hoy?",
      subtitle: "Haz preguntas teológicas o pide oraciones a tu mentor espiritual digital.",
      action: "Hablar ahora",
      welcomeQuestion: "¿Cómo puedo edificar tu vida hoy?",
      activeMentor: "Mentor Espiritual Activo",
      protection: "Bajo la Protección del Altísimo",
      wordOfLife: "Palabra de Vida",
      consulting: "Consultando las Escrituras",
      footer: "Respuestas fundamentadas en la Roca Inconmovible",
      actions: {
        pray: "Ora por mí",
        verse: "Versículo del Día",
        explain: "Explicar Versículo",
        help: "Socorro en la Aflicción"
      }
    },
    bible: {
      title: "Sagrada Biblia",
      loadingBooks: "Cargando libros...",
      loadingContent: "Cargando capítulo...",
      selectBook: "Selecciona um libro",
      backToBooks: "Todos los Libros",
      oldTestament: "Antiguo Testamento",
      newTestament: "Nuevo Testamento",
      markAsRead: "Marcar como Leído",
      completed: "Completado",
      selectChapter: "Selecciona el Capítulo",
      fetchingManuscripts: "Buscando Manuscritos",
      versionLabel: "Versión de la Biblia",
      offlineFallback: "Usando versión estándar sin conexión",
      textSize: "Tamaño del Texto",
      voiceVolume: "Volumen de Narración",
      voiceLabel: "Voz",
      nextChapter: "Siguiente Capítulo...",
      completionQuote: "Lámpara es a mis pies tu palabra, y lumbrera a mi camino.",
      completionReference: "Salmos 119:105"
    },
    generator: {
      selectBookOptional: "Libro de la Biblia (Opcional)",
      allBooks: "Cualquier Libro",
      randomEssence: "Creando un plan único basado en su selección...",
      surpriseMe: "Sorpréndeme"
    },
    settings: {
      profile: "Perfil",
      preferences: "Preferencias",
      nameLabel: "Tu Nombre",
      save: "Guardar Ajustes",
      readingVoice: "Voz de Lectura",
      noVoice: "No se encontró voz para este idioma",
      subscription: "Suscripción",
      premiumActive: "Premium Activo",
      freePlan: "Plan Gratuito",
      fullAccess: "Acceso total desbloqueado",
      limitedFeatures: "Funcionalidades limitadas",
      upgrade: "Mejorar",
      manage: "Gestionar",
      confirmLogout: "¿Realmente deseas salir?",
      logout: "Cerrar Sesión"
    },
    login: {
      signInGoogle: "Entrar con Google",
      syncJourney: "Sincroniza tu viaje en cualquier dispositivo",
      footer: "La Gloria de Dios en cada paso • DivineVerse 2025",
      errorConnection: "Error de conexión. ",
      errorPopup: "El navegador bloqueó la ventana emergente.",
      errorDomain: "Dominio no autorizado en Firebase.",
      verses: [
        { text: "Todo lo puedo en Cristo que me fortalece.", ref: "Filipenses 4:13" },
        { text: "El Señor es mi pastor, nada me faltará.", ref: "Salmo 23:1" },
        { text: "Porque para Dios nada es imposible.", ref: "Lucas 1:37" }
      ]
    },
    paywall: {
      title: "DivineVerse Premium",
      subtitle: "Desbloquea todo el poder de la sabiduría divina. Acceso ilimitado a historias, estudios profundos y chat con IA.",
      securePayment: "Pago Seguro vía Stripe • Términos de Uso • Privacidad",
      redirecting: "Redirigiendo al pago seguro...",
      features: [
        "Acceso ilimitado a +100 Historias Bíblicas",
        "Estudios Personalizados con IA",
        "Chat Ilimitado con Experto Bíblico",
        "Narraciones en Audio Neural Premium"
      ],
      plans: {
        monthly: "Premium Mensal",
        annual: "Premium Anual",
        month: "mes",
        year: "año",
        save: "Ahorra 45%",
        cancel: "Cancela cuando quieras",
        lifetime: "Pago único"
      }
    },
    plans: {
      conflictTitle: "Estudios en Curso",
      conflictMsg: "Ya tienes planes activos. ¿Deseas continuar con tus estudios actuales o crear un nuevo plan?",
      continue: "Continuar Existente",
      createNew: "Crear Nuevo Plan",
      or: "O"
    },
    startJourney: "Iniciar",
    resetPlan: "Reiniciar",
    generatePlan: "Generar Plan",
    generating: "Buscando sabiduría...",
    loadingMessage: "Tejiendo palabras de vida eterna para ti...",
    language: "Idioma",
    focus: "Enfoque",
    duration: "Duración",
    time: "Tiempo",
    experience: "Nivel",
    day: "Día",
    completed: "Completado",
    markComplete: "Completar",
    passage: "Escritura",
    devotional: "Devocional",
    reflection: "Reflexión",
    prayer: "Oración",
    action: "Ação",
    congrats: "¡Gloria a Dios!",
    errorGen: "Ocurrió un error al generar su plan. Por favor, intente de nuevo.",
    finishPlan: "¡Has terminado tu plan!",
    focusOptions: {
      [Focus.FAITH]: "Fe", [Focus.PRAYER]: "Oración", [Focus.ANXIETY_PEACE]: "Paz",
      [Focus.FAMILY]: "Familia", [Focus.PURPOSE]: "Propósito", [Focus.GRATITUDE]: "Gratitud",
      [Focus.LEADERSHIP]: "Liderazgo", [Focus.REPENTANCE]: "Arrepentimiento", [Focus.SPIRITUAL_GROWTH]: "Crecimiento"
    },
    durationOptions: { [7]: "7 Días", [20]: "20 Días", [30]: "30 Días" },
    timeOptions: { [5]: "5m", [10]: "10m", [20]: "20m" },
    levelOptions: { [ExperienceLevel.BEGINNER]: "Principiante", [ExperienceLevel.INTERMEDIATE]: "Intermedio", [ExperienceLevel.ADVANCED]: "Avanzado" },
    featuredPlans: [
      { title: "Jornada de Paz", description: "Venciendo la ansiedad en 7 días." },
      { title: "Fe Inquebrantable", description: "20 días para fortalecer tu confianza." },
      { title: "Corazón Agradecido", description: "Prática diaria de gratitud profunda." },
      { title: "Sabiduría de Proverbios", description: "Sumérgete en la sabiduría divina." },
      { title: "Descubriendo Propósito", description: "30 días para hallar tu llamado." },
      { title: "Armonía Familiar", description: "Restaurando el amor en el hogar." }
    ],
    weekDays: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    weekDaysShort: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
    journey: {
      title: "Tu Jornada Espiritual",
      subtitle: "Un camino hacia el corazón de Dios.",
      current: "Etapa Actual",
      continue: "Continuar Jornada",
      day1: { title: "La Semilla", desc: "El compromiso establece el comienzo." },
      day7: { title: "La Raíz", desc: "El primer hábito enraíza la fe." },
      day30: { title: "El Tallo", desc: "La constancia fortalece tu interior." },
      day90: { title: "El Fruto", desc: "La madurez da fruto para otros." },
      day180: { title: "La Rama", desc: "Tu fe alcanza y apoya a quienes te rodean." },
      day365: { title: "La Cosecha", desc: "Un año caminando con Dios, una vida transformada." }
    }
  }
};
