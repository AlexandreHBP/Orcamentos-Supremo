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
} from '@nestjs/common';
import { BudgetsService } from './budgets.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { EmailService } from '../email/email.service';

@Controller('budgets')
export class BudgetsController {
  constructor(
    private readonly budgetsService: BudgetsService,
    private readonly emailService: EmailService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createBudgetDto: CreateBudgetDto) {
    return this.budgetsService.create(createBudgetDto);
  }

  @Get()
  findAll(@Query('status') status?: string) {
    return this.budgetsService.findAll(status);
  }

  @Get('statistics')
  getStatistics() {
    return this.budgetsService.getStatistics();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.budgetsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBudgetDto: UpdateBudgetDto) {
    return this.budgetsService.update(id, updateBudgetDto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.budgetsService.updateStatus(id, status);
  }

  @Post(':id/duplicate')
  duplicate(@Param('id') id: string) {
    return this.budgetsService.duplicate(id);
  }

  @Post(':id/send-email')
  async sendEmail(
    @Param('id') id: string,
    @Body('email') email?: string,
  ) {
    const budget = await this.budgetsService.findOne(id);
    
    if (!budget) {
      throw new Error('Orçamento não encontrado');
    }

    // Se não foi fornecido email, usar o email do cliente
    const recipientEmail = email || budget.clients?.email;
    
    if (!recipientEmail) {
      throw new Error('Email do destinatário não encontrado');
    }

    const emailHtml = this.emailService.generateBudgetEmailHtml(budget);
    
    await this.emailService.sendEmail({
      to: recipientEmail,
      subject: `Orçamento ${budget.budget_number}`,
      html: emailHtml,
    });

    return { 
      success: true, 
      message: 'Email enviado com sucesso',
      sentTo: recipientEmail 
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.budgetsService.remove(id);
  }
}