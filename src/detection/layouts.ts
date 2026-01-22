export type Layout = 'hebrew' | 'english';

export interface LayoutMapping {
  from: Layout;
  to: Layout;
  map: Record<string, string>;
}

const HEBREW_TO_ENGLISH: Record<string, string> = {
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

const ENGLISH_TO_HEBREW: Record<string, string> = Object.fromEntries(
  Object.entries(HEBREW_TO_ENGLISH).map(([key, value]) => [value, key])
);

const MAPPINGS: LayoutMapping[] = [
  { from: 'english', to: 'hebrew', map: ENGLISH_TO_HEBREW },
  { from: 'hebrew', to: 'english', map: HEBREW_TO_ENGLISH },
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

export function getAllLayouts(): Layout[] {
  return ['english', 'hebrew'];
}

