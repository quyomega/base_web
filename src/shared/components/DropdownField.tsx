import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import './DropdownField.css';

export type DropdownOption = { value: string; label: string };

export function DropdownField({
  label,
  value,
  options,
  onChange,
  placeholder,
  invalid = false,
  className = '',
  disabled = false,
}: {
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
  className?: string;
  disabled?: boolean;
}) {
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(Math.max(0, selectedIndex));
  const selectedLabel = options[selectedIndex]?.label ?? placeholder ?? '';

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', handleOutsidePointer);
    return () => document.removeEventListener('pointerdown', handleOutsidePointer);
  }, [isOpen]);

  function chooseOption(index: number) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setActiveIndex(index);
    setIsOpen(false);
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        setActiveIndex(Math.max(0, selectedIndex));
        setIsOpen(true);
        return;
      }
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex((index) => (index + direction + options.length) % options.length);
    } else if (event.key === 'Home' && isOpen) {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End' && isOpen) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
    } else if ((event.key === 'Enter' || event.key === ' ') && isOpen) {
      event.preventDefault();
      chooseOption(activeIndex);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <div className={`dropdown-field ${className}`.trim()} ref={rootRef}>
      <span className="dropdown-field__label" id={`${listboxId}-label`}>{label}</span>
      <div className="dropdown-field__control">
        <button
          aria-activedescendant={isOpen ? `${listboxId}-option-${activeIndex}` : undefined}
          aria-controls={listboxId}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-labelledby={`${listboxId}-label`}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className={`dropdown-field__trigger${selectedIndex < 0 && placeholder ? ' is-placeholder' : ''}${invalid ? ' is-invalid' : ''}`}
          onClick={() => {
            setActiveIndex(Math.max(0, selectedIndex));
            setIsOpen((open) => !open);
          }}
          onKeyDown={handleTriggerKeyDown}
          type="button"
        >
          <span>{selectedLabel}</span>
          <i className="fa-solid fa-chevron-down" aria-hidden="true" />
        </button>
        {isOpen && (
          <div className="dropdown-field__listbox" id={listboxId} role="listbox" aria-label={label}>
            {options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <button
                  aria-selected={isSelected}
                  className={`dropdown-field__option${isSelected ? ' is-selected' : ''}${activeIndex === index ? ' is-active' : ''}`}
                  id={`${listboxId}-option-${index}`}
                  key={option.value}
                  onClick={() => chooseOption(index)}
                  onMouseEnter={() => setActiveIndex(index)}
                  role="option"
                  type="button"
                >
                  <span>{option.label}</span>
                  {isSelected && <i className="fa-solid fa-check" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
