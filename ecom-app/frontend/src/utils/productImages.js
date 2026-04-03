const CATEGORY_IMAGES = {
  grocery: '/images/categories/grocery.svg',
  food: '/images/categories/food.svg',
  healthy: '/images/categories/healthy.svg',
  fashion: '/images/categories/fashion.svg',
  mobiles: '/images/categories/mobiles.svg',
  mobile: '/images/categories/mobiles.svg',
  electronics: '/images/categories/electronics.svg',
  books: '/images/categories/books.svg',
  toys: '/images/categories/toys.svg',
  sports: '/images/categories/sports.svg',
  default: '/images/categories/general.svg',
};

function normalizeText(v) {
  return String(v || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveProductCategoryKey(product) {
  const hay = normalizeText(
    [
      product?.category,
      product?.item_group,
      product?.brand,
      product?.item_name,
    ].filter(Boolean).join(' ')
  );

  if (!hay) return 'default';

  if (hay.includes('grocery')) return 'grocery';
  if (hay.includes('mobiles') || hay.includes('mobile') || hay.includes('phone') || hay.includes('smartphone')) return 'mobiles';
  if (hay.includes('electronic') || hay.includes('electronics') || hay.includes('laptop') || hay.includes('tv') || hay.includes('headphone')) return 'electronics';
  if (hay.includes('book') || hay.includes('books') || hay.includes('novel') || hay.includes('author')) return 'books';
  if (hay.includes('toy') || hay.includes('toys')) return 'toys';
  if (hay.includes('sport') || hay.includes('sports') || hay.includes('fitness')) return 'sports';
  if (hay.includes('fashion') || hay.includes('shirt') || hay.includes('shoes') || hay.includes('jeans') || hay.includes('clothing')) return 'fashion';
  if (hay.includes('healthy') || hay.includes('health') || hay.includes('wellness')) return 'healthy';
  if (hay.includes('food') || hay.includes('snack') || hay.includes('grocery')) return 'food';

  return 'default';
}

/**
 * Prefers the real product image URL when available.
 * Falls back to a category-based SVG placeholder if no image is set.
 */
export function resolveProductImage(product) {
  if (product?.image) return product.image;
  const key = resolveProductCategoryKey(product);
  return CATEGORY_IMAGES[key] || CATEGORY_IMAGES.default;
}

