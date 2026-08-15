import { PackageSearch } from 'lucide-react';

const EmptyState = ({
  title = 'Nothing here yet',
  description = 'Try adjusting your filters or check back later.',
  action,
}) => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-xl2 bg-cloud px-6 py-16 text-center">
    <PackageSearch size={36} className="text-ink/40" />
    <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
    <p className="max-w-sm text-sm text-ink/60">{description}</p>
    {action}
  </div>
);

export default EmptyState;
