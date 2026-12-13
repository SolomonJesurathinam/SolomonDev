import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomDropdown({
  options,
  value,
  onChange,
  style = {},
  dropdownStyle = {},
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  const selectedOption =
    normalizedOptions.find((opt) => opt.value === value) || normalizedOptions[0];

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (val) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className="relative w-full" style={style}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm font-medium text-zinc-950 transition-all outline-none select-none ${
          isOpen
            ? 'border-zinc-950 ring-2 ring-zinc-950/10'
            : 'border-zinc-200 hover:border-zinc-400'
        }`}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : 'Select...'}</span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-zinc-500 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-zinc-950' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          className="absolute top-[calc(100%+6px)] left-0 z-50 max-h-60 w-full min-w-[160px] overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl"
          style={dropdownStyle}
        >
          {normalizedOptions.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                type="button"
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13.5px] transition-colors ${
                  isSelected
                    ? 'bg-zinc-950 font-semibold text-white'
                    : 'font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check size={13} className="shrink-0 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
