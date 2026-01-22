import { checkContext } from '../detection/context';
import { findConversion } from '../detection/conversion';
import { loadDictionaries } from '../detection/dictionary';
import { convertText } from '../detection/layouts';
import { createSuggestionUI } from './suggestion';
import { setCaretPosition, getElementText, setElementText, isInputElement } from '../utils/dom';
import { getShortcutPreference, parseShortcut, matchesShortcut, type ShortcutConfig } from '../utils/shortcuts';
import '../styles/suggestion.css';

function initWriteFlip(): void {
  const suggestionUI = createSuggestionUI();
  let activeInput: HTMLElement | null = null;
  let inputText: string = '';
  let detectionTimeout: number | null = null;
  let shortcutConfig: ShortcutConfig | null = null;
  
  loadDictionaries().catch(error => {
    console.error('[WriteFlip] Failed to load dictionaries:', error);
  });

  getShortcutPreference().then(shortcut => {
    shortcutConfig = parseShortcut(shortcut);
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.shortcut) {
      shortcutConfig = parseShortcut(changes.shortcut.newValue);
    }
  });

  function handleInput(e: Event): void {
    const target = e.target as HTMLElement;
    if (!target || !isInputElement(target)) {
      return;
    }
    
    activeInput = target;
    inputText = getElementText(target);
    
    if (detectionTimeout) {
      clearTimeout(detectionTimeout);
    }
    
    detectionTimeout = window.setTimeout(() => {
      detect();
    }, 500);
  }

  function handleKeyDown(e: Event): void {
    const keyEvent = e as KeyboardEvent;
    const target = e.target as HTMLElement;
    
    if (!target || !isInputElement(target)) {
      return;
    }
    
    // Force flip with configured shortcut
    if (shortcutConfig && matchesShortcut(keyEvent, shortcutConfig)) {
      keyEvent.preventDefault();
      keyEvent.stopPropagation();
      forceFlip(target);
      return;
    }
    
    if (keyEvent.key === 'Tab' && !keyEvent.shiftKey && suggestionUI.isVisible()) {
      return;
    }
    
    if (keyEvent.key === 'Escape' && suggestionUI.isVisible()) {
      suggestionUI.hide();
      return;
    }
    
    if (suggestionUI.isVisible() && !['Tab', 'Escape'].includes(keyEvent.key)) {
      suggestionUI.hide();
    }
  }

  function forceFlip(target: HTMLElement): void {
    const fullText = getElementText(target);
    let selectedText = '';
    let before = '';
    let after = '';

    // Handle selection for input/textarea
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      const el = target as HTMLInputElement | HTMLTextAreaElement;
      const start = el.selectionStart ?? 0;
      const end = el.selectionEnd ?? start;

      selectedText = fullText.slice(start, end);
      before = fullText.slice(0, start);
      after = fullText.slice(end);
    } else if (target.hasAttribute('contenteditable')) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        if (target.contains(range.commonAncestorContainer)) {
          selectedText = range.toString();
        }
      }
    }

    if (!selectedText) {
      return;
    }

    const flip = (text: string): string => {
      const asEnglishToHebrew = convertText(text, 'english', 'hebrew');
      if (asEnglishToHebrew !== text) {
        return asEnglishToHebrew;
      }
      const asHebrewToEnglish = convertText(text, 'hebrew', 'english');
      if (asHebrewToEnglish !== text) {
        return asHebrewToEnglish;
      }
      return text;
    };

    const flipped = flip(selectedText);
    if (flipped === selectedText) {
      return;
    }

    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      const newText = before + flipped + after;
      setElementText(target, newText);
      setCaretPosition(target, (before + flipped).length);
    } else if (target.hasAttribute('contenteditable')) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        if (target.contains(range.commonAncestorContainer) && selectedText) {
          range.deleteContents();
          range.insertNode(document.createTextNode(flipped));
        } else {
          // Fallback: replace entire content
          setElementText(target, flipped);
        }
      } else {
        setElementText(target, flipped);
      }
      // Move caret to end of flipped text
      const updatedText = getElementText(target);
      setCaretPosition(target, updatedText.length);
    } else {
      // Fallback: non-standard element, replace entire text
      setElementText(target, flipped);
      setCaretPosition(target, flipped.length);
    }

    // Update state and notify page
    activeInput = target;
    inputText = getElementText(target);
    suggestionUI.hide();
    target.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function handleBlur(e: Event): void {
    const target = e.target as HTMLElement;
    if (!target || !isInputElement(target)) {
      return;
    }
    
    if (detectionTimeout) {
      clearTimeout(detectionTimeout);
      detectionTimeout = null;
    }
    suggestionUI.hide();
  }

  function detect(): void {
    if (!activeInput) {
      return;
    }
    
    const contextCheck = checkContext(activeInput, inputText);
    if (contextCheck.shouldSkip) {
      return;
    }
    
    if (inputText.length < 2) {
      return;
    }
    
    const result = findConversion(inputText);
    
    if (!result) {
      suggestionUI.hide();
      return;
    }

    showSuggestion(result.convertedText);
  }

  function showSuggestion(convertedText: string): void {
    if (!activeInput) {
      return;
    }
    
    suggestionUI.show(
      activeInput,
      convertedText,
      () => acceptSuggestion(convertedText)
    );
  }

  function acceptSuggestion(convertedText: string): void {
    if (!activeInput) {
      return;
    }
    
    setElementText(activeInput, convertedText);
    setCaretPosition(activeInput, convertedText.length);
    
    activeInput.dispatchEvent(new Event('input', { bubbles: true }));
  }

  document.addEventListener('input', handleInput, true);
  document.addEventListener('keydown', handleKeyDown, true);
  document.addEventListener('blur', handleBlur, true);
  
  console.log('[WriteFlip] Initialization complete');
}

if (document.readyState === 'loading') {
  console.log('[WriteFlip] Waiting for DOMContentLoaded');
  document.addEventListener('DOMContentLoaded', initWriteFlip);
} else {
  console.log('[WriteFlip] DOM already ready, initializing immediately');
  initWriteFlip();
}
