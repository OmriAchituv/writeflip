export interface SuggestionUI {
  show: (
    targetElement: HTMLElement,
    convertedText: string,
    onAccept: () => void
  ) => void;
  hide: () => void;
  isVisible: () => boolean;
}

export function createSuggestionUI(): SuggestionUI {
  let element: HTMLElement | null = null;
  let targetElement: HTMLElement | null = null;
  let onAccept: (() => void) | null = null;

  function hide(): void {
    if (element) {
      element.remove();
      element = null;
    }
    targetElement = null;
    onAccept = null;
  }

  function accept(): void {
    if (onAccept) {
      onAccept();
    }
    hide();
  }

  function dismiss(): void {
    hide();
  }

  function updatePosition(): void {
    if (!element || !targetElement) return;
    
    const rect = targetElement.getBoundingClientRect();
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const scrollX = window.scrollX || document.documentElement.scrollLeft;
    
    if (targetElement instanceof HTMLInputElement || 
        targetElement instanceof HTMLTextAreaElement) {
      const selectionStart = targetElement.selectionStart ?? 0;
      const textBeforeCaret = targetElement.value.substring(0, selectionStart);
      
      const tempSpan = document.createElement('span');
      tempSpan.style.position = 'absolute';
      tempSpan.style.visibility = 'hidden';
      tempSpan.style.whiteSpace = 'pre';
      tempSpan.style.font = window.getComputedStyle(targetElement).font;
      tempSpan.textContent = textBeforeCaret;
      document.body.appendChild(tempSpan);
      
      const textWidth = tempSpan.offsetWidth;
      const textHeight = tempSpan.offsetHeight;
      tempSpan.remove();
      
      element.style.top = `${rect.top + textHeight + scrollY + 4}px`;
      element.style.left = `${rect.left + textWidth + scrollX}px`;
    } else if (targetElement.hasAttribute('contenteditable')) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0).cloneRange();
        range.setStart(targetElement, 0);
        const textBeforeCaret = range.toString();
        
        const tempSpan = document.createElement('span');
        tempSpan.style.position = 'absolute';
        tempSpan.style.visibility = 'hidden';
        tempSpan.style.whiteSpace = 'pre';
        tempSpan.style.font = window.getComputedStyle(targetElement).font;
        tempSpan.textContent = textBeforeCaret;
        document.body.appendChild(tempSpan);
        
        const textWidth = tempSpan.offsetWidth;
        const textHeight = tempSpan.offsetHeight;
        tempSpan.remove();
        
        element.style.top = `${rect.top + textHeight + scrollY + 4}px`;
        element.style.left = `${rect.left + textWidth + scrollX}px`;
      } else {
        element.style.top = `${rect.bottom + scrollY + 4}px`;
        element.style.left = `${rect.left + scrollX}px`;
      }
    } else {
      element.style.top = `${rect.bottom + scrollY + 4}px`;
      element.style.left = `${rect.left + scrollX}px`;
    }
  }

  function show(
    target: HTMLElement,
    convertedText: string,
    acceptCallback: () => void
  ): void {
    hide();
    
    targetElement = target;
    onAccept = acceptCallback;
    
    element = document.createElement('div');
    element.className = 'writeflip-suggestion';
    element.setAttribute('role', 'status');
    element.setAttribute('aria-live', 'polite');
    
    const arrow = document.createElement('span');
    arrow.className = 'writeflip-arrow';
    arrow.textContent = '→';
    
    const text = document.createElement('span');
    text.className = 'writeflip-text';
    text.textContent = convertedText;
    
    const hint = document.createElement('span');
    hint.className = 'writeflip-hint';
    hint.textContent = ' (Tab to fix)';
    
    element.appendChild(arrow);
    element.appendChild(text);
    element.appendChild(hint);
    
    document.body.appendChild(element);
    
    updatePosition();
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault();
        accept();
      } else if (e.key === 'Escape') {
        dismiss();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown, { once: true, capture: true });
  }

  function isVisible(): boolean {
    return element !== null;
  }

  return {
    show,
    hide,
    isVisible,
  };
}
