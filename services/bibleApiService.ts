
import { BibleBook, BibleChapter, BibleContent } from "../types";

const BIBLE_API_KEY = 'YYpbaIl7JXsr07AB6lrq3';
const BIBLE_API_BASE = 'https://rest.api.bible/v1';

export const LANGUAGE_TO_BIBLE_VERSION: Record<string, string> = {
  'pt-BR': 'd63894c8d9a7a503-01', // Bíblia Livre Para Todos (só NT)
  'pt': 'd63894c8d9a7a503-01',
  'es': '592420522e16049f-01',    // Reina Valera 1909 (Bíblia completa)
  'es-ES': '592420522e16049f-01', // Reina Valera 1909 (Bíblia completa)
  'es-MX': '592420522e16049f-01', // Reina Valera 1909 (Bíblia completa)
  'en': 'de4e12af7f28f599-01',    // King James Version (Bíblia completa)
  'en-US': 'de4e12af7f28f599-01', // King James Version (Bíblia completa)
  'en-GB': 'de4e12af7f28f599-01', // King James Version (Bíblia completa)
};

export const getBibleId = (language: string): string => {
  if (LANGUAGE_TO_BIBLE_VERSION[language]) return LANGUAGE_TO_BIBLE_VERSION[language];
  const prefix = language.split('-')[0];
  if (LANGUAGE_TO_BIBLE_VERSION[prefix]) return LANGUAGE_TO_BIBLE_VERSION[prefix];
  return LANGUAGE_TO_BIBLE_VERSION['en'];
};

const FALLBACK_BOOKS_PT = [
  { id: 'GEN', name: 'Gênesis' }, { id: 'EXO', name: 'Êxodo' }, { id: 'LEV', name: 'Levítico' }, { id: 'NUM', name: 'Números' }, { id: 'DEU', name: 'Deuteronômio' },
  { id: 'JOS', name: 'Josué' }, { id: 'JDG', name: 'Juízes' }, { id: 'RUT', name: 'Rute' }, { id: '1SA', name: '1 Samuel' }, { id: '2SA', name: '2 Samuel' },
  { id: '1KI', name: '1 Reis' }, { id: '2KI', name: '2 Reis' }, { id: '1CH', name: '1 Crônicas' }, { id: '2CH', name: '2 Crônicas' }, { id: 'EZR', name: 'Esdras' },
  { id: 'NEH', name: 'Neemias' }, { id: 'EST', name: 'Ester' }, { id: 'JOB', name: 'Jó' }, { id: 'PSA', name: 'Salmos' }, { id: 'PRO', name: 'Provérbios' },
  { id: 'ECC', name: 'Eclesiastes' }, { id: 'SNG', name: 'Cantares' }, { id: 'ISA', name: 'Isaías' }, { id: 'JER', name: 'Jeremias' }, { id: 'LAM', name: 'Lamentações' },
  { id: 'EZK', name: 'Ezequiel' }, { id: 'DAN', name: 'Daniel' }, { id: 'HOS', name: 'Oséias' }, { id: 'JOL', name: 'Joel' }, { id: 'AMO', name: 'Amós' },
  { id: 'OBA', name: 'Obadias' }, { id: 'JON', name: 'Jonas' }, { id: 'MIC', name: 'Miquéias' }, { id: 'NAM', name: 'Naum' }, { id: 'HAB', name: 'Habacuque' },
  { id: 'ZEP', name: 'Sofonias' }, { id: 'HAG', name: 'Ageu' }, { id: 'ZEC', name: 'Zacarias' }, { id: 'MAL', name: 'Malaquias' },
  { id: 'MAT', name: 'Mateus' }, { id: 'MRK', name: 'Marcos' }, { id: 'LUK', name: 'Lucas' }, { id: 'JHN', name: 'João' }, { id: 'ACT', name: 'Atos' },
  { id: 'ROM', name: 'Romanos' }, { id: '1CO', name: '1 Coríntios' }, { id: '2CO', name: '2 Coríntios' }, { id: 'GAL', name: 'Gálatas' }, { id: 'EPH', name: 'Efésios' },
  { id: 'PHP', name: 'Filipenses' }, { id: 'COL', name: 'Colossenses' }, { id: '1TH', name: '1 Tessalonicenses' }, { id: '2TH', name: '2 Tessalonicenses' },
  { id: '1TI', name: '1 Timóteo' }, { id: '2TI', name: '2 Timóteo' }, { id: 'TIT', name: 'Tito' }, { id: 'PHM', name: 'Filemom' }, { id: 'HEB', name: 'Hebreus' },
  { id: 'JAS', name: 'Tiago' }, { id: '1PE', name: '1 Pedro' }, { id: '2PE', name: '2 Pedro' }, { id: '1JN', name: '1 João' }, { id: '2JN', name: '2 João' },
  { id: '3JN', name: '3 João' }, { id: 'JUD', name: 'Judas' }, { id: 'REV', name: 'Apocalipse' }
];

const FALLBACK_BOOKS_EN = [
  { id: 'GEN', name: 'Genesis' }, { id: 'EXO', name: 'Exodus' }, { id: 'LEV', name: 'Leviticus' }, { id: 'NUM', name: 'Numbers' }, { id: 'DEU', name: 'Deuteronomy' },
  { id: 'JOS', name: 'Joshua' }, { id: 'JDG', name: 'Judges' }, { id: 'RUT', name: 'Ruth' }, { id: '1SA', name: '1 Samuel' }, { id: '2SA', name: '2 Samuel' },
  { id: '1KI', name: '1 Kings' }, { id: '2KI', name: '2 Kings' }, { id: '1CH', name: '1 Chronicles' }, { id: '2CH', name: '2 Chronicles' }, { id: 'EZR', name: 'Ezra' },
  { id: 'NEH', name: 'Nehemiah' }, { id: 'EST', name: 'Esther' }, { id: 'JOB', name: 'Job' }, { id: 'PSA', name: 'Psalms' }, { id: 'PRO', name: 'Proverbs' },
  { id: 'ECC', name: 'Ecclesiastes' }, { id: 'SNG', name: 'Song of Solomon' }, { id: 'ISA', name: 'Isaiah' }, { id: 'JER', name: 'Jeremiah' }, { id: 'LAM', name: 'Lamentations' },
  { id: 'EZK', name: 'Ezekiel' }, { id: 'DAN', name: 'Daniel' }, { id: 'HOS', name: 'Hosea' }, { id: 'JOL', name: 'Joel' }, { id: 'AMO', name: 'Amos' },
  { id: 'OBA', name: 'Obadiah' }, { id: 'JON', name: 'Jonah' }, { id: 'MIC', name: 'Micah' }, { id: 'NAM', name: 'Nahum' }, { id: 'HAB', name: 'Habakkuk' },
  { id: 'ZEP', name: 'Zephaniah' }, { id: 'HAG', name: 'Haggai' }, { id: 'ZEC', name: 'Zechariah' }, { id: 'MAL', name: 'Malachi' },
  { id: 'MAT', name: 'Matthew' }, { id: 'MRK', name: 'Mark' }, { id: 'LUK', name: 'Luke' }, { id: 'JHN', name: 'John' }, { id: 'ACT', name: 'Acts' },
  { id: 'ROM', name: 'Romans' }, { id: '1CO', name: '1 Corinthians' }, { id: '2CO', name: '2 Corinthians' }, { id: 'GAL', name: 'Galatians' }, { id: 'EPH', name: 'Ephesians' },
  { id: 'PHP', name: 'Philippians' }, { id: 'COL', name: 'Colossians' }, { id: '1TH', name: '1 Thessalonians' }, { id: '2TH', name: '2 Thessalonians' },
  { id: '1TI', name: '1 Timothy' }, { id: '2TI', name: '2 Timothy' }, { id: 'TIT', name: 'Titus' }, { id: 'PHM', name: 'Philemon' }, { id: 'HEB', name: 'Hebrews' },
  { id: 'JAS', name: 'James' }, { id: '1PE', name: '1 Peter' }, { id: '2PE', name: '2 Peter' }, { id: '1JN', name: '1 John' }, { id: '2JN', name: '2 John' },
  { id: '3JN', name: '3 John' }, { id: 'JUD', name: 'Jude' }, { id: 'REV', name: 'Revelation' }
];

export const getAvailableBibles = async (): Promise<any[]> => {
  try {
    const languages = ['eng', 'por', 'spa'];
    const requests = languages.map(lang =>
      fetch(`${BIBLE_API_BASE}/bibles?language=${lang}`, {
        headers: { 'api-key': BIBLE_API_KEY },
      }).then(res => res.json())
    );

    const results = await Promise.all(requests);
    // Combine all data arrays
    return results.flatMap(r => r.data || []);
  } catch (error) {
    console.error('Error fetching available bibles:', error);
    return [];
  }
};

const getFallbackBooks = (bibleId: string): BibleBook[] => {
  // Basic detection based on ID prefix or assumption
  if (bibleId.startsWith('d6389')) return FALLBACK_BOOKS_PT.map(b => ({ ...b, bibleId, abbreviation: b.id, nameLong: b.name })); // PT
  if (bibleId.startsWith('59242')) return FALLBACK_BOOKS_PT.map(b => ({ ...b, bibleId, abbreviation: b.id, nameLong: b.name })); // ES (Using PT names for now or should add ES)
  return FALLBACK_BOOKS_EN.map(b => ({ ...b, bibleId, abbreviation: b.id, nameLong: b.name })); // Default EN
};

export const getBibleBooks = async (bibleId: string): Promise<BibleBook[]> => {
  try {
    const response = await fetch(`${BIBLE_API_BASE}/bibles/${bibleId}/books`, {
      headers: { 'api-key': BIBLE_API_KEY },
    });
    if (!response.ok) {
      console.warn(`Bible API error: ${response.status}, using fallback.`);
      return getFallbackBooks(bibleId);
    }
    const data = await response.json();
    if (!data.data || data.data.length === 0) return getFallbackBooks(bibleId);
    return data.data;
  } catch (error) {
    console.error('Error fetching Bible books, using fallback:', error);
    return getFallbackBooks(bibleId);
  }
};

export const getBookChapters = async (bibleId: string, bookId: string): Promise<BibleChapter[]> => {
  try {
    const response = await fetch(`${BIBLE_API_BASE}/bibles/${bibleId}/books/${bookId}/chapters`, {
      headers: { 'api-key': BIBLE_API_KEY },
    });
    if (!response.ok) throw new Error('Failed to fetch chapters');
    const data = await response.json();
    return (data.data || []).filter((c: any) => !isNaN(parseInt(c.number)));
  } catch (error) {
    console.error('Error fetching Bible chapters:', error);
    throw error;
  }
};

export const getChapterContent = async (bibleId: string, chapterId: string): Promise<BibleContent> => {
  try {
    const response = await fetch(`${BIBLE_API_BASE}/bibles/${bibleId}/chapters/${chapterId}?content-type=html&include-notes=false&include-titles=true&include-chapter-numbers=false&include-verse-numbers=true`, {
      headers: { 'api-key': BIBLE_API_KEY },
    });
    if (!response.ok) throw new Error('Failed to fetch chapter content');
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching chapter content:', error);
    throw error;
  }
};

export const getTestament = (bookId: string): 'old' | 'new' => {
  const otBooks = [
    'GEN', 'EXO', 'LEV', 'NUM', 'DEU', 'JOS', 'JDG', 'RUT', '1SA', '2SA', '1KI', '2KI', '1CH', '2CH', 'EZR', 'NEH', 'EST', 'JOB', 'PSA', 'PRO', 'ECC', 'SNG', 'ISA', 'JER', 'LAM', 'EZK', 'DAN', 'HOS', 'JOL', 'AMO', 'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'HAG', 'ZEC', 'MAL'
  ];
  return otBooks.includes(bookId) ? 'old' : 'new';
};

export const BIBLE_BOOK_CHAPTER_COUNTS: Record<string, number> = {
  // Old Testament
  'GEN': 50, 'EXO': 40, 'LEV': 27, 'NUM': 36, 'DEU': 34, 'JOS': 24, 'JDG': 21, 'RUT': 4, '1SA': 31, '2SA': 24,
  '1KI': 22, '2KI': 25, '1CH': 29, '2CH': 36, 'EZR': 10, 'NEH': 13, 'EST': 10, 'JOB': 42, 'PSA': 150, 'PRO': 31,
  'ECC': 12, 'SNG': 8, 'ISA': 66, 'JER': 52, 'LAM': 5, 'EZK': 48, 'DAN': 12, 'HOS': 14, 'JOL': 3, 'AMO': 9,
  'OBA': 1, 'JON': 4, 'MIC': 7, 'NAM': 3, 'HAB': 3, 'ZEP': 3, 'HAG': 2, 'ZEC': 14, 'MAL': 4,
  // New Testament
  'MAT': 28, 'MRK': 16, 'LUK': 24, 'JHN': 21, 'ACT': 28, 'ROM': 16, '1CO': 16, '2CO': 13, 'GAL': 6, 'EPH': 6,
  'PHP': 4, 'COL': 4, '1TH': 5, '2TH': 3, '1TI': 6, '2TI': 4, 'TIT': 3, 'PHM': 1, 'HEB': 13, 'JAS': 5,
  '1PE': 5, '2PE': 3, '1JN': 5, '2JN': 1, '3JN': 1, 'JUD': 1, 'REV': 22
};
