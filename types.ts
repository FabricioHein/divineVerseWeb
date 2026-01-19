
export enum Language {
  PT_BR = 'pt-BR',
  EN = 'en',
  ES = 'es'
}

export enum Focus {
  FAITH = 'Faith',
  PRAYER = 'Prayer',
  ANXIETY_PEACE = 'Anxiety / Peace',
  FAMILY = 'Family',
  PURPOSE = 'Purpose',
  GRATITUDE = 'Gratitude',
  LEADERSHIP = 'Leadership',
  REPENTANCE = 'Repentance',
  SPIRITUAL_GROWTH = 'Spiritual growth'
}

export enum Duration {
  SEVEN_DAYS = 7,
  TWENTY_DAYS = 20,
  THIRTY_DAYS = 30
}

export enum TimeAvailability {
  FIVE_MIN = 5,
  TEN_MIN = 10,
  TWENTY_MIN = 20
}

export enum ExperienceLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}



export interface Message {
  role: 'user' | 'model';
  text: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  lastMessageAt: number;
}

export interface UserPreferences {
  language: Language;
  focus: Focus;
  duration: Duration;
  time: TimeAvailability;
  experience: ExperienceLevel;
  userName?: string;
  selectedBookId?: string;
  selectedBookName?: string;
  voice?: string;
}

export interface DailyStudy {
  day: number;
  title: string;
  passage: {
    reference: string;
    text?: string;
  };
  devotional: string;
  reflectionQuestion: string;
  prayerSuggestion: string;
  dailyAction: string;
}

export interface StudyPlan {
  id: string;
  preferences: UserPreferences;
  title: string;
  description: string;
  days: DailyStudy[];
  createdAt: number;
  completedDays: number[];
}

export interface BibleBook {
  id: string;
  bibleId: string;
  abbreviation: string;
  name: string;
  nameLong: string;
  chapters?: BibleChapter[];
}

export interface BibleChapter {
  id: string;
  bibleId: string;
  bookId: string;
  number: string;
  reference: string;
}

export interface BibleContent {
  id: string;
  bibleId: string;
  number: string;
  bookId: string;
  content: string;
  reference: string;
}

export interface LanguageMetadata {
  id: string;
  name: string;
  nameLocal: string;
  script: string;
  scriptDirection: string;
}

export interface BibleVersion {
  id: string;
  dblId: string;
  name: string;
  nameLocal: string;
  abbreviation: string;
  abbreviationLocal: string;
  description: string;
  descriptionLocal: string;
  language: LanguageMetadata;
  // omited countries and audioBibles for brevity as not strictly needed yet
}

export interface Verse {
  number: string;
  text: string;
}

export type View = 'dashboard' | 'study' | 'chat' | 'settings' | 'generator' | 'bible' | 'content' | 'prayers' | 'privacy' | 'data_deletion';

export interface PrayerRequest {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  isAnonymous: boolean;
  content: string;
  category: PrayerCategory;
  prayerCount: number;
  createdAt: string; // ISO string 
  colorTheme: string; // gradient CSS class
  reactions: {
    amen: number;
    love: number;
    support: number;
  };
}

export type PrayerCategory = 'Family' | 'Health' | 'Finance' | 'Spiritual' | 'Gratitude' | 'Other';
