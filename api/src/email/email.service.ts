import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';
import { Budget } from '../budgets/entities/budget.entity';

interface BudgetWithRelations extends Budget {
  clients?: {
    id: string;
    name: string;
    email?: string;
    phone?: string;
  };
  budget_items?: Array<{
    id: string;
    description: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    clothing_items?: {
      name: string;
      description?: string;
      unit: string;
    };
  }>;
}

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType: string;
  }>;
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.configService.get<string>('EMAIL_USER'),
        pass: this.configService.get<string>('EMAIL_PASSWORD'),
      },
    });
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.configService.get<string>('EMAIL_USER'),
        to: options.to,
        subject: options.subject,
        html: options.html,
        attachments: options.attachments,
      });
    } catch (error) {
      console.error('Error sending email:', error);
      throw new Error('Erro ao enviar email');
    }
  }

  generateBudgetEmailHtml(budget: BudgetWithRelations): string {
    const formatCurrency = (value: number) => {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      }).format(value);
    };

    const formatDate = (date: string | Date) => {
      return new Date(date).toLocaleDateString('pt-BR');
    };

    const getStatusLabel = (status: string) => {
      const labels = {
        draft: 'Rascunho',
        sent: 'Enviado',
        approved: 'Aprovado',
        rejected: 'Rejeitado',
        expired: 'Expirado',
      };
      return labels[status as keyof typeof labels] || status;
    };

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Orçamento ${budget.budget_number}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
          }
          .container {
            max-width: 800px;
            margin: 0 auto;
            background-color: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #ED8132;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .header h1 {
            color: #000;
            margin: 0;
            font-size: 2.5em;
          }
          .header p {
            color: #666;
            margin: 10px 0 0 0;
            font-size: 1.1em;
          }
          .budget-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 30px;
          }
          .info-box {
            background-color: #f9f9f9;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #ED8132;
          }
          .info-label {
            font-weight: bold;
            color: #000;
            margin-bottom: 5px;
          }
          .info-value {
            color: #666;
            font-size: 1.1em;
          }
          .status {
            display: inline-block;
            padding: 8px 15px;
            border-radius: 20px;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 0.9em;
          }
          .status.sent {
            background-color: #ED8132;
            color: white;
          }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin: 30px 0;
          }
          .items-table th {
            background-color: #000;
            color: white;
            padding: 12px;
            text-align: left;
            border: 1px solid #ddd;
          }
          .items-table td {
            padding: 10px 12px;
            border: 1px solid #ddd;
          }
          .items-table tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          .total-section {
            background-color: #000;
            color: white;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            margin: 30px 0;
          }
          .total-section h2 {
            margin: 0;
            font-size: 1.5em;
          }
          .total-amount {
            font-size: 2.5em;
            font-weight: bold;
            color: #ED8132;
            margin: 10px 0;
          }
          .notes {
            background-color: #f9f9f9;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #ED8132;
            margin: 20px 0;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #eee;
            color: #666;
          }
          @media (max-width: 600px) {
            .budget-info {
              grid-template-columns: 1fr;
            }
            .items-table {
              font-size: 0.9em;
            }
            .total-amount {
              font-size: 2em;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Orçamento</h1>
            <p>Número: ${budget.budget_number}</p>
          </div>

          <div class="budget-info">
            <div class="info-box">
              <div class="info-label">Cliente</div>
              <div class="info-value">${budget.clients?.name || 'Não definido'}</div>
              ${budget.clients?.email ? `<div class="info-value">${budget.clients.email}</div>` : ''}
              ${budget.clients?.phone ? `<div class="info-value">${budget.clients.phone}</div>` : ''}
            </div>
            
            <div class="info-box">
              <div class="info-label">Informações do Orçamento</div>
              <div class="info-value">Data: ${formatDate(budget.created_at)}</div>
              ${budget.valid_until ? `<div class="info-value">Válido até: ${formatDate(budget.valid_until)}</div>` : ''}
              <div class="info-value">
                Status: <span class="status ${budget.status}">${getStatusLabel(budget.status)}</span>
              </div>
            </div>
          </div>

          <h2 style="color: #000; border-bottom: 2px solid #ED8132; padding-bottom: 10px;">Itens do Orçamento</h2>
          
          <table class="items-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Descrição</th>
                <th>Qtd</th>
                <th>Valor Unit.</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${budget.budget_items?.map(item => `
                <tr>
                  <td><strong>${item.clothing_items?.name || item.description}</strong></td>
                  <td>${item.clothing_items?.description || '-'}</td>
                  <td>${item.quantity} ${item.clothing_items?.unit || 'un'}</td>
                  <td>${formatCurrency(item.unit_price)}</td>
                  <td><strong>${formatCurrency(item.total_price)}</strong></td>
                </tr>
              `).join('') || '<tr><td colspan="5">Nenhum item encontrado</td></tr>'}
            </tbody>
          </table>

          <div class="total-section">
            <h2>Valor Total</h2>
            <div class="total-amount">${formatCurrency(budget.total)}</div>
          </div>

          ${budget.notes ? `
            <div class="notes">
              <div class="info-label">Observações</div>
              <div class="info-value">${budget.notes}</div>
            </div>
          ` : ''}

          <div class="footer">
            <p>Este orçamento foi gerado automaticamente pelo sistema de orçamentos.</p>
            <p>Em caso de dúvidas, entre em contato conosco.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}