import { ChevronRight } from 'lucide-react';

// Matches the "Delivery Address" card in the reference design — name/phone
// on one line, the address below, chevron to jump back to the edit step.
const AddressSummaryCard = ({ address, onEdit }) => (
  <button
    type="button"
    onClick={onEdit}
    className="flex w-full items-start justify-between gap-3 rounded-xl2 border border-line p-4 text-left hover:border-ink/30"
  >
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Delivery Address</p>
      <p className="mt-2 text-sm font-semibold text-ink">
        {address.fullName} <span className="font-normal text-ink/60">({address.phone})</span>
      </p>
      <p className="mt-1 text-sm text-ink/70">
        {[address.street, address.city, address.state, address.zip, address.country]
          .filter(Boolean)
          .join(', ')}
      </p>
    </div>
    <ChevronRight size={18} className="mt-1 shrink-0 text-ink/40" />
  </button>
);

export default AddressSummaryCard;
