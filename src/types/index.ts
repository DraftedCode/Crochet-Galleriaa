export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountedPrice?: number | null;
  image: string;
  images: string[];
  stock: number;
  isFeatured: boolean;
  category: { name: string; slug: string };
};
