export const formatPrice = (value) => {
  if (value == null || Number.isNaN(Number(value))) return '';
  return `$${Number(value).toFixed(0)}`;
};

// Product schema has price + optional discountPrice (Section 5.2). Cards and
// the detail page both need "was/now/percent off" derived from those two.
export const getPricing = (product) => {
  const price = product?.price ?? 0;
  const discountPrice = product?.discountPrice;
  const hasDiscount = discountPrice != null && discountPrice < price;
  const percentOff = hasDiscount ? Math.round(((price - discountPrice) / price) * 100) : 0;
  return {
    hasDiscount,
    displayPrice: hasDiscount ? discountPrice : price,
    originalPrice: price,
    percentOff,
  };
};

export const productImageUrl = (product, index = 0) => {
  const img = product?.images?.[index]?.url;
  if (img) return img;
  // Deterministic placeholder so cards without seeded images still look
  // like a real catalog instead of broken image icons.
  const seed = encodeURIComponent(product?.slug || product?.name || 'product');
  return `https://placehold.co/600x750/f2f0f1/0d0d0d?text=${seed}`;
};
