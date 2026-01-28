# Configuração do Prisma com SQLite

## Passos Rápidos

### 1. Instalar Dependências
```bash
npm install
```

Isso instalará automaticamente o Prisma Client após a instalação (via `postinstall`).

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
DATABASE_URL="file:./dev.db"
OPENAI_API_KEY=sua_chave_openai_aqui
```

### 3. Criar o Banco de Dados

Execute um dos comandos abaixo:

**Opção A - Usando Migrations (Recomendado):**
```bash
npm run db:migrate
```
Isso criará o banco de dados e aplicará o schema.

**Opção B - Push direto (Desenvolvimento rápido):**
```bash
npm run db:push
```
Isso criará o banco sem criar migrations.

### 4. Verificar o Banco

O arquivo `prisma/dev.db` será criado automaticamente. Para visualizar os dados:

```bash
npm run db:studio
```

Isso abrirá o Prisma Studio em `http://localhost:5555`.

## Estrutura do Schema

O schema está em `prisma/schema.prisma` e define:

- **Lesson**: Tabela de aulas salvas
  - Campos: id, userId, name, turma, serie, disciplina, assunto, iaModel, tipoConteudo, observacoes, content, createdAt, updatedAt
  - Índices: userId, createdAt, disciplina

## Comandos Úteis

```bash
# Gerar Prisma Client (após mudanças no schema)
npm run db:generate

# Criar nova migration
npm run db:migrate

# Aplicar migrations em produção
npx prisma migrate deploy

# Visualizar dados
npm run db:studio

# Resetar banco (CUIDADO: apaga todos os dados!)
npx prisma migrate reset
```

## Migração para Produção

Para usar PostgreSQL ou MySQL em produção:

1. Altere `provider` no `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"  // ou "mysql"
     url      = env("DATABASE_URL")
   }
   ```

2. Configure `DATABASE_URL` com a URL do banco:
   ```env
   DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"
   ```

3. Execute:
   ```bash
   npx prisma migrate deploy
   ```

## Troubleshooting

### Erro: "Cannot find module '@prisma/client'"
Execute: `npm run db:generate`

### Erro: "Database not found"
Execute: `npm run db:push` ou `npm run db:migrate`

### Banco não persiste
- Verifique se `prisma/dev.db` está sendo criado
- Verifique permissões de escrita na pasta `prisma/`
- Em produção, use um banco de dados adequado (PostgreSQL/MySQL)
