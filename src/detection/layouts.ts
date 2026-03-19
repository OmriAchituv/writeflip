export type Layout = 'hebrew' | 'english';

export interface LayoutMapping {
  from: Layout;
  to: Layout;
  map: Record<string, string>;
}

// English key label → Hebrew character produced on that key
const TO_HEBREW: Record<string, string> = {
  'q': '/',
  'w': '\'',
  'e': 'ק',
  'r': 'ר',
  't': 'א',
  'y': 'ט',
  'u': 'ו',
  'i': 'ן',
  'o': 'ם',
  'p': 'פ',
  '[': ']',
  ']': '[',
  '{': '}',
  '}': '{',
  '<': '>',
  '>': '<',
  'a': 'ש',
  's': 'ד',
  'd': 'ג',
  'f': 'כ',
  'g': 'ע',
  'h': 'י',
  'j': 'ח',
  'k': 'ל',
  'l': 'ך',
  ';': 'ף',
  '\'': ',',
  'z': 'ז',
  'x': 'ס',
  'c': 'ב',
  'v': 'ה',
  'b': 'נ',
  'n': 'מ',
  'm': 'צ',
  ',': 'ת',
  '.': 'ץ',
  '/': '.',
};

// Hebrew character → English key label on that position (inverse of TO_HEBREW)
const TO_ENGLISH: Record<string, string> = Object.fromEntries(
  Object.entries(TO_HEBREW).map(([key, value]) => [value, key])
);

const MAPPINGS: LayoutMapping[] = [
  { from: 'english', to: 'hebrew', map: TO_HEBREW },
  { from: 'hebrew', to: 'english', map: TO_ENGLISH },
];

export function convertText(text: string, from: Layout, to: Layout): string {
  if (from === to) return text;
  
  const mapping = MAPPINGS.find(m => m.from === from && m.to === to);
  if (!mapping) return text;
  
  return text
    .split('')
    .map(char => {
      const lower = char.toLowerCase();
      const mapped = mapping.map[lower] ?? char;
      return char === lower ? mapped : mapped.toUpperCase();
    })
    .join('');
}

type Script = 'hebrew' | 'latin' | 'ambiguous';

function detectScript(text: string): Script {
  let hebrew = 0;
  let latin = 0;
  for (const char of text) {
    if (char >= '\u0590' && char <= '\u05FF') hebrew++;
    else if ((char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z')) latin++;
  }
  if (hebrew > 0 && latin === 0) return 'hebrew';
  if (latin > 0 && hebrew === 0) return 'latin';
  return 'ambiguous';
}

export function flipText(text: string): string {
  const script = detectScript(text);

  if (script === 'hebrew') {
    return convertText(text, 'hebrew', 'english');
  }
  if (script === 'latin') {
    return convertText(text, 'english', 'hebrew');
  }

  // Ambiguous (only punctuation/numbers): try English→Hebrew first
  const toHebrew = convertText(text, 'english', 'hebrew');
  if (toHebrew !== text) return toHebrew;

  const toEnglish = convertText(text, 'hebrew', 'english');
  if (toEnglish !== text) return toEnglish;

  return text;
}

export function getAllLayouts(): Layout[] {
  return ['english', 'hebrew'];
}

