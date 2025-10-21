# 🧵 Documento de Negócio

## Sistema de Orçamento Automático para Empresa de Costura

---

## 🎯 Visão Geral do Negócio

A empresa atua no segmento de **confecção de uniformes corporativos sob demanda**, atendendo empresas de diversos setores (indústrias, hospitais, escolas e escritórios).
Um dos principais desafios do setor é o **processo de orçamentação**, que atualmente é **manual, demorado e sujeito a erros humanos**.

O projeto proposto é uma **plataforma digital integrada** que **automatiza a geração de orçamentos** a partir dos pedidos de peças feitos pelos clientes, apresentando os resultados de forma **visual, elegante e profissional**.

---

## 💡 Problema Atual

### Desafios enfrentados pela empresa:

1. **Processo manual** de orçamento: os vendedores precisam calcular item por item, o que consome tempo e gera inconsistências.
2. **Falta de padronização** nos orçamentos enviados aos clientes.
3. **Dificuldade em acompanhar revisões** ou versões diferentes de um mesmo pedido.
4. **Baixa percepção de valor** por parte do cliente final, devido à apresentação simples dos orçamentos.
5. **Falta de integração** entre a equipe comercial, a produção e o controle financeiro.

---

## 🚀 Solução Proposta

Desenvolver um **sistema web moderno**, dividido em **frontend (interface visual)** e **API (backend com lógica de negócios)**, hospedado em um **monorepo** e integrado ao **Supabase**, que automatiza o processo de geração de orçamentos para empresas de costura.

### 🔍 Como funciona:

1. O colaborador da empresa insere todas as peças solicitadas por um cliente.
2. O sistema calcula automaticamente o **custo total**, aplicando margens, descontos e impostos.
3. Um **orçamento visualmente bonito e estilizado** é gerado automaticamente, podendo ser enviado ao cliente por link ou PDF.
4. O cliente visualiza o orçamento de forma interativa, podendo **aprovar, comentar ou solicitar alterações**.
5. Todas as informações são **salvas no Supabase**, com histórico e controle de status em tempo real.

---

## 🧩 Objetivos de Negócio

| Objetivo                      | Descrição                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------- |
| ⏱️ Reduzir tempo de orçamento | Automatizar o cálculo e geração de orçamentos em segundos                        |
| 💰 Aumentar taxa de conversão | Oferecer uma experiência visual atrativa ao cliente final                        |
| 📊 Melhorar controle interno  | Centralizar informações de pedidos, clientes e status                            |
| ✅ Padronizar comunicação      | Criar um formato único de orçamento, consistente e profissional                  |
| 🔒 Aumentar segurança         | Garantir que todos os dados sejam armazenados com controle de acesso no Supabase |

---

## 🧠 Benefícios Estratégicos

* **Produtividade:** elimina cálculos manuais e reduz o tempo de resposta comercial.
* **Imagem profissional:** o cliente recebe um orçamento moderno e confiável.
* **Centralização de dados:** todos os pedidos, clientes e valores ficam registrados em um só lugar.
* **Escalabilidade:** o sistema pode ser expandido para controle de produção, estoque e faturamento.
* **Transparência:** o histórico de revisões e aprovações é rastreável.

---

## 💼 Público-Alvo

* **Empresas de confecção e costura industrial**
* **Departamentos comerciais de uniformes corporativos**
* **Pequenas e médias empresas que produzem sob encomenda**

---

## 🧩 Estrutura do Sistema

```
/monorepo
│
├── api/          # Backend - NestJS + Supabase SDK
│   ├── Módulo de Orçamento
│   ├── Módulo de Clientes
│   ├── Módulo de Produtos
│   └── Integração Supabase
│
├── frontend/     # Frontend - React + Tailwind
│   ├── Painel de Orçamentos
│   ├── Formulário de Inserção de Peças
│   ├── Visualização de Orçamento
│   └── Página de Aprovação do Cliente
│
└── shared/       # Tipos e utilitários compartilhados
```

---

## 💻 Features e Telas do Sistema

### 🏠 **Dashboard Principal**

* Exibe todos os orçamentos criados, seus status (pendente, aprovado, revisado, cancelado) e valores totais.
* Filtros por data, cliente e status.
* Gráficos com estatísticas de conversão e faturamento.
* Acesso rápido às funções principais (novo orçamento, novos clientes, histórico).

### 🧾 **Tela de Criação de Orçamento**

* Formulário intuitivo para inserção das peças e quantidades solicitadas.
* Auto-complete com produtos do catálogo (camisas, calças, jalecos, EPIs etc.).
* Cálculo automático do preço total (base + margem + impostos).
* Opção para aplicar descontos e frete.
* Preview do orçamento antes de salvar.
* Salvamento automático e integração em tempo real com o Supabase.

### 👕 **Catálogo de Produtos**

* Exibição visual de todas as peças disponíveis com fotos, tamanhos e preços-base.
* Controle de estoque integrado (opcional).
* Botão para adicionar diretamente ao orçamento em andamento.

### 🧍‍♂️ **Cadastro de Clientes**

* Cadastro completo com nome, CNPJ, contato, endereço e observações.
* Busca e listagem rápida.
* Relacionamento com orçamentos anteriores.
* Histórico de interações (orçamentos enviados, aprovados, recusados).

### 💅 **Visualização de Orçamento (Cliente)**

* Página pública com design profissional, acessada via link seguro.
* Mostra logotipo da empresa, itens, quantidades, valores unitários e total.
* Botões interativos: **Aprovar**, **Solicitar Revisão** ou **Baixar PDF**.
* Compatível com dispositivos móveis.
* Layout elegante, utilizando cores da identidade visual da empresa de costura.

### 🧩 **Gerenciamento de Orçamentos (Interno)**

* Listagem completa dos orçamentos com busca e paginação.
* Filtros avançados (cliente, status, data, valor).
* Acesso rápido às revisões e histórico de aprovações.
* Atualizações automáticas via Supabase Realtime.

### 🧰 **Configurações do Sistema**

* Definição de margens de lucro, impostos e taxas de entrega.
* Configuração de modelos de e-mail automáticos para envio de orçamentos.
* Personalização da identidade visual dos PDFs e do painel.
* Gestão de usuários e permissões (admin, vendedor, visualizador).

### 📱 **Versão Mobile Responsiva**

* Interface adaptada para tablets e smartphones.
* Acesso rápido a orçamentos, aprovações e histórico de clientes.

---

## 🔗 Integração com o Supabase

O **Supabase** será o coração do sistema, fornecendo:

* **Banco de dados PostgreSQL:** para armazenar orçamentos, clientes e itens.
* **Autenticação:** controle de usuários e permissões (admin, vendedor, cliente).
* **Storage:** envio de logos, imagens de produtos e PDFs de orçamentos.
* **Realtime:** atualização em tempo real do status dos orçamentos.
* **Row Level Security (RLS):** proteção de dados por usuário e empresa.

### Exemplo de tabelas:

| Tabela            | Campos principais                                        | Função                          |
| ----------------- | -------------------------------------------------------- | ------------------------------- |
| `clientes`        | id, nome, cnpj, contato                                  | Dados das empresas clientes     |
| `produtos`        | id, nome, tipo, custo, imagem                            | Catálogo de peças de roupa      |
| `orcamentos`      | id, cliente_id, valor_total, status                      | Registro principal de orçamento |
| `itens_orcamento` | id, orcamento_id, produto_id, quantidade, preço_unitário | Itens individuais do orçamento  |

---

## 📊 Métricas de Sucesso

| Indicador                                     | Meta           |
| --------------------------------------------- | -------------- |
| ⏰ Tempo médio de geração de orçamento         | < 2 minutos    |
| 💬 Taxa de resposta de clientes               | +50%           |
| 📈 Redução de erros manuais                   | -90%           |
| 💵 Aumento da taxa de conversão de orçamentos | +30%           |
| 🔁 Acompanhamento em tempo real de orçamentos | 100% integrado |

---

## 🧱 Roadmap de Implementação

1. **Fase 1 – Estrutura Base**

   * Criar monorepo com API e Frontend
   * Configurar Supabase e integração inicial

2. **Fase 2 – CRUD e Orçamento**

   * Criar CRUD de clientes e produtos
   * Implementar módulo de cálculo de orçamento automático

3. **Fase 3 – Interface Visual**

   * Desenvolver tela estilizada de visualização de orçamento
   * Implementar envio de link para o cliente

4. **Fase 4 – Autenticação e Realtime**

   * Adicionar login e permissões
   * Atualização automática de status (aprovado, rejeitado, revisado)

5. **Fase 5 – Deploy e Escalabilidade**

   * Hospedar API (Railway) e Frontend (Vercel)
   * Testes de performance e integração contínua

---

## 💬 Conclusão

O sistema de orçamento automatizado é uma **solução estratégica para digitalizar o setor comercial da confecção**, trazendo **agilidade, profissionalismo e controle**.
Ele transforma um processo demorado e repetitivo em uma **experiência moderna e encantadora**, tanto para a equipe interna quanto para o cliente final.

Com o uso de **Supabase, NestJS e React**, o sistema une **tecnologia e design** para resolver um problema real de negócio — tornando a gestão de orçamentos **mais rápida, segura e inteligente**.
