# Guia de Configuração Rápida

## Passo a Passo para Começar

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Copie o arquivo `.env.example` para `.env.local`:

```bash
cp .env.example .env.local
```

Edite `.env.local` e adicione suas credenciais:

```env
# Database (SQLite - já configurado, não precisa alterar)
DATABASE_URL="file:./dev.db"

# OpenAI (obtenha em https://platform.openai.com/api-keys)
OPENAI_API_KEY=sua_chave_aqui

# Google Gemini (opcional - obtenha em https://makersuite.google.com/app/apikey)
GOOGLE_GENERATIVE_AI_API_KEY=sua_chave_google_aqui
```

### 3. Configurar Banco de Dados (Prisma + SQLite)

O banco de dados SQLite será criado automaticamente. Execute:

```bash
# Gerar o Prisma Client
npx prisma generate

# Criar o banco de dados e aplicar o schema
npx prisma migrate dev --name init

# Ou se preferir apenas criar o banco sem migrations
npx prisma db push
```

Isso criará o arquivo `prisma/dev.db` (banco SQLite local).

### 4. Executar o Projeto

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## Estrutura de Pastas

```
copiloto/
├── app/                    # Páginas e rotas Next.js
│   ├── api/               # API Routes
│   ├── aulas-salvas/      # Página de aulas salvas
│   ├── resultado/         # Página de resultado
│   └── page.tsx           # Página inicial
├── components/            # Componentes React
│   ├── ui/               # Componentes shadcn/ui
│   ├── lesson-form.tsx   # Formulário de criação
│   └── lesson-result.tsx # Visualização do resultado
├── lib/                   # Utilitários e configurações
│   ├── prisma.ts         # Cliente Prisma
│   ├── db.ts             # Tipos e exports do banco
│   └── utils.ts          # Funções utilitárias
├── prisma/               # Configuração do Prisma
│   └── schema.prisma     # Schema do banco de dados
└── hooks/                # React Hooks customizados
```

## Comandos Úteis do Prisma

### Visualizar dados no banco
```bash
npx prisma studio
```
Abre uma interface web para visualizar e editar dados.

### Criar nova migration
```bash
npx prisma migrate dev --name nome_da_migration
```

### Aplicar migrations em produção
```bash
npx prisma migrate deploy
```

### Resetar banco de dados (cuidado!)
```bash
npx prisma migrate reset
```

## Próximos Passos

1. Leia o `README.md` para entender melhor o projeto
2. Consulte `RECOMENDACOES.md` para dicas de produção
3. Personalize conforme necessário

## Problemas Comuns

### Erro: "Cannot find module '@prisma/client'"
Execute: `npx prisma generate`

### Erro: "Database not found"
Execute: `npx prisma migrate dev` ou `npx prisma db push`

### Erro ao gerar aula
- Verifique se `OPENAI_API_KEY` está configurada
- Verifique se tem créditos na conta OpenAI
- Verifique os logs do servidor no terminal

### Banco de dados não persiste
- Verifique se o arquivo `prisma/dev.db` está sendo criado
- Verifique se o `.gitignore` não está ignorando o arquivo (não deve ignorar)
- Em produção, use um banco de dados adequado (PostgreSQL, MySQL, etc.)

## Migração para Produção

Para produção, recomenda-se usar um banco de dados mais robusto:

1. **PostgreSQL** (recomendado):
   - Altere `provider = "postgresql"` no `schema.prisma`
   - Configure `DATABASE_URL` com a URL do PostgreSQL
   - Execute `npx prisma migrate deploy`

2. **MySQL**:
   - Altere `provider = "mysql"` no `schema.prisma`
   - Configure `DATABASE_URL` com a URL do MySQL

3. **SQLite em produção**:
   - Funciona, mas não é recomendado para alta concorrência
   - Use apenas para projetos pequenos ou protótipos

## Suporte

Para mais informações, consulte:
- `README.md` - Documentação completa
- `RECOMENDACOES.md` - Dicas e recomendações
- [Prisma Docs](https://www.prisma.io/docs)
