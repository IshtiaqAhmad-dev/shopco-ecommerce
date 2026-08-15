import { Star } from 'lucide-react';

const StarRating = ({ value = 0, count, size = 16 }) => {
  const rounded = Math.round(value * 2) / 2;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => {
          const filled = i + 1 <= rounded;
          return (
            <Star
              key={i}
              size={size}
              className={filled ? 'fill-gold text-gold' : 'fill-line text-line'}
            />
          );
        })}
      </div>
      <span className="sr-only">{value.toFixed(1)} out of 5 stars</span>
      <span className="text-sm text-ink/70">
        {value.toFixed(1)}
        {typeof count === 'number' && <span>/5{count > 0 ? ` (${count})` : ''}</span>}
      </span>
    </div>
  );
};

export default StarRating;
