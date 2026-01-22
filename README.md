# Professor Copiloto

Sistema inteligente para geração de planos de aula para professores da rede pública brasileira, utilizando IA para criar conteúdo educacional personalizado.

## 🚀 Funcionalidades

- **Formulário Guiado**: Interface intuitiva em 3 passos para criação de planos de aula
- **Múltiplos Modelos de IA**: Suporte para GPT-4, GPT-3.5 Turbo, Gemini Pro e Claude 3
- **Tipos de Conteúdo**: 
  - Apenas teórico
  - Teórico + Quiz
  - Apenas Quiz
- **Geração de PDF**: Exporte seus planos de aula em formato PDF
- **Salvamento de Aulas**: Salve aulas para uso futuro
- **Busca e Filtros**: Encontre facilmente suas aulas salvas
- **Interface Acessível**: Seguindo boas práticas de UI/UX e acessibilidade

## 🛠️ Tecnologias

- **Next.js 14** - Framework React
- **TypeScript** - Tipagem estática
- **shadcn/ui** - Componentes UI acessíveis
- **Tailwind CSS** - Estilização
- **Vercel AI SDK** - Integração com modelos de IA
- **Prisma** - ORM para banco de dados
- **SQLite** - Banco de dados local (fácil migração para PostgreSQL/MySQL)
- **jsPDF** - Geração de PDFs

## 📦 Instalação

1. Clone o repositório:
```bash
git clone <seu-repositorio>
cd copiloto
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env.local
```

Edite `.env.local` e adicione:
```env
# Database (SQLite - já configurado)
DATABASE_URL="file:./dev.db"

# OpenAI (para Vercel AI SDK)
OPENAI_API_KEY=sua_chave_openai
```

4. Configure o banco de dados com Prisma:

```bash
# Gerar o Prisma Client
npx prisma generate

# Criar o banco de dados e aplicar o schema
npx prisma migrate dev --name init
```

Isso criará automaticamente o banco SQLite em `prisma/dev.db`.

5. Execute o servidor de desenvolvimento:
```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## 📝 Estrutura do Projeto

```
copiloto/
├── app/
│   ├── api/
│   │   ├── generate-lesson/    # API para gerar aulas
│   │   ├── generate-pdf/       # API para gerar PDFs
│   │   └── saved-lessons/      # API para gerenciar aulas salvas
│   ├── aulas-salvas/           # Página de aulas salvas
│   ├── resultado/              # Página de resultado da aula
│   ├── layout.tsx              # Layout principal
│   ├── page.tsx                # Página inicial
│   └── globals.css              # Estilos globais
├── components/
│   ├── ui/                     # Componentes shadcn/ui
│   ├── lesson-form.tsx         # Formulário de criação
│   └── lesson-result.tsx       # Visualização do resultado
├── lib/
│   ├── prisma.ts               # Cliente Prisma
│   ├── db.ts                   # Tipos e exports do banco
│   └── utils.ts                 # Utilitários
├── prisma/
│   └── schema.prisma            # Schema do banco de dados
└── hooks/
    └── use-toast.ts            # Hook para notificações
```

## 🔐 Autenticação

Atualmente, o sistema usa um placeholder `'anonymous'` para o `userId`. Para implementar autenticação real:

1. Configure autenticação (NextAuth.js, Clerk, ou similar)
2. Atualize as rotas da API para usar o usuário autenticado
3. Adicione middleware de autenticação

## 🎨 Personalização

O sistema usa shadcn/ui sem estilização customizada, seguindo o design system padrão. Para personalizar:

1. Edite `tailwind.config.ts` para cores e temas
2. Modifique `app/globals.css` para estilos globais
3. Customize componentes em `components/ui/`

## 📱 PWA (Progressive Web App)

Para transformar em PWA:

1. Adicione `next-pwa`:
```bash
npm install next-pwa
```

2. Configure `next.config.js` com PWA
3. Adicione manifest.json e ícones

## 🚀 Deploy

### Vercel (Recomendado)

1. Conecte seu repositório ao Vercel
2. Configure as variáveis de ambiente
3. Deploy automático a cada push

### Outros Provedores

O projeto é compatível com qualquer provedor que suporte Next.js:
- Netlify
- Railway
- Render
- AWS Amplify

## 📚 Melhorias Futuras

- [ ] Templates de aulas pré-configurados por disciplina
- [ ] Preview do PDF antes de baixar
- [ ] Modo de alto contraste para acessibilidade
- [ ] Suporte offline/PWA
- [ ] Compartilhamento de aulas entre professores
- [ ] Histórico de versões
- [ ] Exportação em outros formatos (DOCX, HTML)

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues e pull requests.

## 📄 Licença

Este projeto está sob a licença MIT.
