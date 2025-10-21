import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  HttpCode,
  Query,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ClothingItemsService } from './clothing-items.service';
import { CreateClothingItemDto } from './dto/create-clothing-item.dto';
import { UpdateClothingItemDto } from './dto/update-clothing-item.dto';

@Controller('clothing-items')
export class ClothingItemsController {
  constructor(private readonly clothingItemsService: ClothingItemsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createClothingItemDto: CreateClothingItemDto) {
    return this.clothingItemsService.create(createClothingItemDto);
  }

  @Get()
  findAll(
    @Query('active') active?: string,
    @Query('category') category?: string,
  ) {
    const isActive = active === 'true' ? true : active === 'false' ? false : undefined;
    return this.clothingItemsService.findAll(isActive, category);
  }

  @Get('categories')
  getCategories() {
    return this.clothingItemsService.getCategories();
  }

  @Get('search')
  search(@Query('q') query: string) {
    return this.clothingItemsService.search(query || '');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.clothingItemsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateClothingItemDto: UpdateClothingItemDto) {
    return this.clothingItemsService.update(id, updateClothingItemDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.clothingItemsService.remove(id);
  }

  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(HttpStatus.OK)
  importFromExcel(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new Error('Nenhum arquivo foi enviado');
    }
    return this.clothingItemsService.importFromExcel(file);
  }

  @Post(':id/generate-sizes')
  @HttpCode(HttpStatus.OK)
  generateSizes(@Param('id') id: string, @Body() body: { sizes: string[] }) {
    return this.clothingItemsService.generateSizes(id, body.sizes);
  }
}