import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const SWATCHES = [
  { name: 'Black', hex: '#0D0D0D' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Navy', hex: '#1F2A44' },
  { name: 'Olive', hex: '#5C6B45' },
  { name: 'Rust', hex: '#B5502F' },
  { name: 'Stone', hex: '#C9C2B4' },
];

const FilterSection = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line py-5 first:pt-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between"
        aria-expanded={open}
      >
        <span className="font-display text-sm font-semibold">{title}</span>
        <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="mt-4">{children}</div>}
    </div>
  );
};

const FilterSidebar = ({
  categories,
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  selectedColor,
  onColorChange,
}) => {
  return (
    <aside className="w-full lg:w-64 lg:shrink-0">
      <div className="flex items-center justify-between pb-4">
        <h2 className="font-display text-lg font-bold">Filters</h2>
      </div>

      <FilterSection title="Category">
        <ul className="space-y-2">
          <li>
            <label className="flex items-center gap-2 text-sm text-ink/80">
              <input
                type="radio"
                name="category"
                checked={!selectedCategory}
                onChange={() => onCategoryChange('')}
              />
              All categories
            </label>
          </li>
          {categories.map((c) => (
            <li key={c._id}>
              <label className="flex items-center gap-2 text-sm text-ink/80">
                <input
                  type="radio"
                  name="category"
                  checked={selectedCategory === c._id}
                  onChange={() => onCategoryChange(c._id)}
                />
                {c.name}
              </label>
            </li>
          ))}
        </ul>
      </FilterSection>

      <FilterSection title="Price">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={priceRange.min}
            onChange={(e) => onPriceRangeChange({ ...priceRange, min: e.target.value })}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-ink"
          />
          <span className="text-ink/40">–</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={priceRange.max}
            onChange={(e) => onPriceRangeChange({ ...priceRange, max: e.target.value })}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-ink"
          />
        </div>
      </FilterSection>

      <FilterSection title="Colors">
        <div className="flex flex-wrap gap-2">
          {SWATCHES.map((s) => (
            <button
              key={s.name}
              type="button"
              aria-label={s.name}
              aria-pressed={selectedColor === s.name}
              onClick={() => onColorChange(selectedColor === s.name ? '' : s.name)}
              style={{ backgroundColor: s.hex }}
              className={`h-8 w-8 rounded-full border ${
                selectedColor === s.name ? 'ring-2 ring-ink ring-offset-2' : 'border-line'
              }`}
            />
          ))}
        </div>
      </FilterSection>
    </aside>
  );
};

export default FilterSidebar;
