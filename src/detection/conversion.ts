import { convertText, Layout, getAllLayouts } from './layouts';
import { isValidWord, areDictionariesLoaded } from './dictionary';

export interface ConversionResult {
  convertedText: string;
  targetLayout: Layout;
  sourceLayout: Layout;
}

export function findConversion(text: string): ConversionResult | null {
  if (!areDictionariesLoaded()) {
    return null;
  }
  
  const allLayouts = getAllLayouts();
  
  for (const sourceLayout of allLayouts) {
    for (const targetLayout of allLayouts) {
      if (sourceLayout === targetLayout) continue;
      
      const convertedText = convertText(text, sourceLayout, targetLayout);
      
      if (convertedText === text) continue;
      
      const originalIsValid = isValidWord(text, sourceLayout);
      const convertedIsValid = isValidWord(convertedText, targetLayout);

      if (!originalIsValid && convertedIsValid) {
        return {
          convertedText,
          targetLayout,
          sourceLayout,
        };
      }
    }
  }
  
  return null;
}
