export interface ClothingItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  unit: string;
  category?: string;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}