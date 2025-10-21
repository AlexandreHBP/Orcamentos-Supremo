import { Inject, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { Budget, BudgetItem } from './entities/budget.entity';
import { SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class BudgetsService {
  constructor(
    @Inject('SUPABASE_CLIENT') private readonly supabase: SupabaseClient
  ) {}

  private async generateBudgetNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const { data } = await this.supabase
      .from('budgets')
      .select('budget_number')
      .like('budget_number', `${year}%`)
      .order('budget_number', { ascending: false })
      .limit(1);

    const lastNumber = data?.[0]?.budget_number;
    const sequence = lastNumber 
      ? parseInt(lastNumber.split('-')[1]) + 1 
      : 1;
    
    return `${year}-${sequence.toString().padStart(5, '0')}`;
  }

  private calculateTotals(items: any[]): { subtotal: number; total: number } {
    let subtotal = 0;
    
    for (const item of items) {
      const itemTotal = item.quantity * item.unit_price;
      const discount = (item.discount_percentage || 0) / 100;
      item.total = itemTotal * (1 - discount);
      subtotal += item.total;
    }

    return { subtotal, total: subtotal };
  }

  async create(createBudgetDto: CreateBudgetDto): Promise<Budget> {
    const budget_number = await this.generateBudgetNumber();
    const { items, ...budgetData } = createBudgetDto;
    
    const { subtotal, total } = this.calculateTotals(items);
    
    const finalTotal = total - (budgetData.discount_amount || 0) - 
      ((budgetData.discount_percentage || 0) / 100 * total);

    const { data: budget, error: budgetError } = await this.supabase
      .from('budgets')
      .insert([{
        ...budgetData,
        budget_number,
        status: 'draft',
        subtotal,
        total: finalTotal,
        discount_percentage: budgetData.discount_percentage || 0,
        discount_amount: budgetData.discount_amount || 0,
      }])
      .select()
      .single();

    if (budgetError) {
      throw new BadRequestException(budgetError.message);
    }

    if (items && items.length > 0) {
      const budgetItems = items.map(item => {
        const { clothing_item_id, ...itemData } = item;
        return {
          ...itemData,
          service_id: clothing_item_id, // Map clothing_item_id to service_id for database compatibility
          budget_id: budget.id,
          discount_percentage: item.discount_percentage || 0,
          total: item.quantity * item.unit_price * (1 - (item.discount_percentage || 0) / 100),
        };
      });

      const { error: itemsError } = await this.supabase
        .from('budget_items')
        .insert(budgetItems);

      if (itemsError) {
        await this.supabase.from('budgets').delete().eq('id', budget.id);
        throw new BadRequestException(itemsError.message);
      }
    }

    return this.findOne(budget.id);
  }

  async findAll(status?: string): Promise<Budget[]> {
    let query = this.supabase
      .from('budgets')
      .select(`
        *,
        clients (name, email),
        users (name, email)
      `)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) {
      throw new BadRequestException(error.message);
    }

    return data || [];
  }

  async findOne(id: string): Promise<any> {
    const { data: budget, error: budgetError } = await this.supabase
      .from('budgets')
      .select(`
        *,
        clients (id, name, email, phone, document, address, city, state),
        users (name, email),
        budget_items (
          *,
          services (name, description, unit, category)
        )
      `)
      .eq('id', id)
      .single();

    if (budgetError) {
      if (budgetError.code === 'PGRST116') {
        throw new NotFoundException(`Budget with ID ${id} not found`);
      }
      throw new BadRequestException(budgetError.message);
    }

    return budget;
  }

  async update(id: string, updateBudgetDto: UpdateBudgetDto): Promise<Budget> {
    const { items, ...budgetData } = updateBudgetDto as any;
    
    // Se itens foram fornecidos, calcular novos totais
    let finalTotal: number | undefined;
    let subtotal: number | undefined;
    
    if (items && items.length > 0) {
      const totals = this.calculateTotals(items);
      subtotal = totals.subtotal;
      finalTotal = subtotal - (updateBudgetDto.discount_amount || 0) - 
        ((updateBudgetDto.discount_percentage || 0) / 100 * subtotal);
    }

    // Atualizar o orçamento
    const updateData: any = {
      ...budgetData,
      ...(subtotal !== undefined && { subtotal }),
      ...(finalTotal !== undefined && { total: finalTotal }),
    };

    const { data: budget, error: budgetError } = await this.supabase
      .from('budgets')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (budgetError) {
      if (budgetError.code === 'PGRST116') {
        throw new NotFoundException(`Budget with ID ${id} not found`);
      }
      throw new BadRequestException(budgetError.message);
    }

    // Se itens foram fornecidos, atualizar os itens do orçamento
    if (items && items.length > 0) {
      // Remover itens existentes
      await this.supabase
        .from('budget_items')
        .delete()
        .eq('budget_id', id);

      // Inserir novos itens
      const budgetItems = items.map(item => {
        const { clothing_item_id, ...itemData } = item;
        return {
          ...itemData,
          service_id: clothing_item_id, // Map clothing_item_id to service_id for database compatibility
          budget_id: id,
          discount_percentage: item.discount_percentage || 0,
          total: item.quantity * item.unit_price * (1 - (item.discount_percentage || 0) / 100),
        };
      });

      const { error: itemsError } = await this.supabase
        .from('budget_items')
        .insert(budgetItems);

      if (itemsError) {
        throw new BadRequestException(itemsError.message);
      }
    }

    return this.findOne(id);
  }

  async updateStatus(id: string, status: string): Promise<Budget> {
    const updateData: any = { status };
    
    if (status === 'sent') {
      updateData.sent_at = new Date();
    } else if (status === 'approved') {
      updateData.approved_at = new Date();
    } else if (status === 'rejected') {
      updateData.rejected_at = new Date();
    }

    const { data, error } = await this.supabase
      .from('budgets')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new NotFoundException(`Budget with ID ${id} not found`);
      }
      throw new BadRequestException(error.message);
    }

    return data;
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('budgets')
      .delete()
      .eq('id', id);

    if (error) {
      if (error.code === 'PGRST116') {
        throw new NotFoundException(`Budget with ID ${id} not found`);
      }
      throw new BadRequestException(error.message);
    }
  }

  async duplicate(id: string): Promise<Budget> {
    const original = await this.findOne(id);
    
    const { budget_items, ...budgetData } = original;
    delete budgetData.id;
    delete budgetData.budget_number;
    delete budgetData.created_at;
    delete budgetData.updated_at;
    delete budgetData.sent_at;
    delete budgetData.approved_at;
    delete budgetData.rejected_at;
    delete budgetData.clients;
    delete budgetData.users;

    const items = budget_items.map((item: any) => ({
      clothing_item_id: item.clothing_item_id,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      discount_percentage: item.discount_percentage,
    }));

    return this.create({
      ...budgetData,
      status: 'draft',
      items,
    });
  }

  async getStatistics(): Promise<any> {
    const { data: budgets, error } = await this.supabase
      .from('budgets')
      .select('status, total, created_at');

    if (error) {
      throw new BadRequestException(error.message);
    }

    const stats = {
      total: budgets?.length || 0,
      draft: 0,
      sent: 0,
      approved: 0,
      rejected: 0,
      expired: 0,
      totalValue: 0,
      approvedValue: 0,
      monthlyStats: {} as any,
    };

    if (budgets) {
      for (const budget of budgets) {
        stats[budget.status as keyof typeof stats]++;
        stats.totalValue += budget.total;
        
        if (budget.status === 'approved') {
          stats.approvedValue += budget.total;
        }

        const month = new Date(budget.created_at).toISOString().slice(0, 7);
        if (!stats.monthlyStats[month]) {
          stats.monthlyStats[month] = { count: 0, value: 0 };
        }
        stats.monthlyStats[month].count++;
        stats.monthlyStats[month].value += budget.total;
      }
    }

    return stats;
  }
}