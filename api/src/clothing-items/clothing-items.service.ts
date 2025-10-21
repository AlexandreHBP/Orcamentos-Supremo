import { Inject, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateClothingItemDto } from './dto/create-clothing-item.dto';
import { UpdateClothingItemDto } from './dto/update-clothing-item.dto';
import { ClothingItem } from './entities/clothing-item.entity';
import { SupabaseClient } from '@supabase/supabase-js';
import * as XLSX from 'xlsx';

@Injectable()
export class ClothingItemsService {
  constructor(
    @Inject('SUPABASE_CLIENT') private readonly supabase: SupabaseClient
  ) {}

  async create(createClothingItemDto: CreateClothingItemDto): Promise<ClothingItem> {
    const { data, error } = await this.supabase
      .from('services')
      .insert([{ 
        ...createClothingItemDto, 
        unit: createClothingItemDto.unit || 'un',
        active: createClothingItemDto.active ?? true 
      }])
      .select()
      .single();

    if (error) {
      throw new BadRequestException(error.message);
    }

    return data;
  }

  async findAll(active?: boolean, category?: string): Promise<ClothingItem[]> {
    let query = this.supabase
      .from('services')
      .select('*')
      .order('name', { ascending: true });

    if (active !== undefined) {
      query = query.eq('active', active);
    }

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;

    if (error) {
      throw new BadRequestException(error.message);
    }

    return data || [];
  }

  async findOne(id: string): Promise<ClothingItem> {
    const { data, error } = await this.supabase
      .from('services')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new NotFoundException(`ClothingItem with ID ${id} not found`);
      }
      throw new BadRequestException(error.message);
    }

    return data;
  }

  async update(id: string, updateClothingItemDto: UpdateClothingItemDto): Promise<ClothingItem> {
    const { data, error } = await this.supabase
      .from('services')
      .update(updateClothingItemDto)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new NotFoundException(`ClothingItem with ID ${id} not found`);
      }
      throw new BadRequestException(error.message);
    }

    return data;
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('services')
      .delete()
      .eq('id', id);

    if (error) {
      if (error.code === 'PGRST116') {
        throw new NotFoundException(`ClothingItem with ID ${id} not found`);
      }
      throw new BadRequestException(error.message);
    }
  }

  async search(query: string): Promise<ClothingItem[]> {
    const { data, error } = await this.supabase
      .from('services')
      .select('*')
      .or(`name.ilike.%${query}%,description.ilike.%${query}%,category.ilike.%${query}%`)
      .order('name', { ascending: true });

    if (error) {
      throw new BadRequestException(error.message);
    }

    return data || [];
  }

  async getCategories(): Promise<string[]> {
    const { data, error } = await this.supabase
      .from('services')
      .select('category')
      .not('category', 'is', null);

    if (error) {
      throw new BadRequestException(error.message);
    }

    const categories = [...new Set(data?.map(item => item.category) || [])];
    return categories.sort();
  }

  async importFromExcel(file: Express.Multer.File): Promise<{ 
    imported: number; 
    skipped: number; 
    errors: string[]; 
    items: ClothingItem[] 
  }> {
    const errors: string[] = [];
    const importedItems: ClothingItem[] = [];
    let imported = 0;
    let skipped = 0;

    try {
      // Ler o arquivo Excel
      const workbook = XLSX.read(file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      
      // Converter para JSON
      const data = XLSX.utils.sheet_to_json(worksheet);

      if (data.length === 0) {
        throw new BadRequestException('A planilha está vazia');
      }

      // Obter itens existentes para verificar duplicatas
      const existingItems = await this.findAll();
      const existingNames = new Set(existingItems.map(item => item.name.toLowerCase().trim()));

      for (const [index, row] of data.entries()) {
        try {
          const rowData = row as any;
          
          // Mapear colunas comuns (aceita várias variações de nomes)
          let name = this.extractValue(rowData, ['nome', 'name', 'produto', 'item', 'peça', 'peca']);
          const description = this.extractValue(rowData, ['descrição', 'descricao', 'description', 'desc', 'detalhes', 'observações', 'obs']);
          const price = this.extractNumericValue(rowData, ['preço', 'preco', 'price', 'valor', 'value']);

          // Se não tiver nome, tentar extrair da descrição
          if (!name || name.trim() === '') {
            if (description && description.trim() !== '') {
              name = this.extractClothingNameFromDescription(description);
            }
          }

          // Validações
          if (!name || name.trim() === '') {
            if (description && description.trim() !== '') {
              errors.push(`Linha ${index + 2}: Não foi possível identificar o tipo de peça na descrição: "${description}"`);
            } else {
              errors.push(`Linha ${index + 2}: É necessário informar o nome da peça ou uma descrição detalhada`);
            }
            skipped++;
            continue;
          }

          // Preço opcional - se não informado ou inválido, deixar zerado
          const finalPrice = (price && price > 0) ? price : 0;

          // Verificar duplicatas
          const normalizedName = name.toLowerCase().trim();
          if (existingNames.has(normalizedName)) {
            errors.push(`Linha ${index + 2}: Peça "${name}" já existe`);
            skipped++;
            continue;
          }

          // Criar item - apenas com nome detectado, preço zerado para edição posterior
          const clothingItemDto: CreateClothingItemDto = {
            name: name.trim(),
            price: finalPrice,
            unit: 'peça', // Unidade padrão
            active: true,
          };

          const createdItem = await this.create(clothingItemDto);
          importedItems.push(createdItem);
          existingNames.add(normalizedName); // Evitar duplicatas dentro da própria importação
          imported++;

        } catch (error) {
          errors.push(`Linha ${index + 2}: ${error.message}`);
          skipped++;
        }
      }

      return {
        imported,
        skipped,
        errors,
        items: importedItems
      };

    } catch (error) {
      throw new BadRequestException(`Erro ao processar arquivo: ${error.message}`);
    }
  }

  private extractValue(row: any, possibleKeys: string[]): string | undefined {
    for (const key of possibleKeys) {
      // Busca exata
      if (row[key] !== undefined && row[key] !== null) {
        return String(row[key]).trim();
      }
      
      // Busca case-insensitive
      for (const rowKey of Object.keys(row)) {
        if (rowKey.toLowerCase() === key.toLowerCase()) {
          return String(row[rowKey]).trim();
        }
      }
    }
    return undefined;
  }

  private extractNumericValue(row: any, possibleKeys: string[]): number | undefined {
    const value = this.extractValue(row, possibleKeys);
    if (!value) return undefined;
    
    // Remover formatação monetária brasileira
    const cleanValue = value
      .replace(/[R$\s]/g, '')
      .replace(/\./g, '')
      .replace(',', '.');
    
    const numericValue = parseFloat(cleanValue);
    return isNaN(numericValue) ? undefined : numericValue;
  }

  private extractClothingNameFromDescription(description: string): string | null {
    // Limpar códigos, marcas e caracteres especiais primeiro
    let cleanText = description
      .replace(/[A-Z0-9]+-[A-Z0-9]*-?/g, '') // Remove códigos como TEGMA-, ABC-123, etc.
      .replace(/\b[A-Z]{2,}\b/g, '') // Remove palavras em maiúsculas (marcas)
      .replace(/[-_]/g, ' ') // Substitui hífens e underscores por espaços
      .replace(/\s+/g, ' ') // Remove espaços múltiplos
      .toLowerCase()
      .trim();

    // Se sobrou pouco texto, usar o original
    if (cleanText.length < 3) {
      cleanText = description.toLowerCase().trim();
    }
    
    // Dicionário de peças de roupa com tipos mais específicos
    const clothingTypes = {
      // Camisas e blusas
      'camisa social': ['camisa social'],
      'camisa polo': ['camisa polo', 'polo'],
      'camisa': ['camisa'],
      'blusa social': ['blusa social'],
      'blusa': ['blusa', 'blusinha'],
      'camiseta': ['camiseta', 't-shirt', 'tshirt'],
      'regata': ['regata', 'tank top'],
      'cropped': ['cropped', 'crop top'],
      
      // Malhas
      'malha social': ['malha social'],
      'malha': ['malha', 'tricot'],
      'suéter': ['suéter', 'sueter', 'sweater'],
      'cardigan': ['cardigan', 'cardigã'],
      'moletom': ['moletom', 'hoodie'],
      
      // Calças
      'calça social masculina': ['calça social masculina', 'calça social masc'],
      'calça social feminina': ['calça social feminina', 'calça social fem'],
      'calça social': ['calça social'],
      'calça jeans masculina': ['calça jeans masculina', 'jeans masculina'],
      'calça jeans feminina': ['calça jeans feminina', 'jeans feminina'],
      'calça jeans': ['calça jeans', 'jeans'],
      'calça': ['calça', 'calças'],
      'legging': ['legging', 'leggin'],
      
      // Shorts e bermudas
      'short masculino': ['short masculino', 'bermuda masculina'],
      'short feminino': ['short feminino', 'bermuda feminina'],
      'short': ['short', 'shorts', 'bermuda'],
      
      // Saias
      'saia social': ['saia social'],
      'saia': ['saia'],
      
      // Vestidos
      'vestido social': ['vestido social'],
      'vestido': ['vestido'],
      
      // Blazers e casacos
      'blazer masculino': ['blazer masculino', 'blazer masc'],
      'blazer feminino': ['blazer feminino', 'blazer fem'],
      'blazer': ['blazer', 'paletó'],
      'jaqueta': ['jaqueta', 'jacket'],
      'casaco': ['casaco'],
      'colete': ['colete'],
      
      // Calçados
      'sapato social masculino': ['sapato social masculino'],
      'sapato social feminino': ['sapato social feminino'],
      'sapato social': ['sapato social'],
      'sapato': ['sapato'],
      'tênis': ['tênis', 'tenis', 'sneaker'],
      'sandália': ['sandália', 'sandalia'],
      'bota': ['bota'],
      
      // Conjuntos
      'conjunto social': ['conjunto social'],
      'conjunto esportivo': ['conjunto esportivo', 'agasalho'],
      'conjunto': ['conjunto'],
      
      // Outros
      'gravata': ['gravata'],
      'cinto': ['cinto'],
      'meia': ['meia', 'meias'],
    };
    
    // Procurar por tipos mais específicos primeiro, depois tipos gerais
    const sortedTypes = Object.entries(clothingTypes).sort((a, b) => b[0].length - a[0].length);
    
    for (const [clothingName, variations] of sortedTypes) {
      for (const variation of variations) {
        if (cleanText.includes(variation)) {
          return clothingName.charAt(0).toUpperCase() + clothingName.slice(1);
        }
      }
    }
    
    // Se não encontrou nenhum tipo específico, tentar extrair a primeira palavra significativa
    const words = cleanText.split(/\s+/).filter(word => 
      word.length > 2 && 
      !['para', 'com', 'sem', 'cor', 'tam', 'tamanho'].includes(word)
    );
    
    if (words.length > 0) {
      return words[0].charAt(0).toUpperCase() + words[0].slice(1);
    }
    
    return null;
  }

  async generateSizes(itemId: string, sizes: string[]): Promise<{
    generated: ClothingItem[];
    skipped: string[];
    errors: string[];
  }> {
    const generated: ClothingItem[] = [];
    const skipped: string[] = [];
    const errors: string[] = [];

    try {
      // Buscar a peça original
      const originalItem = await this.findOne(itemId);
      
      // Obter todas as peças existentes para verificar duplicatas
      const existingItems = await this.findAll();
      const existingNames = new Set(existingItems.map(item => item.name.toLowerCase().trim()));

      for (const size of sizes) {
        try {
          const sizeVariantName = `${originalItem.name} ${size.toUpperCase()}`;
          
          // Verificar se já existe
          if (existingNames.has(sizeVariantName.toLowerCase())) {
            skipped.push(`${sizeVariantName} (já existe)`);
            continue;
          }

          // Criar variação do tamanho
          const sizeVariant: CreateClothingItemDto = {
            name: sizeVariantName,
            description: originalItem.description ? `${originalItem.description} - Tamanho ${size.toUpperCase()}` : `Tamanho ${size.toUpperCase()}`,
            price: originalItem.price,
            unit: originalItem.unit,
            category: originalItem.category,
            active: originalItem.active,
          };

          const createdItem = await this.create(sizeVariant);
          generated.push(createdItem);
          existingNames.add(sizeVariantName.toLowerCase()); // Evitar duplicatas na mesma operação

        } catch (error) {
          errors.push(`Erro ao criar tamanho ${size}: ${error.message}`);
        }
      }

      return {
        generated,
        skipped,
        errors
      };

    } catch (error) {
      throw new BadRequestException(`Erro ao gerar variações de tamanho: ${error.message}`);
    }
  }
}