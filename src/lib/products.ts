export function getDisplayProductName(name: string) {
  const trimmedName = name.trim();
  return /^crocheted(?:\s|$)/i.test(trimmedName) ? trimmedName : `Crocheted ${trimmedName}`;
}

export function getProductPrice(product: { price: number; discountedPrice?: number | null }) {
  const discountedPrice = product.discountedPrice;
  return discountedPrice !== null && discountedPrice !== undefined && discountedPrice > 0 && discountedPrice < product.price
    ? discountedPrice
    : product.price;
}

export function hasProductDiscount(product: { price: number; discountedPrice?: number | null }) {
  return getProductPrice(product) < product.price;
}
