import { isPasswordField, isCodeEditor, isInputElement } from '../utils/dom';

export interface ContextCheck {
  shouldSkip: boolean;
  reason?: string;
}

export function checkContext(element: HTMLElement, text: string): ContextCheck {
  if (!isInputElement(element)) {
    return { shouldSkip: true, reason: 'not_input' };
  }
  
  if (isPasswordField(element)) {
    return { shouldSkip: true, reason: 'password' };
  }
  
  if (isCodeEditor(element)) {
    return { shouldSkip: true, reason: 'code_editor' };
  }
  
  if (text.length <= 2) {
    return { shouldSkip: true, reason: 'too_short' };
  }
  
  if (hasUrlPattern(text)) {
    return { shouldSkip: true, reason: 'url' };
  }
  
  if (hasEmoji(text)) {
    return { shouldSkip: true, reason: 'emoji' };
  }
  
  return { shouldSkip: false };
}

function hasUrlPattern(text: string): boolean {
  const urlPattern = /https?:\/\/|www\.|\.com|\.org|\.net|\.io|:\/\//i;
  return urlPattern.test(text);
}

function hasEmoji(text: string): boolean {
  const emojiPattern = /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u;
  return emojiPattern.test(text);
}

