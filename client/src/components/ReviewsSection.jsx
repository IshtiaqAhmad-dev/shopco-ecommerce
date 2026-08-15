import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getProductReviews, submitProductReview } from '../api/reviewApi';
import StarRating from './StarRating';

const ReviewsSection = ({ productId }) => {
  const user = useSelector((state) => state.auth?.user);

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProductReviews(productId)
      .then((data) => {
        if (!cancelled) setReviews(data);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating || !comment.trim()) {
      setError('Please add a rating and a comment.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const review = await submitProductReview(productId, { rating, comment: comment.trim() });
      setReviews((prev) => [review, ...prev.filter((r) => r._id !== review._id)]);
      setRating(0);
      setComment('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {user ? (
        <form onSubmit={handleSubmit} className="mb-8 rounded-xl2 border border-line p-5">
          <p className="mb-2 text-sm font-medium">Write a review</p>
          <div className="mb-3 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
                className={`text-2xl leading-none ${star <= rating ? 'text-ink' : 'text-ink/20'}`}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts about this product..."
            rows={3}
            className="w-full rounded-lg border border-line p-3 text-sm outline-none focus:border-ink"
          />
          {error && <p className="mt-2 text-sm text-accent">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="mt-3 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ink/90 disabled:opacity-40"
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
          <p className="mt-2 text-xs text-ink/40">
            You can only review products from orders marked as delivered.
          </p>
        </form>
      ) : (
        <p className="mb-8 text-sm text-ink/50">
          <Link to="/login" className="font-medium text-ink underline">
            Log in
          </Link>{' '}
          to write a review after your order is delivered.
        </p>
      )}

      {loading ? (
        <p className="text-sm text-ink/50">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-ink/50">No reviews yet — be the first to review this product.</p>
      ) : (
        <ul className="space-y-5">
          {reviews.map((r) => (
            <li key={r._id} className="border-b border-line pb-5 last:border-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{r.user?.name || 'Anonymous'}</p>
                <StarRating value={r.rating} />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{r.comment}</p>
              <p className="mt-1 text-xs text-ink/40">{new Date(r.createdAt).toLocaleDateString()}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ReviewsSection;