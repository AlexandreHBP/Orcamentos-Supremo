export interface Budget {
  id: string;
  budget_number: string;
  client_id?: string;
  user_id?: string;
  status: 'draft' | 'sent' | 'approved' | 'rejected' | 'expired';
  valid_until?: Date;
  discount_percentage: number;
  discount_amount: number;
  subtotal: number;
  total: number;
  notes?: string;
  payment_terms?: string;
  delivery_terms?: string;
  created_at: Date;
  updated_at: Date;
  sent_at?: Date;
  approved_at?: Date;
  rejected_at?: Date;
}

export interface BudgetItem {
  id: string;
  budget_id: string;
  clothing_item_id?: string;
  description: string;
  quantity: number;
  unit_price: number;
  discount_percentage: number;
  total: number;
  created_at: Date;
  updated_at: Date;
}