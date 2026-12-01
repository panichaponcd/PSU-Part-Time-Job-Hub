import { useMemo, useState, useEffect } from 'react';
import { Check, Plus } from 'lucide-react';

export interface TagPickerInputProps {
  presets: readonly string[];
  value: string;
  onChange: (nextValue: string) => void;
  otherLabel?: string;
  otherPlaceholder?: string;
}

const EMPTY_MARKERS = new Set(['', '-', 'none', 'n/a', 'na', 'ไม่มี']);

/**
 * Reusable multi-select preset chip picker with a custom "Other" text input.
 * Reads and serializes cleanly as a comma-separated string (zero backend schema changes).
 */
export function TagPickerInput({
  presets,
  value,
  onChange,
  otherLabel = 'Other / Custom Note (optional)',
  otherPlaceholder = 'e.g. Crustaceans, Sesame, MSG...',
}: TagPickerInputProps) {
  const presetLookup = useMemo(() => {
    const map = new Map<string, string>();
    presets.forEach((p) => map.set(p.toLowerCase(), p));
    return map;
  }, [presets]);

  // Split incoming comma-separated string into active preset tags + custom "other" text
  const { selectedPresets, derivedCustom } = useMemo(() => {
    const rawTokens = (value || '')
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t && !EMPTY_MARKERS.has(t.toLowerCase()));

    const active = new Set<string>();
    const custom: string[] = [];

    for (const token of rawTokens) {
      const matched = presetLookup.get(token.toLowerCase());
      if (matched) {
        active.add(matched);
      } else {
        custom.push(token);
      }
    }

    return {
      selectedPresets: active,
      derivedCustom: custom.join(', '),
    };
  }, [value, presetLookup]);

  const [customDraft, setCustomDraft] = useState(derivedCustom);

  useEffect(() => {
    if (derivedCustom !== customDraft.trim().replace(/,\s*$/, '')) {
      setCustomDraft(derivedCustom);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [derivedCustom]);

  const serialize = (nextPresets: Set<string>, nextCustom: string) => {
    const orderedPresets = presets.filter((p) => nextPresets.has(p));
    const customTokens = nextCustom
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t && !EMPTY_MARKERS.has(t.toLowerCase()));
    onChange([...orderedPresets, ...customTokens].join(', '));
  };

  const togglePreset = (preset: string) => {
    const next = new Set(selectedPresets);
    if (next.has(preset)) {
      next.delete(preset);
    } else {
      next.add(preset);
    }
    serialize(next, customDraft);
  };

  const handleCustomChange = (nextCustom: string) => {
    setCustomDraft(nextCustom);
    serialize(selectedPresets, nextCustom);
  };

  return (
    <div className="space-y-3">
      {/* Preset Quick-Toggle Chips */}
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => {
          const isSelected = selectedPresets.has(preset);
          return (
            <button
              key={preset}
              type="button"
              onClick={() => togglePreset(preset)}
              aria-pressed={isSelected}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                isSelected
                  ? 'bg-psu-navy dark:bg-psu-blue text-white border-psu-navy dark:border-psu-blue shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {isSelected ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Plus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
              <span>{preset}</span>
            </button>
          );
        })}
      </div>

      {/* Custom "Other" Free-Text Field */}
      <div>
        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
          {otherLabel}
        </label>
        <input
          type="text"
          value={customDraft}
          onChange={(e) => handleCustomChange(e.target.value)}
          placeholder={otherPlaceholder}
          className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-psu-navy focus:outline-none transition-colors"
        />
      </div>
    </div>
  );
}

export default TagPickerInput;
