import { Check } from 'lucide-react';

// Same "pick one from a short list of cards" pattern the design uses for
// both Shipping Option and Payment Method — one component, two call sites.
const SelectableCardList = ({ options, selectedId, onSelect }) => (
  <div className="space-y-3">
    {options.map((option) => {
      const selected = option.id === selectedId;
      return (
        <button
          key={option.id}
          type="button"
          disabled={option.disabled}
          onClick={() => onSelect(option.id)}
          className={`flex w-full items-center justify-between gap-3 rounded-xl2 border p-4 text-left transition ${
            selected ? 'border-ink bg-cloud' : 'border-line hover:border-ink/30'
          } ${option.disabled ? 'cursor-not-allowed opacity-40' : ''}`}
        >
          <div>
            <p className="text-sm font-semibold text-ink">{option.label}</p>
            {option.description && <p className="mt-0.5 text-xs text-ink/50">{option.description}</p>}
          </div>
          <div className="flex items-center gap-2">
            {option.trailing && <span className="text-sm font-medium text-ink">{option.trailing}</span>}
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                selected ? 'border-ink bg-ink' : 'border-line'
              }`}
            >
              {selected && <Check size={12} className="text-paper" />}
            </span>
          </div>
        </button>
      );
    })}
  </div>
);

export default SelectableCardList;
