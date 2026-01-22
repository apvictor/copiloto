# Recomendações e Dicas - Professor Copiloto

Este documento contém recomendações importantes para produção, melhorias de UX, acessibilidade e funcionalidades futuras.

## 🚀 Para Produção

### 1. Configuração do Banco de Dados

#### SQLite (Desenvolvimento - Atual)
O projeto está configurado com SQLite para desenvolvimento local:
- Banco de dados: `prisma/dev.db`
- Não requer configuração adicional
- Perfeito para desenvolvimento e testes

#### PostgreSQL (Produção - Recomendado)
Para produção, migre para PostgreSQL:

1. **Altere o schema do Prisma** (`prisma/schema.prisma`):
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

2. **Configure a DATABASE_URL**:
   - Supabase: `postgresql://user:password@host:5432/database?sslmode=require`
   - Neon: `postgresql://user:password@host/database?sslmode=require`
   - Railway/Render: Use a URL fornecida pelo serviço

3. **Execute as migrations**:
   ```bash
   npx prisma migrate deploy
   ```

#### MySQL (Alternativa)
Se preferir MySQL:
1. Altere `provider = "mysql"` no `schema.prisma`
2. Configure `DATABASE_URL` com a URL do MySQL
3. Execute `npx prisma migrate deploy`

### 2. Autenticação

Atualmente, o sistema usa `'anonymous'` como userId. Para implementar autenticação real:

#### Com NextAuth.js (Recomendado):
```bash
npm install next-auth
```

```typescript
// lib/auth.ts
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

export async function getCurrentUser() {
  const session = await getServerSession(authOptions)
  return session?.user
}

// Em cada API route:
const user = await getCurrentUser()
if (!user) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
const userId = user.id
```

#### Com Clerk:
```bash
npm install @clerk/nextjs
```

#### Com Supabase Auth (se usar Supabase em produção):
```bash
npm install @supabase/supabase-js
```

### 3. Integração com APIs de IA

#### OpenAI (Atual)
- Configure `OPENAI_API_KEY` no `.env.local`
- O sistema já está configurado para usar OpenAI via Vercel AI SDK

#### Google Gemini (Já implementado)
O sistema já suporta Gemini Pro. Configure:
```env
GOOGLE_GENERATIVE_AI_API_KEY=sua_chave_google
```

Obtenha a chave em: https://makersuite.google.com/app/apikey

#### Claude (Anthropic)
Para adicionar suporte real ao Claude:
```bash
npm install @ai-sdk/anthropic
```

```typescript
import { anthropic } from '@ai-sdk/anthropic'
const model = anthropic('claude-3-opus-20240229')
```

#### Outras IAs
- Mistral: `@ai-sdk/mistral`
- Cohere: `@ai-sdk/cohere`

### 4. Variáveis de Ambiente

Crie um arquivo `.env.local`:
```env
# Database (SQLite para dev, PostgreSQL para produção)
DATABASE_URL="file:./dev.db"
# Para produção: DATABASE_URL="postgresql://user:password@host:5432/database"

# OpenAI
OPENAI_API_KEY=
```

**⚠️ IMPORTANTE**: Nunca commite o `.env.local` no Git!

## 🎨 Melhorias de UX

### 1. Templates de Aulas Pré-configurados

Crie um arquivo `lib/templates.ts`:
```typescript
export const lessonTemplates = {
  matematica: {
    fracoes: {
      assunto: "Frações",
      observacoes: "Focar em exemplos práticos do dia a dia",
      tipoConteudo: "teorico-quiz"
    },
    // ... mais templates
  }
}
```

Adicione um seletor de templates no formulário.

### 2. Busca e Filtros Avançados

A página de aulas salvas já tem busca básica. Melhorias:
- Filtro por data (última semana, mês, ano)
- Filtro por tipo de conteúdo
- Ordenação (mais recente, alfabética)
- Tags/categorias personalizadas

### 3. Preview do PDF

Antes de baixar, mostrar preview:
```typescript
// components/pdf-preview.tsx
import { Document, Page, pdfjs } from 'react-pdf'
// Implementar preview usando react-pdf
```

### 4. Histórico de Versões

Salvar versões anteriores das aulas:
```sql
CREATE TABLE lesson_versions (
  id UUID PRIMARY KEY,
  lesson_id UUID REFERENCES lessons(id),
  content TEXT,
  created_at TIMESTAMP
);
```

### 5. Compartilhamento

- Gerar link compartilhável
- Exportar para Google Classroom
- Enviar por email

## ♿ Acessibilidade

### 1. Modo de Alto Contraste

Adicione ao `globals.css`:
```css
@media (prefers-contrast: high) {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 0%;
    /* Ajustar cores para alto contraste */
  }
}
```

### 2. Navegação por Teclado

O sistema já suporta navegação por teclado através dos componentes shadcn/ui. Verifique:
- Tab order lógico
- Focus visible em todos os elementos interativos
- Atalhos de teclado (Ctrl+S para salvar, etc.)

### 3. Screen Readers

- Todos os componentes já têm labels semânticos
- Adicione `aria-live` para notificações dinâmicas
- Use `role` apropriados

### 4. Testes de Acessibilidade

Use ferramentas:
- [axe DevTools](https://www.deque.com/axe/devtools/)
- [WAVE](https://wave.webaim.org/)
- Lighthouse (Chrome DevTools)

## 📱 PWA (Progressive Web App)

### 1. Instalação

```bash
npm install next-pwa
```

### 2. Configuração

`next.config.js`:
```javascript
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
})

module.exports = withPWA({
  // ... sua config
})
```

### 3. Manifest

`public/manifest.json`:
```json
{
  "name": "Professor Copiloto",
  "short_name": "Copiloto",
  "description": "Gerador de planos de aula",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3b82f6",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    }
  ]
}
```

### 4. Service Worker

O next-pwa cria automaticamente. Configure cache strategies para:
- Aulas salvas (cache-first)
- API calls (network-first)
- Assets estáticos (cache-first)

## 🔒 Segurança

### 1. Rate Limiting

Proteja as APIs de geração:
```typescript
// lib/rate-limit.ts
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "1 h"),
})
```

### 2. Validação de Input

Já implementada com Zod. Mantenha sempre:
- Validação no frontend (UX)
- Validação no backend (Segurança)

### 3. Sanitização

Sanitize o conteúdo gerado pela IA antes de salvar:
```bash
npm install dompurify
```

### 4. CORS

Configure CORS adequadamente se usar APIs externas.

## 📊 Analytics e Monitoramento

### 1. Vercel Analytics

Já disponível no Vercel. Ative no dashboard.

### 2. Error Tracking

```bash
npm install @sentry/nextjs
```

### 3. Logs

Use serviços como:
- Logtail
- Datadog
- CloudWatch (AWS)

## 🚀 Performance

### 1. Otimização de Imagens

Use `next/image` para todas as imagens.

### 2. Code Splitting

Já feito automaticamente pelo Next.js. Considere:
- Lazy loading de componentes pesados
- Dynamic imports para PDF generation

### 3. Caching

- Cache de aulas salvas no cliente
- Cache de respostas da API (se apropriado)

## 📚 Recursos Adicionais

### Documentação
- [Next.js Docs](https://nextjs.org/docs)
- [shadcn/ui](https://ui.shadcn.com)
- [Vercel AI SDK](https://sdk.vercel.ai/docs)
- [Supabase Docs](https://supabase.com/docs)

### Comunidades
- [Next.js Discord](https://nextjs.org/discord)
- [Supabase Discord](https://discord.supabase.com)

## 🐛 Troubleshooting

### Erro ao gerar aula
- Verifique se `OPENAI_API_KEY` está configurada
- Verifique os logs do servidor
- Teste a conexão com a API

### Erro ao salvar
- Verifique a conexão com Supabase
- Verifique as políticas RLS
- Verifique os logs do banco

### PDF não gera
- Verifique se `jspdf` está instalado
- Verifique o tamanho do conteúdo (pode ser muito grande)

## 💡 Próximos Passos

1. ✅ Implementar autenticação
2. ✅ Adicionar templates
3. ✅ Preview de PDF
4. ✅ Modo offline/PWA
5. ✅ Compartilhamento
6. ✅ Analytics
7. ✅ Testes automatizados
8. ✅ CI/CD

---

**Dúvidas?** Abra uma issue no repositório ou consulte a documentação oficial das tecnologias utilizadas.
