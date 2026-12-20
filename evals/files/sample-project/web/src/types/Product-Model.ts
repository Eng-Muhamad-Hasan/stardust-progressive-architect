export interface Product {
  id: string;
  sku: string;
  name: string;
  priceCents: number;
  imageUrl?: string;
  weightGrams?: number;
}

export type ProductRef = Pick<Product, 'id' | 'name' | 'priceCents'>;
