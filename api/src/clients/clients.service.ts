import { Inject, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { Client } from './entities/client.entity';
import { SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class ClientsService {
  constructor(
    @Inject('SUPABASE_CLIENT') private readonly supabase: SupabaseClient
  ) {}

  async create(createClientDto: CreateClientDto): Promise<Client> {
    const { data, error } = await this.supabase
      .from('clients')
      .insert([{ ...createClientDto, active: createClientDto.active ?? true }])
      .select()
      .single();

    if (error) {
      throw new BadRequestException(error.message);
    }

    return data;
  }

  async findAll(active?: boolean): Promise<Client[]> {
    let query = this.supabase
      .from('clients')
      .select('*')
      .order('name', { ascending: true });

    if (active !== undefined) {
      query = query.eq('active', active);
    }

    const { data, error } = await query;

    if (error) {
      throw new BadRequestException(error.message);
    }

    return data || [];
  }

  async findOne(id: string): Promise<Client> {
    const { data, error } = await this.supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new NotFoundException(`Client with ID ${id} not found`);
      }
      throw new BadRequestException(error.message);
    }

    return data;
  }

  async update(id: string, updateClientDto: UpdateClientDto): Promise<Client> {
    const { data, error } = await this.supabase
      .from('clients')
      .update(updateClientDto)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new NotFoundException(`Client with ID ${id} not found`);
      }
      throw new BadRequestException(error.message);
    }

    return data;
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('clients')
      .delete()
      .eq('id', id);

    if (error) {
      if (error.code === 'PGRST116') {
        throw new NotFoundException(`Client with ID ${id} not found`);
      }
      throw new BadRequestException(error.message);
    }
  }

  async search(query: string): Promise<Client[]> {
    const { data, error } = await this.supabase
      .from('clients')
      .select('*')
      .or(`name.ilike.%${query}%,email.ilike.%${query}%,document.ilike.%${query}%`)
      .order('name', { ascending: true });

    if (error) {
      throw new BadRequestException(error.message);
    }

    return data || [];
  }
}