export function isInputElement(element: HTMLElement | null): boolean {
  if (!element) return false;
  
  const tagName = element.tagName.toLowerCase();
  if (tagName === 'input' || tagName === 'textarea') {
    return true;
  }
  
  if (element.hasAttribute('contenteditable')) {
    return true;
  }
  
  return false;
}

export function setCaretPosition(element: HTMLElement, position: number): void {
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    element.setSelectionRange(position, position);
    return;
  }
  
  if (element.hasAttribute('contenteditable')) {
    const range = document.createRange();
    const selection = window.getSelection();
    if (!selection) return;
    
    let charCount = 0;
    const nodeIterator = document.createNodeIterator(
      element,
      NodeFilter.SHOW_TEXT,
      null
    );
    
    let node: Node | null;
    while ((node = nodeIterator.nextNode())) {
      const nodeLength = node.textContent?.length ?? 0;
      if (charCount + nodeLength >= position) {
        range.setStart(node, position - charCount);
        range.setEnd(node, position - charCount);
        break;
      }
      charCount += nodeLength;
    }
    
    selection.removeAllRanges();
    selection.addRange(range);
  }
}

export function getElementText(element: HTMLElement): string {
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    return element.value;
  }
  
  if (element.hasAttribute('contenteditable')) {
    return element.textContent ?? element.innerText ?? '';
  }
  
  return '';
}

export function setElementText(element: HTMLElement, text: string): void {
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    element.value = text;
    return;
  }
  
  if (element.hasAttribute('contenteditable')) {
    element.textContent = text;
  }
}

export function isPasswordField(element: HTMLElement): boolean {
  if (element instanceof HTMLInputElement) {
    return element.type === 'password';
  }
  return false;
}

export function isCodeEditor(element: HTMLElement): boolean {
  const classList = Array.from(element.classList);
  const className = element.className;
  
  const codeEditorIndicators = [
    'monaco-editor',
    'cm-editor',
    'CodeMirror',
    'ace_editor',
    'prism-editor',
    'react-codemirror',
  ];
  
  return codeEditorIndicators.some(indicator => 
    classList.some(cls => cls.includes(indicator)) ||
    className.includes(indicator)
  );
}

