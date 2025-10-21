# Exemplo de Planilha para Importação de Peças de Roupa

## 🔮 Detecção Automática Inteligente

**Apenas 1 campo obrigatório!** Descreva as peças e o sistema detecta tudo automaticamente.

## Formato da Planilha Ultra Simplificada

A planilha Excel precisa apenas de 1 coluna obrigatória:

### Opção 1: Apenas descrição
| Descrição/Nome/Item |
|---------------------|
| TEGMA-123 Camisa social masculina branca |
| ABC-CAPA Calça jeans feminina azul |
| XYZ-456 Malha social preta |
| BRAND-789 Blazer masculino cinza |
| CODE-ABC Conjunto esportivo |

**Resultado:** Camisa social masculina, Calça jeans feminina, Malha social, Blazer masculino, Conjunto esportivo

### Opção 2: Com preços (opcional)
| Descrição/Nome/Item | Preço/Price/Valor |
|---------------------|-------------------|
| TEGMA-123 Camisa social masculina | R$ 89,90 |
| ABC-CAPA Calça jeans feminina | 120.00 |
| XYZ-456 Malha social | R$ 180,50 |
| BRAND-789 Blazer masculino | 220 |
| CODE-ABC Conjunto esportivo | (vazio = R$ 0,00) |

**Resultado:** Tipos específicos com preços definidos ou R$ 0,00

## Como Funciona

### ✅ Campo Obrigatório
- **Descrição/Nome**: Nome ou descrição da peça de roupa

### 🆓 Campo Opcional
- **Preço**: Se não informado ou inválido, fica R$ 0,00

### 🤖 O que o Sistema Faz Automaticamente
1. **Detecta o tipo** de peça pela descrição
2. **Cria a peça** com nome detectado
3. **Define preço** como R$ 0,00 se não informado
4. **Deixa em branco** todos os outros campos
5. **Evita duplicatas** por nome

### 🎯 Resultado
- **Peças criadas rapidamente** para edição posterior
- **Preços zerados** para você definir
- **Campos vazios** para você completar
- **Nomes inteligentes** baseados na descrição

## 🔍 Como Funciona a Detecção Automática

O sistema possui um dicionário inteligente com centenas de tipos de roupas e suas variações:

### Exemplos de Detecção:
- **"TEGMA-123 Camisa social masculina branca"** → **"Camisa social masculina"**
- **"ABC-CAPA Calça jeans feminina azul"** → **"Calça jeans feminina"**
- **"XYZ-456 Malha social preta"** → **"Malha social"**
- **"BRAND-789 Blazer masculino cinza"** → **"Blazer masculino"**
- **"CODE-ABC Vestido social preto"** → **"Vestido social"**

### Tipos de Roupas Reconhecidos:
- **Superiores**: camisa, blusa, camiseta, regata, top, polo, cropped, body
- **Sobreposições**: blazer, jaqueta, cardigan, suéter, moletom, casaco, colete
- **Inferiores**: calça, jeans, legging, short, saia, bermuda
- **Vestidos**: vestido, macacão, jardineira
- **Íntimas**: sutiã, calcinha, cueca, lingerie
- **Acessórios**: cinto, gravata, echarpe, lenço
- **Calçados**: sapato, tênis, sandália, bota, chinelo
- **Esportivos**: conjunto esportivo, maiô, sunga
- **Outros**: pijama, roupão, etc.

### Detecção Inteligente:
O sistema faz automaticamente:
- **Remove códigos**: TEGMA-, ABC-123, etc.
- **Remove marcas**: palavras em maiúsculas
- **Detecta tipos específicos**: "Camisa social masculina", "Calça jeans feminina"
- **Mantém contexto importante**: social, masculina, feminina
- **Ignora cores**: branco, azul, preto, etc.

### Formatação de Preços
O sistema aceita os seguintes formatos de preço:
- `R$ 89,90`
- `89,90`
- `89.90`
- `R$ 1.250,00`
- `1250.00`

### Prevenção de Duplicatas
- O sistema não permite importar peças com nomes idênticos
- A comparação é feita ignorando maiúsculas/minúsculas e espaços em branco
- Se uma peça já existir, ela será ignorada e relatada nos erros

### Nomes de Colunas Aceitos

#### Para Nome da Peça:
- nome, name, produto, item, peça, peca

#### Para Descrição:
- descrição, descricao, description, desc

#### Para Preço:
- preço, preco, price, valor, value

#### Para Unidade:
- unidade, unit, un

#### Para Categoria:
- categoria, category, tipo, type

## Exemplo de Resultado da Importação

Após a importação, você verá um resumo:
- **Importadas**: Número de peças criadas com sucesso
- **Ignoradas**: Número de peças que foram puladas (duplicatas ou erros)
- **Erros**: Lista detalhada dos problemas encontrados com número da linha

## Dicas

1. **Primeira linha**: Deve conter os cabeçalhos das colunas
2. **Formato do arquivo**: Use .xlsx ou .xls
3. **Teste pequeno**: Faça um teste com poucas peças primeiro
4. **Backup**: Sempre mantenha um backup dos seus dados
5. **Categorias**: Use categorias consistentes para melhor organização