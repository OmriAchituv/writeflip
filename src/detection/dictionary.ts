import { Layout } from './layouts';

let englishDictionary: Set<string> | null = null;
let hebrewDictionary: Set<string> | null = null;
let dictionariesLoaded = false;
let dictionariesLoading = false;

async function loadDictionary(layout: Layout): Promise<Set<string>> {
  const fileName = layout === 'english' ? 'english.txt' : 'hebrew.txt';
  const filePath = chrome.runtime.getURL(fileName);
  
  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      console.warn(`[WriteFlip] Failed to load ${layout} dictionary:`, response.status);
      return new Set();
    }
    
    const text = await response.text();
    const words = text
      .split('\n')
      .map(word => word.trim().toLowerCase())
      .filter(word => word.length > 0);

    return new Set(words);
  } catch (error) {
    console.error(`[WriteFlip] Error loading ${layout} dictionary:`, error);
    return new Set();
  }
}

export async function loadDictionaries(): Promise<void> {
  if (dictionariesLoaded || dictionariesLoading) {
    return;
  }
  
  dictionariesLoading = true;
  
  const [english, hebrew] = await Promise.all([
    loadDictionary('english'),
    loadDictionary('hebrew'),
  ]);
  
  englishDictionary = english;
  hebrewDictionary = hebrew;
  dictionariesLoaded = true;
  dictionariesLoading = false;
}

function normalizeWord(word: string): string {
  return word.trim().toLowerCase();
}

function stripPunctuation(text: string): string {
  return text.replace(/[^\p{L}\p{N}\s]/gu, '').trim();
}

function splitIntoWords(text: string): string[] {
  return text
    .split(/\s+/)
    .map(word => stripPunctuation(word))
    .filter(word => word.length > 0);
}

export function isValidWord(text: string, layout: Layout): boolean {
  if (!dictionariesLoaded) {
    return false;
  }
  
  const normalized = normalizeWord(text);
  if (normalized.length === 0) {
    return false; 
  }
  
  const dictionary = layout === 'english' ? englishDictionary : hebrewDictionary;
  if (!dictionary) {
    return false;
  }
  
  const words = splitIntoWords(normalized);
  if (words.length === 0) {
    return false;
  }
  if (words.length === 1) {
    return dictionary.has(words[0]);
  }
  
  const allWordsValid = words.every(word => dictionary.has(word));
  return allWordsValid;
}

export function areDictionariesLoaded(): boolean {
  return dictionariesLoaded;
}

