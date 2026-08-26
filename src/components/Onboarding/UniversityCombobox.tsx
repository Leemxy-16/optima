/**
 * Searchable university picker for onboarding.
 *
 * Implements the WAI-ARIA 1.2 combobox-with-listbox pattern: the input owns
 * `role="combobox"`, and keyboard focus stays in the input while
 * `aria-activedescendant` moves through the options. That keeps typing and
 * arrow-key navigation working together, which a plain <select> cannot do for
 * a list this long.
 *
 * Keyboard: ArrowDown/ArrowUp move, Home/End jump, Enter selects,
 * Escape closes (or clears the query if already closed), Tab commits.
 */

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Search, Check, ChevronDown, X, Building2 } from 'lucide-react';
import {
  NigerianUniversity,
  searchUniversities,
  formatUniversityLabel,
} from '../../data/nigerianUniversities';

interface UniversityComboboxProps {
  value: NigerianUniversity | null;
  onChange: (university: NigerianUniversity | null) => void;
  highContrast?: boolean;
  /** Rendered as the accessible name of the input. */
  label?: string;
  required?: boolean;
}

const OWNERSHIP_STYLES: Record<string, string> = {
  Federal: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  State: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  Private: 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
};

export const UniversityCombobox: React.FC<UniversityComboboxProps> = ({
  value,
  onChange,
  highContrast = false,
  label = 'University',
  required = false,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // useId keeps the aria wiring unique if the combobox is ever rendered twice.
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const inputId = `${baseId}-input`;
  const hintId = `${baseId}-hint`;

  const results = useMemo(() => searchUniversities(query), [query]);

  // Clamp the highlight whenever the result set shrinks under it.
  useEffect(() => {
    setActiveIndex((prev) => (prev >= results.length ? 0 : prev));
  }, [results.length]);

  // Keep the highlighted option inside the scroll viewport.
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const option = listRef.current.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    option?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  // Close on outside click so the dropdown does not trap the page.
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [isOpen]);

  const commit = (university: NigerianUniversity) => {
    onChange(university);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
          setActiveIndex(0);
        } else {
          setActiveIndex((prev) => (prev + 1) % Math.max(results.length, 1));
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
          setActiveIndex(Math.max(results.length - 1, 0));
        } else {
          setActiveIndex((prev) => (prev - 1 + results.length) % Math.max(results.length, 1));
        }
        break;
      case 'Home':
        if (isOpen) {
          event.preventDefault();
          setActiveIndex(0);
        }
        break;
      case 'End':
        if (isOpen) {
          event.preventDefault();
          setActiveIndex(Math.max(results.length - 1, 0));
        }
        break;
      case 'Enter':
        if (isOpen && results[activeIndex]) {
          event.preventDefault();
          commit(results[activeIndex]);
        }
        break;
      case 'Escape':
        event.preventDefault();
        if (isOpen) setIsOpen(false);
        else if (query) setQuery('');
        break;
      case 'Tab':
        // Commit the highlighted option rather than losing the interaction.
        if (isOpen && results[activeIndex]) commit(results[activeIndex]);
        break;
      default:
        break;
    }
  };

  const fieldBase = highContrast
    ? 'bg-black text-white border-white placeholder-slate-400'
    : 'bg-white text-slate-900 border-slate-300 placeholder-slate-400 dark:bg-slate-800 dark:text-white dark:border-slate-700';

  return (
    <div className="space-y-1" ref={wrapperRef}>
      <label htmlFor={inputId} className="block text-xs font-bold text-slate-700 dark:text-slate-300">
        {label}
        {required && <span className="text-red-500 ml-0.5" aria-hidden="true">*</span>}
      </label>

      {/* Committed selection, shown as a removable chip above the input. */}
      {value && (
        <div
          className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs ${
            highContrast
              ? 'bg-black text-white border-white'
              : 'bg-indigo-50 border-indigo-200 text-indigo-900 dark:bg-indigo-950/50 dark:border-indigo-900 dark:text-indigo-100'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0" />
          <span className="font-bold truncate flex-1">{formatUniversityLabel(value)}</span>
          <button
            type="button"
            onClick={() => {
              onChange(null);
              inputRef.current?.focus();
            }}
            className="p-0.5 rounded hover:bg-indigo-200/60 dark:hover:bg-indigo-900 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            aria-label={`Remove ${formatUniversityLabel(value)}`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
          <Search className="h-3.5 w-3.5" />
        </div>

        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-describedby={hintId}
          aria-activedescendant={isOpen && results[activeIndex] ? `${baseId}-opt-${activeIndex}` : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(0);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={value ? 'Change university...' : 'Type university, acronym or state...'}
          className={`w-full pl-8 pr-8 py-2 text-xs font-medium rounded-lg border transition-all focus:outline-none focus:ring-2 focus:ring-indigo-600 ${fieldBase}`}
        />

        <button
          type="button"
          onClick={() => {
            setIsOpen((prev) => !prev);
            inputRef.current?.focus();
          }}
          className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
          aria-label={isOpen ? 'Close university list' : 'Open university list'}
          tabIndex={-1}
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-label="Nigerian universities"
            className={`absolute z-50 mt-1 w-full max-h-64 overflow-y-auto rounded-xl border shadow-xl py-1 ${
              highContrast
                ? 'bg-black border-white'
                : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-700'
            }`}
          >
            {results.length === 0 ? (
              <li className="px-3 py-4 text-center text-[11px] text-slate-500 dark:text-slate-400">
                No match for &ldquo;{query}&rdquo;. Try the acronym (e.g.{' '}
                <span className="font-mono font-bold">UNILAG</span>) or your state.
              </li>
            ) : (
              results.map((uni, index) => {
                const isActive = index === activeIndex;
                const isSelected = value?.name === uni.name;
                return (
                  <li
                    key={uni.name}
                    id={`${baseId}-opt-${index}`}
                    data-index={index}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseDown={(e) => {
                      // Prevent the input blurring before the click registers.
                      e.preventDefault();
                      commit(uni);
                    }}
                    className={`flex items-center gap-2 px-2.5 py-1.5 cursor-pointer text-xs ${
                      isActive
                        ? highContrast
                          ? 'bg-white text-black'
                          : 'bg-indigo-50 dark:bg-indigo-950/60'
                        : ''
                    }`}
                  >
                    <span className="flex-1 min-w-0">
                      <span className="block truncate font-semibold text-slate-800 dark:text-slate-100">
                        {uni.name}
                      </span>
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                        {uni.abbreviation ? `${uni.abbreviation} • ` : ''}
                        {uni.state}
                      </span>
                    </span>

                    <span
                      className={`text-[9px] font-bold px-1.5 py-px rounded-full shrink-0 ${
                        OWNERSHIP_STYLES[uni.ownership]
                      }`}
                    >
                      {uni.ownership}
                    </span>

                    {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>

      <p id={hintId} className="text-[10px] text-slate-500 dark:text-slate-400">
        Search by full name, acronym or state. Use the arrow keys to browse, Enter to select.
      </p>
    </div>
  );
};
