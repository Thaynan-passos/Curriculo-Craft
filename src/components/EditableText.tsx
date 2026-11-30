import React, { useEffect, useRef } from 'react';

interface EditableTextProps {
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  multiline?: boolean;
  className?: string;
  style?: React.CSSProperties;
  as?: 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3';
  maxLength?: number;
  ariaLabel?: string;
}

/**
 * Clean direct-in-document editable typography component.
 * Renders seamlessly like printed text until hovered/focused, then edits smoothly in place.
 */
export function EditableText({
  value,
  onChange,
  placeholder = 'Clique para editar',
  multiline = false,
  className = '',
  style,
  as = 'span',
  maxLength,
  ariaLabel,
}: EditableTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const isFocusedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || isFocusedRef.current) return;
    if (el.innerText !== value) {
      el.innerText = value;
    }
  }, [value]);

  const handleFocus = () => {
    isFocusedRef.current = true;
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    const el = ref.current;
    if (!el) return;
    let next = el.innerText.replace(/\r\n/g, '\n');
    if (!multiline) {
      next = next.replace(/\n+/g, ' ').trim();
    } else {
      next = next.trim();
    }
    if (maxLength && next.length > maxLength) {
      next = next.slice(0, maxLength);
    }
    if (el.innerText !== next) {
      el.innerText = next;
    }
    if (next !== value) {
      onChange(next);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    const clean = multiline ? text : text.replace(/\r?\n/g, ' ');
    document.execCommand('insertText', false, clean);
  };

  const isEmpty = !value || value.trim().length === 0;
  const Component = as;

  return (
    <Component
      ref={ref as React.RefObject<never>}
      contentEditable
      suppressContentEditableWarning
      data-editable="true"
      aria-label={ariaLabel || placeholder}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      data-placeholder={placeholder}
      style={style}
      className={`outline-none rounded-sm transition-colors duration-150 hover:bg-blue-50/60 focus:bg-blue-50/80 focus:ring-1 focus:ring-blue-300/80 cursor-text ${
        isEmpty
          ? 'empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 empty:before:italic'
          : ''
      } ${className}`}
    >
      {value}
    </Component>
  );
}
