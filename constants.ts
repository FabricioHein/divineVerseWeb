
import { Language, Focus, Duration, TimeAvailability, ExperienceLevel } from './types';

export const TRANSLATIONS: Record<Language, any> = {
  [Language.EN]: {
    appTitle: "GracePath",
    tagline: "Your spiritual companion",
    nav: {
      dashboard: "Home",
      chat: "Bible AI",
      settings: "Settings",
      generator: "New Plan",
      bible: "Read Bible"
    },
    dashboard: {
      welcome: "Welcome back",
      myPlan: "Current Study",
      explore: "Explore Topics",
      noPlan: "No active plan yet"
    },
    chat: {
      title: "Bible Assistant",
      placeholder: "Ask about a verse or topic...",
      intro: "I'm here to help you understand the Scriptures. How can I pray for or guide you today?"
    },
    bible: {
      title: "Holy Bible",
      loadingBooks: "Loading books...",
      loadingContent: "Loading chapter...",
      selectBook: "Select a book",
      backToBooks: "All Books",
      oldTestament: "Old Testament",
      newTestament: "New Testament"
    },
    generator: {
      selectBookOptional: "Target Bible Book (Optional)",
      allBooks: "Any Book",
      randomEssence: "Creating a unique plan based on your selection..."
    },
    settings: {
      profile: "Profile",
      preferences: "Preferences",
      nameLabel: "Your Name",
      save: "Save Settings"
    },
    startJourney: "Start Journey",
    resetPlan: "Reset Plan",
    generatePlan: "Generate Plan",
    generating: "Seeking wisdom...",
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
      [Focus.LEADERSHIP]: "Leadership", [Focus.REPENTANCE]: "Arrepentimiento", [Focus.SPIRITUAL_GROWTH]: "Growth"
    },
    durationOptions: { [7]: "7 Days", [20]: "20 Days", [30]: "30 Days" },
    timeOptions: { [5]: "5m", [10]: "10m", [20]: "20m" },
    levelOptions: { [ExperienceLevel.BEGINNER]: "Beginner", [ExperienceLevel.INTERMEDIATE]: "Intermediate", [ExperienceLevel.ADVANCED]: "Advanced" }
  },
  [Language.PT_BR]: {
    appTitle: "Caminho da Graça",
    tagline: "Seu companheiro espiritual",
    nav: {
      dashboard: "Início",
      chat: "Bíblia AI",
      settings: "Ajustes",
      generator: "Novo Plano",
      bible: "Bíblia"
    },
    dashboard: {
      welcome: "Bem-vindo",
      myPlan: "Estudo Atual",
      explore: "Explorar Temas",
      noPlan: "Nenhum plano ativo"
    },
    chat: {
      title: "Assistente Bíblico",
      placeholder: "Pergunte sobre um versículo...",
      intro: "Estou aqui para ajudar você a entender as Escrituras. Como posso te guiar hoje?"
    },
    bible: {
      title: "Bíblia Sagrada",
      loadingBooks: "Carregando livros...",
      loadingContent: "Carregando capítulo...",
      selectBook: "Selecione um livro",
      backToBooks: "Todos os Livros",
      oldTestament: "Antigo Testamento",
      newTestament: "Novo Testamento"
    },
    generator: {
      selectBookOptional: "Livro da Bíblia Alvo (Opcional)",
      allBooks: "Qualquer Livro",
      randomEssence: "Criando um plano único baseado na sua seleção..."
    },
    settings: {
      profile: "Perfil",
      preferences: "Preferências",
      nameLabel: "Seu Nome",
      save: "Salvar Ajustes"
    },
    startJourney: "Iniciar Jornada",
    resetPlan: "Reiniciar",
    generatePlan: "Gerar Plano",
    generating: "Buscando sabedoria...",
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
    levelOptions: { [ExperienceLevel.BEGINNER]: "Iniciante", [ExperienceLevel.INTERMEDIATE]: "Intermediário", [ExperienceLevel.ADVANCED]: "Avançado" }
  },
  [Language.ES]: {
    appTitle: "GraciaCamino",
    tagline: "Tu compañero espiritual",
    nav: {
      dashboard: "Inicio",
      chat: "Biblia AI",
      settings: "Ajustes",
      generator: "Nuevo Plan",
      bible: "Leer Biblia"
    },
    dashboard: {
      welcome: "Bienvenido",
      myPlan: "Estudio Actual",
      explore: "Explorar Temas",
      noPlan: "Sin plan activo"
    },
    chat: {
      title: "Asistente Bíblico",
      placeholder: "Pregunta sobre un verso...",
      intro: "¿Cómo puedo ayudarte a entender las Escrituras hoy?"
    },
    bible: {
      title: "Sagrada Biblia",
      loadingBooks: "Cargando libros...",
      loadingContent: "Cargando capítulo...",
      selectBook: "Selecciona um libro",
      backToBooks: "Todos los Libros",
      oldTestament: "Antiguo Testamento",
      newTestament: "Nuevo Testamento"
    },
    generator: {
      selectBookOptional: "Libro de la Biblia (Opcional)",
      allBooks: "Cualquier Libro",
      randomEssence: "Creando un plan único basado en su selección..."
    },
    settings: {
      profile: "Perfil",
      preferences: "Preferencias",
      nameLabel: "Tu Nombre",
      save: "Guardar Ajustes"
    },
    startJourney: "Iniciar",
    resetPlan: "Reiniciar",
    generatePlan: "Generar Plan",
    generating: "Buscando sabiduría...",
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
    action: "Action",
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
    levelOptions: { [ExperienceLevel.BEGINNER]: "Principiante", [ExperienceLevel.INTERMEDIATE]: "Intermedio", [ExperienceLevel.ADVANCED]: "Avanzado" }
  }
};
